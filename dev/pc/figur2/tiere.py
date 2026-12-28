"""Pferd und Elefant v2: als Volumen (weich verschmolzene Koerper) modelliert, Texturen gebacken, vorhandene Bewegungen uebernommen.
Aufruf: python3 tiere.py <alte figuren> <ausgabe> [pferd] [elefant]"""
import sys, os, json, base64, numpy as np, bpy
AUS = sys.argv[2]; ALT = sys.argv[1]; WAS = sys.argv[3:] or ['pferd', 'elefant']
bpy.ops.wm.read_factory_settings(use_empty=True); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import netz as N, malen as L, backen2 as B
from netz import ss, fbm, vn, norm, mix, schlauch, blech, gitter, dreher
from skimage.measure import marching_cubes
from scipy.spatial.transform import Rotation as Ro
A = L.A
class Vol:
    def __init__(s): s.p = []
    def ell(s, c, r, k=.04, dreh=None, sym=False):
        s.p.append(('e', np.array(c, 'f8'), np.array(r, 'f8') * np.ones(3), k, dreh)); 
        if sym: s.p.append(('e', np.array(c, 'f8') * [-1, 1, 1], np.array(r, 'f8') * np.ones(3), k, None if dreh is None else dreh * np.array([1, -1, -1])))
        return s
    def keg(s, pts, rr, k=.04, fx=1., sym=False):
        pts = np.array(pts, 'f8')
        for m in ((1, -1) if sym else (1,)):
            for a, b, ra, rb in zip(pts[:-1], pts[1:], rr[:-1], rr[1:]): s.p.append(('k', a * [m, 1, 1], b * [m, 1, 1], ra, rb, k, fx))
        return s
    def __call__(s, P):
        d = np.full(len(P), 9., 'f4')
        for q in s.p:
            if q[0] == 'e':
                x = P - q[1]; 
                if q[4] is not None: x = x @ Ro.from_euler('xyz', q[4], degrees=True).as_matrix()
                r = q[2]; k0 = np.linalg.norm(x / r, axis=1); k1 = np.maximum(np.linalg.norm(x / (r * r), axis=1), 1e-6); e = k0 * (k0 - 1) / k1; k = q[3]
            else:
                a, b, ra, rb, k, fx = q[1:]; mx = a[0]; Q = (P - [mx, 0, 0]) * [1 / fx, 1, 1] + [mx, 0, 0]; ab = b - a; t = np.clip(((Q - a) @ ab) / (ab @ ab), 0, 1); e = np.linalg.norm(Q - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
            h = np.clip(.5 + .5 * (d - e) / k, 0, 1); d = d * (1 - h) + e * h - k * h * (1 - h)
        return d
    def netz(s, lo, hi, g, extra=None):
        lo, hi = np.array(lo), np.array(hi); n = np.ceil((hi - lo) / g).astype(int); ax = [lo[i] + np.arange(n[i]) * g for i in range(3)]; V = np.empty(n, 'f4')
        for i in range(0, n[0], 8): X = np.stack(np.meshgrid(ax[0][i:i + 8], ax[1], ax[2], indexing='ij'), -1).reshape(-1, 3); e = s(X); e = e if extra is None else extra(X, e); V[i:i + 8] = e.reshape(-1, n[1], n[2])
        P, F, _, _ = marching_cubes(V, 0.); P = P * g + lo; F = F[:, ::-1]; F = F if (N.normalen(P, F) * (P - P.mean(0))).sum() > 0 else F[:, ::-1]; return P, F
class Tier:
    hP = None; S = None
    def __init__(s, bones, seg): s.bones, s.seg, s.teile = bones, seg, []
    def verdecke(s): pass
    def teil(s, n, h, l, mal, gew, dichte=1., gruppe='koerper', weit=.03, **k): h = (h[0], N.tri(h[1])); s.teile.append(dict(n=n, h=h, l=(l[0], N.tri(l[1])), mal=mal, gew=gew, d=dichte, g=gruppe, weit=weit, var=255))
    def starr(s, b):
        def f(P): W = np.zeros((len(P), len(s.bones))); W[:, s.bones.index(b)] = 1; return W
        return f
    def abst(s, P, n): a, b = (np.array(x) for x in s.seg[n]); ab = b - a; t = np.clip((P - a) @ ab / (ab @ ab), 0, 1); return np.linalg.norm(P - a - t[:, None] * ab, axis=1)
    def gewn(s, erlaubt, hoch=4, k=2):
        def f(P):
            D = np.full((len(P), len(s.bones)), np.inf)
            for i, n in enumerate(s.bones): e = erlaubt(P, n); D[e, i] = s.abst(P[e], n)
            W = 1 / np.maximum(D, .02) ** hoch; W[~np.isfinite(D)] = 0; o = np.sort(W, 1)[:, -k - 1:-k]; W = np.maximum(W - o, 0) ; return W / np.maximum(W.sum(1, keepdims=True), 1e-9)
        return f
def lade_alt(k):
    p = json.load(open(f'{ALT}/k_{k}.json')); return p
def bewegung(p, art, J):
    B_ = p['bones']; n = len(B_); M = np.frombuffer(base64.b64decode(p['anim']['f32']), '<f4').reshape(p['anim']['h'], n, 4, 4).transpose(0, 1, 3, 2).astype('f8'); C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0.]]); R = C @ M[:, :, :3, :3] @ C.T; T = M[:, :, :3, 3] @ C.T; hip = np.einsum('fij,j->fi', R[:, 0], J[0]) + T[:, 0]
    X = np.zeros((len(R), n, 3)); X[:, 0] = hip; mx = 0
    for i in range(1, n): q = B_[i]['p']; X[:, i] = X[:, q] + np.einsum('fij,j->fi', R[:, q], J[i] - J[q]); mx = max(mx, np.abs(np.einsum('fij,j->fi', R[:, i], J[i]) + T[:, i] - X[:, i]).max())
    print(art, 'groesste Gelenkabweichung', round(mx, 4), 'm'); q = np.round(Ro.from_matrix(R.reshape(-1, 3, 3)).as_quat() * 32767).astype('<i2')
    json.dump(dict(v=2, art=art, fps=p['fps'], h=len(R), bones=B_, j=np.round(J, 5).tolist(), clips=p['clips'], q=base64.b64encode(q.tobytes()).decode(), hip=base64.b64encode(hip.astype('<f4').tobytes()).decode()), open(f'{AUS}/b2_{art}.json', 'w'), separators=(',', ':'))
def bez(*p, n=24):
    from math import comb
    p = np.array(p, 'f8'); t = np.linspace(0, 1, n)[:, None]; k = len(p) - 1; return sum(comb(k, i) * (1 - t) ** (k - i) * t ** i * p[i] for i in range(k + 1))

