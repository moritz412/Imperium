"""Gesicht aus einer Vorlage (29.12.): erfundener Mann, mit Gemini von Moritz erzeugt (vorlagen/gesicht_a.jpg, flaches Licht).
Kopfform an die Vorlage annähern (Landmarken, weiche Verschiebung in Breite und Höhe), Farbe von vorn auf die Haut legen, zu den Seiten in unseren Hautton
überblenden, Glanz herausrechnen, Relief aus den feinen Strukturen. Der Ton wird auf den jeweiligen Hautton umgerechnet, so entstehen Varianten.
Welche Figuren: AKTIV (Umgebungsvariable FOTO=kit1,kit2 oder FOTO=alle für europäische Männer)."""
import os, numpy as np, cv2
from scipy.interpolate import RBFInterpolator
from netz import ss

HIER = os.path.dirname(os.path.abspath(__file__))
AKTIV = [x for x in os.environ.get('FOTO', '').split(',') if x]
DICHTE = 3.6    # Texel für den Kopf (nur Verteilung im Atlas, gleiche Texturgröße)
def an(kit): return 'alle' in AKTIV or kit in AKTIV

# Bildpunkte der Vorlage (1024²)
BILD = dict(auge_r=(398, 452), auge_l=(626, 452), aussen_r=(357, 455), aussen_l=(668, 455), innen_r=(438, 462), innen_l=(587, 462), spitze=(511, 578),
            fluegel_r=(447, 596), fluegel_l=(577, 596), mund_r=(418, 712), mund_l=(607, 712), mund=(511, 712), kinn=(511, 872), kiefer_r=(290, 690), kiefer_l=(733, 690),
            schlaefe_r=(268, 455), schlaefe_l=(756, 455), stirn=(511, 250), braue_r=(345, 398), braue_l=(678, 398))
RAND = [(318, 262), (420, 222), (602, 222), (706, 262), (742, 335), (758, 440), (754, 560), (728, 690), (660, 786), (572, 858), (511, 874), (450, 858), (362, 786), (294, 690), (270, 560), (266, 440), (282, 335)]

_V = None
def vorlage():
    """(Bild relativ zum Hautton, Feinstruktur, Maske) – Glanzlichter gedämpft"""
    global _V
    if _V is None:
        I = cv2.imread(os.path.join(HIER, 'vorlagen', 'gesicht_a.jpg')).astype('f4')[..., ::-1] / 255
        L = I @ np.array([.3, .59, .11], 'f4'); weit = cv2.GaussianBlur(L, (0, 0), 24)
        ueber = np.clip(L - weit * 1.04, 0, None); I = I * (1 - .65 * ueber / np.maximum(L, .05))[..., None]     # Glanz auf Stirn und Nase
        wange = np.concatenate([I[560:640, 300:390].reshape(-1, 3), I[560:640, 640:730].reshape(-1, 3), I[290:350, 440:590].reshape(-1, 3)])
        haut = np.median(wange, 0)
        # großflächiges Restlicht der Vorlage ausgleichen (Stirn heller als Kiefer)
        M = np.zeros(L.shape, 'u1'); cv2.fillPoly(M, [np.array(RAND)], 255)
        lf = cv2.GaussianBlur((I @ np.array([.3, .59, .11], 'f4')) * (M > 0), (0, 0), 70) / np.maximum(cv2.GaussianBlur((M > 0).astype('f4'), (0, 0), 70), 1e-3)
        ziel = haut @ np.array([.3, .59, .11]); I = I * np.clip((ziel / np.maximum(lf, .1)) ** .5, .85, 1.18)[..., None]
        fein = L - cv2.GaussianBlur(L, (0, 0), 3.5)
        mk = cv2.GaussianBlur(M.astype('f4') / 255, (0, 0), 14)
        _V = (I / haut, fein, mk)
    return _V

