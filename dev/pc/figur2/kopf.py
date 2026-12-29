"""Feine Koepfe (28.12.2026): Gesicht mit eigener Grundform, gemalte Haut ohne Einheitsfalten, Augen mit Lid und Weiss,
Haar als Schale plus Straehnen (Umriss statt Kappe), Baerte in mehreren Formen. Eingebaut in eine Figur als Look (Bitmaske),
auch fuer Soldaten nutzbar: kopf.setze(f, ordner, 'jung', STIL, marke).  Koerperdaten: koepfe.py -> koerper_k_<name>.npz."""
import numpy as np
from scipy.spatial import cKDTree
import netz as N, malen as L, teile as T, figur, foto, gesicht3d
from netz import ss, fbm, vn, mix, norm
A = L.A
KL_HAUT, KL_STOFF, KL_HAAR = .5, 1., .25          # Stoffklassen im Materialkanal (Schlachtkern liest sie fuer Einwohner)
# Hauttoene des Mittelmeerraums (sRGB), wettergegerbt
TON = {'hell': (.720, .540, .430), 'oliv': (.660, .475, .355), 'sonne': (.600, .405, .290), 'braun': (.520, .350, .245), 'dunkel': (.400, .262, .185)}
TON['foto'] = gesicht3d.HALS['a']; TON['fotob'] = gesicht3d.HALS['b']
HAAR = {'foto': (.17, .13, .105), 'schwarz': (.122, .095, .074), 'dunkel': (.155, .100, .062), 'braun': (.260, .165, .095), 'rotbraun': (.345, .175, .090), 'blond': (.470, .345, .195), 'grau': (.470, .445, .410), 'weiss': (.690, .665, .620)}
KY = T.KY
M_ = np.array([0, KY, 1.660])

def stil(**k):
    s = dict(ton='oliv', haar='dunkel', frisur='kurz', bart=None, stoppel=.0, alter=.2, frau=False, braue=1.0, bogen=1.0, lippe=1.0); s.update(k); return s

# ---------- Haaransatz: Hoehenwinkel je Azimut (0 = vorn) ----------
def ansatz(frisur, th):
    w = np.abs(np.arctan2(np.sin(th), np.cos(th))); X = [0, .35, .62, .95, 1.25, 1.55, 1.85, 2.3, np.pi]
    E = dict(kurz=[.50, .50, .50, .22, -.06, .00, -.10, -.46, -.55], cato=[.66, .70, .78, .34, -.04, .02, -.08, -.44, -.52],
             locken=[.46, .47, .46, .18, -.10, -.02, -.14, -.52, -.62], glatze=[1.45, 1.40, 1.15, .50, .02, .06, -.06, -.46, -.55],
             knoten=[.50, .50, .40, .14, -.12, -.02, -.14, -.52, -.60], welle=[.47, .45, .34, .06, -.22, -.12, -.20, -.55, -.62])
    E['tutulus'] = E['knoten']; E['haube'] = E['welle']; return np.interp(w, X, E.get(frisur, E['kurz']))

def _radius(f, D, standard=.092):
    t, _, _ = f.S.treffer(M_ + D * .4, -D); r = np.where(np.isfinite(t), .4 - t, standard); return np.clip(r, .03, .14)
def _richtung(th, el): return np.stack([np.sin(th) * np.cos(el), -np.cos(th) * np.cos(el), np.sin(el)], -1)
def _auf_kopf(f, P, hoch):
    D = norm(P - M_); return M_ + D * (_radius(f, D) + hoch)[:, None]