def grundnetz(KN):
    """Grundnetz (pferd_grund.npz, Lizenz siehe dev/docs/lizenzen_modelle.md) stueckweise auf unser Pferdeskelett verformen"""
    from scipy.interpolate import PchipInterpolator as PC
    import scipy.sparse as sp
    d = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pferd_grund.npz')); Q = d['P'].astype('f8'); F = d['F'].astype('i8')
    fy = PC([-125, -101, -75, -44, 17, 32, 60], [-1.86, -1.49, -1.085, -.60, .60, .84, 1.29]); gz = PC([-5, 0, 10, 33, 55, 90, 125, 140], [-.085, -.006, .11, .575, .93, 1.41, 1.95, 2.18])
    M = lambda x, y, z: np.array([x * .0152, float(fy(y)), float(gz(z))])
    P = np.stack([Q[:, 0] * .0152, fy(Q[:, 1]), gz(Q[:, 2])], 1)
    # (Name, Quelle a, b, Ziel A, B, axial strecken)
    T = [(n, np.array(KN[n][0], 'f8'), np.array(KN[n][1], 'f8'), np.array(KN[n][0], 'f8'), np.array(KN[n][1], 'f8'), False) for n in ('pf_becken', 'pf_ruecken', 'pf_brust')]
    for n, a, b in (('hals1', (0, -52, 82), (0, -66, 98)), ('hals2', (0, -66, 98), (0, -80, 111)), ('kopf', (0, -80, 111), (0, -101, 91))):
        T.append(('pf_' + n, M(*a), M(*b), np.array(KN['pf_' + n][0], 'f8'), np.array(KN['pf_' + n][1], 'f8'), n != 'kopf'))
    for s, sx in (('l', 1), ('r', -1)):
        for v, J in (('v', ((8.6, -50, 58), (7.3, -43, 33), (6.7, -38, 10))), ('h', ((8.6, 13, 60), (6.8, 20.5, 33), (6.1, 15.8, 10)))):
            j = [M(x * sx, y, z) for x, y, z in J]; K = [np.array(KN[f'pf_{v}{s}_{t}'][0], 'f8') for t in ('ober', 'unter', 'huf')]
            T.append((f'pf_{v}{s}_ober', j[0], j[1], K[0], K[1], True)); T.append((f'pf_{v}{s}_unter', j[1], j[2], K[1], K[2], True)); T.append((f'pf_{v}{s}_huf', j[2], j[2] + [0, 0, -.11], K[2], K[2] + [0, 0, -.11], False))
    D = np.full((len(P), len(T)), np.inf); y, z = P[:, 1], P[:, 2]
    for i, (n, a, b, A_, B_, st) in enumerate(T):
        ab = b - a; t = np.clip((P - a) @ ab / (ab @ ab), 0, 1); dd = np.linalg.norm(P - a - t[:, None] * ab, axis=1); ok = np.ones(len(P), bool)
        if n[3] in 'vh' and n[4] in 'lr':
            ok = (P[:, 0] * (1 if n[4] == 'l' else -1) > 0) & (z < (1.08 if n[3] == 'v' else 1.12)) & ((y < -.30) if n[3] == 'v' else (y > .32))
        elif 'hals' in n: ok = (y < -.62) & (z > 1.10)
        elif n == 'pf_kopf': ok = (y < -1.0) & (z > 1.25)
        else: ok = z > .72
        D[ok, i] = dd[ok]
    D[~np.isfinite(D).any(1), 1] = 1.
    W = 1 / np.maximum(D, .03) ** 4; W /= W.sum(1, keepdims=True)
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); Ad = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(P),) * 2).tocsr(); Ad = sp.diags(1 / np.maximum(np.asarray(Ad.sum(1)).ravel(), 1)) @ Ad
    huf = z < .085
    for _ in range(60): W = .3 * W + .7 * (Ad @ W)
    for i, t in enumerate(T):
        if t[0].endswith('_huf'):
            sel = huf & (P[:, 0] * (1 if t[0][4] == 'l' else -1) > 0) & ((y < 0) if t[0][3] == 'v' else (y > 0)); W[sel] = 0; W[sel, i] = 1
    W /= W.sum(1, keepdims=True); R_ = np.zeros_like(P)
    for i, (n, a, b, A_, B_, st) in enumerate(T):
        u = norm(b - a); U = norm(B_ - A_); ax = np.cross(u, U); w = np.arctan2(np.linalg.norm(ax), u @ U); Rm = Ro.from_rotvec(norm(ax) * w).as_matrix()
        x = P - a
        if st: x = x + ((np.linalg.norm(B_ - A_) / np.linalg.norm(b - a) - 1) * (x @ u))[:, None] * u
        if n.endswith('_huf'): Rm = np.eye(3)
        R_ += W[:, i:i + 1] * (x @ Rm.T + A_)
    R_ = N.glatt(R_, F, 2)
    # Brustfurche und Schweifansatz beruhigen
    y, z = R_[:, 1], R_[:, 2]; w = np.maximum(ss(.55, .63, y) * ss(.11, .06, np.abs(R_[:, 0])) * ss(1.30, 1.38, z), np.maximum(ss(-.70, -.80, y) * ss(.90, 1.0, z) * ss(1.34, 1.24, z) * ss(.20, .12, np.abs(R_[:, 0])), ss(.68, .76, y) * ss(.16, .09, np.abs(R_[:, 0])) * ss(.95, 1.05, z)))[:, None]
    for _ in range(40): R_ = R_ + w * .6 * (Ad @ R_ - R_)
    # Bug (26.12., Hinweis Moritz „Knick im Brustkorb“): Vorderlinie von der Kehle bis zwischen die Vorderbeine als ein Bogen, statt unter dem Brustgurt zurückzuspringen
    y, z = R_[:, 1], R_[:, 2]; dl = PC([.70, .84, .90, .95, 1.0, 1.05, 1.10, 1.15, 1.25, 1.35, 1.6], [0, -.002, -.026, -.042, -.050, -.042, -.016, .008, .018, .008, 0])(np.clip(z, .70, 1.6)); vo = ss(-.52, -.74, y) * ss(.26, .17, np.abs(R_[:, 0])) * (z < 1.6); R_[:, 1] += dl * vo
    w = (ss(-.50, -.62, y) * ss(.80, .88, z) * ss(1.42, 1.32, z))[:, None]
    for _ in range(14): R_ = R_ + w * .5 * (Ad @ R_ - R_)
    return R_, F
