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

def pferd():
    X = .15; KN = {'pf_becken': ((0, .55, 1.15), (0, .2, 1.18)), 'pf_ruecken': ((0, .2, 1.18), (0, -.35, 1.22)), 'pf_brust': ((0, -.35, 1.22), (0, -.7, 1.25)), 'pf_hals1': ((0, -.7, 1.3), (0, -.93, 1.55)), 'pf_hals2': ((0, -.93, 1.55), (0, -1.08, 1.76)), 'pf_kopf': ((0, -1.08, 1.76), (0, -1.42, 1.47)), 'pf_schweif': ((0, .82, 1.22), (0, 1.02, .82))}
    for s, x in (('l', X), ('r', -X)): KN.update({f'pf_v{s}_ober': ((x, -.6, 1.), (x, -.63, .58)), f'pf_v{s}_unter': ((x, -.63, .58), (x, -.61, .11)), f'pf_v{s}_huf': ((x, -.61, .11), (x, -.67, 0)), f'pf_h{s}_ober': ((x, .6, 1.02), (x, .74, .58)), f'pf_h{s}_unter': ((x, .74, .58), (x, .63, .11)), f'pf_h{s}_huf': ((x, .63, .11), (x, .67, 0))})
    p = lade_alt('P_pferd'); bones = [b['n'] for b in p['bones']]; bewegung(p, 'pferd', np.array([KN[b][0] for b in bones], 'f8')); T = Tier(bones, KN)
    v = Vol(); v.ell((0, 0, 1.105), (.265, .56, .30)).ell((0, -.42, 1.10), (.235, .36, .335), .06).ell((0, -.70, 1.10), (.165, .17, .23), .07).ell((0, -.40, 1.36), (.065, .30, .105), .09).ell((0, .52, 1.185), (.245, .36, .262), .06).ell((.12, .40, 1.37), .075, .08, sym=True).ell((.115, .74, 1.07), (.125, .165, .25), .05, sym=True).ell((0, .86, 1.24), (.05, .06, .06), .05)
    v.ell((.165, -.56, 1.13), (.085, .13, .25), .05, (-14, 0, 0), sym=True).ell((.155, -.50, .98), (.075, .13, .12), .05, sym=True).ell((.085, -.80, 1.05), (.075, .075, .12), .05, sym=True)
    v.keg([(0, -.60, 1.22), (0, -.80, 1.42), (0, -.95, 1.60), (0, -1.06, 1.735)], [.205, .145, .112, .096], .06, .62).keg([(0, -.55, 1.44), (0, -.80, 1.63), (0, -.97, 1.775), (0, -1.06, 1.835)], [.05, .040, .036, .03], .05)
    v.keg([(0, -1.09, 1.755), (0, -1.20, 1.665), (0, -1.36, 1.505)], [.078, .066, .048], .03, .92).ell((.032, -1.135, 1.655), (.040, .080, .092), .035, (38, 0, 0), sym=True).ell((0, -1.395, 1.475), (.047, .052, .050), .03).ell((.024, -1.415, 1.485), (.022, .028, .026), .015, sym=True).ell((0, -1.385, 1.430), (.034, .036, .022), .02).ell((.060, -1.150, 1.732), (.020, .030, .022), .018, sym=True).keg([(0, -1.13, 1.79), (0, -1.37, 1.55)], [.030, .022], .03)
    # Unterkiefer (24.12., Hinweis Moritz): Ganasche als breite Scheibe, zwei Kieferäste, Kinn
    v.ell((.036, -1.128, 1.632), (.030, .082, .098), .022, (40, 0, 0), sym=True).keg([(.026, -1.150, 1.585), (.020, -1.232, 1.512), (.010, -1.335, 1.436)], [.036, .027, .023], .016, 1., True).ell((0, -1.362, 1.418), (.028, .034, .022), .016)
    v.keg([(.046, -1.055, 1.825), (.055, -1.05, 1.875), (.056, -1.06, 1.935)], [.018, .023, .004], .014, .8, True)
    v.keg([(.150, -.575, 1.04), (.150, -.615, .84), (.150, -.632, .62)], [.098, .070, .047], .05, sym=True).ell((.150, -.636, .578), (.046, .050, .062), .025, sym=True).keg([(.150, -.628, .54), (.150, -.616, .20)], [.034, .029], .02, .9, True).ell((.150, -.606, .155), (.037, .043, .042), .02, sym=True).keg([(.150, -.612, .13), (.150, -.648, .075)], [.031, .037], .02, 1., True)
    v.ell((.150, .59, .96), (.105, .19, .25), .06, (8, 0, 0), sym=True).ell((.135, .40, .93), (.07, .10, .14), .06, sym=True).keg([(.152, .62, .84), (.151, .70, .68), (.150, .742, .60)], [.088, .058, .044], .045, sym=True).ell((.150, .748, .575), (.040, .050, .062), .025, sym=True).ell((.150, .788, .615), (.018, .022, .040), .025, sym=True).keg([(.150, .742, .53), (.150, .655, .20)], [.037, .032], .02, .9, True).ell((.150, .640, .155), (.038, .044, .043), .02, sym=True).keg([(.150, .635, .13), (.150, .655, .075)], [.032, .037], .02, 1., True)
    for i, q in enumerate(v.p):   # Kopf 14 % groesser um das Genick
        o = np.array([0, -1.06, 1.80]); 
        if q[0] == 'e' and q[1][1] < -1.10: v.p[i] = ('e', o + (q[1] - o) * 1.14, q[2] * 1.14, q[3], q[4])
        elif q[0] == 'k' and q[1][1] < -1.04 and q[2][1] < -1.04 and q[2][2] != 1.835: v.p[i] = ('k', o + (q[1] - o) * 1.14, o + (q[2] - o) * 1.14, q[3] * 1.14, q[4] * 1.14, q[5], q[6])
    hP, hF = v.netz((-.36, -1.62, .055), (.36, 1.0, 2.0), .0105); hP = N.glatt(hP, hF, 4)
    P, F = N.schneide(hP, hF, hP[:, 2] - .075); beine = lambda n: '_v' in n or '_h' in n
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
    for _ in range(9): Wh = .5 * Wh + .5 * (M_ @ Wh)
    tr = N.cKDTree(P)
    def gg(Q): d, i = tr.query(Q, k=3); w = 1 / np.maximum(d, 1e-4); w /= w.sum(1, keepdims=True); return (Wh[i] * w[..., None]).sum(1)
    def fell(p, n):
        o_ = np.array([0, -1.06, 1.80]); welt = p; k_ = (p[:, 1] < -1.06)[:, None]; p = np.where(k_, o_ + (p - o_) / 1.14, p)
        w = fbm(p, 5, 3, 1); h = fbm(p * [1, .35, .5], 150, 2, 3); x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; bein = ss(.62, .34, z); maul = ss(1.545, 1.47, z) * (y < -1.2); g = .60 * (.86 + .18 * w + .10 * (h - .5)); g = g * (1 - .62 * bein) * (1 - .55 * maul) * (1 - .18 * ss(1.0, .80, z)); c = np.repeat(g[:, None], 3, 1)
        # Adern/Muskeln fein, Auge, Nuester, Maulspalte
        m = L.M(len(p), c, (h - .5) * .0006, .50 + .16 * w, 0, 2.); e = np.hypot((y + 1.158) / 1.25, z - 1.735); au = ss(.0155, .012, e) * (x > .052); m['c'] = mix(m['c'], A(.035, .022, .016), au); m['r'] = np.where(au > .5, .10, m['r']); m['k'] = np.where(au > .5, 0, m['k']); m['h'] += .0035 * np.exp(-((e - .021) / .005) ** 2) * (x > .045)
        nu = np.exp(-((np.hypot(y + 1.432, z - 1.488) / .0115) ** 4)) * (x > .012); m['c'] = m['c'] * (1 - .85 * nu)[:, None]; m['h'] -= .006 * nu; ma = np.exp(-(((z - 1.452) - .30 * (y + 1.40)) / .0035) ** 2) * (y < -1.345) * (z < 1.48); m['c'] = m['c'] * (1 - .6 * ma)[:, None]; m['h'] -= .003 * ma
        # Zaumzeug: Riemen auf dem Kopf
        ax = norm(np.array([0, -.75, -.66])); l = (p - [0, -1.10, 1.77]) @ ax; kopf = (y < -1.06) & (z > 1.40); r1 = np.abs(l - .215) < .0095; r2 = (np.abs(l - .028) < .0085); q = (p - [0, -1.10, 1.77]) @ np.array([0, -.66, .75]); r3 = (np.abs(q + .030 + .10 * (l - .02)) < .008) & (l > .02) & (l < .275) & (x > .02); r4 = np.abs(l - .285) < .006; z_ = kopf & (r1 | r2 | r3); le = L.leder(p, (.23, .13, .08), 4); le['h'] += .004; m = L.ueber(m, le, z_ * 1.)
        kn = kopf & (np.hypot(q + .045, l - .215) < .016) & (x > .03); b_ = L.bronze(p, 3); b_['h'] += .005; m = L.ueber(m, b_, kn * 1.)
        gu = (np.abs(y + .27) < .026) & (z < 1.36); le = L.leder(p, (.27, .16, .09), 6); le['h'] += .004; m = L.ueber(m, le, gu * 1.); br = (np.abs(z - 1.13 - .05 * np.cos((y + .5) * 5)) < .020) & (y < -.24) & (y > -1.0); m = L.ueber(m, le, br * 1.); return m
    g_ = np.clip(1 - .75 * ss(-.95, -1.08, P[:, 1]) - .35 * ss(.80, .6, P[:, 2]), .1, 1); LP, LF = N.dezimiere(P, F, 3300, g_); c = LP[LF].mean(1); kopf = c[:, 1] < -1.0; bn = c[:, 2] < .80
    for nme, Fx, d in (('kopf', LF[kopf], 1.5), ('beine', LF[bn & ~kopf], .85), ('rumpf', LF[~bn & ~kopf], .75)): T.teil('fell_' + nme, (P, F), N.aufraeumen(LP, Fx), fell, gg, d)
    # Hufe
    for v_, y in (('v', -.655), ('h', .660)):
        for s in (1, -1):
            o = (s * .15, y, 0); b = f"pf_{v_}{'l' if s > 0 else 'r'}_huf"; g = lambda n: dreher([(.040, .098), (.045, .078), (.062, .004), (.056, 0), (.001, 0)], n, o); q = [(lambda M: (np.stack([M[0][:, 0], y + (M[0][:, 1] - y) * 1.12 - .020 * (1 - M[0][:, 2] / .09), M[0][:, 2]], 1), M[1]))(g(k)) for k in (28, 10)]; T.teil('huf' + b, q[0], q[1], lambda p, n: L.M(len(p), A(.13, .105, .085) * (.7 + .5 * fbm(p * [1, 1, 4], 30, 2, 2))[:, None], .0006 * np.sin(p[:, 2] * 420), .45), T.starr(b), .7)
    # Maehne, Schopf, Schweif
    mal_h = lambda ri: (lambda p, n: L.haar(p, ri, (.115, .080, .055), 4)); kamm = N.cKDTree(np.zeros((1, 3))); c = bez((0, -.50, 1.485), (0, -.76, 1.64), (0, -.98, 1.80), (0, -1.085, 1.885), n=40)
    def maehne(nu, nv):
        i = np.linspace(0, 39, nu).round().astype(int); X = []
        for j in i:
            t = j / 39; L_ = .20 * (.55 + .5 * np.sin(np.clip(t * 1.1 + .1, 0, 1) * np.pi)) * (1 + .22 * np.sin(j * 1.9) + .12 * np.sin(j * 4.3)); q = np.linspace(0, 1, nv); dick = .070 + .050 * (1 - t); X.append(np.stack([-.030 * np.sin(np.clip(q * 4, 0, 1) * np.pi) + .018 + dick * 1.12 * np.sin(np.clip(q * 1.7, 0, 1) * np.pi / 2) + .010 * np.sin(j * 1.3) * q, c[j, 1] + .045 * q + .012 * np.sin(j * 1.9 + q * 3) * q, c[j, 2] + .040 * np.sin(np.clip(q * 5 + .2, 0, 1) * np.pi) - L_ * q ** 1.15], 1))
        X = np.array(X); P_, F_ = blech(X, .016); return (P_, F_) if N.normalen(*gitter(X))[:, 0].mean() > 0 else blech(X[::-1], .016)
    T.teil('maehne', maehne(40, 14), maehne(14, 4), mal_h((.1, .15, -1)), lambda P: gg(np.c_[P[:, 0] * .5, P[:, 1:]]), .7)
    sch = bez((0, -1.05, 1.90), (.008, -1.14, 1.90), (.008, -1.23, 1.80), (.0, -1.265, 1.70), n=14); T.teil('schopf', schlauch(sch, np.interp(np.linspace(0, 1, 14), [0, .5, 1], [.022, .026, .006]), 8, flach=.5), schlauch(sch[[0, 5, 9, 13]], [.022, .026, .02, .006], 4, flach=.5), mal_h((0, -.5, -.8)), T.starr('pf_kopf'), .7)
    s_ = bez((0, .86, 1.255), (0, .99, 1.25), (0, 1.03, 1.0), (0, 1.035, .72), (0, 1.0, .44), n=30); r_ = np.interp(np.linspace(0, 1, 30), [0, .12, .45, .8, 1], [.030, .040, .068, .055, .012]); wel = lambda M, a: (M[0] + np.stack([.010 * np.sin(M[0][:, 2] * 22 + np.arctan2(M[0][:, 0], M[0][:, 1] - 1.) * 3), 0 * M[0][:, 0], 0 * M[0][:, 0]], 1) * a, M[1])
    T.teil('schweif', wel(schlauch(s_, r_, 16), 1), schlauch(s_[[0, 4, 10, 16, 23, 29]], r_[[0, 4, 10, 16, 23, 29]], 6), mal_h((0, .1, -1)), lambda P: (lambda t: (lambda W: (W.__setitem__((slice(None), bones.index('pf_schweif')), t), W.__setitem__((slice(None), bones.index('pf_becken')), 1 - t), W)[2])(np.zeros((len(P), len(bones)))))(ss(.84, .93, P[:, 1])), .8)
    # Satteldecke mit Borte und Fransen, Zuegel
    nn = N.normalen(P, F); Q = P + nn * (.016 + .004 * (fbm(P, 9, 3, 5) - .5))[:, None]; fz = np.minimum(np.minimum(.29 - Q[:, 1], Q[:, 1] + .40), Q[:, 2] - .955 - .012 * np.sin(Q[:, 1] * 40)); a_, b_ = N.groesstes(*N.schneide(Q, F, fz)); a_ = N.glatt(a_, b_, 12)
    import figur as FG
    def decke(p, n):
        m = L.stoff(p, (.64, .61, .56), True, None, 1.6, 4); e = np.minimum(np.minimum(.29 - p[:, 1], p[:, 1] + .40), p[:, 2] - .955); k = ((e > .020) & (e < .042)) | ((e > .052) & (e < .058)); z = np.abs(((p[:, 1] + p[:, 2]) / .035) % 1 - .5) < .25; m['c'] = mix(m['c'], A(.74, .62, .36) * (.8 + .3 * vn(p, 60))[:, None], k * .9); m['k'] = np.where(k, 0, m['k']); fr = (e < .016); m['c'] = mix(m['c'], A(.60, .52, .36) * (.5 + .7 * (np.sin((p[:, 1] - p[:, 0] * .0) * 700) > 0))[:, None], fr * .9); m['k'] = np.where(fr, 0, m['k']); m['h'] += .002 * k; return m
    T.teil('decke', FG.Figur.kante(None, (a_, b_), .008, .02), FG.Figur.kante(None, N.dezimiere(a_, b_, 380), .008, .02), decke, gg, .8)
    z = bez((.056, -1.375, 1.50), (.20, -1.12, 1.42), (.18, -.78, 1.56), (.055, -.44, 1.60), n=22)
    for s in (1, -1): zz = z * [s, 1, 1]; T.teil('zuegel%d' % s, schlauch(zz, .006, 6), schlauch(zz[::7], .007, 3), lambda p, n: L.leder(p, (.23, .13, .08), 5), lambda P: gg(np.c_[P[:, 0] * .6, P[:, 1:]]), .4)
    return T