# ---------- Haut ----------
def haut_mal(f, st):
    G = f.G; e, mu, ns = G['auge'], G['mund'], G['nase']; b0 = A(*TON[st['ton']]); hf = A(*HAAR[st['haar']]); alter = st['alter']; frau = st['frau']
    EYE = f.augen[0]; re_ = .0125
    def mal(p, n):
        m = len(p); x = np.abs(p[:, 0]); y, z = p[:, 1], p[:, 2]; kopf = z > 1.50
        def fl(cx, cy, cz, rx, ry, rz): return np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2))
        w = fbm(p, 20, 3, 3); ff = fbm(p, 150, 2, 7); c = b0 * (.93 + .12 * w + .06 * (ff - .5))[:, None]; h = (ff - .5) * .00035; r = .52 + .14 * w
        # Durchblutung: Wangen, Nasenspitze, Ohren, Kinn
        rot = .55 * fl(0, ns[1], ns[2], .014, .03, .014) + (.55 if frau else .40) * fl(.042, e[1] + .02, ns[2] + .006, .020, .05, .018) + .8 * fl(.082, .0, e[2] - .02, .02, .04, .032) + .25 * fl(0, mu[1], mu[2] - .030, .02, .03, .016)
        c = c * (1 + np.clip(rot * 1.25, 0, 1)[:, None] * (A(1.05, .83, .80) - 1))
        c = c * (1 - .16 * fl(.052, -.035, mu[2] - .030, .026, .06, .012) - .10 * fl(.056, e[1] + .045, e[2] - .030, .013, .04, .024))[:, None]      # Kieferlinie, Schatten unter dem Jochbein
        c = c * (1 + (fbm(p, 55, 3, 11) - .5)[:, None] * A(.10, .12, .10))           # fleckige, lebendige Haut
        vorn = y < mu[1] + .035
        # Lippen mit Spalte und hellerer Unterlippe
        o = np.exp(-((x / .024) ** 4 + ((z - mu[2] - .0042) / .0042) ** 4)) * vorn; u = np.exp(-((x / .021) ** 4 + ((z - mu[2] + .0050) / .0048) ** 4)) * vorn
        lf = b0 * (A(.84, .55, .52) if not frau else A(.88, .50, .50)) * st['lippe'] ** .2
        c = mix(c, lf * (.88 if not frau else .95), np.clip(o * (.85 if not frau else .60), 0, 1)); c = mix(c, lf * (1.06 if not frau else 1.12), np.clip(u * (.75 if not frau else .55), 0, 1)); h += .0007 * u + .0004 * o; r = r - .16 * u
        c = c * (1 - .50 * np.exp(-((x / .019) ** 4 + ((z - mu[2] + .0002) / .0016) ** 2)) * vorn)[:, None]
        # Nasenloecher, Nasenfluegel, Oberlippenrinne
        c = c * (1 - .55 * fl(.0085, ns[1] + .011, ns[2] - .0085, .0042, .008, .0030))[:, None]
        c = c * (1 - .14 * fl(.0185, ns[1] + .016, ns[2] - .002, .0026, .01, .007))[:, None]
        c = c * (1 - .08 * fl(.006, mu[1], mu[2] + .013, .0025, .012, .007))[:, None]
        # Augenhoehle, Lidfalte, Lidrand mit Wimpern
        c = c * (1 - (.10 if frau else .15) * fl(e[0] - .006, e[1], e[2] + .004, .018, .028, .011))[:, None]
        c = c * (1 - .20 * fl(e[0], e[1], e[2] + .0095, .016, .022, .0022))[:, None]
        d, _ = cKDTree(EYE).query(p, k=1); rand = ss(.0042, .0014, d) * (y < e[1] + .022) * kopf; oben = z > e[2]
        c = c * (1 - rand * np.where(oben, .70 if frau else .58, .26))[:, None]
        # Alter: Stirnfalten, Kraehenfuesse, Nasolabialfalte, Saecke, hohle Wangen
        gz = (y < -.02) & kopf; fz = z - e[2]; dl = np.zeros(m)
        a2 = max(0., alter - .35) / .65; a1 = max(0., alter - .15) / .85
        for k, zf in enumerate((.034, .044, .053)): dl += np.exp(-((fz - zf - .0022 * np.sin(x * 95 + k)) / .0014) ** 2) * ss(.050, .030, x) * gz * a2 * .55
        for an in (-.35, .0, .35): dl += np.exp(-((fz - (x - .046) * an) / .0011) ** 2) * ss(.043, .048, x) * ss(.064, .055, x) * gz * a2 * .8
        nl = .019 + (ns[2] - z) * .50; dl += np.exp(-((x - nl) / .0030) ** 2) * ss(ns[2] + .006, ns[2] - .004, z) * ss(mu[2] - .004, mu[2] + .006, z) * gz * (a1 * .75 + .08)
        dl += np.exp(-((fz + .013 + (x - e[0]) ** 2 * 14) / .0018) ** 2) * ss(.012, .020, x) * ss(.052, .042, x) * gz * a2 * .7
        c = c * (1 - np.clip(dl, 0, 1) * .34)[:, None]; h = h - np.clip(dl, 0, 1) * .0010
        c = c * (1 - (.05 + .16 * a2) * fl(.046, e[1] + .02, mu[2] + .014, .016, .05, .020) * gz)[:, None]
        if alter > .7: fle = ss(.66, .80, fbm(p, 80, 3, 41)) * ((alter - .7) / .3); c = mix(c, c * A(.78, .66, .55), fle * .5 * ss(e[2] + .02, e[2] + .05, z))
        # Poren
        po = fbm(p, 620, 2, 23); c = c * (1 + .09 * (po - .5))[:, None]; h = h + (po - .5) * .00035
        # Brauen: einzelne Haare, Schwung je Person
        bz = e[2] + .0150 + .0045 * st['bogen'] * np.sin(np.clip((x - .010) / .048, 0, 1) * 2.5) - .002
        dk = (.0022 if frau else .0031) * st['braue'] * (1 - .45 * np.clip((x - .030) / .028, 0, 1))
        br = np.exp(-((z - bz) / dk) ** 4) * ss(.0075, .016, x) * ss(.058, .046, x) * (y < e[1] + .05)
        sh = fbm(np.stack([p[:, 0] * 1.8 - np.sign(p[:, 0]) * z * .9, z * .35, y * .3], 1), 480, 2, 13)
        c = mix(c, hf * .75 + b0 * .04, np.clip(br * (.20 + 1.5 * sh), 0, 1) * (.62 if st['haar'] in ('grau', 'weiss', 'blond') else .86)); h = h + br * .0012 * sh
        # Bartschatten und Stoppeln
        bg = ss(mu[2] + .030, mu[2] - .006, z) * ss(-.025, -.055, y) * kopf * ss(1.505, 1.53, z); ob = np.exp(-((x / .028) ** 4 + ((z - mu[2] - .0125) / .006) ** 2)) * vorn
        kot = ss(-.010, -.028, y) * ss(-.078, -.062, y) * ss(e[2] + .0, e[2] - .022, z) * ss(1.515, 1.545, z) * (x > .048)
        bg = np.clip(np.maximum(np.maximum(bg, ob), kot) * (1 - np.clip(o + u, 0, 1)), 0, 1)
        if not frau:
            sb = fbm(p, 560, 2, 31); weich = np.clip(bg * (1 + 1.1 * (fbm(p, 120, 3, 33) - .5)), 0, 1) ** 1.4; schatten = weich * np.clip(.08 + st['stoppel'] * (.16 + .7 * sb), 0, .6)
            str_ = fbm(p * [1, 1, .28], 420, 2, 11)
            if st['bart']: schatten = np.maximum(schatten, weich * np.clip(.30 + .9 * str_, 0, .80))
            c = mix(c, hf * (.75 + .9 * sb)[:, None] + b0 * .16, schatten * .80); h = h + weich * sb * st['stoppel'] * .0006 + (weich * (str_ - .5) * .0022 if st['bart'] else 0); r = r + bg * .15
        # Kopfhaut unter dem Haar
        q = p - M_; qn = norm(q); el = np.arcsin(np.clip(qn[:, 2], -1, 1)); th = np.arctan2(qn[:, 0], -qn[:, 1])
        ha = ss(-.04, .10, el - ansatz(st['frisur'], th) + .06 * (fbm(p, 90, 2, 5) - .5)) * ss(1.56, 1.60, z) * (x < .10)
        dicht = .92 if st['frisur'] != 'glatze' else .80
        c = mix(c, hf * (.45 + .8 * fbm(p, 300, 2, 17))[:, None], ha * dicht)
        c = c * (1 - .16 * ss(1.56, 1.47, z) * (y > -.05))[:, None]           # Schatten unter Kinn und im Nacken
        out = L.M(m, np.clip(c, 0, 1), h, np.clip(r, .28, 1)); return out
    return mal

