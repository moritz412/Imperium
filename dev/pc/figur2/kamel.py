"""Kamel (Dromedar) v2: freies Grundnetz (kamel_grund.npz, Lizenz siehe dev/docs/lizenzen_modelle.md) auf dem Knochengerüst des Pferdes, Bewegungen aus b2_pferd.json übertragen (längere Beine, tiefer Halsbogen).
Aufruf (nach tiere2.py):  python3 kamel.py ../../proto/figuren
Nur b2_kamel.json neu ableiten (nach gangart.py, ohne Netz/Texturen):  python3 kamel.py ../../proto/figuren nurbew"""
import sys, os, json, base64, numpy as np
AUS = sys.argv[1]; NURBEW = 'nurbew' in sys.argv[2:]
X = .17
KN = {'pf_becken': ((0, .52, 1.55), (0, .2, 1.60)), 'pf_ruecken': ((0, .2, 1.60), (0, -.35, 1.60)), 'pf_brust': ((0, -.35, 1.60), (0, -.76, 1.50)), 'pf_hals1': ((0, -.78, 1.48), (0, -1.24, 1.47)), 'pf_hals2': ((0, -1.24, 1.47), (0, -1.42, 2.08)), 'pf_kopf': ((0, -1.42, 2.10), (0, -1.90, 2.00)), 'pf_schweif': ((0, .84, 1.52), (0, .93, 1.05))}
for s, x in (('l', X), ('r', -X)): KN.update({f'pf_v{s}_ober': ((x, -.56, 1.42), (x, -.58, .80)), f'pf_v{s}_unter': ((x, -.58, .80), (x, -.56, .14)), f'pf_v{s}_huf': ((x, -.56, .14), (x, -.64, 0)), f'pf_h{s}_ober': ((x, .56, 1.45), (x, .68, .82)), f'pf_h{s}_unter': ((x, .68, .82), (x, .58, .14)), f'pf_h{s}_huf': ((x, .58, .14), (x, .64, 0))})
def bew():
    d = json.load(open(f'{AUS}/b2_pferd.json')); J0 = np.array(d['j']); J = np.array([KN[b['n']][0] for b in d['bones']], 'f8'); k = 1.40
    h = np.frombuffer(base64.b64decode(d['hip']), '<f4').reshape(-1, 3).astype('f8'); h = J[0] + (h - J0[0]) * k
    for c in d['clips']:
        if c.get('speed'): c['speed'] = round(c['speed'] * 1.25, 2)
    d.update(art='kamel', j=np.round(J, 5).tolist(), hip=base64.b64encode(h.astype('<f4').tobytes()).decode(), sitz=[0, .02, 2.12]); json.dump(d, open(f'{AUS}/b2_kamel.json', 'w'), separators=(',', ':')); return [b['n'] for b in d['bones']]
