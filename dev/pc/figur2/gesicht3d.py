"""Kopf aus drei Fotos (29.12.): Form und Bemalung eines erfundenen Mannes (Vorlagen mit Gemini erzeugt, von Moritz).
vorlagen/kopf_<x>.npz enthält den an die Fotos angepassten Kopf samt Kameras (erzeugt mit kopf3d/), gemalt wird hier durch Projektion
von vorn, im Profil (gespiegelt für rechts) und von hinten. Benutzung in kopf.setze über stil(vorlage='a')."""
import os, numpy as np, cv2
from scipy.ndimage import distance_transform_edt as edt
from netz import ss
import malen as L
HIER = os.path.dirname(os.path.abspath(__file__)); V = os.path.join(HIER, 'vorlagen'); _K = {}; HAARTON = dict(dunk=(.130, .100, .082), blond=(.50, .385, .235), rot=(.42, .22, .11), grau=(.44, .42, .39))
BILDER = dict(a=('gesicht_a', 'gesicht_a_profil', 'gesicht_a_hinten'), b=('gesicht_b',)); GRUND = dict(a='breit', b='f_jung'); NARBE = dict(b=([],), a=([(697, 601, 20), (716, 594, 9), (680, 603, 9)], [(399, 603, 19), (410, 585, 9), (335, 546, 12)], []))
SPENDER = [None, 'hager', 'rund', 'alt', 'kantig', 'schmal', 'wuchtig', 'jung', 'kraeftig', 'greis']   # Formen für die Vielfalt
# Menschen aller Völker (29.12.): je ein Bild von vorn (FLUX auf Moritz' PC, erfundene Personen), Netz mit kopf3d/foto_kopf.py angepasst.
# Name: (Grundnetz, Rasse, eigener Bart 0..1, Haarton, Alter)
P_ = dict(m_germ_jung=('jung', 'eu', .45, 'blond', .15), m_kelt_rot=('breit', 'eu', .95, 'rot', .35), m_nord_alt=('alt', 'eu', .9, 'grau', .9), m_ital_alt=('alt', 'eu', .2, 'grau', .7), m_iber=('kantig', 'eu', .5, 'dunk', .3),
    m_griech=('kraeftig', 'eu', 1., 'dunk', .45), m_berber=('schmal', 'eu', .85, 'dunk', .35), m_arab=('breit', 'eu', .9, 'dunk', .3), m_pers=('kantig', 'eu', .7, 'dunk', .6), m_ind=('breit', 'eu', .7, 'dunk', .55),
    m_westafr=('af', 'af', .2, 'dunk', .15), m_nub=('af', 'af', .2, 'dunk', .2), m_habescha=('af', 'af', .5, 'dunk', .35), m_han=('as', 'as', .1, 'dunk', .3), m_kor=('as', 'as', .1, 'dunk', .1), m_jap_alt=('as', 'as', .5, 'grau', .85), m_mongol=('as', 'as', .6, 'grau', .7),
    m_meso=('schmal', 'as', .1, 'dunk', .3), m_and=('hager', 'as', .1, 'grau', .7), m_prae=('alt', 'as', .1, 'dunk', .8), f_med=('f_jung', 'eu', 0, 'dunk', .2), f_nord=('f_jung', 'eu', 0, 'blond', .15), f_afr=('f_jung', 'af', 0, 'dunk', .2), a=('breit', 'eu', .5, 'dunk', .35))
for x_ in P_:
    if x_ not in BILDER: z_ = np.load(os.path.join(V, f'kopf_{x_}.npz')); BILDER[x_] = (x_,); NARBE[x_] = ([(357, 735, 55), (372, 800, 45)] if x_ == 'f_med' else [],); GRUND[x_] = 'f_jung' if x_[0] == 'f' else 'breit'; GP_NEU = tuple(tuple(q) for q in z_['GP']); globals().setdefault('_GPN', {})[x_] = GP_NEU
_MITTEL = ('m_iber', 'm_ital_alt', 'a', 'm_griech'); _NORD = ('m_germ_jung', 'm_kelt_rot', 'a', 'm_nord_alt'); _EURO = ('a', 'm_germ_jung', 'm_iber', 'm_nord_alt', 'm_ital_alt', 'm_kelt_rot')
VOLK = [('A7_machimoi', ('m_berber', 'm_habescha', 'm_arab')), ('A1_', ('m_iber', 'm_ital_alt', 'a')), ('F_rom F_spaet R1_ A4_', _MITTEL), ('A2_heilige A2_libysch A2_beduine A2_numid', ('m_berber', 'm_arab', 'm_iber')), ('A3_', ('m_iber', 'a', 'm_berber')), ('A6_ F_kelt F_frueh M1_', _NORD), ('A7_ F_hell A2_heiligeschar G0_ G2_', ('m_griech', 'm_iber', 'a', 'm_ital_alt')),
    ('A9_', ('m_kelt_rot', 'm_pers', 'm_griech')), ('A8_aksum', ('m_habescha', 'm_nub')), ('A8_', ('m_nub', 'm_habescha')), ('M3_ar M3_mamluk F_orient M4_tuareg', ('m_arab', 'm_berber', 'm_pers')), ('M3_st S2_so S2_viet S2_kris', None), ('M3_skut M3_them M3_tox M3_kata', ('m_griech', 'm_iber', 'm_arab', 'a')), ('M3_naph', ('m_arab', 'm_pers')),
    ('N1_kizil N1_sipahi N1_janit N2_bey N2_nizam', ('m_pers', 'm_arab', 'm_berber')), ('S1_ N2_sepoy F_ind', ('m_ind', 'm_pers')), ('M4_af F_afr', ('m_westafr', 'm_nub', 'm_habescha')), ('O1_kr F_kr', ('m_kor', 'm_han')), ('O1_jp O1_ashi', ('m_jap_alt', 'm_kor')), ('O1_ N1_as F_ost F_qing G6_', ('m_han', 'm_mongol', 'm_kor')),
    ('U1_az F_nz', ('m_meso',)), ('U1_in F_so', ('m_and', 'm_meso')), ('U1_pl', ('m_prae', 'm_meso')), ('N2_guerilla N1_rodela M2_almog', ('m_iber', 'a', 'm_ital_alt')), ('N1_strel N1_kosak N1_flueg N1_karolin', ('m_nord_alt', 'm_germ_jung', 'm_kelt_rot')), ('', _EURO)]