def koerperhaut_mal(f, st):
    """Arme und Beine im selben Ton wie der Kopf, ohne Gesichtsmalerei"""
    b0 = A(*TON[st['ton']])
    def mal(p, n):
        w = fbm(p, 20, 3, 3); ff = fbm(p, 150, 2, 7); c = b0 * (.90 + .14 * w + .07 * (ff - .5))[:, None]
        c = c * (1 + (fbm(p, 45, 3, 11) - .5)[:, None] * A(.12, .14, .12))
        br = ss(.35, .75, fbm(p, 9, 3, 21)); c = mix(c, c * A(.84, .76, .68), br * .5)        # Sonnenbraeune ungleich
        c = c * (1 - .18 * ss(.20, .03, p[:, 2]))[:, None]
        return L.M(len(p), np.clip(c, 0, 1), (ff - .5) * .0006 + (fbm(p, 620, 2, 23) - .5) * .0004, .60 + .14 * w)
    return mal

def auge_mal(f, st):
    e = f.G['auge']; iris = dict(foto=(.2, .12, .07), schwarz=(.12, .08, .055), dunkel=(.20, .12, .07), braun=(.30, .19, .09), blond=(.25, .30, .30), rotbraun=(.28, .24, .12), grau=(.24, .26, .24), weiss=(.30, .34, .36))[st['haar']]
    def mal(p, n):
        x = np.abs(p[:, 0]); dx = x - e[0] + .0004; dz = p[:, 2] - e[2] + .0004; d = np.hypot(dx, dz); v = p[:, 1] < e[1] + .005
        c = mix(A(.56, .50, .46), A(*iris) * .85, ss(.0066, .0054, d) * v); c = mix(c, A(.02, .015, .012), ss(.0026, .0019, d) * v)
        c = mix(c, c * .40, ss(.0052, .0064, d) * ss(.0078, .0064, d) * v)
        c = mix(c, A(.60, .42, .36), ss(.008, .014, np.abs(dx)) * .55)          # Augenwinkel roetlich-warm
        c = c * (1 - .48 * np.clip(ss(e[2] - .0004, e[2] + .0050, p[:, 2]), 0, 1))[:, None]      # Schatten des Oberlids
        glanz = np.exp(-(((p[:, 0] * np.sign(p[:, 0] + 1e-9) - e[0] + .0022) / .0012) ** 2 + ((dz - .0022) / .0012) ** 2)) * v
        c = mix(c, A(.80, .80, .78), np.clip(glanz * .32, 0, 1))
        return L.M(len(p), np.clip(c, 0, 1), 0, .14)
    return mal