def pferd(harnisch=False):
    X = .15; KN = {'pf_becken': ((0, .55, 1.15), (0, .2, 1.18)), 'pf_ruecken': ((0, .2, 1.18), (0, -.35, 1.22)), 'pf_brust': ((0, -.35, 1.22), (0, -.7, 1.25)), 'pf_hals1': ((0, -.7, 1.3), (0, -.93, 1.55)), 'pf_hals2': ((0, -.93, 1.55), (0, -1.08, 1.76)), 'pf_kopf': ((0, -1.08, 1.76), (0, -1.42, 1.47)), 'pf_schweif': ((0, .82, 1.22), (0, 1.02, .82))}
    for s, x in (('l', X), ('r', -X)): KN.update({f'pf_v{s}_ober': ((x, -.6, 1.), (x, -.63, .58)), f'pf_v{s}_unter': ((x, -.63, .58), (x, -.61, .11)), f'pf_v{s}_huf': ((x, -.61, .11), (x, -.67, 0)), f'pf_h{s}_ober': ((x, .6, 1.02), (x, .74, .58)), f'pf_h{s}_unter': ((x, .74, .58), (x, .63, .11)), f'pf_h{s}_huf': ((x, .63, .11), (x, .67, 0))})
    if harnisch: bones = [b['n'] for b in json.load(open(f'{AUS_B}/b2_pferd.json'))['bones']]   # Bewegungen bleiben die des Pferdes
    else: p = lade_alt('P_pferd'); bones = [b['n'] for b in p['bones']]; bewegung(p, 'pferd', np.array([KN[b][0] for b in bones], 'f8'))
    T = Tier(bones, KN)
    P, F = grundnetz(KN); beine = lambda n: '_v' in n or '_h' in n
    strahl = N.Strahl(P, F)
    def seite(y, z):   # Oberflaeche links (x > 0) bei (y, z); 0 wenn daneben
        y, z = np.atleast_1d(y), np.atleast_1d(z); o = np.stack([np.ones(len(y)), y, z], 1); t, X_, _ = strahl.treffer(o, np.tile([-1., 0, 0], (len(y), 1))); return np.where(np.isfinite(t), np.maximum(X_[:, 0], 0), 0.)
    def oben(y, z0=2.6):   # Ruecken-/Kammlinie
        o = np.stack([np.zeros(len(y)) + .001, y, np.full(len(y), z0)], 1); t, X_, _ = strahl.treffer(o, np.tile([0, 0, -1.], (len(y), 1))); return X_[:, 2]
    def erl(P, n):
        b = any(q in n for q in ('_ober', '_unter', '_huf'))
        if n == 'pf_schweif': return np.zeros(len(P), bool)
        s = 1 if ('_vl' in n or '_hl' in n) else -1; vo = '_v' in n; ok = np.ones(len(P), bool)
        if b: ok &= (P[:, 2] < (1.12 if vo else 1.14)) & (P[:, 0] * s > -.005) & ((P[:, 1] < -.30) if vo else (P[:, 1] > .30))
        else: ok &= (P[:, 2] > .80) | (np.abs(P[:, 0]) < .06)
        if n == 'pf_kopf': ok &= P[:, 1] < -1.0
        if n.startswith('pf_hals'): ok &= (P[:, 1] < -.55) & (P[:, 2] > 1.12)
        return ok
    g0 = T.gewn(erl, 4, 3)
    def gew(P):
        W = g0(P); return W
    import scipy.sparse as sp
    # Gewichte auf dem hohen Netz glaetten, dann abfragen
    Wh = gew(P); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); M_ = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(P),) * 2).tocsr(); M_ = sp.diags(1 / np.maximum(np.asarray(M_.sum(1)).ravel(), 1)) @ M_
    for i_, n_ in enumerate(bones):   # Bauch hinter dem Ellbogen und vor der Kniefalte bleibt am Rumpf (sonst klappt die Haut beim Ausgreifen um)
        if not any(q in n_ for q in ('_ober', '_unter')): continue
        v_ = n_[3] == 'v'; y_ = P[:, 1]; weg = Wh[:, i_] * ss(.72, .98, P[:, 2]) * (ss(-.58, -.40, y_) if v_ else ss(.52, .34, y_)); Wh[:, i_] -= weg; Wh[:, bones.index('pf_brust' if v_ else 'pf_becken')] += weg
    tb = (.80 * ss(-.64, -.76, P[:, 1]) * ss(.84, .96, P[:, 2]) * ss(1.30, 1.20, P[:, 2]))[:, None]; Wh = Wh * (1 - tb); Wh[:, bones.index('pf_brust')] += tb[:, 0]   # Bug bleibt am Rumpf, wenn die Vorderbeine ausgreifen
    for _ in range(30): Wh = .5 * Wh + .5 * (M_ @ Wh)
    for n_ in bones:   # Hufe bleiben starr
        if n_.endswith('_huf'): sel = (P[:, 2] < .08) & (P[:, 0] * (1 if n_[4] == 'l' else -1) > 0) & ((P[:, 1] < 0) if n_[3] == 'v' else (P[:, 1] > 0)); Wh[sel] = 0; Wh[sel, bones.index(n_)] = 1
    tr = N.cKDTree(P)
    def gg(Q): d, i = tr.query(Q, k=3); w = 1 / np.maximum(d, 1e-4); w /= w.sum(1, keepdims=True); return (Wh[i] * w[..., None]).sum(1)
    def strecke(p, a, b):   # Abstand in der Seitenansicht (y, z) zur Strecke a-b
        a, b = np.array(a), np.array(b); q = p[:, 1:] - a; ab = b - a; t = np.clip(q @ ab / (ab @ ab), 0, 1); return np.linalg.norm(q - t[:, None] * ab, axis=1)
    def fell(p, n):
        w = fbm(p, 5, 3, 1); h = fbm(p * [1, .35, .5], 150, 2, 3); x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; bein = ss(.66, .36, z); maul = ss(-1.34, -1.43, y) * ss(1.62, 1.54, z); g = .60 * (.90 + .10 * w + .10 * (h - .5)); g = g * (1 - .55 * bein) * (1 - .55 * maul) * (1 - .14 * ss(1.05, .88, z)); c = np.repeat(g[:, None], 3, 1)
        c = c / (1 - .13 * ss(.52, .78, fbm(p, 8, 3, 31)) * ss(.55, .8, z))[:, None]   # gleicht die Feldzugsflecken aus backen2 am Fell aus
        m = L.M(len(p), c, (h - .5) * .0006, .50 + .16 * w, 0, 2.)
        # Auge, Nuester, Maulspalte
        e = np.hypot((y + 1.279) / 1.3, z - 1.714); au = ss(.0148, .0118, e) * (x > .045); m['c'] = mix(m['c'], A(.035, .022, .016), au); m['r'] = np.where(au > .5, .10, m['r']); m['k'] = np.where(au > .5, 0, m['k']); m['h'] += .0018 * np.exp(-((e - .019) / .005) ** 2) * (x > .045)
        nu = np.exp(-((strecke(p, (-1.437, 1.478), (-1.447, 1.458)) / .010) ** 4)) * (x > .012); m['c'] = m['c'] * (1 - .8 * nu)[:, None]; m['h'] -= .004 * nu
        ma = np.exp(-((strecke(p, (-1.462, 1.437), (-1.385, 1.452)) / .0035) ** 2)); m['c'] = m['c'] * (1 - .6 * ma)[:, None]; m['h'] -= .002 * ma
        # Hufe: dunkles Horn
        hu = ss(.082, .068, z); m['c'] = mix(m['c'], A(.060, .050, .042) * (.7 + .5 * fbm(p * [1, 1, 4], 30, 2, 2))[:, None], hu); m['h'] = m['h'] * (1 - hu) + .0006 * np.sin(z * 420) * hu; m['r'] = np.where(hu > .5, .45, m['r']); m['k'] = np.where(hu > .5, 0, m['k'])
        # Zaumzeug: Riemen auf dem Kopf
        ax = norm(np.array([0, -.675, -.738])); l = (p - [0, -1.14, 1.80]) @ ax; kopf = (y < -1.05) & (z > 1.38) & (z < 1.90)
        r1 = np.abs(l - .295) < .0095; r2 = (np.abs(l - .040) < .0085) & (z > 1.70); r3 = (strecke(p, (-1.115, 1.845), (-1.385, 1.47)) < .0085) & (x > .02); r4 = strecke(p, (-1.115, 1.845), (-1.135, 1.57)) < .0065
        le = L.leder(p, (.23, .13, .08), 4); le['h'] += .004; m = L.ueber(m, le, (kopf & (r1 | r2 | r3 | r4)) * 1.)
        kn = kopf & (np.hypot(y + 1.385, z - 1.47) < .019) & (x > .02); b_ = L.bronze(p, 3); b_['h'] += .005; m = L.ueber(m, b_, kn * 1.)
        gu = (np.abs(y + .27) < .026) & (z < 1.36); le = L.leder(p, (.27, .16, .09), 6); le['h'] += .004; m = L.ueber(m, le, gu * 1.); br = (np.abs(z - 1.14 - .05 * np.cos((y + .5) * 5)) < .020) & (y < -.24) & (y > -1.0); m = L.ueber(m, le, br * 1.); return m
    g_ = np.clip(.8 - .55 * ss(-.95, -1.08, P[:, 1]) - .15 * ss(.80, .6, P[:, 2]) - .25 * ss(1.15, .95, P[:, 2]) * ss(.6, .3, np.abs(P[:, 1])), .15, 1); LP, LF = N.dezimiere(P, F, 6000, g_); c = LP[LF].mean(1); kopf = c[:, 1] < -1.0; bn = c[:, 2] < .80
    for nme, Fx, d in (('kopf', LF[kopf], 1.5), ('beine', LF[bn & ~kopf], .85), ('rumpf', LF[~bn & ~kopf], .75)): T.teil('fell_' + nme, (P, F), N.aufraeumen(LP, Fx), fell, gg, d)
    # Maehne, Schopf, Schweif
    mal_h = lambda ri: (lambda p, n: L.haar(p, ri, (.115, .080, .055), 4)); cy = np.linspace(-.50, -1.085, 40); c = np.stack([cy * 0, cy, oben(cy)], 1)
    def maehne(nu, nv):
        i = np.linspace(0, 39, nu).round().astype(int); X = []
        for j in i:
            t = j / 39; L_ = .24 * (.55 + .5 * np.sin(np.clip(t * 1.1 + .1, 0, 1) * np.pi)) * (1 + .14 * np.sin(j * .9) + .10 * np.sin(j * 2.3)); q = np.linspace(0, 1, nv)
            y = c[j, 1] + .045 * q + .012 * np.sin(j * 1.9 + q * 3) * q; z = c[j, 2] + .018 - L_ * q ** 1.25 - .012 * q
            x = seite(y, z) + .012 + .006 * np.sin(j * 1.7) * np.sin(q * np.pi * .9) + .045 * np.sin(np.clip(q * 1.6, 0, 1) * np.pi / 2) + .012 * np.sin(j * 1.3) * q; x[0] = -.022; z[1:3] += .012; X.append(np.stack([x, y, z], 1))
        X = np.array(X); P_, F_ = blech(X, .016); return (P_, F_) if N.normalen(*gitter(X))[:, 0].mean() > 0 else blech(X[::-1], .016)
    T.teil('maehne', maehne(40, 14), maehne(14, 4), mal_h((.1, .15, -1)), lambda P: gg(np.c_[P[:, 0] * .5, P[:, 1:]]), .7)
    sch = bez((0, -1.075, 1.885), (.008, -1.17, 1.925), (.010, -1.25, 1.85), (.004, -1.285, 1.765), n=14); T.teil('schopf', schlauch(sch, np.interp(np.linspace(0, 1, 14), [0, .5, 1], [.018, .024, .005]), 8, flach=.45), schlauch(sch[[0, 5, 9, 13]], [.018, .024, .018, .005], 4, flach=.45), mal_h((0, -.5, -.8)), T.starr('pf_kopf'), .7)
    s_ = bez((0, .70, 1.355), (0, .95, 1.42), (0, 1.00, 1.05), (0, 1.02, .76), (0, .99, .42), n=30); r_ = np.interp(np.linspace(0, 1, 30), [0, .12, .45, .8, .94, 1], [.042, .076, .128, .125, .092, .045]); wel = lambda M, a: (M[0] + np.stack([.010 * np.sin(M[0][:, 2] * 22 + np.arctan2(M[0][:, 0], M[0][:, 1] - 1.) * 3), 0 * M[0][:, 0], 0 * M[0][:, 0]], 1) * a, M[1])
    def schweif(n, seg):   # Straehnen um eine Mittelbahn, unten verschieden lang
        t = np.linspace(0, 1, 30); teile = []
        for k in range(n):
            a = k * 2.4; ab = 0. if k == 0 else .80; ende = 29 if k == 0 else 21 + (k * 5) % 9; j = np.linspace(0, ende, 12 if n > 1 else 7).round().astype(int)
            aus = r_[j] * ab * np.interp(t[j], [0, .15, .6, 1], [.2, .7, 1.1, .8]); bahn = s_[j] + np.stack([np.cos(a) * aus, np.sin(a) * aus * .7, .012 * np.sin(j * .7 + k)], 1)
            rr = r_[j] * (.70 if k == 0 else .46) * (1. if n > 1 else 1.4); rr[-1] = .010; rr[-2] *= .75
            teile.append(schlauch(bahn, rr, seg, flach=.75))
        return N.fuege(*teile)
    T.teil('schweif', schweif(8, 6), schweif(1, 6), mal_h((0, .1, -1)), lambda P: (lambda t: (lambda W: (W.__setitem__((slice(None), bones.index('pf_schweif')), t), W.__setitem__((slice(None), bones.index('pf_becken')), 1 - t), W)[2])(np.zeros((len(P), len(bones)))))(ss(.82, .93, P[:, 1])), .8)
    # Satteldecke mit Borte und Fransen, Zuegel
    nn = N.normalen(P, F); Q = P + nn * (.016 + .004 * (fbm(P, 9, 3, 5) - .5))[:, None]; fz = np.minimum(np.minimum(.29 - Q[:, 1], Q[:, 1] + .40), Q[:, 2] - .955 - .012 * np.sin(Q[:, 1] * 40)); a_, b_ = N.groesstes(*N.schneide(Q, F, fz)); a_ = N.glatt(a_, b_, 12)
    import figur as FG
    def decke(p, n):
        m = L.stoff(p, (.64, .61, .56), True, None, 1.6, 4); e = np.minimum(np.minimum(.29 - p[:, 1], p[:, 1] + .40), p[:, 2] - .955); k = ((e > .020) & (e < .042)) | ((e > .052) & (e < .058)); z = np.abs(((p[:, 1] + p[:, 2]) / .035) % 1 - .5) < .25; m['c'] = mix(m['c'], A(.74, .62, .36) * (.8 + .3 * vn(p, 60))[:, None], k * .9); m['k'] = np.where(k, 0, m['k']); fr = (e < .016); m['c'] = mix(m['c'], A(.60, .52, .36) * (.5 + .7 * (np.sin((p[:, 1] - p[:, 0] * .0) * 700) > 0))[:, None], fr * .9); m['k'] = np.where(fr, 0, m['k']); m['h'] += .002 * k; return m
    T.teil('decke', FG.Figur.kante(None, (a_, b_), .008, .02), FG.Figur.kante(None, N.dezimiere(a_, b_, 380), .008, .02), decke, gg, .8)
    # Zuegel: vom Gebiss beidseits am Hals entlang in die linke Faust des Reiters (.09, -.27, 1.61), kurzes Ende haengt herab
    from scipy.interpolate import PchipInterpolator as PC
    faust = np.array([.09, -.27, 1.61]); yk = [-1.385, -1.22, -1.02, -.80, -.58, -.42, -.27]; zk = [1.47, 1.435, 1.415, 1.43, 1.485, 1.545, 1.61]
    def zgew(P):
        W = gg(np.c_[P[:, 0] * .6, P[:, 1:]]); R_ = np.zeros_like(W); t = ss(-.45, -.30, P[:, 1]); R_[:, bones.index('pf_brust')] = 1 - t; R_[:, bones.index('pf_ruecken')] = t
        a = ss(-.70, -.55, P[:, 1])[:, None]; return W * (1 - a) + R_ * a
    for s in (1, -1):
        y = np.linspace(-1.385, -.27, 34); z = PC(yk, zk)(y); xs = seite(y, z) + .012
        x = np.maximum(xs, np.interp(y, [-1.385, -1.1, -.80, -.55], [.05, .085, .12, .10]))
        x = s * x; u = ss(-.62, -.30, y); x = x * (1 - u) + (faust[0] + .006 * s) * u
        zz = np.stack([x, y, z], 1); T.teil('zuegel%d' % s, schlauch(zz, .0065, 6), schlauch(zz[::11], .008, 3), lambda p, n: L.leder(p, (.23, .13, .08), 5), zgew, .4)
    ende = bez(faust, faust + [.004, .012, -.02], faust + [.012, .018, -.07], faust + [.010, .016, -.12], n=10)
    T.teil('zuegelende', schlauch(ende, .007, 6), schlauch(ende[::3], .008, 3), lambda p, n: L.leder(p, (.23, .13, .08), 5), zgew, .4)
    if harnisch: rossharnisch(T, P, F, bones, gg)
    return T