VOLK = [(k.split() or [''], v) for k, v in VOLK]; STEPPE = dict(M3_st=('m_mongol', 'm_kor', 'm_han'), S2_so=('m_westafr', 'm_nub') , S2_viet=('m_han', 'm_kor'), S2_kris=('m_han', 'm_meso'))
def farbton(h):
    """Haarfarbe -> grobe Gruppe"""
    if h is None: return None
    r, g, b = h; m = (r + g + b) / 3; return 'grau' if m > .30 and r - b < .14 else 'rot' if r > .30 and g < .24 else 'blond' if m > .24 else 'dunk'
def mensch(kit, look=0, haarf=None, bart=None):
    """welcher Mensch steckt in dieser Figur (Look 0 = Grundfigur): passend zu Volk, Haarfarbe und Bart, sonst reihum"""
    L_ = next(v or next(w for k, w in STEPPE.items() if kit.startswith(k)) for ks, v in VOLK if any(kit.startswith(k) for k in ks)); i = sum(ord(c) * (j + 1) for j, c in enumerate(kit)); L_ = L_[i % len(L_):] + L_[:i % len(L_)]
    if not look: return L_[0]
    j = {2: 1, 4: 2, 6: 1, 10: 1, 8: 3, 12: 2}.get(int(look), int(look)); L_ = L_[j % len(L_):] + L_[:j % len(L_)]; f_ = farbton(haarf)
    return min(L_, key=lambda x: 1.5 * (f_ is not None and P_[x][3] != f_ and not {P_[x][3], f_} <= {'grau', 'dunk'}) + (0 if bart is None else abs(P_[x][2] - bart)) * .8 + (x == L_[-1] and len(L_) > 1) * .35)
def wahl(kit, look=0):
    i = sum(ord(c) * (j + 3) for j, c in enumerate(kit)); return SPENDER[(i + look * 3) % len(SPENDER)], .55 + .35 * ((i * 7 + look * 5) % 10) / 10
GP = dict(b=((.0282, -.1303, 1.6261), (0., -.1522, 1.564), (0., -.1612, 1.5957)), a=((.0295, -.1438, 1.6316), (0., -.159, 1.5603), (0., -.1753, 1.5904)))   # Auge, Mund, Nase im Raum der Vorlage (aus dem Netz gemessen)
HALS = dict(b=(.78, .60, .50), a=(.693, .490, .385)); GP.update(_GPN); HALS.update({x: tuple(np.load(os.path.join(V, f'kopf_{x}.npz'))['HALS'] * .93) for x in _GPN}); HELL = {x: .53 / float(np.dot(HALS[x], (.3, .59, .11))) for x in HALS}; HELL['a'] = HELL['b'] = 1.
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
def _maske(I, b=''):
    m_ = os.path.join(V, b + '_m.png')
    if b and os.path.exists(m_): return cv2.imread(m_, 0) > 0
    g = np.median(np.r_[I[:60].reshape(-1, 3), I[:300, :60].reshape(-1, 3)], 0); d = np.abs(cv2.GaussianBlur(I, (0, 0), 2).astype('f4') - g).max(2); m = (d > 22).astype('u1')
    m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((25, 25))), cv2.MORPH_OPEN, np.ones((13, 13))); f = np.pad(m, 1); cv2.floodFill(f, np.zeros((f.shape[0] + 2, f.shape[1] + 2), 'u1'), (0, 0), 2); return f[1:-1, 1:-1] != 2