# ---------- Straehnen ----------
def _band(wege, breite, dick):
    """viele Straehnen (n, k, 3) als flache Dreikantbaender mit Spitze"""
    n, k, _ = wege.shape; P = []; F = []; o = 0
    for i in range(n):
        W = wege[i]; t = norm(np.gradient(W, axis=0)); aus = norm(W - M_); quer = norm(np.cross(t, aus)); hoch = norm(np.cross(quer, t)); hoch *= np.sign((hoch * aus).sum(1, keepdims=True) + 1e-9)
        prof = np.r_[np.linspace(.75, 1., max(1, k - 2)), [.62, .05]][-k:]; b = breite[i] * prof[:, None]; d = dick * prof[:, None]
        V = np.stack([W - quer * b, W + hoch * d, W + quer * b], 1).reshape(-1, 3); P.append(V)
        for j in range(k - 1):
            a = o + j * 3
            for s0, s1 in ((0, 1), (1, 2)): F.append([a + s0, a + s1, a + 3 + s1, a + 3 + s0])
        o += len(V)
    return np.concatenate(P), np.array(F)
def _nach_aussen(P, F):
    n = N.normalen(P, F); return (P, F) if (n * (P - M_)).sum(1).mean() > 0 else (P, F[:, ::-1])

def _haar_mal(f, farbe, richt_fn):
    def mal(p, n):
        r = norm(richt_fn(p)); r = norm(r - n * (r * n).sum(1)[:, None]); q = L.haar(p, r, farbe, 5)
        gl = fbm(p, 42, 2, 9)
        if farbe[0] > .4 and farbe[2] > .35: q['c'] = q['c'] * .35 + A(*farbe) * .62   # graues/weisses Haar ohne Rauschmuster
        q['c'] = np.clip(q['c'] * (.80 + .45 * gl)[:, None], 0, 1); q['r'] = q['r'] * 0 + .55; q['h'] *= 1.4; q['k'] *= 0; return q
    return mal
def _teil(f, name, gitter_h, gitter_l, mal, d=1.2):
    f.teil(name, gitter_h, gitter_l, mal, gew=f.starr('Head'), dichte=d); f.teile[-1]['klasse'] = KL_HAAR

def schale(f, st, voll, rg, lang=0.):
    frisur = st['frisur']
    def g(seg, ringe):
        th = np.arange(seg) / seg * 2 * np.pi; e0 = ansatz(frisur, th); zack = .045 * (vn(np.stack([th * 9, th * 0, th * 0], 1), 1., 3) - .5) + .025 * np.sin(th * 23); e0 = e0 + zack * (frisur != 'glatze'); X = []
        for k in range(ringe):
            q = k / (ringe - 1); el = np.minimum(e0 + (np.pi / 2 - e0) * q * .995, np.pi / 2 - .004); D = _richtung(th, el); r = _radius(f, D)
            v = .0016 + voll * np.sin(min(q * 2.6, 1) * np.pi / 2) + (.0024 if frisur != 'locken' else .006) * (vn(D * 11., 1., 5) - .5) * min(q * 4, 1)
            X.append(M_ + D * (r + v)[:, None])
        P, F = N.gitter(np.array(X), zu_v=True); return _nach_aussen(P, F)
    def richt(p): q = p - M_; return np.stack([q[:, 0] * 1.4, -np.abs(q[:, 2]) - .02 if frisur in ('kurz', 'cato', 'locken') else np.abs(q[:, 1]) + .03, -.02 - np.abs(q[:, 0]) * .4], 1)
    hm = _haar_mal(f, HAAR[st['haar']], richt); haut_ = A(*TON[st['ton']])
    def weich(p, n):
        q = hm(p, n); qn = norm(p - M_); el = np.arcsin(np.clip(qn[:, 2], -1, 1)); th = np.arctan2(qn[:, 0], -qn[:, 1])
        rand = ss(.20, .0, el - ansatz(frisur, th) + .16 * (fbm(p, 260, 2, 29) - .5)); q['c'] = mix(q['c'], haut_ * .80, rand * .72); q['h'] = q['h'] * (1 - rand); return q
    hi = g(32, 9); _teil(f, 'haar', hi, g(20, 7), weich, 1.15)