if NURBEW: bew(); print('b2_kamel.json neu abgeleitet:', AUS); sys.exit(0)
sys.argv = ['tiere.py', AUS, AUS, 'nichts']
from tiere import *
import figur as FG, scipy.sparse as sp
from scipy.spatial.transform import Rotation as Ro
def grundnetz():
    """Grundnetz stueckweise auf das Kamelskelett verformen; liefert hohes Netz und eine Abbildung fuer Merkpunkte (Auge usw.)"""
    from scipy.interpolate import PchipInterpolator as PC
    d = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kamel_grund.npz')); Q = d['P'].astype('f8'); F = d['F'].astype('i8')
    fy = PC([-6.3, -4.6, -3.5, -2.5, -1.5, .65, 2.9, 3.8], [-1.95, -1.48, -1.17, -.83, -.56, .06, .62, .90]); gz = PC([0, .55, 2.35, 4.0, 5.2, 6.3, 7.7, 8.3], [0, .14, .80, 1.17, 1.48, 1.79, 2.14, 2.27])
    M = lambda q: np.array([q[0] * .248, float(fy(q[1])), float(gz(q[2]))])
    P = np.stack([Q[:, 0] * .248, fy(Q[:, 1]), gz(Q[:, 2])], 1)
    K = lambda n, i: np.array(KN[n][i], 'f8')
    T = [(n, K(n, 0), K(n, 1), K(n, 0), K(n, 1), False) for n in ('pf_becken', 'pf_ruecken', 'pf_brust')]
    for n, a, b in (('pf_hals1', (0, -2.4, 5.45), (0, -4.0, 5.75)), ('pf_hals2', (0, -4.0, 5.75), (0, -4.75, 7.6)), ('pf_kopf', (0, -4.75, 7.6), (0, -6.1, 7.5))): T.append((n, M(a), M(b), K(n, 0), K(n, 1), n != 'pf_kopf'))
    for s, sx in (('l', 1), ('r', -1)):
        for v, J in (('v', ((.68, -1.9, 4.9), (.68, -1.5, 2.35), (.68, -1.5, .55))), ('h', ((.68, 2.75, 5.0), (.68, 3.15, 2.15), (.68, 2.85, .55)))):
            j = [M((x * sx, y, z)) for x, y, z in J]; o, u, h = f'pf_{v}{s}_ober', f'pf_{v}{s}_unter', f'pf_{v}{s}_huf'
            T.append((o, j[0], j[1], K(o, 0), K(o, 1), True)); T.append((u, j[1], j[2], K(u, 0), K(u, 1), True)); T.append((h, j[2], j[2] + [0, 0, -.14], K(h, 0), K(h, 0) + [0, 0, -.14], False))
    D = np.full((len(P), len(T)), np.inf); y, z = P[:, 1], P[:, 2]
    for i, (n, a, b, A_, B_, st) in enumerate(T):
        ab = b - a; t = np.clip((P - a) @ ab / (ab @ ab), 0, 1); dd = np.linalg.norm(P - a - t[:, None] * ab, axis=1); ok = np.ones(len(P), bool)
        if n[3] in 'vh' and n[4] in 'lr':
            ok = (P[:, 0] * (1 if n[4] == 'l' else -1) > 0) & (z < (1.35 if n[3] == 'v' else 1.40)) & ((y < -.25) if n[3] == 'v' else (y > .28))
        elif 'hals' in n: ok = (y < -.62) & (z > 1.15)
        elif n == 'pf_kopf': ok = (y < -1.33) & (z > 1.80)
        else: ok = z > .95
        D[ok, i] = dd[ok]
    D[~np.isfinite(D).any(1), 1] = 1.
    W = 1 / np.maximum(D, .03) ** 4; W /= W.sum(1, keepdims=True)
    E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); Ad = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(P),) * 2).tocsr(); Ad = sp.diags(1 / np.maximum(np.asarray(Ad.sum(1)).ravel(), 1)) @ Ad
    for _ in range(50): W = .3 * W + .7 * (Ad @ W)
    for i, t in enumerate(T):
        if t[0].endswith('_huf'):
            sel = (z < .11) & (P[:, 0] * (1 if t[0][4] == 'l' else -1) > 0) & ((y < 0) if t[0][3] == 'v' else (y > 0)); W[sel] = 0; W[sel, i] = 1
    W /= W.sum(1, keepdims=True); R_ = np.zeros_like(P)
    for i, (n, a, b, A_, B_, st) in enumerate(T):
        u = (b - a) / np.linalg.norm(b - a); U = (B_ - A_) / np.linalg.norm(B_ - A_); ax = np.cross(u, U); w = np.arctan2(np.linalg.norm(ax), u @ U); Rm = np.eye(3) if n.endswith('_huf') else Ro.from_rotvec(ax / max(np.linalg.norm(ax), 1e-9) * w).as_matrix()
        x = P - a
        if st: x = x + ((np.linalg.norm(B_ - A_) / np.linalg.norm(b - a) - 1) * (x @ u))[:, None] * u
        R_ += W[:, i:i + 1] * (x @ Rm.T + A_)
    R_ = N.glatt(R_, F, 2); R_[:, 2] = np.maximum(R_[:, 2], 0)
    merk = lambda q: R_[np.argmin(np.linalg.norm(Q - q, axis=1))]
    R2, F2 = N.unterteile(R_, F, 1)
    return R2, F2, merk
