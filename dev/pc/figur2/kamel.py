"""Kamel (Dromedar) v2: eigenes Volumen auf dem Knochengerüst des Pferdes, Bewegungen aus b2_pferd.json übertragen (längere Beine, tiefer Halsbogen).
Aufruf (nach tiere2.py):  python3 kamel.py ../../proto/figuren"""
import sys, json, base64, numpy as np
AUS = sys.argv[1]; sys.argv = ['tiere.py', AUS, AUS, 'nichts']
from tiere import *
import figur as FG, scipy.sparse as sp
X = .17
KN = {'pf_becken': ((0, .52, 1.55), (0, .2, 1.60)), 'pf_ruecken': ((0, .2, 1.60), (0, -.35, 1.60)), 'pf_brust': ((0, -.35, 1.60), (0, -.76, 1.50)), 'pf_hals1': ((0, -.78, 1.48), (0, -1.24, 1.47)), 'pf_hals2': ((0, -1.24, 1.47), (0, -1.42, 2.08)), 'pf_kopf': ((0, -1.42, 2.10), (0, -1.90, 2.00)), 'pf_schweif': ((0, .84, 1.52), (0, .93, 1.05))}
for s, x in (('l', X), ('r', -X)): KN.update({f'pf_v{s}_ober': ((x, -.56, 1.42), (x, -.58, .80)), f'pf_v{s}_unter': ((x, -.58, .80), (x, -.56, .14)), f'pf_v{s}_huf': ((x, -.56, .14), (x, -.64, 0)), f'pf_h{s}_ober': ((x, .56, 1.45), (x, .68, .82)), f'pf_h{s}_unter': ((x, .68, .82), (x, .58, .14)), f'pf_h{s}_huf': ((x, .58, .14), (x, .64, 0))})
def bew():
    d = json.load(open(f'{AUS}/b2_pferd.json')); J0 = np.array(d['j']); J = np.array([KN[b['n']][0] for b in d['bones']], 'f8'); k = 1.40
    h = np.frombuffer(base64.b64decode(d['hip']), '<f4').reshape(-1, 3).astype('f8'); h = J[0] + (h - J0[0]) * k
    for c in d['clips']:
        if c.get('speed'): c['speed'] = round(c['speed'] * 1.25, 2)
    d.update(art='kamel', j=np.round(J, 5).tolist(), hip=base64.b64encode(h.astype('<f4').tobytes()).decode(), sitz=[0, .02, 2.12]); json.dump(d, open(f'{AUS}/b2_kamel.json', 'w'), separators=(',', ':')); return [b['n'] for b in d['bones']]