def rossharnisch(T, P, F, bones, gg):
    """Rossharnisch des 15. Jh.: Rossstirn, Kanz (Halsreifen), Fürbug, Gelieger und darunter eine Schabracke in Volksfarbe bis zu den Sprunggelenken"""
    import figur as FG
    nn = N.normalen(P, F); x, y, z = P[:, 0], P[:, 1], P[:, 2]
    def platte(name, off, feld, ziel, fugen, gew, d=1., farbe=None):
        Q = P + nn * off; a_, b_ = N.groesstes(*N.schneide(Q, F, feld)); a_ = N.glatt(a_, b_, 3)
        def mal(p, n):
            m = L.eisen(p, 5, .10, .92)
            for w in fugen(p): k = np.exp(-(w / .0075) ** 2); m['h'] += .005 * k; m['c'] = m['c'] * (1 - .30 * k)[:, None]
            return m
        T.teil(name, FG.Figur.kante(None, (a_, b_), .008, .02), FG.Figur.kante(None, N.dezimiere(a_, b_, ziel), .008, .02), mal, gew, d)
    # Schabracke: hängt vom Rumpf frei herab, nach unten weiter (die Beine schwingen darunter)
    yy = np.linspace(-.80, .80, 41); zz = np.linspace(1.30, .66, 17); S = N.Strahl(P, F)
    def breite(y_):
        t, _, _ = S.treffer(np.stack([np.ones(len(y_)), y_, np.full(len(y_), 1.20)], 1), np.tile([-1., 0, 0], (len(y_), 1))); return np.where(np.isfinite(t), 1 - t, .10)
    def tuch(nu, nv, s):
        ys = np.linspace(-.80, .72, nu); v = np.linspace(0, 1, nv); w = np.maximum(breite(ys), .16); X = np.zeros((nu, nv, 3))
        for j, q in enumerate(v):
            falte = .022 * np.sin(ys * 23) * q; X[:, j, 0] = s * (w + .028 + .085 * q ** 1.3 + falte); X[:, j, 1] = ys * (1 + .06 * q); X[:, j, 2] = 1.27 - q * (.66 + .02 * np.sin(ys * 11))
        a_, b_ = blech(X if s > 0 else X[::-1], .008); return (a_, b_) if (N.normalen(*gitter(X if s > 0 else X[::-1]))[:, 0].mean() * s) > 0 else blech(X[::-1] if s > 0 else X, .008)
    def tm(p, n):
        m = L.stoff(p, (.64, .61, .56), True, .70, 1.6, 4); e = p[:, 2] - .63; k = ((e > .035) & (e < .085)) | ((e > .105) & (e < .125)); m['c'] = mix(m['c'], A(.82, .66, .30), k * .9); m['k'] = np.where(k, 0, m['k'])
        r = np.hypot(((p[:, 1] + 10.1) % .36) - .18, p[:, 2] - .92); q = (r < .055) & (r > .030); m['c'] = mix(m['c'], A(.84, .80, .70), q * .85); m['k'] = np.where(q, 0, m['k']); return m
    def tgew(Q):   # nur Rumpfknochen, sonst reißt das Tuch beim Galopp
        W = np.zeros((len(Q), len(bones))); a = ss(-.45, -.15, Q[:, 1]); b = ss(.15, .45, Q[:, 1]); W[:, bones.index('pf_brust')] = 1 - a; W[:, bones.index('pf_ruecken')] = a * (1 - b); W[:, bones.index('pf_becken')] = b; return W
    for s in (1, -1): T.teil('schabracke%d' % s, tuch(41, 17, s), tuch(9, 4, s), tm, tgew, .55)
    # Gelieger (Kruppe), Fürbug (Brust), Kanz (Hals), Rossstirn (Kopf)
    platte('gelieger', .045, np.minimum(np.minimum(y - .28, z - 1.16), .84 - y), 520, lambda p: (p[:, 1] - .44, p[:, 1] - .58, p[:, 1] - .72), tgew, .9)
    platte('fuerbug', .050, np.minimum(np.minimum(-.50 - y, z - .98), np.minimum(1.42 - z, y + 1.02)), 520, lambda p: (p[:, 2] - 1.14, p[:, 2] - 1.28), lambda Q: tgew(Q), .9)
    platte('kanz', .034, np.minimum(np.minimum(-.62 - y, y + 1.14), z - (1.42 + .60 * (-y - .62))), 560, lambda p: tuple((p[:, 1] * .80 + p[:, 2] * .60) - q for q in np.arange(.30, 1.0, .085)), gg, 1.)
    platte('rossstirn', .024, np.minimum(np.minimum(-1.07 - y, y + 1.44), np.minimum(z - (1.78 + .95 * (y + 1.10)), .15 - np.abs(x))), 420, lambda p: (p[:, 0] - .045, p[:, 0] + .045), T.starr('pf_kopf'), 1.1)
    st = bez((0, -1.24, 1.80), (0, -1.32, 1.87), (0, -1.40, 1.92), n=8); T.teil('stachel', schlauch(st, np.linspace(.022, .002, 8), 8), schlauch(st[::7], np.array([.022, .002]), 4), lambda p, n: L.eisen(p, 3, .05, 1.1), T.starr('pf_kopf'), .6)
    T.teil('federn', *(lambda q: (schlauch(q, np.interp(np.linspace(0, 1, 14), [0, .5, 1], [.02, .055, .008]), 8), schlauch(q[::4], np.array([.02, .05, .04, .02]), 4)))(bez((0, -1.16, 1.90), (0, -1.12, 2.12), (0, -.92, 2.10), n=14)), lambda p, n: L.stoff(p, (.66, .63, .57), True), T.starr('pf_kopf'), .6)