def kamel():
    bones = bew(); T = Tier(bones, KN)
    P, F, merk = grundnetz()
    def erl(P, n):
        b = any(q in n for q in ('_ober', '_unter', '_huf')); y, z = P[:, 1], P[:, 2]
        if n == 'pf_schweif': return np.zeros(len(P), bool)
        s = 1 if ('_vl' in n or '_hl' in n) else -1; vo = '_v' in n; ok = np.ones(len(P), bool)
        if b: ok &= (z < (1.46 if vo else 1.52)) & (P[:, 0] * s > -.005) & ((y < -.30) if vo else (y > .28)) & (y > -1.0)
        else: ok &= (z > 1.05) | (np.abs(P[:, 0]) < .05)
        if n == 'pf_kopf': ok &= (y < -1.33) & (z > 1.90)
        if n.startswith('pf_hals'): ok &= (y < -.62) & (z > 1.15)
        if n in ('pf_brust', 'pf_ruecken', 'pf_becken'): ok &= y > -1.0
        return ok
    Wh = T.gewn(erl, 4, 3)(P); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); M_ = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(P),) * 2).tocsr(); M_ = sp.diags(1 / np.maximum(np.asarray(M_.sum(1)).ravel(), 1)) @ M_
    for i_, n_ in enumerate(bones):   # Bauch hinter dem Ellbogen und vor der Kniefalte bleibt am Rumpf
        if not any(q in n_ for q in ('_ober', '_unter')): continue
        v_ = n_[3] == 'v'; y_ = P[:, 1]; weg = Wh[:, i_] * ss(.98, 1.30, P[:, 2]) * (ss(-.52, -.34, y_) if v_ else ss(.46, .28, y_)); Wh[:, i_] -= weg; Wh[:, bones.index('pf_brust' if v_ else 'pf_becken')] += weg
    tb = (.70 * ss(-.68, -.82, P[:, 1]) * ss(1.05, 1.22, P[:, 2]) * ss(1.62, 1.48, P[:, 2]))[:, None]; Wh = Wh * (1 - tb); Wh[:, bones.index('pf_brust')] += tb[:, 0]
    for _ in range(30): Wh = .5 * Wh + .5 * (M_ @ Wh)
    ts = ss(.852, .888, P[:, 1]) * ss(1.56, 1.46, P[:, 2]) * ss(.95, 1.05, P[:, 2]); Wh *= (1 - ts)[:, None]; Wh[:, bones.index('pf_schweif')] += ts   # Schweifruebe
    for n_ in bones:   # Sohlen bleiben starr
        if n_.endswith('_huf'): sel = (P[:, 2] < .09) & (P[:, 0] * (1 if n_[4] == 'l' else -1) > 0) & ((P[:, 1] < 0) if n_[3] == 'v' else (P[:, 1] > 0)); Wh[sel] = 0; Wh[sel, bones.index(n_)] = 1
    tr = N.cKDTree(P)
    def gg(Q): d, i = tr.query(Q, k=3); w = 1 / np.maximum(d, 1e-4); w /= w.sum(1, keepdims=True); return (Wh[i] * w[..., None]).sum(1)
    def strecke(p, a, b):   # Abstand in der Seitenansicht (y, z) zur Strecke a-b
        a, b = np.array(a), np.array(b); q = p[:, 1:] - a; ab = b - a; t = np.clip(q @ ab / (ab @ ab), 0, 1); return np.linalg.norm(q - t[:, None] * ab, axis=1)
    def fell(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; w = fbm(p, 5, 3, 1); h = fbm(p * [1, .5, .4], 120, 2, 3); zo = fbm(p, 26, 3, 7); hals = (y < -.70) & (y > -1.48)
        wolle = np.clip(ss(1.86, 2.0, z) * (y > -.6) + ss(.10, .0, np.abs(y + .60) - .10) * ss(1.12, 1.55, z) * .7 + hals * ss(.4, -.6, n[:, 2] - .6 * n[:, 1] * 0) * .8 + (z > 2.18) * (y > -1.5), 0, 1)
        bein = ss(1.05, .5, z); knie = np.maximum(np.exp(-((z - .82) / .06) ** 2) * (n[:, 1] < -.2) * (y < 0), np.exp(-(np.hypot(y + .40, z - 1.16) / .13) ** 4) * (n[:, 2] < -.45) * (x < .12))
        g = .66 * (.84 + .20 * w + .12 * (h - .5)) * (1 - .20 * bein) * (1 - .22 * ss(1.45, 1.2, z) * ss(-.66, -.30, y)) * (1 - .52 * wolle * (.35 + zo)) * (.80 + .40 * fbm(p, 13, 3, 11)); m = L.M(len(p), np.repeat(g[:, None], 3, 1), (h - .5) * .0008 + wolle * (zo - .5) * .018, .72 + .14 * w, 0, 2.)
        ho = A(.34, .26, .20) * (.7 + .5 * zo)[:, None]; knie = knie * ss(.25, .75, fbm(p, 40, 2, 9) + .15); m['c'] = mix(m['c'], A(.20, .15, .11) * (.7 + .5 * zo)[:, None], knie * .55)
        # Auge mit schwerem Lid, Nüstern als Schlitz, Maulspalte (Merkpunkte aus dem Grundnetz)
        e = np.hypot((y + 1.537) / 1.5, z - 2.136); au = ss(.0150, .0115, e) * (x > .05); m['c'] = mix(m['c'], A(.03, .02, .015), au); m['r'] = np.where(au > .5, .10, m['r']); m['k'] = np.where(au > .5, 0, m['k']); lid = np.exp(-((e - .022) / .006) ** 2) * (x > .05); m['h'] += .003 * lid; m['c'] = m['c'] * (1 - .45 * lid)[:, None]
        nu = np.exp(-((strecke(p, (-1.762, 2.092), (-1.792, 2.066)) / .0085) ** 4)) * (x > .012); m['c'] = m['c'] * (1 - .82 * nu)[:, None]; m['h'] -= .005 * nu
        ma = np.exp(-((np.minimum(strecke(p, (-1.83, 2.012), (-1.765, 2.014)), strecke(p, (-1.765, 2.014), (-1.69, 2.037))) / .0045) ** 2)); m['c'] = m['c'] * (1 - .65 * ma)[:, None]; m['h'] -= .003 * ma
        so = (z < .030); m['c'] = np.where(so[:, None], A(.20, .16, .13), m['c']); m['k'] = np.where(so, 0, m['k'])
        # Halfter: Nasenriemen, Backenriemen, Genickriemen, geflochten
        ax = norm(np.array([0, -.97, -.24])); l = (p - [0, -1.40, 2.17]) @ ax; kopf = (y < -1.36) & (y > -1.76) & (z > 1.96)
        r1 = np.abs(l - .285) < .012; r2 = (np.abs(l - .035) < .011) & (z > 2.0); r3 = (strecke(p, (-1.425, 2.19), (-1.675, 2.07)) < .0095) & (x > .03); r = kopf & (r1 | r2 | r3); q = np.floor((y * 1.3 + z) / .016) % 2; c_ = np.where(q[:, None] > 0, A(.52, .13, .09), A(.66, .52, .28)); f_ = L.stoff(p, (1, 1, 1), False, None, 1.5, 4); f_['c'] = f_['c'] * c_; f_['h'] += .005; m = L.ueber(m, f_, r * 1.); return m
    LP, LF = N.dezimiere(P, F, 3500, np.clip(1 - .75 * ss(-1.30, -1.45, P[:, 1]) - .3 * ss(1.0, .7, P[:, 2]), .1, 1)); c = LP[LF].mean(1); kopf = (c[:, 1] < -1.36) & (c[:, 2] > 1.9)
    for nme, Fx, d in (('kopf', LF[kopf], 1.4), ('rumpf', LF[~kopf], .68)):   # Beine nicht abtrennen: sonst sichtbare Farbkante am Bauch
        T.teil('fell_' + nme, (P, F), N.aufraeumen(LP, Fx), fell, gg, d)
    s_ = bez((0, .884, 1.30), (0, .895, 1.22), (0, .91, 1.12), (0, .915, .97), n=22); r_ = np.interp(np.linspace(0, 1, 22), [0, .3, .65, .85, 1], [.012, .022, .036, .034, .005])
    T.teil('schweif', schlauch(s_, r_, 10), schlauch(s_[[0, 5, 12, 15, 19, 21]], r_[[0, 5, 12, 15, 19, 21]], 5), lambda p, n: L.haar(p, (0, .1, -1), (.24, .16, .10), 4), lambda P: (lambda t: (lambda W: (W.__setitem__((slice(None), bones.index('pf_schweif')), t), W.__setitem__((slice(None), bones.index('pf_becken')), 1 - t), W)[2])(np.zeros((len(P), len(bones)))))(np.ones(len(P))), .7)
    # Satteldecke mit Streifenmuster und Fransen
    nn = N.normalen(P, F); Q = P + nn * (.018 + .005 * (fbm(P, 9, 3, 5) - .5))[:, None]; rand = lambda q: np.minimum(np.minimum(.52 - q[:, 1], q[:, 1] + .46), q[:, 2] - 1.42); fz = rand(Q) - .012 * np.sin(Q[:, 1] * 33); a_, b_ = N.groesstes(*N.schneide(Q, F, fz)); a_ = N.glatt(a_, b_, 12)
    def decke(p, n):
        m = L.stoff(p, (.64, .61, .56), True, None, 2.2, 4); e = rand(p); t = p[:, 2] * 1.; b1 = np.abs((t / .115) % 1 - .5) < .10; zick = np.abs(((t + .035 * np.abs(((p[:, 1] / .07) % 1) - .5) * 2) / .115) % 1 - .02) < .10; k = (b1 | (e < .05)) & (e > .03); m['c'] = mix(m['c'], A(.72, .60, .38) * (.8 + .3 * vn(p, 60))[:, None], k * .9); m['k'] = np.where(k, 0, m['k']); m['c'] = mix(m['c'], A(.16, .09, .07), (zick & ~k & (e > .05)) * .75); fr = e < .028; m['c'] = mix(m['c'], A(.62, .50, .30) * (.45 + .8 * (np.sin(p[:, 1] * 420) > 0))[:, None], fr * .95); m['k'] = np.where(fr, 0, m['k']); m['h'] += .002 * k; return m
    T.teil('decke', FG.Figur.kante(None, (a_, b_), .010, .025), FG.Figur.kante(None, N.dezimiere(a_, b_, 460), .010, .025), decke, gg, .8)
    # Holzsattel: zwei Bögen vor und hinter dem Höcker, Kissen dazwischen, Längshölzer
    sb = T.starr('pf_ruecken'); hz = lambda ac: (lambda p, n: L.holz(p, ac, (.40, .26, .14), 3))
    for i, (y, hh) in enumerate(((-.27, 2.27), (.40, 2.20))):
        for s in (1, -1): b_ = bez((.245 * s, y + .02, 1.60), (.215 * s, y, 1.88), (.03 * s, y - .01, hh), n=14); T.teil('bogen%d%d' % (i, s), schlauch(b_, .024, 10), schlauch(b_[[0, 7, 13]], .025, 5), hz((s * -.5, 0, 1)), sb, .7)
        T.teil('knauf%d' % i, dreher([(.001, .07), (.030, .055), (.034, .03), (.018, .0), (.020, -.05)], 14, (0, y - .01, hh)), dreher([(.001, .07), (.034, .03), (.018, -.05)], 6, (0, y - .01, hh)), lambda p, n: L.bronze(p, 3), sb, .7)
    for s in (1, -1): b_ = np.array([(.235 * s, -.34, 1.74), (.245 * s, .06, 1.75), (.235 * s, .47, 1.72)]); T.teil('latte%d' % s, schlauch(bez(*b_, n=10), .020, 8), schlauch(b_[[0, 2]], .021, 5), hz((0, 1, 0)), sb, .6)
    u_, t_ = np.meshgrid(np.linspace(-1, 1, 21), np.linspace(-1, 1, 21), indexing='ij'); kiss = lambda u, t: np.stack([u * .205, .065 + t * .285, 2.135 - .20 * np.abs(u) ** 2.2 + .045 * np.abs(t) ** 3 + .018 * (1 - np.abs(u) ** 4) * (1 - np.abs(t) ** 4)], -1)
    def pl(n): u, t = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, n), indexing='ij'); X = kiss(u, t); a, b = blech(X, .05); return (a, b) if N.normalen(*gitter(X))[:, 2].mean() > 0 else blech(X[::-1], .05)
    def km(p, n): m = L.stoff(p, (.60, .57, .52), True, None, 2.5, 8); k = np.abs((p[:, 1] / .075) % 1 - .5) < .07; m['c'] = mix(m['c'], A(.45, .16, .10), k * .85); m['k'] = np.where(k, 0, m['k']); m['h'] -= .004 * k; return m
    T.teil('kissen', pl(22), pl(6), km, sb, .8)
    # Satteltaschen mit Quasten
    S0 = N.Strahl(P, F); yy, zz_ = np.meshgrid(np.linspace(.17, .43, 9), np.linspace(1.36, 1.68, 9)); o_ = np.stack([np.ones(yy.size), yy.ravel(), zz_.ravel()], 1); t_, _, _ = S0.treffer(o_, np.tile([-1., 0, 0], (yy.size, 1))); tx = max(.285, float(np.max(1 - t_[np.isfinite(t_)])) + .012)
    for s in (1, -1):
        def ta(n): 
            u, t = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, n), indexing='ij'); X = np.stack([s * (tx + .055 * np.sin(np.pi * t) * (1 - u ** 4)), .30 + u * .15, 1.70 - .36 * t], -1); a, b = blech(X, .03); return (a, b) if (N.normalen(*gitter(X))[:, 0] * s).mean() > 0 else blech(X[::-1], .03)
        def tm(p, n): m = L.leder(p, (.36, .22, .12), 5); y, z = p[:, 1] - .30, p[:, 2]; r = np.abs(np.abs(y) / .13 + np.abs(z - 1.52) / .16 - 1) < .10; m['c'] = mix(m['c'], A(.66, .50, .26), r * .8); kl = np.abs(z - 1.60 - .3 * y * y) < .006; m['h'] -= .003 * kl; m['c'] = m['c'] * (1 - .4 * kl)[:, None]; return m
        T.teil('tasche%d' % s, ta(16), ta(5), tm, gg, .7)
        for i, y in enumerate((-.38, .18, .44)): o_ = np.array([(1., y, z_) for z_ in (1.45, 1.36, 1.26)]); t_, _, _ = S0.treffer(o_, np.tile([-1., 0, 0], (3, 1))); qx = max(.262, float(np.max(np.where(np.isfinite(t_), 1 - t_, 0))) + .022); q = np.array([(qx * s, y, 1.45), ((qx + .008) * s, y, 1.36), ((qx + .006) * s, y + .01, 1.24)]); T.teil('quaste%d%d' % (s, i), schlauch(bez(*q, n=10), np.interp(np.linspace(0, 1, 10), [0, .2, .4, 1], [.007, .008, .020, .026]), 8), schlauch(q, [.008, .018, .026], 4), lambda p, n: L.haar(p, (0, 0, -1), (.50, .14, .09), 6), gg, .5)
    # Bauchgurt, Zügel
    a = np.arange(40) / 40 * 2 * np.pi; S = N.Strahl(P, F)
    def gurt(y0, n): a = np.arange(n) / n * 2 * np.pi; c = np.array([0, y0, 1.55]); D = np.stack([np.sin(a), 0 * a, np.cos(a)], 1); t, _, _ = S.treffer(c + D * 1.5, -D); return c + D * (1.5 - t + .016)[:, None]
    T.teil('gurt', schlauch(gurt(-.20, 48), .026, 8, zu=True, flach=.3), schlauch(gurt(-.20, 14), .030, 4, zu=True, flach=.35), lambda p, n: L.leder(p, (.27, .16, .09), 6), gg, .5)
    z = bez((.075, -1.68, 2.05), (.24, -1.30, 1.72), (.14, -.75, 1.98), (.04, -.30, 2.24), n=24)
    zw = lambda P: gg(np.c_[P[:, 0] * .4, P[:, 1:]])
    for s in (1, -1): zz = z * [s, 1, 1]; T.teil('zuegel%d' % s, schlauch(zz, .007, 6), schlauch(zz[[0, 6, 12, 18, 23]], .008, 3), lambda p, n: L.stoff(p, (.46, .16, .10), False), zw, .4)
    return T
t = kamel(); B.backe(t, 1024, 32); B.stufen(t, (None, 1450, 440)); B.schreibe(t, 'K_kamel', AUS, 'kamel')