def _hol(I, uv):
    n = len(uv); k = -(-n // 8192) * 8192; q = np.zeros((k, 2), 'f4'); q[:n] = uv; q = q.reshape(-1, 8192, 2); r = cv2.remap(I.astype('f4'), q[..., 0], q[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); return r.reshape(k, *r.shape[2:])[:n]
def _entlichten(G, zb, M, ma, st=.85):
    """Licht des Bildes herausrechnen: Helligkeit der Haut als Kugelfunktion 2. Grades der Oberflächenrichtung schätzen und abziehen"""
    ok = (zb < 8) & M; z = np.where(ok, zb, np.median(zb[ok])).astype('f4'); w = cv2.GaussianBlur(ok.astype('f4'), (0, 0), 5) + 1e-3; z = cv2.GaussianBlur(z * ok, (0, 0), 5) / w; gy, gx = np.gradient(z * ma); n = np.dstack([-gx, -gy, np.ones_like(gx)]); n /= np.linalg.norm(n, axis=2, keepdims=True); X, Y, Z = n[..., 0], n[..., 1], n[..., 2]
    B = np.dstack([np.ones_like(X), X, Y, Z, X * Y, X * Z, Y * Z, X * X - Y * Y, 3 * Z * Z - 1]); Li = np.log(np.maximum(G @ np.array([.3, .59, .11], 'f4'), .02)); k = ok & (Z > .35); k[::1, :] &= (np.add.outer(np.arange(k.shape[0]), np.arange(k.shape[1])) % 5 == 0); A, y = B[k], Li[k]; g = y > np.quantile(y, .30)
    for _ in range(12): c = np.linalg.lstsq(np.vstack([A[g], np.eye(9) * 12 * (np.arange(9) > 0)[:, None]]), np.r_[y[g], np.zeros(9)], rcond=None)[0]; q = y - A @ c; g = (q > -.22) & (q < .30)
    f = B @ c; f0 = np.median(f[k][g]); f = cv2.GaussianBlur(np.where(ok, f, f0).astype('f4'), (0, 0), 6); return np.clip(G * np.exp(-st * np.clip(f - f0, -.9, .6))[..., None], 0, 1).astype('f4')
class Kopf:
    def __init__(s, x):
        d = np.load(os.path.join(V, f'kopf_{x}.npz')); s.x, s.P, s.J, s.cam = x, d['P'].astype('f8'), d['J'], []; s.G = tuple(np.array(q) for q in GP[x])
        for n, b in enumerate(BILDER[x]):
            I = cv2.imread(os.path.join(V, b + '.jpg'))[..., ::-1].copy(); M = _maske(I, b); nm = np.zeros(I.shape[:2], 'u1')
            for q in NARBE[x][n]: cv2.circle(nm, q[:2], q[2], 255, -1)
            if nm.any(): I = cv2.inpaint(I, nm, 5, cv2.INPAINT_TELEA)
            I = I.astype('f4') / 255; Li = I @ np.array([.3, .59, .11], 'f4'); weit = cv2.GaussianBlur(Li, (0, 0), 26); u = np.clip(Li - weit * 1.05, 0, None); h = cv2.GaussianBlur(np.clip(Li - .42, 0, .2) / .2, (0, 0), 2)
            G = I * (1 - .62 * u * h / np.maximum(Li, .05))[..., None]; m = cv2.erode(M.astype('u1'), np.ones((5, 5)), iterations=3 if n == 1 else 2).astype(bool); ix = edt(~m, return_distances=False, return_indices=True); G = G[ix[0], ix[1]]
            rd = np.clip(cv2.distanceTransform(m.astype('u1'), cv2.DIST_L2, 5) / 14, .04, 1); A, R, o, ma, ur = (d[k][n] for k in ('A', 'R', 'o', 'm', 'ur')); uv = lambda P, A=A, o=o, ma=ma, ur=ur: o + ((P - ur) @ A.T) * ma; ti = lambda P, R=R, ur=ur: ((P - ur) @ R.T)[:, 1]
            zb = _raster(uv(s.P), ti(s.P), d['F']); G = _entlichten(G, zb, M, float(ma)) if x in P_ and x != 'a' else G
            if x in P_ and x != 'a':      # Glanzstellen sind blass: dort den Hautton der Umgebung einsetzen (nicht an Augen, grauem Bart und Haar)
                yy, xx = np.mgrid[0:1024, 0:1024]; px = lambda *v: uv(np.array([v], 'f8'))[0]; e_, mu_, ns_ = s.G; Lg = np.maximum(G @ np.array([.3, .59, .11], 'f4'), .02)[..., None]; rb = G[..., 0] / np.maximum(G[..., 2], .02); d_ = np.full((1024, 1024), 9.)
                for g_ in (-1, 1): c_ = px(g_ * e_[0], e_[1], e_[2]); d_ = np.minimum(d_, np.hypot((xx - c_[0]) / 1.5, yy - c_[1]) / float(ma))
                o_, u_ = px(0, 0, e_[2] + .055)[1], px(0, 0, ns_[2] - .008)[1]; re = (zb < 8) & M & (yy > o_) & ((yy < u_) if P_[x][2] >= .4 or P_[x][3] == 'grau' else (yy < 1024)) & (d_ > .012); q_ = re & (Lg[..., 0] > np.quantile(Lg[re], .35)); zi = np.quantile(rb[q_], .72); hc_ = G[q_] / Lg[q_]; hc_ = np.median(hc_[np.abs(rb[q_] - zi) < .12], 0)
                we = np.clip((zi - rb) / (.30 * zi), 0, 1) * np.clip((Lg[..., 0] / np.median(Lg[q_]) - .62) / .2, 0, 1) * cv2.GaussianBlur((re & (d_ > .015)).astype('f4'), (0, 0), 7); we = cv2.GaussianBlur(we.astype('f4'), (0, 0), 4)[..., None] * .9; G = np.clip(G * (1 - we) + hc_ * Lg * we, 0, 1).astype('f4')
                # Hautton: Wangen unter den Augen, nach dem Herausrechnen des Lichts
                e_ = s.G[0]; q_ = uv(np.array([[g_ * e_[0] * 1.12, e_[1], e_[2] - .030] for g_ in (-1, 1)])).astype(int); h_ = np.vstack([G[j - 13:j + 13, i - 13:i + 13].reshape(-1, 3) for i, j in q_]); hm = h_.mean(1); HALS[x] = tuple(np.median(h_[(hm > np.quantile(hm, .15)) & (hm < np.quantile(hm, .8))], 0) * .95); HELL[x] = .53 / float(np.dot(HALS[x], (.3, .59, .11))); q_ = uv(np.array([[g_ * .046, e_[1], s.G[1][2] - .014] for g_ in (-1, 1)])).astype(int); s.bartf = np.median(np.vstack([G[j - 12:j + 12, i - 12:i + 12].reshape(-1, 3) for i, j in q_]), 0)
            Lg = G @ np.array([.3, .59, .11], 'f4'); s.cam.append((uv, ti, R, np.dstack([G, Lg - cv2.GaussianBlur(Lg, (0, 0), 3.2)]).astype('f4'), zb, rd))
    def farbe(s, p, n):
        """p im Raum der Vorlage -> Farbe (sRGB), Feinstruktur"""
        C = np.zeros((len(p), 4)); W = np.full(len(p), 1e-9)
        for k, (UV, TI, R, G, z, rd) in enumerate(s.cam):
            for sg in ((1,) if k != 1 else (1, -1)):
                q = p * [sg, 1, 1]; nn = n * [sg, 1, 1]; uv = UV(q); v = -(nn @ R.T)[:, 1]; si = np.clip((_hol(z, uv) + .007 - TI(q)) / .003, 0, 1); r = _hol(rd, uv)
                w = np.clip(v, 0, 1) ** (4 if k else 2.6 if s.x in P_ and s.x != 'a' else 5) * si * r + (.02 * np.clip(v + .15, 0, 1) * si * r if k else 0)
                if k == 0: w = w * 2.2
                if k == 0 and s.x in P_ and s.x != 'a': w = w * (1 - .97 * ss(*((.0555, .0585) if s.x[0] == 'f' else (.0590, .0625)), np.abs(q[:, 0])) * ss(s.G[0][2] - .056, s.G[0][2] - .044, q[:, 2]) * ss(s.G[0][2] + .030, s.G[0][2] + .018, q[:, 2]) * ss(-.043, -.050, q[:, 1]))      # Ohr aus dem Bild nicht auf die Schläfe legen
                if k == 1: w = w * np.clip(q[:, 0] / .02, 0, 1) * np.where(uv[:, 0] < 300, .25, 1)
                C += _hol(G, uv) * w[:, None]; W += w
        c = C / W[:, None]; leer = np.clip(1 - W / .012, 0, 1)
        if len(s.cam) == 1:   # nur ein Bild: Haar an den Seiten und hinten aus dem Haarmuster, sonst Hautton
            gl = np.clip((p[:, 2] - 1.600 + .30 * np.minimum(p[:, 1] + .035, 0) + .5 * np.maximum(p[:, 1] - .01, 0)) / .010, 0, 1) * np.clip((p[:, 1] + .088 + .9 * np.maximum(p[:, 2] - 1.66, 0)) / .012, 0, 1); r_, st = _haarmuster(p * [1, 1, .55]); hc = np.array(HAARTON[P_[s.x][3]] if s.x in P_ else (.150, .108, .085)) * np.clip(r_, .5, 1.8) ** .45
            e_ = s.G[0]; bz = 0 * gl
            if s.x in P_ and P_[s.x][2] >= .7 and s.x not in ('m_ind', 'm_pers'): bz = ss(e_[2] - .008, e_[2] - .030, p[:, 2] - .25 * np.minimum(p[:, 1] + .03, 0)) * ss(-.036, -.054, p[:, 1]) * ss(1.508, 1.522, p[:, 2] - .45 * np.maximum(p[:, 1] + .085, 0)); # Backenbart bis vor das Ohr, Farbe aus dem Bild
            f = hc * gl[:, None] + np.array(HALS[s.x]) * .97 * (1 - gl[:, None]); f = f * (1 - .9 * bz[:, None]) + getattr(s, 'bartf', np.zeros(3)) * np.clip(r_, .6, 1.5) ** .5 * .9 * bz[:, None]; w_ = np.clip(1 - W / .10, 0, 1) ** 1.5; c = c * (1 - w_[:, None]) + np.c_[f, st * .4 * gl] * w_[:, None]
        elif (leer > 0).any():   # nirgends sichtbar: Oberkopf, hinter dem Ohr, unter dem Kinn
            uv = s.cam[2][0](p); ob = np.clip((p[:, 2] - 1.66) / .02, 0, 1)[:, None]; h = _hol(s.cam[2][3], np.c_[512 + (uv[:, 0] - 512) * .8, np.clip(uv[:, 1] + 40 + (p[:, 1] + .02) * 900, 130, 430)])
            hh = (np.clip((p[:, 2] - 1.585) / .03, 0, 1) * np.clip((p[:, 1] + .055) / .02, 0, 1))[:, None]; u = np.array([*HALS[s.x], 0]) * np.array([.93, .90, .88, 0]) * (1 - hh) + np.array([.20, .155, .13, 0]) * hh
            c = c * (1 - leer[:, None]) + (h * ob + u * (1 - ob)) * leer[:, None]
        return np.clip(c[:, :3], 0, 1), c[:, 3]
def kopf(x):
    if x not in _K: _K[x] = Kopf(x)
    return _K[x]
def _feld(x, ordner, spender, staerke, augen=False):
    """Formfeld: Unterschied eines MakeHuman-Kopfes zum Ausgangskopf 'breit' (gleiches Netz), am Kopfgelenk ausgerichtet. Augen bleiben auf Wunsch stehen."""
    k = kopf(x)
    if not spender: return np.zeros_like(k.P)
    a = np.load(os.path.join(ordner, f'koerper_k_{GRUND[x]}.npz')); b = np.load(os.path.join(ordner, f'koerper_{spender}.npz' if spender in ('af_reif', 'as_reif') else f'koerper_k_{spender}.npz')); d = (b['P'] - b['J'][s_kopf_ix(ordner)]) - (a['P'] - a['J'][s_kopf_ix(ordner)])
    d = d * staerke * np.clip((k.P[:, 2] - 1.44) / .06, 0, 1)[:, None]
    if augen:
        e = kopf(x).G[0]; q = np.c_[np.abs(k.P[:, 0]), k.P[:, 1:]] - e; d = d * (1 - np.exp(-(np.linalg.norm(q, axis=1) / .024) ** 4))[:, None]
    return d
def s_kopf_ix(ordner):
    global _HX
    if '_HX' not in globals(): _HX = list(np.load(os.path.join(ordner, 'koerper_eu.npz'))['bones']).index('Head')
    return _HX
def feld(x, ordner, kit, look=0, augen=False, rasse='eu'):
    a, w = wahl(kit, look)
    if x not in 'ab': w *= .55      # eigener Mensch: nur noch leicht abwandeln
    if rasse != 'eu' and P_.get(x, (0, 'eu'))[1] == 'eu' and x in 'ab': return _feld(x, ordner, rasse + '_reif', .95, augen) + _feld(x, ordner, a, w * .45, augen)
    return _feld(x, ordner, a, w, augen)
def lege(x, ordner, name, spender=None, staerke=.7, D=None):
    """Grundnetz für figur.Figur(kopfn=name) bereitstellen, wahlweise mit abgewandelter Kopfform"""
    k = kopf(x); np.savez_compressed(os.path.join(ordner, f'koerper_k_{name}.npz'), P=k.P + (_feld(x, ordner, spender, staerke) if D is None else D), J=k.J)
class _Rueck:
    """Punkt auf der Figur -> Punkt auf dem Fotokopf (damit das Bild den Gesichtszügen folgt)"""
    def __init__(s, x, T, D): from scipy.spatial import cKDTree; k = kopf(x); q = k.P[:, 2] > 1.40; s.t = cKDTree(k.P[q] + D[q]); s.D = D[q]; s.T = T; s.null = not np.abs(D).any()
    def feld(s, q, k=6): d, i = s.t.query(q, k=k); w = 1 / np.maximum(d, 1e-4) ** 2; w /= w.sum(1, keepdims=True); return (s.D[i] * w[..., None]).sum(1)
    def __call__(s, p): q = p - s.T; return q if s.null else q - s.feld(q)
class _Ruecka(_Rueck):
    """wie _Rueck, aber für den Kopf eines anderen Menschen auf derselben Figur: Punkte Q -> Weg D"""
    def __init__(s, Q, D, T): from scipy.spatial import cKDTree; q = Q[:, 2] > 1.40; s.t = cKDTree(Q[q]); s.D = D[q]; s.T = T; s.null = False
def anderer(f, u, t, k, m):
    """Look m bekommt den Kopf eines anderen Menschen (eigenes Netz und eigenes Bild); Augen und Scheitel bleiben, damit Augäpfel und Helme sitzen"""
    x = f.kopf3; y = mensch(f.kit, m, k['haarf'], k['bart']); kx, ky = kopf(x), kopf(y); T0 = f.d['J'][s_kopf(f)] - kx.J[s_kopf(f)]; Q = kx.P + f.feld3; Y = ky.P + feld(y, f.ordner, f.kit, int(m), augen=True, rasse=f.rasse)
    e = kx.G[0] - ky.G[0]; ex = np.exp(-(np.linalg.norm(np.c_[np.abs(kx.P[:, 0]), kx.P[:, 1:]] - kx.G[0], axis=1) / .024) ** 4); oben = ss(1.650, 1.688, Q[:, 2]); D = (Y + [0, e[1], e[2]] - Q) * ((1 - ex) * (1 - .85 * oben) * ss(1.44, 1.50, Q[:, 2]))[:, None]
    im = np.argsort(np.linalg.norm(kx.P - kx.G[1], axis=1))[:12]; D = D - D[im].mean(0) * np.exp(-(np.linalg.norm(Q - Q[im].mean(0), axis=1) / .030) ** 2)[:, None]      # Mund bleibt, wo die Zähne sitzen
    R = _Ruecka(Q, D, T0); ko = lambda P: P + R.feld(P - T0); Dy = Q + D - ky.P
    u['mal'] = maler(y, f, L.HAUT[k['ton']], feld=Dy, bart=k['bart'], haarf=k['haarf'], alter=k['alter'] if x == y else min(k['alter'], .5), info=(inf_ := {})); inf_['t'] = u; u['ges'] = mimikgewicht(y, f, Dy); u['h'], u['l'] = (ko(u['h'][0]), u['h'][1]), (ko(u['l'][0]), u['l'][1]); u['d'] = t['d']; f.teile.append(u)
_WEICH = {}
def _haarbild():
    """Haar vom Hinterkopf, auf Texelgröße der Figuren (rund 5 mm) geglättet: Strähnen statt Punkterauschen"""
    if 'g' not in _WEICH: G = kopf('a').cam[2][3]; g = cv2.GaussianBlur(G, (0, 0), 7); g[..., 3] = (g[..., :3] - cv2.GaussianBlur(G[..., :3], (0, 0), 26)).mean(-1); _WEICH['g'] = g
    return _WEICH['g']
def _haarmuster(q, dichte=5200.):
    """echtes kurzes Haar aus dem Bild des Hinterkopfs, gespiegelt gekachelt: (Farbe relativ zum Haarton, Struktur)"""
    G = _haarbild(); sp = lambda u, n: np.abs((u % (2 * n)) - n); th = np.arctan2(q[:, 0], -(q[:, 1] + .01)) * .085
    c = _hol(G, np.c_[430 + sp(th * dichte, 150), 470 + sp(-q[:, 2] * dichte, 110)]); return c[:, :3] / np.array([.215, .165, .135]), c[:, 3]
def maler(x, f, ton, auge=False, feld=None, bart=None, haarf=None, alter=.35, stoppel=None, info=None):
    """bart 0..1 (ab .75 Vollbart), haarf Haarfarbe sRGB, alter 0..1"""
    k = kopf(x); T = f.d['J'][s_kopf(f)] - k.J[s_kopf(f)]; H = np.array(HALS[x]); ton = np.array(ton, 'f8'); Z = _Rueck(x, T, np.zeros_like(k.P) if feld is None else feld); e, mu, ns = k.G
    def mal(p, n):
        q = Z(p); c, h = k.farbe(q, n); L_ = c.mean(1) * HELL[x]; tief = np.maximum(ss(1.505, 1.465, q[:, 2]), ss(1.535, 1.495, q[:, 2]) * ss(-.02, .02, q[:, 1]))
        if auge: c = np.clip(c * (ton / H) ** .4, 0, 1) * (1 - .20 * ss(e[2] + .001, e[2] + .006, q[:, 2]))[:, None]; return L.M(len(p), c, 0, .16)
        ax, y, z = np.abs(q[:, 0]), q[:, 1], q[:, 2]; haar = np.maximum(ss(.40, .24, L_) if x in 'ab' else ss(.36, .22, L_), (ss(.52, .36, L_) if x in 'ab' else ss(.42, .28, L_)) * ss(.052, .060, ax) * ss(e[2] - .004, e[2] + .012, z)) * (1 - ss(e[2] - .006, e[2] - .030, z) * ss(.030, .005, y)); r = .58 + .08 * haar; hh = h * .0030 * (1 + haar)
        lippe = np.exp(-((ax / .026) ** 4 + ((z - mu[2]) / .0085) ** 4)) * (y < mu[1] + .02); lo = np.exp(-((ax / .030) ** 4 + ((z - mu[2]) / .012) ** 4)) * (y < mu[1] + .03)
        haut = c * (1 - tief[:, None]) + H * (.95 + .1 * L.fbm(p, 20, 3, 3))[:, None] * tief[:, None]
        if haarf is not None: m = haar * (1 - lo) * ((np.abs(z - e[2]) > .012) | (ax > .062) | (y > e[1] + .06)); ko_ = .45 + .4 * (1 - np.mean(haarf)); haut = haut * (1 - m[:, None]) + np.clip(np.array(haarf) * (.98 - .25 * np.mean(haarf)) * np.minimum((np.clip(L_, .03, .5) / .145) ** ko_, 1.75)[:, None] * (.93 + .5 * (L.fbm(np.stack([q[:, 0] * 2.2, q[:, 1] * 2.2, z * .5], 1), 260, 2, 6) - .36))[:, None], 0, .95) * m[:, None]
        c = np.clip(haut * ((ton / H)[None] * (1 - haar[:, None] * .6) + haar[:, None] * .6), 0, 1)
        # Alter: tiefere Falten, fleckiger, blasser
        if alter > .5:
            a = (alter - .5) / .5; fz = z - e[2]; dl = np.zeros(len(p)); vorn = y < -.02
            for i, zf in enumerate((.034, .043, .052)): dl += np.exp(-((fz - zf - .0020 * np.sin(ax * 95 + i)) / .0013) ** 2) * ss(.050, .030, ax) * vorn * .6
            for an in (-.35, 0., .35): dl += np.exp(-((fz - (ax - .046) * an) / .0011) ** 2) * ss(.043, .048, ax) * ss(.066, .055, ax) * vorn * .8
            nl = .019 + (ns[2] - z) * .50; dl += np.exp(-((ax - nl) / .0028) ** 2) * ss(ns[2] + .006, ns[2] - .004, z) * ss(mu[2] - .006, mu[2] + .006, z) * vorn * .8
            dl += np.exp(-((fz + .014 + (ax - e[0]) ** 2 * 14) / .0018) ** 2) * ss(.012, .020, ax) * ss(.052, .042, ax) * vorn * .6
            dl = np.clip(dl, 0, 1) * a; c = c * (1 - .30 * dl)[:, None]; hh = hh - dl * .0010; fl = L.fbm(p, 60, 3, 41); c = c * (1 - .16 * a * ss(.55, .75, fl) * (1 - haar))[:, None]; g = c.mean(1)[:, None]; c = g + (c - g) * (1 - .15 * a)
        # Bart
        ei = P_[x][2] if x in P_ and x != 'a' else 0; b = .5 if bart is None or ei >= .7 or (ei >= .4 and bart < .55) or x[0] == 'f' else bart; hf_ = np.array(haarf if haarf is not None else (.17, .125, .10))
        zone = np.clip(np.maximum(np.maximum(ss(mu[2] + .010, mu[2] - .012, z + .25 * np.maximum(ax - .030, 0) - np.clip((b - .55) / .3, 0, 1) * 1.7 * np.maximum(ax - .040, 0)), np.clip((b - .55) / .3, 0, 1) * np.exp(-((ax - .0325) / .0062) ** 4) * ss(mu[2] + .013, mu[2] + .004, z)) * ss(-.004, -.026, y), np.exp(-((ax / .030) ** 6 + ((z - mu[2] - .0150) / .0070) ** 4)) * (y < mu[1] + .02)), 0, 1)
        zone = np.maximum(zone, ss(-.004, -.014, y) * ss(-.050, -.036, y) * ss(e[2] + .002, e[2] - .012, z) * ss(mu[2] - .012, mu[2], z) * (ax > .045)) * (1 - lippe) * ss(-.004, .012, z - 1.508 - .40 * np.maximum(ax - .028, 0) - .30 * np.maximum(y + .085, 0)) * (z < e[2] + .004)
        if b < .35: w = zone * (1 - b / .35) * .55; gl = H * (ton / H) * .97; c = c * (1 - w[:, None]) + (c * .35 + gl * .65) * w[:, None]; hh = hh * (1 - .6 * w)      # rasiert
        elif b > .55:
            rel, st = _haarmuster(q); rel = np.clip(rel, .35, 2.0) ** (.35 + .45 * (1 - np.mean(hf_))); v = np.clip((b - .55) / .35, 0, 1); rand = np.clip(zone * 1.6 + (L.fbm(q, 260, 2, 9) - .5) * 1.3 * (zone > .02) - .35, 0, 1); w = rand * (.35 + .62 * v)
            c = c * (1 - w[:, None]) + np.clip(hf_ * np.clip(rel, .35, 2.2) * 1.02, 0, .95) * w[:, None]; hh = hh * (1 - w) + (st * .0020 + .0004) * w; r = r + (.66 - r) * w
        sf = [f_ for mk, f_ in getattr(f, 'schnauz', []) if info is not None and 't' in info and mk & info['t']['var']]
        if sf and ei < .6:   # Schnurrbart: voll über der Lippe, hängende Enden neben dem Mund
            rel, st = _haarmuster(q * [1.4, 1, .8]); zb = mu[2] + .0125 - .55 * np.maximum(ax - .016, 0) - 9. * np.maximum(ax - .026, 0) ** 1.6; w = np.exp(-(np.abs(z - zb) / (.0072 - .05 * np.maximum(ax - .02, 0))) ** 3.) * ss(.041, .034, ax) * (y < mu[1] + .035) + ss(.0050, .0015, np.abs(ax - .0335)) * ss(mu[2] - .034, mu[2] - .022, z) * ss(mu[2] + .006, mu[2] - .004, z) * (y < mu[1] + .045)
            w = np.clip(w * 1.5 + (L.fbm(q, 300, 2, 5) - .5) * .9 * (w > .03) - .2, 0, 1) * .96; c = c * (1 - w[:, None]) + np.clip(np.array(hf_ if b > .55 else sf[-1]) * 1.05 * np.clip(rel, .3, 2.2) ** .7, 0, .95) * w[:, None]; hh = hh * (1 - w) + (.0011 + st * .0022) * w; r = r + (.66 - r) * w
        ti = tiefer(k, q); inn = ss(.0050, .0080, ti) * (ax < .034) * (z > mu[2] - .031 + .45 * np.maximum(ax - .024, 0) + .16 * np.maximum(y - mu[1] - .035, 0)) * (z < mu[2] + .034) * (y > mu[1] + .004) * (y < mu[1] + .105)      # Mundraum mit oberer Zahnreihe
        c = c * (1 - inn[:, None]) + np.array([.17, .050, .040]) * inn[:, None]
        return L.M(len(p), np.clip(c, 0, 1), hh * (1 - inn), np.clip(r, .3, 1))
    return mal
def bartvolumen(x, q, b):
    """Vollbart steht wenige Millimeter ab: Weg entlang der Normale"""
    e, mu, ns = kopf(x).G; ax, y, z = np.abs(q[:, 0]), q[:, 1], q[:, 2]; w = ss(mu[2] + .004, mu[2] - .024, z) * ss(-.030, -.058, y) * ss(1.497, 1.515, z) * (1 - np.exp(-((ax / .027) ** 4 + ((z - mu[2]) / .010) ** 4)))
    return w * .0075 * np.clip((b - .75) / .25, 0, 1)
def s_kopf(f): return list(f.d['bones']).index('Head')
def haarmal(farbe):
    """Kopfhaar mit echter Haarstruktur, Strähnen fallen vom Wirbel nach unten"""
    fa = np.array(farbe) * max(1., .150 / float(np.dot(farbe, (.3, .59, .11)))); ko = .55 + .5 * (1 - fa.mean())
    def mal(p, n):
        q = p - np.array([0, -.03, 1.66]); th = np.arctan2(q[:, 0], -q[:, 1]); el = np.arctan2(q[:, 2], np.hypot(q[:, 0], q[:, 1])); lauf = .10 * (np.pi / 2 - el); fl = L.fbm(np.stack([th * .1, lauf, 0 * th], 1), 16, 2, 7) - .5
        sp = lambda u, k: np.abs((u % (2 * k)) - k); c = _hol(_haarbild(), np.c_[440 + sp(th * 430 + fl * 60, 140), 480 + sp(lauf * 2600, 100)]); rel = np.clip(c[:, :3] / np.array([.215, .165, .135]), .45, 1.9) ** (ko * .75)
        s_ = L.fbm(np.stack([th * .55 + fl * .16, lauf * .45, 0 * th], 1), 42, 2, 3) - .5; g = .95 + .34 * s_; return L.M(len(p), np.clip(fa * rel * g[:, None], 0, 1), c[:, 3] * .0007 + s_ * .00022, .66)
    return mal
def mimikgewicht(x, f, feld=None):
    """je Ecke (Kiefer, Oberlid, Braue) 0..1 für die Mimik im Schlachtkern (005: MIMIK)"""
    k = kopf(x); T = f.d['J'][s_kopf(f)] - k.J[s_kopf(f)]; Z = _Rueck(x, T, np.zeros_like(k.P) if feld is None else feld); e, mu, ns = k.G
    def g(P, N):
        q = Z(P); ax, y, z = np.abs(q[:, 0]), q[:, 1], q[:, 2]; innen = tiefer(k, q) > .004
        naht = mu[2] - .0002 + .33 * np.maximum(y - mu[1] - .012, 0) * ss(.024, .034, ax); br = .0004 + .013 * ss(.022, .040, ax); d = z - naht
        kie = ss(br, -br, d); eng = (np.abs(d) < .0024) & (ax < .029); kie = np.where(eng, (N[:, 2] > -.05) * 1., kie)
        kie = np.where(innen & (ax < .032) & (np.abs(z - mu[2]) < .022), (z < mu[2]) * 1., kie)
        rund = 1 - .82 * np.clip(ax / .0285, 0, 1) ** 2.6 * ss(.026, .006, np.abs(z - mu[2])) * ss(mu[1] + .075, mu[1] + .030, y); kie = kie * rund      # Mundwinkel bleiben stehen: ovaler Mund
        kie = kie * ss(1.478, 1.512, z + .35 * np.maximum(-.075 - y, 0)) * ss(.035, -.010, y)
        dx = ax - e[0]; vorn = (y < e[1] + .020); pr = np.sqrt(np.clip(1 - (dx / .0172) ** 2, 0, 1)); rd, un, fa = e[2] + .0046 * pr, e[2] - .0052 * pr, e[2] + .0135      # Lidrand, Unterlid, Lidfalte
        li = np.where(z > e[2] - .0010, np.clip((fa - z) / (fa - rd), 0, 1) * (rd - un) / .0105, 0) * vorn * ss(0, .25, pr)
        bra = np.exp(-(((ax - .024) / .017) ** 2 + ((z - e[2] - .0165) / .0085) ** 2)) * vorn
        return np.stack([kie, li, bra], 1).clip(0, 1)
    return g
def tiefer(k, q):
    UV, TI, R, G, z, rd = k.cam[0]; uv = UV(q); d = TI(q) - _hol(np.where(z > 8, 9., z), uv); return np.where(np.abs(d) < 1, d, 0)
def zaehne(f, x, feld):
    """obere und untere Zahnreihe hinter den Lippen, nur beim Schreien zu sehen"""
    import netz as N
    k = kopf(x); T = f.d['J'][s_kopf(f)] - k.J[s_kopf(f)]; e, mu, ns = k.G; R = _Rueck(x, T, np.zeros_like(k.P)); R.D = feld[k.P[:, 2] > 1.40]
    def reihe(z0, z1, tiefe, breit, nu):
        t = np.linspace(-1, 1, nu); X = np.stack([np.stack([t * breit, mu[1] + tiefe + .017 * t ** 2, np.full(nu, z)], 1) for z in (z0, z1)]); P, F = N.gitter(X); P = P + R.feld(P) + T; F = N.tri(F); n = np.cross(P[F[0, 1]] - P[F[0, 0]], P[F[0, 2]] - P[F[0, 0]]); return P, F if n[1] < 0 else F[:, ::-1]
    def mal(p, n): z = np.abs(np.sin((p[:, 0] + .0004) * 430)) ** .35; c = np.array([.66, .59, .47]) * (.62 + .38 * z)[:, None]; return L.M(len(p), c, 0, .35)
    for z0, z1, ti, br, kf in ((mu[2] - .0040, mu[2] + .0085, .0080, .0235, 0.), (mu[2] - .0100, mu[2] - .0014, .0092, .0215, 1.)):
        f.teil('zahn', reihe(z0, z1, ti, br, 17), reihe(z0, z1, ti, br, 9), mal, gew=f.starr('Head'), dichte=1.6); f.teile[-1]['ges'] = lambda P, N_, kf=kf: np.tile([kf, 0, 0], (len(P), 1)); f.teile[-1]['klasse'] = 0.
