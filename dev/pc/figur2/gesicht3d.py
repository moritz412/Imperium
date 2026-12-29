"""Kopf aus drei Fotos (29.12.): Form und Bemalung eines erfundenen Mannes (Vorlagen mit Gemini erzeugt, von Moritz).
vorlagen/kopf_<x>.npz enthält den an die Fotos angepassten Kopf samt Kameras (erzeugt mit kopf3d/), gemalt wird hier durch Projektion
von vorn, im Profil (gespiegelt für rechts) und von hinten. Benutzung in kopf.setze über stil(vorlage='a')."""
import os, numpy as np, cv2
from scipy.ndimage import distance_transform_edt as edt
from netz import ss
import malen as L
HIER = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HIER, 'vorlagen'); _K = {}
BILDER = dict(a=('gesicht_a', 'gesicht_a_profil', 'gesicht_a_hinten')); NARBE = dict(a=([(697, 601, 20), (716, 594, 9), (680, 603, 9)], [(399, 603, 19), (410, 585, 9), (335, 546, 12)], []))
AKTIV = {'A1_hastatus': 'a', 'A1_legion': 'a'}   # Soldaten mit diesem Kopf
HALS = dict(a=(.693, .490, .385))
def _raster(U, Z, F, W=1024):
    import numba as nb
    global _r
    if '_r' not in globals():
        @nb.njit
        def _r(U, Z, F, W, zb):
            for t in range(len(F)):
                a, b, c = F[t]; x0, y0 = U[a]; x1, y1 = U[b]; x2, y2 = U[c]; d = (x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
                if abs(d) < 1e-12: continue
                for j in range(max(0, int(min(y0, y1, y2))), min(W-1, int(max(y0, y1, y2))+1)+1):
                    for i in range(max(0, int(min(x0, x1, x2))), min(W-1, int(max(x0, x1, x2))+1)+1):
                        w1 = ((i-x0)*(y2-y0)-(x2-x0)*(j-y0))/d; w2 = ((x1-x0)*(j-y0)-(i-x0)*(y1-y0))/d; w0 = 1-w1-w2
                        if w0 < -1e-6 or w1 < -1e-6 or w2 < -1e-6: continue
                        z = w0*Z[a]+w1*Z[b]+w2*Z[c]
                        if z < zb[j, i]: zb[j, i] = z
    zb = np.full((W, W), 9.); _r(U.astype('f8'), Z.astype('f8'), F.astype('i4'), W, zb); return zb
def _maske(I):
    g = np.median(np.r_[I[:60].reshape(-1, 3), I[:300, :60].reshape(-1, 3)], 0); d = np.abs(cv2.GaussianBlur(I, (0, 0), 2).astype('f4') - g).max(2); m = (d > 22).astype('u1')
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25))), cv2.MORPH_OPEN, np.ones((13, 13))); f = np.pad(m, 1); cv2.floodFill(f, np.zeros((f.shape[0] + 2, f.shape[1] + 2), 'u1'), (0, 0), 2); return f[1:-1, 1:-1] != 2
def _hol(I, uv):
    n = len(uv); k = -(-n // 8192) * 8192; q = np.zeros((k, 2), 'f4'); q[:n] = uv; q = q.reshape(-1, 8192, 2); r = cv2.remap(I.astype('f4'), q[..., 0], q[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return r.reshape(k, *r.shape[2:])[:n]
class Kopf:
    def __init__(s, x):
        d = np.load(os.path.join(V, f'kopf_{x}.npz')); s.x, s.P, s.J, s.cam = x, d['P'].astype('f8'), d['J'], []
        for n, b in enumerate(BILDER[x]):
            I = cv2.imread(os.path.join(V, b + '.jpg'))[..., ::-1].copy(); M = _maske(I); nm = np.zeros(I.shape[:2], 'u1')
            for q in NARBE[x][n]: cv2.circle(nm, q[:2], q[2], 255, -1)
            if nm.any(): I = cv2.inpaint(I, nm, 5, cv2.INPAINT_TELEA)
            I = I.astype('f4') / 255; Li = I @ np.array([.3, .59, .11], 'f4'); weit = cv2.GaussianBlur(Li, (0, 0), 26); u = np.clip(Li - weit * 1.05, 0, None); h = cv2.GaussianBlur(np.clip(Li - .42, 0, .2) / .2, (0, 0), 2)
            G = I * (1 - .62 * u * h / np.maximum(Li, .05))[..., None]; m = cv2.erode(M.astype('u1'), np.ones((5, 5)), iterations=3 if n == 1 else 2).astype(bool); ix = edt(~m, return_distances=False, return_indices=True); G = G[ix[0], ix[1]]
            rd = np.clip(cv2.distanceTransform(m.astype('u1'), cv2.DIST_L2, 5) / 14, .04, 1); A, R, o, ma, ur = (d[k][n] for k in ('A', 'R', 'o', 'm', 'ur')); uv = lambda P, A=A, o=o, ma=ma, ur=ur: o + ((P - ur) @ A.T) * ma; ti = lambda P, R=R, ur=ur: ((P - ur) @ R.T)[:, 1]
            Lg = G @ np.array([.3, .59, .11], 'f4'); s.cam.append((uv, ti, R, np.dstack([G, Lg - cv2.GaussianBlur(Lg, (0, 0), 3.2)]).astype('f4'), _raster(uv(s.P), ti(s.P), d['F']), rd))
    def farbe(s, p, n):
        """p im Raum der Vorlage -> Farbe (sRGB), Feinstruktur"""
        C = np.zeros((len(p), 4)); W = np.full(len(p), 1e-9)
        for k, (UV, TI, R, G, z, rd) in enumerate(s.cam):
            for sg in ((1,) if k != 1 else (1, -1)):
                q = p * [sg, 1, 1]; nn = n * [sg, 1, 1]; uv = UV(q); v = -(nn @ R.T)[:, 1]; si = np.clip((_hol(z, uv) + .007 - TI(q)) / .003, 0, 1); r = _hol(rd, uv)
                w = np.clip(v, 0, 1) ** (5 if k == 0 else 4) * si * r + (.02 * np.clip(v + .15, 0, 1) * si * r if k else 0)
                if k == 0: w = w * 2.2
                if k == 1: w = w * np.clip(q[:, 0] / .02, 0, 1) * np.where(uv[:, 0] < 300, .25, 1)
                C += _hol(G, uv) * w[:, None]; W += w
        c = C / W[:, None]; leer = np.clip(1 - W / .012, 0, 1)
        if (leer > 0).any():   # nirgends sichtbar: Oberkopf, hinter dem Ohr, unter dem Kinn
            uv = s.cam[2][0](p); ob = np.clip((p[:, 2] - 1.66) / .02, 0, 1)[:, None]; h = _hol(s.cam[2][3], np.c_[512 + (uv[:, 0] - 512) * .8, np.clip(uv[:, 1] + 40 + (p[:, 1] + .02) * 900, 130, 430)])
            hh = (np.clip((p[:, 2] - 1.585) / .03, 0, 1) * np.clip((p[:, 1] + .055) / .02, 0, 1))[:, None]; u = np.array([*HALS[s.x], 0]) * np.array([.93, .90, .88, 0]) * (1 - hh) + np.array([.20, .155, .13, 0]) * hh
            c = c * (1 - leer[:, None]) + (h * ob + u * (1 - ob)) * leer[:, None]
        return np.clip(c[:, :3], 0, 1), c[:, 3]
def kopf(x):
    if x not in _K: _K[x] = Kopf(x)
    return _K[x]
def lege(x, ordner, name):
    """Grundnetz für figur.Figur(kopfn=name) bereitstellen"""
    k = kopf(x); np.savez_compressed(os.path.join(ordner, f'koerper_k_{name}.npz'), P=k.P, J=k.J)
def maler(x, f, ton, auge=False):
    k = kopf(x); T = f.d['J'][s_kopf(f)] - k.J[s_kopf(f)]; H = np.array(HALS[x]); ton = np.array(ton)
    def mal(p, n):
        q = p - T; c, h = k.farbe(q, n); L_ = c.mean(1); tief = np.maximum(ss(1.505, 1.465, q[:, 2]), ss(1.535, 1.495, q[:, 2]) * ss(-.02, .02, q[:, 1]))
        c = c * (1 - tief[:, None]) + H * (.95 + .1 * L.fbm(p, 20, 3, 3))[:, None] * tief[:, None]; c = np.clip(c * (ton / H), 0, 1)
        if auge: c = c * (1 - .20 * ss(f.G['auge'][2] + .001, f.G['auge'][2] + .006, p[:, 2]))[:, None]; return L.M(len(p), c, 0, .16)
        haar = ss(.36, .22, L_); return L.M(len(p), c, h * .0030 * (1 + haar), .58 + .26 * haar)
    return mal
def s_kopf(f): return list(f.d['bones']).index('Head')