def straehnen(f, st, rg, zahl, laenge, breite, hoch, fluss, kraus=0., k=4, name='locke', nur=None):
    """fluss(P) -> Richtung der Straehne ab Punkt P auf dem Kopf"""
    wege = []; br = []; frisur = st['frisur']; i = 0
    ga = np.pi * (3 - 5 ** .5)
    N_ = int(zahl * 1.9); th = (np.arange(N_) * ga + rg.uniform(0, 6)) % (2 * np.pi); u = (np.arange(N_) + rg.uniform(0, 1, N_)) / N_
    el = np.arcsin(np.clip(-.6 + 1.6 * u, -1, 1)); ok = (el > ansatz(frisur, th) + .04) & (nur(th, el) if nur else True)
    th, el = th[ok], el[ok]; P0 = M_ + _richtung(th, el) * .1; P0 = _auf_kopf(f, P0, hoch * .35)
    wege = [P0]; p = P0
    for j in range(1, k):
        t = j / (k - 1); r = norm(fluss(p, th, el)); nn = norm(p - M_); r = norm(r - nn * (r * nn).sum(1)[:, None])
        q = p + r * (laenge / (k - 1)) * rg.uniform(.7, 1.3, len(p))[:, None]
        if kraus: a = j * 2.2 + th * 7; quer = norm(np.cross(r, nn)); q = q + quer * (kraus * np.cos(a))[:, None]
        h = hoch * (.5 + .9 * np.sin(np.pi * min(1, t * .9))) * rg.uniform(.55, 1.45, len(p)) + (kraus * (1 + np.sin(j * 2.2 + th * 5)) if kraus else 0.)
        p = _auf_kopf(f, q, h); wege.append(p)
    W = np.stack(wege, 1); br = breite * rg.uniform(.7, 1.35, len(W))
    hi = _nach_aussen(*_band(W, br, breite * .55)); lo = _nach_aussen(*_band(W[::3], br[::3] * 1.9, breite * .5))
    def richt(pp):
        t_ = cKDTree(W.reshape(-1, 3)); _, ii = t_.query(pp); T_ = norm(np.gradient(W, axis=1)).reshape(-1, 3); return T_[ii]
    _teil(f, name, hi, lo, _haar_mal(f, HAAR[st['haar']], richt), 1.0)

def _kugelteil(f, st, ort, radien, rg, name='dutt', windung=5):
    """Haarknoten: flachgedrueckte Kugel mit gewundenen Straengen"""
    def g(seg, ringe):
        u = np.arange(seg) / seg * 2 * np.pi; v = np.linspace(-1.5, 1.5, ringe); X = []
        for vv in v:
            w = 1 + .10 * np.sin(u * windung + vv * 4.5); X.append(ort + np.stack([np.cos(u) * np.cos(vv) * radien[0] * w, np.sin(u) * np.cos(vv) * radien[1] * w, np.sin(vv) * radien[2] * w * np.ones_like(u)], 1))
        P, F = N.gitter(np.array(X), zu_v=True); n = N.normalen(P, F); return (P, F) if (n * (P - ort)).sum(1).mean() > 0 else (P, F[:, ::-1])
    def richt(p): q = p - ort; a = np.arctan2(q[:, 2], q[:, 0]); return np.stack([-np.sin(a), np.full(len(p), .25), np.cos(a)], 1)
    _teil(f, name, g(30, 14), g(10, 6), _haar_mal(f, HAAR[st['haar']], richt), 1.0)