def elefantnetz():
    """Grundnetz (elefant_grund.npz, Lizenz siehe dev/docs/lizenzen_modelle.md): Rumpf mit Kopf und Ruessel, Ohren, Augen, auf unser Skelett gebracht"""
    from scipy.interpolate import PchipInterpolator as PC
    d = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'elefant_grund.npz'))
    fy = PC([-540, -495, -300, -170, 190, 340], [-2.36, -2.18, -1.38, -.85, .90, 1.62])
    T_ = lambda Q: np.stack([Q[:, 0] * .0044, fy(Q[:, 1]), (Q[:, 2] + 2) * .00421], 1)
    aus = []
    for k, n in (('k', 1), ('o', 1), ('a', 1)):
        P, F = N.unterteile(d[k + 'P'].astype('f8'), d[k + 'F'].astype('i8'), n); aus.append((T_(P), F))
    return aus
def elefant():
    X = .42; KN = {'el_becken': ((0, 1., 2.05), (0, .4, 2.2)), 'el_ruecken': ((0, .4, 2.2), (0, -.4, 2.3)), 'el_brust': ((0, -.4, 2.3), (0, -1.1, 2.25)), 'el_kopf': ((0, -1.2, 2.3), (0, -1.85, 2.2)), 'el_ruessel1': ((0, -1.95, 1.95), (0, -2.15, 1.45)), 'el_ruessel2': ((0, -2.15, 1.45), (0, -2.2, .95)), 'el_ruessel3': ((0, -2.2, .95), (0, -2.18, .45)), 'el_ohr_l': ((.35, -1.45, 2.45), (.75, -1.3, 2.1)), 'el_ohr_r': ((-.35, -1.45, 2.45), (-.75, -1.3, 2.1)), 'el_schwanz': ((0, 1.45, 2.), (0, 1.6, 1.2))}
    for s, x in (('l', X), ('r', -X)): KN.update({f'el_v{s}_ober': ((x, -.85, 1.75), (x, -.85, .95)), f'el_v{s}_unter': ((x, -.85, .95), (x, -.86, .18)), f'el_v{s}_fuss': ((x, -.86, .18), (x, -.92, 0)), f'el_h{s}_ober': ((x, .9, 1.75), (x, .85, .95)), f'el_h{s}_unter': ((x, .85, .95), (x, .88, .18)), f'el_h{s}_fuss': ((x, .88, .18), (x, .84, 0))})
    p = lade_alt('E_elefant'); bones = [b['n'] for b in p['bones']]; bewegung(p, 'elefant', np.array([KN[b][0] for b in bones], 'f8')); T = Tier(bones, KN)
    (P, F), (oP, oF), (aP, aF) = elefantnetz()
    # Fussmitten fuer die Naegel; die Naegel stehen leicht vor
    fm = []
    for sx in (1, -1):
        for vy in (-1, 1):
            m = (P[:, 2] < .10) & (P[:, 0] * sx > 0) & (P[:, 1] * vy > 0) & (P[:, 1] > -1.5); q = P[m]; fm.append(((q[:, 0].max() + q[:, 0].min()) / 2, (q[:, 1].max() + q[:, 1].min()) / 2))
    def naegel(p):
        na = np.zeros(len(p))
        for cx, cy in fm:
            nah = np.hypot(p[:, 0] - cx, p[:, 1] - cy) < .36; d = np.arctan2(p[:, 0] - cx, -(p[:, 1] - cy))
            for w0, br in ((-.95, .22), (-.33, .28), (.33, .28), (.95, .22)):
                e = np.hypot((d - w0) / br, (p[:, 2] - .035) / .085); na = np.maximum(na, ss(1.08, .86, e) * nah)
        return na
    P = P + N.normalen(P, F) * (.014 * naegel(P))[:, None]
    def erl(P, n):
        b = any(q in n for q in ('_ober', '_unter', '_fuss')); ok = np.ones(len(P), bool)
        if 'ohr' in n: return np.zeros(len(P), bool)
        schw = (P[:, 1] > 1.42) & (np.abs(P[:, 0]) < .14) & (P[:, 2] < 2.40)
        if n == 'el_schwanz': return schw
        spitze = (P[:, 1] < -1.35) & (P[:, 2] < 1.0)   # die eingerollte Ruesselspitze reicht weit zurueck
        if 'ruessel' in n: return ((P[:, 1] < -1.90) & (P[:, 2] < 2.15)) | spitze
        if b: s = 1 if n[4] == 'l' else -1; vo = n[3] == 'v'; return (P[:, 2] < 1.85) & (P[:, 0] * s > .0) & ((P[:, 1] < -.35) if vo else (P[:, 1] > .35)) & (P[:, 1] > -1.6) & ~schw & ~spitze
        if n == 'el_kopf': return (P[:, 1] < -1.10) & ~spitze
        return (P[:, 2] > 1.20) & ~schw & ~spitze
    import scipy.sparse as sp; Wh = T.gewn(erl, 4, 3)(P)
    for i_, n_ in enumerate(bones):   # Bauch zwischen den Beinen bleibt am Rumpf
        if not any(q in n_ for q in ('_ober', '_unter')): continue
        v_ = n_[3] == 'v'; y_ = P[:, 1]; weg = Wh[:, i_] * ss(1.15, 1.55, P[:, 2]) * (ss(-.70, -.40, y_) if v_ else ss(.70, .40, y_)); Wh[:, i_] -= weg; Wh[:, bones.index('el_brust' if v_ else 'el_becken')] += weg
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); M_ = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(P),) * 2).tocsr(); M_ = sp.diags(1 / np.maximum(np.asarray(M_.sum(1)).ravel(), 1)) @ M_
    for _ in range(24): Wh = .5 * Wh + .5 * (M_ @ Wh)
    tr = N.cKDTree(P); gg = lambda Q: (lambda d, i: (Wh[i] * (lambda w: w / w.sum(1, keepdims=True))(1 / np.maximum(d, 1e-4))[..., None]).sum(1))(*tr.query(Q, k=3))
    def haut(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; w = fbm(p, 2.2, 4, 1); g = fbm(p, 14, 3, 2); r1 = np.abs(fbm(p * [1, 1, 2.2], 19, 3, 4) - .5) * 2; r2 = np.abs(fbm(p * [1.6, 1, 1], 48, 2, 6) - .5) * 2
        ru = ss(-1.88, -2.0, y) * ss(2.15, 1.95, z); beine = ss(1.45, 1.15, z) * (1 - ru); hals = np.exp(-((y + 1.30) / .22) ** 2) * ss(2.5, 2.2, z)
        ring = np.abs(np.sin(z * 68 + 2.0 * fbm(p, 7, 2, 3))) ** .55; bf = np.abs(np.sin(z * 47 + 7 * fbm(p, 4.5, 3, 8))) ** .45; knie = np.clip(np.exp(-((z - .95) / .22) ** 2) + np.exp(-((z - .24) / .11) ** 2), 0, 1) * beine
        hf = np.abs(np.sin((y * .9 + z * .45) * 40 + 6 * fbm(p, 4, 3, 5))) ** .45
        falte = 1 - (1 - ss(0, .22, r1)) * (1 - ru)
        falte = falte * (1 - (.35 * beine + .65 * knie) * (1 - bf)) * (1 - ru * (1 - ring)) * (1 - .7 * hals * (1 - hf))
        h = .0050 * falte + .0022 * ss(0, .25, r2) + .0022 * (g - .5)
        c = A(.385, .355, .325) * (.82 + .20 * w + .08 * g)[:, None] * (.87 + .13 * falte)[:, None]
        c = mix(c, A(.42, .33, .23), .50 * ss(.9, .1, z) * fbm(p, 5, 3, 9))
        c = mix(c, A(.52, .38, .33), .30 * ss(.55, .74, fbm(p, 11, 3, 12)) * np.clip(ss(-1.75, -2.0, y) * ss(1.4, 2.0, z), 0, 1))   # helle Sprenkel im Gesicht (asiatisch)
        m = L.M(len(p), c, h, .88)
        e = np.hypot((y + 1.99) / 1.4, z - 2.26) * 1.0; auge = np.exp(-((e - .075) / .030) ** 2) * (x > .2); m['h'] += .006 * auge * np.abs(np.sin(e * 260)); m['c'] = m['c'] * (1 - .35 * np.exp(-((e - .05) / .018) ** 2) * (x > .2))[:, None]
        na = naegel(p); m['c'] = mix(m['c'], A(.60, .54, .43) * (.75 + .4 * fbm(p * [3, 3, 1], 22, 2, 4))[:, None], na * .95); m['h'] = m['h'] * (1 - na) + .004 * na; m['r'] = np.where(na > .5, .50, m['r']); m['k'] = np.where(na > .5, 0, m['k'])
        rand = np.exp(-((na - .5) / .25) ** 2) * (na > .05); m['c'] = m['c'] * (1 - .45 * rand)[:, None]
        return m
    LP, LF = N.dezimiere(P, F, 4600, np.clip(.9 - .5 * ss(-1.3, -1.6, P[:, 1]) - .35 * ss(.5, .2, P[:, 2]), .2, 1)); c = LP[LF].mean(1); kopf = c[:, 1] < -1.40; bn = (c[:, 2] < 1.30) & ~kopf   # Name 'fell_…': backen2 legt weniger Staub auf, die Naegel bleiben sichtbar
    for nme, Fx, d in (('kopf', LF[kopf], .55), ('beine', LF[bn], .40), ('rumpf', LF[~bn & ~kopf], .34)): T.teil('fell_haut_' + nme, (P, F), N.aufraeumen(LP, Fx), haut, gg, d)
    # Ohren: Ansatzrand haengt wie die Haut darunter am Kopf, nach aussen uebernimmt der Ohrknochen
    Eo = np.sort(np.concatenate([oF[:, [0, 1]], oF[:, [1, 2]], oF[:, [2, 0]]]), 1); u_, cn = np.unique(Eo, axis=0, return_counts=True); rand_ = N.cKDTree(oP[np.unique(u_[cn == 1])])
    def ogew(Q):
        W = gg(Q) * 0; W[:, bones.index('el_kopf')] = 1; t = ss(.02, .30, rand_.query(Q)[0]); o = np.zeros_like(W); o[Q[:, 0] > 0, bones.index('el_ohr_l')] = 1; o[Q[:, 0] <= 0, bones.index('el_ohr_r')] = 1; return W * (1 - t)[:, None] + o * t[:, None]
    def om(p, n):
        m = haut(p, n); q = rand_.query(p)[0]; fl = ss(.50, .66, fbm(p, 13, 3, 21)); m['c'] = mix(m['c'], A(.54, .39, .34) * (.8 + .3 * fbm(p, 9, 2, 5))[:, None], .75 * ss(.16, .34, q) * fl); ad = np.abs(np.sin(np.arctan2(p[:, 2] - 2.62, p[:, 1] + 1.45) * 11 + 5 * fbm(p, 6, 2, 2))) ** .4; m['h'] = m['h'] * .7 + .004 * ad; m['c'] = m['c'] * (.82 + .18 * ad)[:, None]; return m
    ko = oP[oF].mean(1)[:, 0] > 0
    for n_, sel in (('ohr_l', ko), ('ohr_r', ~ko)):
        a_, b_ = N.aufraeumen(oP, oF[sel]); T.teil(n_, (a_, b_), N.dezimiere(a_, b_, 520), om, ogew, .45)
    T.teil('augen', (aP, aF), N.dezimiere(aP, aF, 110), lambda p, n: L.M(len(p), A(.075, .045, .028) * (.8 + .4 * fbm(p, 60, 2, 2))[:, None], 0, .12), T.starr('el_kopf'), .6)
    for s in (1, -1):
        z = bez((.21 * s, -1.90, 1.90), (.27 * s, -2.20, 1.48), (.34 * s, -2.62, 1.45), (.30 * s, -2.86, 1.80), n=26); r = np.interp(np.linspace(0, 1, 26), [0, .3, .85, 1], [.062, .058, .030, .004]); T.teil('zahn%d' % s, schlauch(z, r, 14), schlauch(z[::5], r[::5], 7), lambda p, n: L.M(len(p), A(.80, .72, .56) * (.75 + .32 * fbm(p, 18, 3, 3))[:, None], 0, .30), T.starr('el_kopf'), .6)
        ring = z[9:12]; T.teil('ring%d' % s, schlauch(ring, .062, 12), schlauch(ring[[0, 2]], .064, 7), lambda p, n: L.bronze(p, 3, .2), T.starr('el_kopf'), .5)
    qs = bez((0, 1.545, 1.02), (0, 1.565, .90), (0, 1.55, .72), n=12); T.teil('quaste', schlauch(qs, np.interp(np.linspace(0, 1, 12), [0, .5, 1], [.030, .058, .006]), 8), schlauch(qs[[0, 5, 11]], [.030, .058, .006], 4), lambda p, n: L.haar(p, (0, 0, -1), (.10, .08, .07), 3), T.starr('el_schwanz'), .4)
    # Schabracke, Gurte, Stirnplatte
    nn = N.normalen(P, F); Q = P + nn * .030; fz = np.minimum(np.minimum(.72 - Q[:, 1], Q[:, 1] + .82), Q[:, 2] - 1.62 - .03 * np.sin(Q[:, 1] * 13)); a_, b_ = N.groesstes(*N.schneide(Q, F, fz)); a_ = N.glatt(a_, b_, 14); import figur as FG
    def decke(p, n):
        m = L.stoff(p, (.64, .61, .56), True, None, 3., 4); y, z = p[:, 1], p[:, 2]; e = np.minimum(np.minimum(.72 - y, y + .82), z - 1.62); k = ((e > .05) & (e < .115)) | ((e > .14) & (e < .155)); m['c'] = mix(m['c'], A(.78, .62, .30) * (.8 + .3 * vn(p, 40))[:, None], k * .95); m['k'] = np.where(k, 0, m['k']); u = (y / .30) % 1 - .5; r = np.hypot(u * .30, z - 2.05); st = np.abs(r - .085) < .012; m['c'] = mix(m['c'], A(.78, .62, .30), st * .9); m['k'] = np.where(st, 0, m['k']); fr = e < .045; m['c'] = mix(m['c'], A(.66, .50, .24) * (.45 + .8 * (np.sin(y * 260) > 0))[:, None], fr * 1.); m['k'] = np.where(fr, 0, m['k']); return m
    T.teil('schabracke', FG.Figur.kante(None, (a_, b_), .015, .04), FG.Figur.kante(None, N.dezimiere(a_, b_, 520), .015, .04), decke, gg, .42)
    def gurt(y0, n): 
        S = N.Strahl(P, F); a = np.arange(n) / n * 2 * np.pi; c = np.array([0, y0, 2.0]); D = np.stack([np.sin(a), 0 * a, np.cos(a)], 1); t, _, _ = S.treffer(c + D * 2, -D); return c + D * (2 - t + .045)[:, None]
    for i, y0 in enumerate((-.40, .42)): T.teil('gurt%d' % i, schlauch(gurt(y0, 60), .055, 8, zu=True, flach=.25), schlauch(gurt(y0, 18), .058, 4, zu=True, flach=.3), lambda p, n: L.leder(p, (.30, .18, .10), 5), gg, .4)
    S = N.Strahl(P, F)
    def stirn(nu, nv): u, t = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); w = .20 * (1 - .62 * t); z = 2.66 - .52 * t; o = np.stack([u * w, 0 * u - 3.2, z], -1).reshape(-1, 3); d, _, _ = S.treffer(o, np.tile([0, 1., 0], (len(o), 1))); X = np.stack([u * w, (-3.2 + d).reshape(u.shape) - .022, z], -1); P_, F_ = blech(X, .015); return (P_, F_) if N.normalen(*gitter(X))[:, 1].mean() < 0 else blech(X[::-1], .015)
    def sm(p, n): m = L.bronze(p, 5, .3); x, z = np.abs(p[:, 0]), p[:, 2]; m['h'] += .008 * np.exp(-((x / (.20 * (1 - .62 * (2.66 - z) / .52)) - .86) / .05) ** 2) + .008 * np.exp(-((np.hypot(x, z - 2.50) - .075) / .012) ** 2) + .010 * np.exp(-(np.hypot(x, z - 2.50) / .03) ** 2); return m
    T.teil('stirn', stirn(24, 24), stirn(6, 6), sm, T.starr('el_kopf'), .55)
    return T
AUS_B = os.environ.get('PFERD_B', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../proto/figuren'))
if 'harnisch' in WAS: t = pferd(True); B.backe(t, 1024, 32); B.stufen(t, (None, 2300, 700)); B.schreibe(t, 'P_harnisch', AUS, 'pferd')
if 'pferd' in WAS: t = pferd(); B.backe(t, 1024, 32); B.stufen(t, (None, 1650, 470)); B.schreibe(t, 'P_pferd', AUS, 'pferd')
if 'elefant' in WAS: t = elefant(); B.backe(t, 1024, 32); B.stufen(t, (None, 1900, 600)); B.schreibe(t, 'E_elefant', AUS, 'elefant')