def _punkte(P, G):
    """3D-Landmarken (x, z) auf diesem Kopf"""
    e, m, ns = G['auge'], G['mund'], G['nase']; x, y, z = P[:, 0], P[:, 1], P[:, 2]; ex = abs(e[0]); vorn = y < m[1] + .03
    kinn = z[(np.abs(x) < .012) & (y < m[1] + .012) & (z < m[2] - .012) & (z > m[2] - .075)]; kz = kinn.min() if len(kinn) else m[2] - .042
    def breit(zz, hinten=.06):
        k = (np.abs(z - zz) < .006) & (y < e[1] + hinten) & (np.abs(x) < .095); return np.abs(x[k]).max() if k.any() else .065
    kief = breit(m[2] + .004); schl = breit(e[2] + .004, .045)
    return dict(auge_r=(-ex, e[2]), auge_l=(ex, e[2]), aussen_r=(-ex - .0155, e[2]), aussen_l=(ex + .0155, e[2]), innen_r=(-ex + .0150, e[2] - .002), innen_l=(ex - .0150, e[2] - .002),
                spitze=(0, ns[2]), fluegel_r=(-.0175, ns[2] - .005), fluegel_l=(.0175, ns[2] - .005), mund_r=(-.0245, m[2]), mund_l=(.0245, m[2]), mund=(0, m[2]), kinn=(0, kz),
                kiefer_r=(-kief, m[2] + .004), kiefer_l=(kief, m[2] + .004), schlaefe_r=(-schl, e[2]), schlaefe_l=(schl, e[2]), stirn=(0, e[2] + .066), braue_r=(-ex - .019, e[2] + .017), braue_l=(ex + .019, e[2] + .017))

def form(G, netze, anteil=.62):
    """Kopfform an die Vorlage: Landmarken in Breite und Höhe zum Vorlagenverhältnis schieben, weich in die Umgebung"""
    Q = _punkte(netze[0], G); n = list(BILD); A = np.array([Q[k] for k in n]); B = np.array([BILD[k] for k in n], 'f8'); B = np.stack([B[:, 0] - 511, 452 - B[:, 1]], 1)
    s = abs(G['auge'][0]) * 2 / 228.; Z = B * s + [0, G['auge'][2]]                                  # Augenabstand und Augenhöhe bleiben
    d = (Z - A) * anteil; d = np.clip(d, -.011, .011)
    anker = [(x, G['auge'][2] + h) for x in (-.13, 0, .13) for h in (-.19, .16)] + [(-.13, G['auge'][2]), (.13, G['auge'][2])]   # weit weg: nichts
    f = RBFInterpolator(np.r_[A, anker], np.r_[d, np.zeros((len(anker), 2))], kernel='thin_plate_spline', smoothing=2e-5)
    for P in netze:
        k = (P[:, 2] > 1.47) & (np.abs(P[:, 0]) < .12)
        w = ss(G['auge'][1] + .12, G['auge'][1] + .05, P[k, 1]) * ss(1.47, 1.505, P[k, 2])
        v = f(P[k][:, [0, 2]]) * w[:, None]; P[k, 0] += v[:, 0]; P[k, 2] += v[:, 1]
    for k_ in ('auge', 'mund', 'nase'):   # die Gesichtspunkte wandern mit
        p = G[k_]; v = f(np.array([[abs(p[0]) if k_ == 'auge' else p[0], p[2]]]))[0]; q = p.copy(); q[0] += v[0]; q[2] += v[1]; G[k_] = q

def abbildung(G, netz):
    """(x, z) auf dem Kopf -> Bildpunkt; einmal je Kopf nach form()"""
    Q = _punkte(netz, G); n = list(BILD); A = np.array([Q[k] for k in n]); B = np.array([BILD[k] for k in n], 'f8')
    return RBFInterpolator(A, B, kernel='thin_plate_spline', smoothing=3e-7)