def frisur(f, st, rg):
    fr = st['frisur']
    def nach_vorn(p, th, el):    # vom Wirbel nach vorn und unten gekaemmt
        q = p - M_; return np.stack([q[:, 0] * .6, -.11 + .02 * np.sin(th * 3), -.05 - .7 * np.abs(q[:, 0]) - .3 * np.maximum(0, q[:, 1])], 1)
    def vom_scheitel(p, th, el):
        q = p - M_; return np.stack([np.sign(q[:, 0]) * .05, .08 + 0 * th, -.035 - .9 * np.abs(q[:, 0])], 1)
    if fr == 'kurz':
        schale(f, st, .0065, rg); straehnen(f, st, rg, 68, .036, .0060, .0070, nach_vorn)
    elif fr == 'cato':       # kurz geschoren, Geheimratsecken
        schale(f, st, .004, rg); straehnen(f, st, rg, 48, .023, .0050, .006, nach_vorn)
    elif fr == 'locken':
        schale(f, st, .012, rg); straehnen(f, st, rg, 76, .028, .0076, .012, lambda p, th, el: np.stack([np.cos(th * 5 + el * 9), -.3 + np.sin(th * 7), np.sin(th * 3 + el * 11) - .2], 1), kraus=.0045, k=4)
    elif fr == 'glatze':
        schale(f, st, .004, rg); straehnen(f, st, rg, 40, .028, .0048, .0055, lambda p, th, el: np.stack([0 * th, .03 + 0 * th, -.09 + 0 * th], 1))
    elif fr in ('knoten', 'tutulus'):
        schale(f, st, .010, rg); straehnen(f, st, rg, 66, .060, .0068, .009, vom_scheitel, k=5)
        if fr == 'knoten':
            D = norm(np.array([0, .9, -.35])); r = _radius(f, D[None])[0]; _kugelteil(f, st, M_ + D * (r + .030), (.046, .034, .040), rg)
            _kugelteil(f, st, M_ + norm(np.array([0, .72, -.62])) * (r + .018), (.030, .022, .026), rg, 'dutt2', 7)
        else:
            _kugelteil(f, st, M_ + np.array([0, .012, _radius(f, np.array([[0, 0, 1.]]))[0] + .020]), (.050, .058, .034), rg, 'dutt', 9)
    elif fr == 'haube':      # unter dem Schleier: flach anliegend
        schale(f, st, .006, rg); straehnen(f, st, rg, 70, .040, .0050, .004, vom_scheitel, k=5)
    elif fr == 'welle':
        schale(f, st, .013, rg)
        straehnen(f, st, rg, 76, .072, .0082, .011, vom_scheitel, kraus=.0028, k=5)
        D = norm(np.array([0, .75, -.66])); r = _radius(f, D[None])[0]; _kugelteil(f, st, M_ + D * (r + .022), (.052, .032, .052), rg, 'dutt', 4)
    if st['frau'] and fr != 'haube':       # lose Straehne vor den Ohren
        W = []
        for sg in (-1, 1):
            for dx in (0., .006):
                P = []
                for t in np.linspace(0, 1, 5):
                    D = norm(np.array([sg * (1. - .1 * t), -.34 + dx * 8, .30 - .95 * t])); P.append(M_ + D * (_radius(f, D[None])[0] + .006 + .004 * t))
                W.append(P)
        W = np.array(W); hi = _nach_aussen(*_band(W, np.full(len(W), .0036), .002)); _teil(f, 'locke_frau', hi, _nach_aussen(*_band(W, np.full(len(W), .006), .002)), _haar_mal(f, HAAR[st['haar']], lambda p: np.tile([0, 0, -1.], (len(p), 1))), .8)

def bart(f, st, rg):
    """Bart als Schale ueber Kinn und Wangen (ausgefranster Rand) plus anliegende Straehnen am Umriss"""
    art = st['bart']
    if not art or art == 'kurz': return          # kurzer Bart: nur Farbton und Relief auf der Haut (haut_mal), keine Schale
    G = f.G; mu, e = G['mund'], G['auge']; P = f.hP; FF = N.tri(f.hF); nn = N.normalen(P, FF); x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
    oben = np.interp(x, [0, .018, .030, .045, .062, .085], [mu[2] - .012, mu[2] - .012, mu[2] + .006, mu[2] + .012, mu[2] + .030, e[2] - .022])
    w = ss(oben + .006, oben - .010, z) * ss(-.020, -.050, y) * ss(mu[2] - .066, mu[2] - .052, z) * ss(.082, .070, x)
    lip = np.exp(-((x / .026) ** 4 + ((z - mu[2]) / .011) ** 4)); w = w * (1 - np.clip(lip * 1.3, 0, 1))
    w = np.maximum(w, np.exp(-((x / .026) ** 4 + ((z - mu[2] - .0130) / .0045) ** 4)) * (y < mu[1] + .016))          # Schnurrbart
    w = w * (z > 1.49) * np.clip(1 + 1.3 * (vn(P, 150., 9) - .5), 0, 1.3)
    dick, lang = dict(voll=(.0036, .011), kurz=(.0012, .003), lang=(.008, .036))[art]
    Fk = FF[(w[FF] > .30).all(1)]; Q, F, wq, nq = N.aufraeumen(P, Fk, w, nn)
    zz = vn(Q, 260., 3) - .5; hoch = dick * ss(.25, .9, wq) * (1 + .7 * zz) + .0004
    V = Q + nq * hoch[:, None]
    V[:, 2] -= lang * .6 * ss(mu[2] - .018, mu[2] - .050, Q[:, 2]) * ss(.25, .8, wq)
    lo = N.dezimiere(V, F, 420)
    farbe = HAAR[st['haar']]; b0 = A(*TON[st['ton']]); baum = cKDTree(V)
    def mal(p, n):
        r = norm(np.tile([0, -.15, -1.], (len(p), 1))); r = norm(r - n * (r * n).sum(1)[:, None]); q = L.haar(p, r, farbe, 5)
        gl = fbm(p, 160, 2, 9); q['c'] = np.clip(q['c'] * (.85 + .5 * gl)[:, None], 0, 1); q['r'] = q['r'] * 0 + .6; q['h'] *= 1.8; q['k'] *= 0
        _, ii = baum.query(p); rand = ss(.95, .35, wq[ii] + .9 * (fbm(p, 330, 2, 21) - .5)); q['c'] = mix(q['c'], b0 * .66, rand * .85); return q
    _teil(f, 'bart', N.dezimiere(V, F, 5000), lo, mal, 1.15)
    idx = np.flatnonzero((wq > .7) & (Q[:, 2] < mu[2] - .014)); idx = idx[rg.permutation(len(idx))[:40 if art != 'kurz' else 16]]
    W = []
    for i in idx:
        r = norm(np.array([Q[i, 0] * 1.5, -.02, -1.])); l = lang * rg.uniform(.6, 1.3)
        W.append([V[i] - nq[i] * .001, V[i] + nq[i] * .0014 + r * l * .55, V[i] + r * l])
    W = np.array(W); B = np.full(len(W), .0034)
    _teil(f, 'barthaar', _nach_aussen(*_band(W, B, .0016)), _nach_aussen(*_band(W[::2], B[::2] * 2, .0016)), mal, .7)