def elefant():
    X = .42; KN = {'el_becken': ((0, 1., 2.05), (0, .4, 2.2)), 'el_ruecken': ((0, .4, 2.2), (0, -.4, 2.3)), 'el_brust': ((0, -.4, 2.3), (0, -1.1, 2.25)), 'el_kopf': ((0, -1.2, 2.3), (0, -1.85, 2.2)), 'el_ruessel1': ((0, -1.95, 1.95), (0, -2.15, 1.45)), 'el_ruessel2': ((0, -2.15, 1.45), (0, -2.2, .95)), 'el_ruessel3': ((0, -2.2, .95), (0, -2.18, .45)), 'el_ohr_l': ((.35, -1.45, 2.45), (.75, -1.3, 2.1)), 'el_ohr_r': ((-.35, -1.45, 2.45), (-.75, -1.3, 2.1)), 'el_schwanz': ((0, 1.45, 2.), (0, 1.6, 1.2))}
    for s, x in (('l', X), ('r', -X)): KN.update({f'el_v{s}_ober': ((x, -.85, 1.75), (x, -.85, .95)), f'el_v{s}_unter': ((x, -.85, .95), (x, -.86, .18)), f'el_v{s}_fuss': ((x, -.86, .18), (x, -.92, 0)), f'el_h{s}_ober': ((x, .9, 1.75), (x, .85, .95)), f'el_h{s}_unter': ((x, .85, .95), (x, .88, .18)), f'el_h{s}_fuss': ((x, .88, .18), (x, .84, 0))})
    p = lade_alt('E_elefant'); bones = [b['n'] for b in p['bones']]; bewegung(p, 'elefant', np.array([KN[b][0] for b in bones], 'f8')); T = Tier(bones, KN)
    v = Vol(); v.ell((0, .10, 2.02), (.70, 1.18, .82), .1).ell((0, -.72, 2.28), (.50, .56, .60), .15).ell((0, .98, 2.10), (.56, .52, .66), .15).ell((0, .15, 2.62), (.20, 1.0, .30), .2).ell((.40, -.80, 1.85), (.24, .36, .48), .12, sym=True).ell((.38, .92, 1.75), (.26, .42, .50), .12, sym=True)
    v.keg([(0, -1.05, 2.28), (0, -1.40, 2.36)], [.46, .38], .12).ell((0, -1.52, 2.36), (.33, .38, .40), .08).ell((.135, -1.46, 2.62), (.18, .24, .18), .09, sym=True).ell((0, -1.66, 1.98), (.17, .26, .16), .08).ell((.21, -1.66, 2.10), (.12, .22, .20), .08, sym=True).ell((.27, -1.72, 2.36), (.05, .08, .05), .05, sym=True)
    v.keg([(0, -1.78, 2.22), (0, -1.97, 1.92), (0, -2.12, 1.52), (0, -2.19, 1.10), (0, -2.20, .70), (0, -2.16, .42)], [.24, .190, .145, .108, .084, .066], .06, .92)
    v.keg([(.42, -.83, 1.75), (.42, -.85, 1.30), (.42, -.85, .95), (.42, -.86, .55), (.42, -.86, .22), (.42, -.88, .02)], [.29, .235, .215, .190, .200, .238], .06, sym=True).keg([(.41, .92, 1.65), (.42, .82, 1.15), (.42, .87, .88), (.42, .88, .50), (.42, .88, .20), (.42, .87, .02)], [.33, .245, .205, .175, .185, .222], .07, sym=True)
    v.keg([(0, 1.44, 2.22), (0, 1.55, 1.85), (0, 1.60, 1.35), (0, 1.60, 1.10)], [.07, .042, .028, .022], .05)
    P, F = v.netz((-1.05, -2.45, -.30), (1.05, 1.80, 3.15), .021); P = N.glatt(P, F, 3); P, F = N.schneide(P, F, P[:, 2] - .002)
    def erl(P, n):
        b = any(q in n for q in ('_ober', '_unter', '_fuss')); ok = np.ones(len(P), bool)
        if 'ohr' in n: return np.zeros(len(P), bool)
        if n == 'el_schwanz': return (P[:, 1] > 1.42)
        if 'ruessel' in n: return (P[:, 1] < -1.80) & (P[:, 2] < 2.15)
        if b: s = 1 if n[4] == 'l' else -1; vo = n[3] == 'v'; return (P[:, 2] < 1.85) & (P[:, 0] * s > .0) & ((P[:, 1] < -.35) if vo else (P[:, 1] > .35)) & (P[:, 1] > -1.5)
        if n == 'el_kopf': return P[:, 1] < -1.05
        return (P[:, 2] > 1.25) & (P[:, 1] < 1.62)
    import scipy.sparse as sp; Wh = T.gewn(erl, 4, 3)(P); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); M_ = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(P),) * 2).tocsr(); M_ = sp.diags(1 / np.maximum(np.asarray(M_.sum(1)).ravel(), 1)) @ M_
    for _ in range(8): Wh = .5 * Wh + .5 * (M_ @ Wh)
    tr = N.cKDTree(P); gg = lambda Q: (lambda d, i: (Wh[i] * (lambda w: w / w.sum(1, keepdims=True))(1 / np.maximum(d, 1e-4))[..., None]).sum(1))(*tr.query(Q, k=3))
    def haut(p, n):
        w = fbm(p, 2.2, 4, 1); g = fbm(p, 14, 3, 2); r1 = np.abs(fbm(p * [1, 1, 2.2], 19, 3, 4) - .5) * 2; r2 = np.abs(fbm(p * [1.6, 1, 1], 48, 2, 6) - .5) * 2; ru = (p[:, 1] < -1.85) & (p[:, 2] < 2.0); ring = np.abs(np.sin(p[:, 2] * 62 + 1.5 * fbm(p, 7, 2, 3))) ** .6; h = np.where(ru, .008 * ring, .0055 * ss(0, .22, r1) + .003 * ss(0, .25, r2)); c = A(.40, .365, .33) * (.62 + .34 * w + .22 * g)[:, None] * (.80 + .20 * np.where(ru, ring, ss(0, .22, r1)))[:, None]; c = mix(c, A(.42, .33, .23), .45 * ss(.9, .1, p[:, 2]) * fbm(p, 5, 3, 9)); c = mix(c, A(.50, .36, .31), .30 * ss(.52, .7, fbm(p, 6, 3, 12)) * (p[:, 1] < -1.4))
        x = np.abs(p[:, 0]); e = np.hypot(p[:, 1] + 1.745, p[:, 2] - 2.365); m = L.M(len(p), c, h, .88); au = ss(.026, .022, e) * (x > .22); m['c'] = mix(m['c'], A(.05, .03, .02), au); m['r'] = np.where(au > .5, .12, m['r']); m['h'] += .012 * np.exp(-((e - .040) / .012) ** 2) * (x > .2)
        for y0 in (-.86, .88):
            d = np.arctan2(p[:, 0] - np.sign(p[:, 0]) * .42, -(p[:, 1] - y0)); na = (np.abs(((d / .52 + .5) % 1) - .5) < .30) & (np.abs(d) < 1.35) & (p[:, 2] < .085) & (p[:, 2] > .01) & (np.abs(p[:, 1] - y0) < .35); m['c'] = mix(m['c'], A(.60, .53, .42), na * .8); m['h'] += .010 * na; m['r'] = np.where(na, .55, m['r'])
        return m
    LP, LF = N.dezimiere(P, F, 3300, np.clip(1 - .6 * ss(-1.05, -1.25, P[:, 1]), .1, 1)); c = LP[LF].mean(1); kopf = c[:, 1] < -1.12; bn = (c[:, 2] < 1.30) & ~kopf
    for nme, Fx, d in (('kopf', LF[kopf], .55), ('beine', LF[bn], .38), ('rumpf', LF[~bn & ~kopf], .34)): T.teil('haut_' + nme, (P, F), N.aufraeumen(LP, Fx), haut, gg, d)
    for s, b in ((1, 'el_ohr_l'), (-1, 'el_ohr_r')):
        def ohr(nu, nv):
            u, t = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); a = -1.32 + u * 2.55; R = .56 * (1 - .22 * np.cos(a * 2.1 + .5)) * (1 + .20 * (a < 0) * np.sin(-a * 2)) ; z = 2.32 + np.sin(a) * R * t * 1.02; out = np.cos(a) * R * t; y = -1.40 + out * .52; x = .33 + out * .86 + .035 * np.sin(u * 13) * t ** 2 - .05 * t ** 3 + .03 * (1 - t); X = np.stack([x * s, y, z], -1); P_, F_ = blech(X, .022); n = N.normalen(*gitter(X)); return (P_, F_) if (n[:, 1] * -1).mean() > 0 else blech(X[::-1], .022)
        def om(p, n): m = haut(p + [0, 0, .0], n); q = np.hypot(p[:, 1] + 1.38, p[:, 2] - 2.32); ad = np.abs(np.sin(np.arctan2(p[:, 2] - 2.32, p[:, 1] + 1.38) * 7 + 2 * fbm(p, 5, 2, 2))) ; m['h'] = m['h'] * .5 + .004 * ss(.12, 0, ad); m['c'] = mix(m['c'], A(.52, .39, .34) * (.8 + .3 * fbm(p, 9, 2, 5))[:, None], .5 * ss(.25, .55, q)); return m
        T.teil(b, ohr(40, 20), ohr(12, 5), om, lambda P, b=b: (lambda t: (lambda W: (W.__setitem__((slice(None), bones.index(b)), t), W.__setitem__((slice(None), bones.index('el_kopf')), 1 - t), W)[2])(np.zeros((len(P), len(bones)))))(ss(.33, .45, np.abs(P[:, 0]))), .45)
        z = bez((.17 * s, -1.80, 1.98), (.22 * s, -2.08, 1.62), (.27 * s, -2.48, 1.56), (.25 * s, -2.72, 1.86), n=26); r = np.interp(np.linspace(0, 1, 26), [0, .3, .85, 1], [.062, .058, .030, .004]); T.teil('zahn%d' % s, schlauch(z, r, 14), schlauch(z[::5], r[::5], 7), lambda p, n: L.M(len(p), A(.80, .72, .56) * (.75 + .32 * fbm(p, 18, 3, 3))[:, None], 0, .30), T.starr('el_kopf'), .6)
        ring = z[9:12]; T.teil('ring%d' % s, schlauch(ring, .062, 12), schlauch(ring[[0, 2]], .064, 7), lambda p, n: L.bronze(p, 3, .2), T.starr('el_kopf'), .5)
    qs = bez((0, 1.60, 1.16), (0, 1.62, 1.0), (0, 1.60, .84), n=12); T.teil('quaste', schlauch(qs, np.interp(np.linspace(0, 1, 12), [0, .5, 1], [.024, .045, .008]), 8), schlauch(qs[[0, 5, 11]], [.024, .045, .008], 4), lambda p, n: L.haar(p, (0, 0, -1), (.10, .08, .07), 3), T.starr('el_schwanz'), .4)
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
if 'pferd' in WAS: t = pferd(); B.backe(t, 1024, 32); B.stufen(t, (None, 1350, 420)); B.schreibe(t, 'P_pferd', AUS, 'pferd')
if 'elefant' in WAS: t = elefant(); B.backe(t, 1024, 32); B.stufen(t, (None, 1900, 600)); B.schreibe(t, 'E_elefant', AUS, 'elefant')