def _hol(I, uv):
    u = np.clip(uv[:, 0], 0, 1022.9); v = np.clip(uv[:, 1], 0, 1022.9); i, j = u.astype(int), v.astype(int); a, b = u - i, v - j
    if I.ndim == 3: a, b = a[:, None], b[:, None]
    return I[j, i] * (1 - a) * (1 - b) + I[j, i + 1] * a * (1 - b) + I[j + 1, i] * (1 - a) * b + I[j + 1, i + 1] * a * b

def malen(mal, G, ab, ton, stoppel=.5, alter=.3, haar=None, narbe=0, auge=False):
    """Maler `mal` um die Vorlage ergänzen. ton: Hautfarbe (sRGB), stoppel 0..1, haar: Farbe der Brauen"""
    rel, fein, mk = vorlage(); ton = np.array(ton, 'f8')
    def neu(p, n):
        m = mal(p, n); uv = ab(p[:, [0, 2]]); ny = n[:, 1]
        c = _hol(rel, uv); h = _hol(fein, uv); w = _hol(mk, uv)
        if auge: w = (w > .1) * 1.0
        else: w = w * ss(-.12, -.55, ny) * ss(G['auge'][1] + .075, G['auge'][1] + .035, p[:, 1]) * (p[:, 2] > 1.47)
        # Stoppeln: Bartschatten der Vorlage stärker oder schwächer (rasiert: weichgezeichnet)
        bart = ss(625, 670, uv[:, 1]) * (1 - np.exp(-(((uv[:, 0] - 511) / 90) ** 4 + ((uv[:, 1] - 714) / 36) ** 4)))
        glatt = _hol(cv2.GaussianBlur(rel, (0, 0), 7), uv); hell = np.ones(3) * .97
        kg = bart * np.clip(1 - stoppel * 2, 0, 1); c = c * (1 - kg[:, None]) + (glatt * .5 + hell * .5) * kg[:, None]; h = h * (1 - .7 * kg)
        kv = bart * np.clip(stoppel * 2 - 1, 0, 1); c = c * (1 + (c - 1) * 0) * (1 - .30 * kv)[:, None]
        farbe = np.clip(ton * np.clip(c, .05, 1.9) ** 1.04, 0, 1)
        if haar is not None:   # Brauen in der Haarfarbe
            br = ss(372, 388, uv[:, 1]) * ss(428, 414, uv[:, 1]) * ss(.9, .6, c.mean(1))
            farbe = farbe * (1 - br[:, None]) + (np.array(haar) * (.7 + .9 * c.mean(1))[:, None]) * br[:, None]
        if narbe:
            q = np.array([(640, 505), (700, 640)] if narbe > 0 else [(350, 320), (385, 410)], 'f8'); a_, b_ = q; ab_ = b_ - a_
            t = np.clip((uv - a_) @ ab_ / (ab_ @ ab_), 0, 1); d = np.linalg.norm(uv - a_ - t[:, None] * ab_, axis=1); nb = np.exp(-(d / 5.) ** 2) * np.sin(np.pi * (.08 + .84 * t))
            farbe = farbe * (1 + nb[:, None] * np.array([.22, -.02, -.04])); h = h - .5 * nb * .1
        if auge:
            farbe = farbe * (1 - .30 * ss(G['auge'][2] - .001, G['auge'][2] + .006, p[:, 2]))[:, None]
        sel = (w > .6) & (np.abs(c.mean(1) - 1) < .18)
        if not auge and sel.sum() > 50: farbe = np.clip(farbe * (np.median(m['c'][sel], 0) / np.maximum(np.median(farbe[sel], 0), .05)) ** .85, 0, 1)   # kein heller Maskenrand
        w_ = w[:, None]
        m['c'] = m['c'] * (1 - w_) + farbe * w_
        m['h'] = m['h'] * (1 - w) + h * (.0016 + .0016 * alter) * w
        if not auge:
            lip = np.exp(-(((uv[:, 0] - 511) / 85) ** 4 + ((uv[:, 1] - 714) / 28) ** 4))
            m['r'] = m['r'] * (1 - w) + (.60 - .16 * lip) * w
        return m
    return neu