# ---------- Kopf in eine Figur setzen ----------
def setze(f, ordner, name, st, marke, saat=1, tief=900):
    """Kopf 'name' mit Stil st als Teile fuer den Look 'marke' an die Figur f haengen"""
    fe = None
    if st.get('vorlage'):
        fe = gesicht3d._feld(st['vorlage'], ordner, name if name in gesicht3d.SPENDER or name == 'breit' or (name.startswith('f_') and name != 'f_jung') else None, .8 if st['vorlage'] in 'ab' else .4); name = 'v3z_' + name; gesicht3d.lege(st['vorlage'], ordner, name, D=fe); tief = max(tief, 2400)
    k = figur.Figur(ordner, None, None, 'eu', art=f.art, kit=name, kopfn=name)
    rg = np.random.default_rng(saat)
    v3 = st.get('vorlage'); fo = foto.an(f.kit) and not st['frau'] and not v3; k.foto = None
    if fo: foto.form(k.G, [k.bP, k.hP, k.augen[0]]); ab = foto.abbildung(k.G, k.bP)
    P0 = k.bP; kk = (P0[:, 2] > 1.43) & (np.abs(P0[:, 0]) < .125) & (P0[:, 2] < 1.95); F = k.bF[kk[k.bF].all(1)]; P, F, sc = N.aufraeumen(P0, F, k.sk)
    if v3: P, F = N.unterteile(P, F, 1)
    e, mu, ns = k.G['auge'], k.G['mund'], k.G['nase']
    # Dreiecke dort lassen, wo man hinschaut: Augen, Nase, Mund, Ohren
    nah = lambda c, r: np.exp(-((np.abs(P[:, 0]) - abs(c[0])) / r) ** 2 - ((P[:, 1] - c[1]) / (r * 1.6)) ** 2 - ((P[:, 2] - c[2]) / r) ** 2)
    wicht = np.clip(nah((e[0], e[1], e[2]), .016) + nah((0, ns[1] + .008, ns[2]), .016) + nah((0, mu[1], mu[2]), .018) + .5 * nah((.08, .0, e[2] - .02), .028), 0, 1)
    gew = np.clip(1 - .9 * wicht - .35 * ((P[:, 1] < -.04) & (P[:, 2] > 1.53)), .05, .5 if v3 else 1)
    # Mundinnenraum (nur von vorn unsichtbare Flaechen) vor dem Vereinfachen entfernen und mit einem Faecher schliessen:
    # sonst zieht das Vereinfachen ihn an den Mundwinkeln als dunkle Zacken nach aussen
    Ft = N.tri(F); c = P[Ft].mean(1); idx = np.flatnonzero((np.abs(c[:, 0]) < .04) & (np.abs(c[:, 2] - mu[2]) < .016) & (c[:, 1] > mu[1] + .006) & (c[:, 1] < mu[1] + .08))
    S = N.Strahl(P, Ft); sicht = np.zeros(len(idx), bool)
    for g in (-.6, 0, .6):
        for h in (-.3, 0, .3):
            d = np.array([np.sin(g), -np.cos(g), h]); d /= np.linalg.norm(d)
            sicht |= S.treffer(c[idx] + d * .3, np.tile(-d, (len(idx), 1)))[0] > .3 - 4e-4
    innen = np.zeros(len(Ft), bool); innen[idx[~sicht]] = True
    aussen = Ft[~innen]; weg = {(a, b) for t in Ft[innen].tolist() for a, b in zip(t, t[1:] + t[:1])}
    rand = [(a, b) for t in aussen.tolist() for a, b in zip(t, t[1:] + t[:1]) if (b, a) in weg]
    hF = aussen; hP = P
    if v3: hF, hP, rand = Ft, P, []   # Mund bleibt offen: Mimik
    if rand:
        m = len(P); hP = np.vstack([P, P[[a for a, b in rand]].mean(0)]); hF = np.vstack([aussen, [[b, a, m] for a, b in rand]]); gew = np.append(gew, 1.)
    EA = k.augen[0]; dA, _ = cKDTree(EA).query(hP, k=1); lid = ss(.0075, .0025, dA) * ss(e[2] - .0005, e[2] + .0030, hP[:, 2]) * (hP[:, 1] < e[1] + .022)      # Oberlid senken
    hP = hP.copy(); hP[:, 2] -= .0017 * lid * (0 if v3 else 1)
    lo = N.dezimiere(hP, hF, tief, gew)
    hm = haut_mal(k, st); am = auge_mal(k, st)
    if fo:
        kw = dict(stoppel=1. if st['bart'] else st['stoppel'] + .12, alter=st['alter'], haar=HAAR[st['haar']] if st['haar'] not in ('schwarz', 'dunkel') else None)
        hm = foto.malen(hm, k.G, ab, TON[st['ton']], narbe={'breit': 1, 'wuchtig': -1}.get(name, 0), **kw); am = foto.malen(am, k.G, ab, TON[st['ton']], auge=True)
    if v3: kw3 = dict(feld=fe, haarf=HAAR[st['haar']] if st.get('haar') != 'foto' else None, alter=st['alter'], bart=.9 if st['bart'] else .2 + .5 * st['stoppel']); hm = gesicht3d.maler(v3, k, TON[st['ton']], **kw3); am = gesicht3d.maler(v3, k, TON[st['ton']], auge=True, feld=fe)
    k.teil('haut_kopf', (hP, hF), lo, hm, dichte=foto.DICHTE if fo or v3 else 1.9); k.teile[-1]['klasse'] = KL_HAUT
    if v3: k.teile[-1]['ges'] = gesicht3d.mimikgewicht(v3, k, fe); gesicht3d.zaehne(k, v3, fe)
    EP, EF = k.augen; v = EF[(EP[EF][:, :, 1] < k.G['auge'][1] + .013).all(1)]; EP, EF = N.aufraeumen(EP, v)
    k.teil('auge', (EP, EF), N.dezimiere(EP, EF, 60), am, gew=k.starr('Head'), dichte=3.4 if fo or v3 else 2.2); k.teile[-1]['klasse'] = 0.
    if not v3: frisur(k, st, rg); bart(k, st, rg)
    elif st['frau']:     # glatt anliegend, Scheitel, Knoten im Nacken; echte Haarstruktur statt loser Lappen
        k.kopf3 = v3; hf_ = HAAR[st['haar']]; fr_ = st['frisur']; T.haarschopf(k, hf_, 0., voll={'haube': .008, 'welle': .017}.get(fr_, .012), strubbel={'welle': .8}.get(fr_, .3)); k.teile[-1]['klasse'] = KL_HAUT
        if fr_ != 'haube':
            D = norm(np.array([0, .86, -.42 if fr_ == 'knoten' else -.62])); r = _radius(k, D[None])[0]; _kugelteil(k, st, M_ + D * (r + .026), (.044, .034, .040) if fr_ == 'knoten' else (.056, .032, .042), rg, 'dutt', 5); k.teile[-1]['mal'] = gesicht3d.haarmal(hf_)
    elif st['frisur'] in ('locken', 'cato'): k.kopf3 = v3; T.haarschopf(k, HAAR[st['haar']], .02 if st['frisur'] == 'locken' else 0., voll=.020 if st['frisur'] == 'locken' else .010, strubbel=2.4 if st['frisur'] == 'locken' else 1.); k.teile[-1]['klasse'] = KL_HAUT
    for t in k.teile:
        t['var'] = marke
        # Gewichte immer gegen die Figur rechnen (gleiche Knochenliste)
        if t['gew'] == k.gew: t['gew'] = f.gew
        elif hasattr(t['gew'], 'knochen'): t['gew'] = f.starr(t['gew'].knochen)
        t['hs'] = N.Strahl(*t['h']) if t['h'][0] is not k.hP else k.S
        f.teile.append(t)
    return k