def kamel():
    bones = bew(); T = Tier(bones, KN); v = Vol()
    # Rumpf: tiefe Brust, stark aufgezogener Bauch, Höcker
    v.ell((0, -.02, 1.55), (.285, .60, .30), .06).ell((0, -.42, 1.46), (.235, .34, .37), .08).ell((0, .50, 1.55), (.225, .36, .26), .08).ell((0, -.30, 1.10), (.075, .13, .06), .05).ell((0, .10, 1.86), (.165, .40, .26), .12).ell((0, .12, 2.02), (.095, .20, .14), .10)
    v.ell((.15, -.50, 1.48), (.085, .17, .27), .06, (-12, 0, 0), sym=True).ell((.12, .56, 1.50), (.115, .20, .25), .06, sym=True).ell((0, .84, 1.52), (.045, .06, .07), .05)
    # Hals: tief angesetzt, erst nach vorn unten, dann steil hoch
    v.keg(bez((0, -.62, 1.52), (0, -1.02, 1.26), (0, -1.36, 1.38), (0, -1.36, 1.78), (0, -1.42, 2.08), n=9), [.205, .175, .150, .130, .115, .104, .096, .090, .086], .05, .78)
    # Kopf: langer schmaler Schädel, Wulst über dem Auge, hängende Lippe
    v.ell((0, -1.46, 2.13), (.086, .13, .092), .04).keg([(0, -1.50, 2.12), (0, -1.68, 2.075), (0, -1.86, 2.02)], [.078, .058, .046], .035, .92).ell((0, -1.90, 1.995), (.045, .050, .046), .02).ell((.020, -1.925, 1.965), (.020, .024, .036), .012, sym=True).ell((0, -1.845, 1.945), (.034, .060, .024), .02).keg([(.030, -1.50, 2.035), (.020, -1.68, 1.985), (.012, -1.83, 1.945)], [.044, .032, .022], .02, 1., True).ell((.062, -1.545, 2.152), (.026, .046, .022), .018, sym=True)
    v.keg([(.066, -1.385, 2.17), (.092, -1.365, 2.215), (.098, -1.36, 2.255)], [.017, .021, .005], .014, .9, True)
    # Beine: Ellbogen am Brustpolster, dicke Knie, dünne Röhren, breite Sohlen
    v.keg([(X, -.52, 1.42), (X, -.57, 1.12), (X, -.585, .86)], [.105, .072, .050], .05, sym=True).ell((X, -.590, .80), (.056, .062, .078), .025, sym=True).keg([(X, -.582, .74), (X, -.562, .24)], [.040, .034], .02, .92, True).ell((X, -.558, .17), (.044, .048, .046), .02, sym=True).keg([(X, -.565, .13), (X, -.60, .07)], [.036, .050], .025, 1., True)
    v.ell((X, .55, 1.32), (.092, .17, .26), .06, (8, 0, 0), sym=True).keg([(X, .58, 1.18), (X, .64, .96), (X, .675, .86)], [.088, .058, .046], .045, sym=True).ell((X, .685, .82), (.046, .056, .076), .025, sym=True).keg([(X, .675, .76), (X, .592, .24)], [.040, .034], .02, .92, True).ell((X, .580, .17), (.044, .048, .046), .02, sym=True).keg([(X, .575, .13), (X, .60, .07)], [.036, .050], .025, 1., True)
    for y in (-.635, .605): v.ell((X, y, .035), (.092, .115, .042), .03, sym=True).ell((X + .038, y - .085, .034), (.044, .058, .036), .012, sym=True).ell((X - .038, y - .085, .034), (.044, .058, .036), .012, sym=True)
    hP, hF = v.netz((-.40, -2.05, -.06), (.40, 1.0, 2.36), .0115); hP = N.glatt(hP, hF, 3); P, F = N.schneide(hP, hF, hP[:, 2] - .004)
    def erl(P, n):
        b = any(q in n for q in ('_ober', '_unter', '_huf')); y, z = P[:, 1], P[:, 2]
        if n == 'pf_schweif': return np.zeros(len(P), bool)
        s = 1 if ('_vl' in n or '_hl' in n) else -1; vo = '_v' in n; ok = np.ones(len(P), bool)
        if b: ok &= (z < (1.42 if vo else 1.46)) & (P[:, 0] * s > -.005) & ((y < -.32) if vo else (y > .30)) & (y > -1.0)
        else: ok &= (z > 1.05)
        if n == 'pf_kopf': ok &= (y < -1.33) & (z > 1.90)
        if n.startswith('pf_hals'): ok &= y < -.62
        if n in ('pf_brust', 'pf_ruecken', 'pf_becken'): ok &= y > -1.0
        return ok
    Wh = T.gewn(erl, 4, 3)(P); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); M_ = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(P),) * 2).tocsr(); M_ = sp.diags(1 / np.maximum(np.asarray(M_.sum(1)).ravel(), 1)) @ M_
    for _ in range(12): Wh = .5 * Wh + .5 * (M_ @ Wh)
    tr = N.cKDTree(P)
    def gg(Q): d, i = tr.query(Q, k=3); w = 1 / np.maximum(d, 1e-4); w /= w.sum(1, keepdims=True); return (Wh[i] * w[..., None]).sum(1)
    def fell(p, n):
        x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; w = fbm(p, 5, 3, 1); h = fbm(p * [1, .5, .4], 120, 2, 3); zo = fbm(p, 26, 3, 7); hals = (y < -.70) & (y > -1.48)
        wolle = np.clip(ss(1.86, 2.0, z) * (y > -.6) + ss(.10, .0, np.abs(y + .60) - .10) * (z > 1.2) * .7 + hals * ss(.4, -.6, n[:, 2] - .6 * n[:, 1] * 0) * .8 + (z > 2.18) * (y > -1.5), 0, 1)
        bein = ss(1.05, .5, z); knie = np.maximum(np.exp(-((z - .80) / .055) ** 2) * (n[:, 1] < -.2) * (y < 0), np.exp(-(np.hypot(y + .30, z - 1.05) / .11) ** 4))
        g = .66 * (.84 + .20 * w + .12 * (h - .5)) * (1 - .20 * bein) * (1 - .22 * ss(1.45, 1.2, z) * (y > -.5)) * (1 - .52 * wolle * (.35 + zo)) * (.80 + .40 * fbm(p, 13, 3, 11)); m = L.M(len(p), np.repeat(g[:, None], 3, 1), (h - .5) * .0008 + wolle * (zo - .5) * .018, .72 + .14 * w, 0, 2.)
        ho = A(.34, .26, .20) * (.7 + .5 * zo)[:, None]; m['c'] = mix(m['c'], ho, knie * .8); m['k'] = np.where(knie > .5, 0, m['k'])
        # Auge mit schwerem Lid, Nüstern als Schlitz, Maulspalte
        e = np.hypot((y + 1.552) / 1.35, z - 2.122); au = ss(.0125, .0095, e) * (x > .045); m['c'] = mix(m['c'], A(.03, .02, .015), au); m['r'] = np.where(au > .5, .10, m['r']); m['k'] = np.where(au > .5, 0, m['k']); lid = np.exp(-((e - .018) / .006) ** 2) * (x > .04); m['h'] += .005 * lid; m['c'] = m['c'] * (1 - .5 * lid)[:, None]
        nu = np.exp(-(((y + 1.905) + .6 * (z - 2.010)) / .0075) ** 2 - ((z - 2.010) / .022) ** 2) * (x > .012); m['c'] = m['c'] * (1 - .85 * nu)[:, None]; m['h'] -= .006 * nu
        ma = np.exp(-(((z - 1.962) - .22 * (y + 1.90)) / .0042) ** 2) * (y < -1.70) * (z < 2.02); m['c'] = m['c'] * (1 - .65 * ma)[:, None]; m['h'] -= .004 * ma; so = (z < .028); m['c'] = np.where(so[:, None], A(.20, .16, .13), m['c']); m['k'] = np.where(so, 0, m['k'])
        # Halfter: Nasenriemen, Backenriemen, Genickriemen, geflochten
        kopf = (y < -1.40) & (z > 1.90); l = -(y + 1.42) - .22 * (z - 2.10) * -1; r1 = np.abs(l - .315) < .011; r2 = (np.abs(l - .035) < .011) & (z > 2.0); r3 = (np.abs((z - 2.065) + .20 * (l - .17)) < .009) & (l > .03) & (l < .32) & (x > .02); r = kopf & (r1 | r2 | r3); q = np.floor((y * 1.3 + z) / .016) % 2; c_ = np.where(q[:, None] > 0, A(.52, .13, .09), A(.66, .52, .28)); f_ = L.stoff(p, (1, 1, 1), False, None, 1.5, 4); f_['c'] = f_['c'] * c_; f_['h'] += .005; m = L.ueber(m, f_, r * 1.); return m
    LP, LF = N.dezimiere(P, F, 3500, np.clip(1 - .75 * ss(-1.30, -1.45, P[:, 1]) - .3 * ss(1.0, .7, P[:, 2]), .1, 1)); c = LP[LF].mean(1); kopf = (c[:, 1] < -1.36) & (c[:, 2] > 1.9); bn = c[:, 2] < 1.08
    for nme, Fx, d in (('kopf', LF[kopf], 1.4), ('beine', LF[bn & ~kopf], .72), ('rumpf', LF[~bn & ~kopf], .66)): T.teil('fell_' + nme, (P, F), N.aufraeumen(LP, Fx), fell, gg, d)
    s_ = bez((0, .87, 1.55), (0, .97, 1.50), (0, .98, 1.25), (0, .95, .98), n=22); r_ = np.interp(np.linspace(0, 1, 22), [0, .6, .72, .9, 1], [.030, .017, .034, .040, .006])
    T.teil('schweif', schlauch(s_, r_, 10), schlauch(s_[[0, 5, 12, 15, 19, 21]], r_[[0, 5, 12, 15, 19, 21]], 5), lambda p, n: L.haar(p, (0, .1, -1), (.24, .16, .10), 4), lambda P: (lambda t: (lambda W: (W.__setitem__((slice(None), bones.index('pf_schweif')), t), W.__setitem__((slice(None), bones.index('pf_becken')), 1 - t), W)[2])(np.zeros((len(P), len(bones)))))(ss(.86, .94, P[:, 1])), .7)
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
    for s in (1, -1):
        def ta(n): 
            u, t = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, n), indexing='ij'); X = np.stack([s * (.285 + .055 * np.sin(np.pi * t) * (1 - u ** 4)), .30 + u * .15, 1.70 - .36 * t], -1); a, b = blech(X, .03); return (a, b) if (N.normalen(*gitter(X))[:, 0] * s).mean() > 0 else blech(X[::-1], .03)
        def tm(p, n): m = L.leder(p, (.36, .22, .12), 5); y, z = p[:, 1] - .30, p[:, 2]; r = np.abs(np.abs(y) / .13 + np.abs(z - 1.52) / .16 - 1) < .10; m['c'] = mix(m['c'], A(.66, .50, .26), r * .8); kl = np.abs(z - 1.60 - .3 * y * y) < .006; m['h'] -= .003 * kl; m['c'] = m['c'] * (1 - .4 * kl)[:, None]; return m
        T.teil('tasche%d' % s, ta(16), ta(5), tm, gg, .7)
        for i, y in enumerate((-.38, .18, .44)): q = np.array([(.262 * s, y, 1.45), (.272 * s, y, 1.36), (.270 * s, y + .01, 1.24)]); T.teil('quaste%d%d' % (s, i), schlauch(bez(*q, n=10), np.interp(np.linspace(0, 1, 10), [0, .2, .4, 1], [.007, .008, .020, .026]), 8), schlauch(q, [.008, .018, .026], 4), lambda p, n: L.haar(p, (0, 0, -1), (.50, .14, .09), 6), gg, .5)
    # Bauchgurt, Zügel
    a = np.arange(40) / 40 * 2 * np.pi; S = N.Strahl(P, F)
    def gurt(y0, n): a = np.arange(n) / n * 2 * np.pi; c = np.array([0, y0, 1.55]); D = np.stack([np.sin(a), 0 * a, np.cos(a)], 1); t, _, _ = S.treffer(c + D * 1.5, -D); return c + D * (1.5 - t + .016)[:, None]
    T.teil('gurt', schlauch(gurt(-.20, 48), .026, 8, zu=True, flach=.3), schlauch(gurt(-.20, 14), .030, 4, zu=True, flach=.35), lambda p, n: L.leder(p, (.27, .16, .09), 6), gg, .5)
    z = bez((.058, -1.72, 2.02), (.22, -1.30, 1.72), (.14, -.75, 1.98), (.04, -.30, 2.24), n=24)
    zw = lambda P: gg(np.c_[P[:, 0] * .4, P[:, 1:]])
    for s in (1, -1): zz = z * [s, 1, 1]; T.teil('zuegel%d' % s, schlauch(zz, .007, 6), schlauch(zz[[0, 6, 12, 18, 23]], .008, 3), lambda p, n: L.stoff(p, (.46, .16, .10), False), zw, .4)
    return T
t = kamel(); B.backe(t, 1024, 32); B.stufen(t, (None, 1450, 440)); B.schreibe(t, 'K_kamel', AUS, 'kamel')
