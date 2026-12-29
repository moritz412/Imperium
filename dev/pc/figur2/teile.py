"""Ausruestung fuer Figuren v2. Alle Funktionen haengen Teile an eine Figur (figur.Figur)."""
import numpy as np, netz as N, malen as L
from netz import ss, fbm, vn, mix, norm, dreher, schlauch, blech, gitter, fuege, verschweissen
from figur import WAFFE, SN, SL, SQ, BOGEN
A = L.A; TAU = 2 * np.pi
def bez(*p, n=24): p = np.array(p, 'f8'); t = np.linspace(0, 1, n)[:, None]; k = len(p) - 1; from math import comb; return sum(comb(k, i) * (1 - t) ** (k - i) * t ** i * p[i] for i in range(k + 1))
def lin(pts, n): pts = np.asarray(pts, 'f8'); d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]; t = np.linspace(0, d[-1], n); return np.stack([np.interp(t, d, pts[:, k]) for k in range(pts.shape[1])], 1)

# ================= Kopf =================
KY = -.045      # Mitte des Kopfes
def th_z(p): return np.arctan2(p[:, 0], -(p[:, 1] - KY)), p[:, 2]
def schale(f, th, z, off, dicke=.004, nu=40, nv=14, fein=True):
    """Blech auf dem Kopf: th(u,v), z(u,v), off(u,v) in 0..1"""
    u, v = np.meshgrid(np.linspace(0, 1, nu), np.linspace(0, 1, nv), indexing='ij'); T, Z, O = th(u, v), z(u, v), off(u, v)
    r = f.kopf(T, Z); r = np.where(np.isnan(r), .05, r)
    import cv2; r = cv2.GaussianBlur(r.astype('f8'), (0, 0), max(nu, 8) / 40 * 1.2) if min(nu, nv) > 4 else r
    R = r + O; X = np.stack([np.sin(T) * R, KY - np.cos(T) * R, Z], -1); P, F = blech(X, dicke, None); n = N.normalen(*gitter(X)); m = (n * norm(X.reshape(-1, 3) - [0, KY, 1.64])).sum(1).mean()
    if m < 0: P, F = blech(X[:, ::-1], dicke)
    return P, F
def kalotte(f, z0, hoehe, spitz=1., off=.014, seg=48, ringe=16, zf=None, form=None):
    """Helmglocke: folgt dem Kopfumriss bei z0, schliesst nach oben mit Hoehe ueber z0. zf(th) verschiebt den Rand."""
    th = np.arange(seg) / seg * TAU; r0 = f.kopf(th, np.full(seg, z0 + .015)); r0 = np.where(np.isnan(r0), .08, r0); r0 = np.fft.irfft(np.fft.rfft(r0)[:5], seg) + off; X = []
    for k in range(ringe):
        a = k / (ringe - 1) * np.pi / 2; q = np.sin(a); c = np.cos(a) ** spitz if form is None else form(k / (ringe - 1))[0]; h = q if form is None else form(k / (ringe - 1))[1]
        r = r0 * max(c, .004); z = z0 + h * hoehe + (zf(th) * (1 - k / (ringe - 1)) ** 2 if zf is not None else 0) ; X.append(np.stack([np.sin(th) * r, KY - np.cos(th) * r, np.broadcast_to(z, seg)], -1))
    X = np.array(X); P, F = gitter(X, zu_v=True); i = np.arange(seg); inn = X[0] * [.93, .93, 1] + [0, KY * .07, .01]; P = np.r_[P, inn, [[0, KY, z0 + hoehe * .5]]]; m = len(X) * seg
    F = np.r_[F, np.stack([np.roll(i, -1) , i, i + m, np.roll(i, -1) + m], 1), np.stack([i + m, i + m, np.full(seg, m + seg), np.roll(i, -1) + m], 1)[:, [0, 2, 3, 3]]]
    return N.verschweissen(P, F[:, ::-1] if N.normalen(*gitter(X, zu_v=True))[seg * 3 + 2] @ norm(X[3, 2] - [0, KY, z0]) < 0 else F)
def _k(f, name, hi, lo, mal, d=1.4, b='Head', **k): f.teil(name, hi, lo, mal, gew=f.starr(b), dichte=d, **k)
def gravur(p, m, linien):
    """erhabene Baender auf Hoehe z: [(z, breite, hoehe, perl)]"""
    th, z = th_z(p); m = dict(m)
    for zf, w, h, perl in linien:
        zz = zf(th) if callable(zf) else zf; d = np.exp(-((z - zz) / w) ** 4); q = d * (1 if not perl else .55 + .45 * np.cos(th * perl)); m['h'] = m['h'] + q * h
        if perl: m['c'] = m['c'] * (1 - .30 * d * (1 - q))[:, None]
    return m
def wange(f, name, mal, vorn=.42, hinten=1.42, oben=1.655, unten=1.545, off=.014, d=1.2, laenge=1.):
    """Wangenklappen mit geschwungener Vorderkante"""
    for sg in (1, -1):
        vk = lambda v: vorn + .30 * np.exp(-((v - .42) / .16) ** 2) + .10 * v; hk = lambda v: hinten - .62 * v ** 1.6
        g = lambda nu, nv: schale(f, lambda u, v: sg * mix2(vk(v), hk(v), u), lambda u, v: oben - (oben - unten) * v - .010 * np.sin(u * np.pi) * v, lambda u, v: off + .004 * np.sin(u * np.pi) - .004 * v, .0035, nu, nv)
        _k(f, name + ('L' if sg > 0 else 'R'), g(24, 24), g(5, 6), mal, d)
def mix2(a, b, t): return a * (1 - t) + b * t
def feder(f, ort, hoch, breit, neig, mal, ri=(1, 0, 0), n=1, name='feder'):
    r = np.array(ri, 'f8'); up = norm(np.array([0, neig, 1.])); y = np.linspace(0, 1, 12); w = breit * np.sin(np.clip(y * 1.02 + .06, 0, 1) * np.pi) ** .55 * (1 - .25 * y)
    q = np.cross(up, r); b = np.array(ort)[None] + up * (y * hoch)[:, None] + q * (-.05 * np.sin(y * 2.2) * hoch)[:, None]
    X = np.stack([b - r * w[:, None], b + q * .004, b + r * w[:, None]], 1); lo = np.stack([X[k] for k in (0, 3, 7, 11)]); f.teil(name, blech(X, .003), blech(lo, .003), mal, gew=f.starr('Head'), dichte=.55)
def busch(f, bahn, hoehe, breite, farbe=(.13, .11, .11), name='busch', d=.8, toenen=0, seg=14):
    """Rosshaarbusch entlang einer Bahn (Mittellinie, nach aussen abstehend)"""
    bahn = np.array(bahn); M_ = np.array([0, KY, 1.66]); T = norm(np.gradient(bahn, axis=0)); O = norm(bahn - M_ - T * ((bahn - M_) * T).sum(1)[:, None]); S_ = np.cross(T, O)
    def g(k, ran):
        i = np.linspace(0, len(bahn) - 1, k).round().astype(int); h = hoehe * (.75 + .25 * np.sin(np.linspace(0, 1, k) * np.pi)); a = np.linspace(-1, 1, 7 if ran else 5); X = []
        for j, q in enumerate(i): rr = np.where(np.abs(a) < .99, 1, .15); X.append(bahn[q] + O[q] * (h[j] * np.sqrt(np.clip(1 - np.abs(a) ** 2.5, 0, 1)))[:, None] + S_[q] * (a * breite * (1 + .0 * rr))[:, None])
        X = np.array(X); P, F = gitter(X); m = len(P); P = np.r_[P, X[0].mean(0)[None], X[-1].mean(0)[None]]; w = X.shape[1]; l = np.arange(w - 1); F = np.r_[F, np.stack([l + 1, l, l * 0 + m, l * 0 + m], 1), np.stack([l + m - w, l + 1 + m - w, l * 0 + m + 1, l * 0 + m + 1], 1)]; return P, F
    t = N.cKDTree(bahn); 
    def mal(p, n): q = L.haar(p, O[t.query(p)[1]], farbe, 3); q['k'][:] = toenen; q['h'] *= 1.6; return q
    f.teil(name, g(len(bahn), 1), g(min(seg, len(bahn)), 0), mal, gew=f.starr('Head'), dichte=d)
def bahn_kamm(f, zt, off=.02, von=.35, bis=2.9, n=40, r=.118, z0=1.655):
    a = np.linspace(von, bis, n); return np.stack([0 * a, KY - np.cos(a) * (r + .012), z0 + np.sin(a) * (zt - z0) + off], 1)
def haarschopf(f, farbe=(.17, .11, .07), lang=0., voll=.016, strubbel=1., stirn=1.695, **_):
    """Haar als Schale um den Kopf; lang = Ueberhang im Nacken"""
    M_ = np.array([0, KY, 1.660]); neu_ = bool(getattr(f, 'kopf3', None))
    def g(seg, ringe, nl):
        th = np.arange(seg) / seg * TAU; ct = np.cos(th); w = np.abs(np.arctan2(np.sin(th), ct)); e0 = np.interp(w, [0, .55, .95, 1.25, 1.55, 1.85, 2.2, np.pi], [.42, .40, .22, -.10, -.02, -.10, -.52, -.62]); X = []
        for k in range(ringe):
            q = k / (ringe - 1); e = e0 + (np.pi / 2 - e0) * q * .995; D = np.stack([np.sin(th) * np.cos(e), -ct * np.cos(e), np.sin(e)], 1); t_, _, _ = f.S.treffer(M_ + D * .4, -D); r = np.where(np.isfinite(t_), .4 - t_, .09); r = np.minimum(r, .135); loc = strubbel * ((.0008 if neu_ else .0045) * np.sin(th * 13 + 7 * q + 3 * np.sin(th * 3)) + .012 * (vn(D * 4.2, 1., 3) - .5) + (.003 if neu_ else .010) * (vn(D * 9., 1., 5) - .5)); X.append(M_ + D * (r + (-.0020 + (voll * (.26 + .50 * ss(.45, 1.5, w)) + .0020) * np.sin(min(q * 2.4, 1) * np.pi / 2) ** 1.3 + .40 * loc * min(q * 3, 1) if neu_ else voll * (.30 + .70 * np.sin(min(q * 2.4 + .12, 1) * np.pi / 2)) + loc * min(q * 6 + .3, 1)))[:, None])
        if lang > .012:
            u = X[0]; hint = ss(-.05, -.45, ct)[:, None]; L_ = [u + hint * np.array([0, .012 * np.sin(j * 1.5), -lang * j / nl]) + hint * strubbel * .006 * np.stack([np.sin(th * 9 + j), np.cos(th * 7 + j), 0 * th], 1) for j in range(nl, 0, -1)]; X = L_ + X
        X = np.array(X); P, F = gitter(X, zu_v=True); inn = X[0] + norm(M_ - X[0]) * .012 * [1, 1, 0]; m = len(P); i = np.arange(seg); P = np.r_[P, inn]; F = np.r_[F, np.stack([np.roll(i, -1), i, i + m, np.roll(i, -1) + m], 1)]; n = N.normalen(P, F); return P, F if (n * (P - M_)).sum(1).mean() > 0 else F[:, ::-1]
    def mal(p, n): q = p - M_; r = norm(np.stack([q[:, 0] * 2.2, q[:, 1] * 2.2, -np.abs(q[:, 2]) - .04], 1)); r = norm(r - n * (r * n).sum(1)[:, None] + .35 * (np.stack([vn(p, 34, 1), vn(p, 34, 2), vn(p, 34, 3)], 1) - .5)); return L.haar(p, r, farbe, 5)
    if neu_: import gesicht3d; mal = gesicht3d.haarmal(farbe)
    _k(f, 'haar', g(84, 26, 6), g(26, 9, 2) if neu_ else g(18, 8, 2), mal, 1.7 if neu_ else 1.15)
def ring_rand(f, zf, off, dick, mal, name='helmrand', seg=(64, 20), form=1.): 
    def g(k): th = np.arange(k) / k * TAU; z = zf(th); r = np.nan_to_num(f.kopf(th, z), nan=.09); r = np.fft.irfft(np.fft.rfft(r)[:5], k) + off; return np.stack([np.sin(th) * r, KY - np.cos(th) * r, z], 1)
    _k(f, name, schlauch(g(seg[0]), dick, 8, zu=True, flach=form), schlauch(g(seg[1]), dick, 4, zu=True, flach=form), mal, .9)
def helm_montefortino(f, metall='bronze', schmuck='federn', wangen=True, farbe=(.12, .09, .10)):
    m0 = (lambda p, s=1: L.bronze(p, s, .35)) if metall == 'bronze' else (lambda p, s=1: L.eisen(p, s, .3)); z0 = 1.672; top = 1.812
    form = lambda q: (np.cos(q * np.pi / 2) ** .92, np.sin(q * np.pi / 2) ** 1.04); hz = lambda t: -.012 * ss(.3, -.9, np.cos(t))
    mal = lambda p, n: gravur(p, m0(p), [(z0 + .010, .0045, .0016, 90), (z0 + .021, .0022, .0014, 0), (z0 + .034, .003, .0010, 60), (top - .020, .002, .001, 0)])
    _k(f, 'helm', kalotte(f, z0, top - z0, off=.016, seg=72, ringe=26, zf=hz, form=form), kalotte(f, z0, top - z0, off=.016, seg=20, ringe=7, zf=hz, form=form), mal, 1.35)
    # Nackenschirm
    ns = lambda nu, nv: schale(f, lambda u, v: np.pi + (u - .5) * 2.5, lambda u, v: z0 - .010 - .012 * v, lambda u, v: .016 + .050 * v * np.sin(np.clip(u, .0, 1) * np.pi) ** .6, .003, nu, nv); _k(f, 'nacken', ns(40, 8), ns(9, 2), lambda p, n: m0(p, 4), 1.)
    _k(f, 'knauf', dreher([(.004, -.004), (.013, .0), (.016, .008), (.012, .016), (.016, .022), (.010, .032), (.001, .036)], 20, (0, KY, top - .004)), dreher([(.012, -.004), (.017, .012), (.012, .028), (.001, .036)], 7, (0, KY, top - .004)), lambda p, n: m0(p, 6), 1.)
    if wangen: wange(f, 'wange', lambda p, n: _wm(f, p, m0), off=.012)
    if schmuck == 'federn':
        for i, (dx, ne, h) in enumerate(((-.022, .16, .36), (0, .10, .42), (.022, .16, .36))): feder(f, (dx, KY + .004, top + .015), h, .019, ne, lambda p, n: federmal(p, farbe), name='feder%d' % i)
    elif schmuck == 'schweif': b = bez((0, KY, top + .03), (0, KY + .02, top + .13), (0, KY + .17, top + .10), (0, KY + .20, top - .10), n=24); f.teil('schweif', schlauch(b, np.interp(np.linspace(0, 1, 24), [0, .15, .6, 1], [.006, .016, .024, .008]), 12), schlauch(lin(b, 7), np.interp(np.linspace(0, 1, 7), [0, .15, .6, 1], [.006, .016, .024, .008]), 5), lambda p, n: dict(L.haar(p, (0, .5, -.8), farbe, 3), k=np.ones(len(p)) * (1 if schmuck == 'schweif' else 0)), gew=f.starr('Head'), dichte=.7)
def _wm(f, p, m0):
    m = m0(p, 5); th, z = th_z(p); d = np.hypot((np.abs(th) - .95) * .085, z - 1.612); m['h'] += .0016 * np.exp(-((d - .017) / .0035) ** 2) + .0014 * np.exp(-(d / .006) ** 2); return m
def federmal(p, farbe=(.12, .09, .10)):
    x = np.abs(p[:, 0]); g = np.sin((p[:, 2] * 1.0 + x * 1.3) * 900) * .5 + .5; c = A(*farbe) * (.55 + .7 * fbm(p, 60, 3, 2) + .35 * g)[:, None]; return L.M(len(p), np.clip(c, 0, 1), g * .0007, .55)
def helm_haube(f, metall='eisen', z0=1.668, top=1.80, spitz=1., knauf=.02, wangen=True, nasal=False, naht=0, spange=False, rand=True, nackenschutz=.03, off=.016, braue=False, d=1.35, mal2=None, stirnband=False):
    """Eisen-/Bronzehelm in vielen Formen: Glocke, Rand, Nasal, Spangen, Knauf, Nackenschirm"""
    m0 = {'bronze': lambda p, s=1: L.bronze(p, s, .35), 'eisen': lambda p, s=1: L.eisen(p, s, .3), 'dunkel': lambda p, s=1: L.eisen(p, s, .2, .55)}[metall]
    form = lambda q: (np.cos(q * np.pi / 2) ** spitz, np.sin(q * np.pi / 2) ** (1 / max(spitz, .7) if spitz < 1 else 1.)) ; lin_ = [(z0 + .008, .005, .0014, 0)]
    def mal(p, n):
        m = gravur(p, m0(p), lin_); th, z = th_z(p)
        if naht: d_ = np.abs(np.sin(th * naht / 2)); w = (z - z0) / (top - z0); k = np.exp(-((d_ * (1 - w * .8)) / .13) ** 4); m['h'] += .0022 * k; ni = np.exp(-(((d_) * (1 - w * .8)) / .04) ** 2) * (np.cos((z - z0) * TAU / .022) > .55); m['h'] += .0016 * ni; m['c'] = mix(m['c'], A(.66, .50, .26) * (.8 + .3 * vn(p, 80))[:, None], k * (.85 if spange else .0))
        if stirnband: k = np.exp(-((z - z0 - .013) / .012) ** 6); m['h'] += .002 * k; m['c'] = mix(m['c'], A(.66, .50, .26) * (.8 + .3 * vn(p, 80))[:, None], k * .9)
        return mal2(p, m) if mal2 else m
    zf = (lambda t: -.010 * ss(.2, -.9, np.cos(t)))
    _k(f, 'helm', kalotte(f, z0, top - z0, off=off, seg=72, ringe=26, zf=zf, form=form), kalotte(f, z0, top - z0, off=off, seg=20, ringe=7, zf=zf, form=form), mal, d)
    if rand: ring_rand(f, lambda t: z0 + zf(t), off + .001, .0045, lambda p, n: m0(p, 3))
    if nackenschutz: ns = lambda nu, nv: schale(f, lambda u, v: np.pi + (u - .5) * 2.6, lambda u, v: z0 - .008 - .035 * v, lambda u, v: off + nackenschutz * v * np.sin(np.clip(u, 0, 1) * np.pi) ** .6, .003, nu, nv); _k(f, 'nacken', ns(40, 8), ns(9, 3), lambda p, n: m0(p, 4), 1.)
    if knauf: _k(f, 'knauf', dreher([(.006, -.006), (.014, 0), (.017, knauf * .4), (.009, knauf * .8), (.001, knauf * 1.2)], 18, (0, KY, top - .003)), dreher([(.014, -.006), (.017, knauf * .4), (.001, knauf * 1.2)], 7, (0, KY, top - .003)), lambda p, n: m0(p, 6), .9)
    if nasal:
        y0 = f.G['nase'][1]; g = lambda n: blech(np.stack([np.stack([np.array([-w, 0, w]), np.array([.004, 0, .004]) + y, np.full(3, z)], -1) for w, y, z in zip(np.interp(np.linspace(0, 1, n), [0, .3, 1], [.012, .009, .016]), np.interp(np.linspace(0, 1, n), [0, 1], [y0 + .012, y0 - .006]), np.linspace(z0 + .018, 1.592, n))]), .004); _k(f, 'nasal', g(12), g(3), lambda p, n: m0(p, 7), 1.2)
    if braue: g = lambda nu: schale(f, lambda u, v: (u - .5) * 2.7, lambda u, v: z0 + .004 + .012 * np.abs(np.sin((u - .5) * 2.7 * 1.6)) + .008 * v, lambda u, v: off + .012 - .010 * v, .003, nu, 3); _k(f, 'braue', g(40), g(11), lambda p, n: m0(p, 8), 1.)
    if wangen: wange(f, 'wange', lambda p, n: _wm(f, p, m0), off=.012)
    return m0
def maschenhaube(f, unten=1.44, gesicht=True, off=.012, weit=.05):
    """Kettenhaube um Kopf und Hals, Gesicht frei"""
    def g(seg, nv):
        u = np.linspace(0, 1, seg); v = np.linspace(0, 1, nv); U, V = np.meshgrid(u, v, indexing='ij'); z = 1.70 + (unten - 1.70) * V; off_ = ss(1.68, 1.64, z) * .75 * (1 - ss(1.575, 1.535, z)); th = off_ + (TAU - 2 * off_) * U; r = f.kopf(th, np.maximum(z, 1.60)); r = np.nan_to_num(r, nan=.075); hals = np.where(z < 1.60, .074 + (1.6 - z) * .05, 0); r = np.maximum(np.where(z < 1.60, hals, r), .07); r = r + off + weit * ss(1.52, unten, z); X = np.stack([np.sin(th) * r * (1 + .5 * ss(1.50, unten, z)), KY + ss(1.6, unten, z) * .02 - np.cos(th) * r, z], -1); P, F = blech(X, .006); n = N.normalen(*gitter(X)); return (P, F) if (n * norm(X.reshape(-1, 3) - [0, KY, 1.6])).sum(1).mean() > 0 else blech(X[:, ::-1], .006)
    f.teil('haube', g(64, 24), g(17, 7), lambda p, n: L.kette(np.arctan2(p[:, 0], -(p[:, 1] - KY)) * .1, p[:, 2], p, 6), gew=lambda P: _hg(f, P), dichte=1.1)
def _hg(f, P): W = f.starr('Head')(P); W2 = f.gew(P, 8); return mix(W2, W, ss(1.50, 1.58, P[:, 2]))

# ================= Rumpf =================
def pectorale(f, th0=0.):
    """viereckige Brustplatte mit Kreisen, Riemen"""
    z1, z2, b = 1.225, 1.425, .098
    def g(nu, nv):
        x = np.linspace(-b, b, nu); z = np.linspace(z1, z2, nv); X, Z = np.meshgrid(x, z, indexing='ij'); xs = X * (1 - .10 * np.cos((Z - z1) / (z2 - z1) * np.pi * 2)); o = np.stack([xs, 0 * X - .6, Z], -1).reshape(-1, 3); t, _, _ = f.rumpfstrahl().treffer(o, np.tile([0, 1., 0], (len(o), 1))); y = (-.6 + t).reshape(nu, nv); y = np.where(np.isfinite(y), y, -.12); import cv2; y = np.minimum(cv2.GaussianBlur(y, (0, 0), nu / 5), y.max()) - .022 - .006 * np.cos(X / b * 1.4); return blech(np.stack([xs, y, Z], -1)[:, ::-1], .005)
    def mal(p, n):
        m = L.bronze(p, 3, .3); x, z = p[:, 0], p[:, 2] - (z1 + z2) / 2; e = np.maximum(np.abs(x) / b, np.abs(z) / ((z2 - z1) / 2)); m['h'] += .0022 * np.exp(-((e - .90) / .035) ** 2); 
        for cx, cz, r in ((0, .012, .052), (0, .012, .030), (-.062, .068, .016), (.062, .068, .016), (-.062, -.062, .016), (.062, -.062, .016)): m['h'] += .0022 * np.exp(-((np.hypot(x - cx, z - cz) - r) / .004) ** 2)
        m['h'] += .003 * np.exp(-(np.hypot(x, z - .012) / .012) ** 2); return m
    f.teil('brust', g(28, 28), g(5, 5), mal, gew=f.starr('Spine1'), dichte=1.2)
    f.band(lambda t: 1.30 + 0 * t, .035, .004, ab=.022, name='brustriemen', gew=f.starr('Spine1'), dichte=.8)
    for sg in (1, -1):
        def b_(n):
            a = np.linspace(-.05, 1.05, n) * np.pi; o = np.stack([sg * .080 + 0 * a, -np.cos(a) * .5, 1.36 + np.sin(a) * .40], 1); d = norm(np.array([sg * .080, -.005, 1.34]) - o); t, X, _ = f.SO.treffer(o, d); X = np.where(np.isfinite(t)[:, None], X, o + d * .33); return X - d * .024
        f.teil('traeger%d' % sg, schlauch(b_(30), .018, 6, flach=.18), schlauch(b_(9), .018, 4, flach=.2), lambda p, n: L.leder(p, s=8), gew=lambda P: _rumpf(f, P), dichte=.8)
def _rumpf(f, P): W = f.gew(P, 8); k = [f.bones.index(b) for b in ('LeftArm', 'RightArm', 'LeftForeArm', 'RightForeArm')]; a = W[:, k].sum(1); W = W.copy(); W[:, k] *= .25; W[:, f.bones.index('Spine1')] += a * .75; return W
def panzerkoord(f, p):
    """Abwicklung (u quer, v hoch) fuer Ketten-/Schuppenmuster: Rumpf zylindrisch, Aermel laengs"""
    x = p[:, 0]; arm = (np.abs(x) > .195) & (p[:, 2] > 1.06); u = np.arctan2(x, -p[:, 1]) * .165; v = p[:, 2].copy(); sg = np.where(x > 0, 1, -1); sh = np.where(sg[:, None] > 0, f.J['LeftArm'], f.J['RightArm']); el = np.where(sg[:, None] > 0, f.J['LeftForeArm'], f.J['RightForeArm']); a = norm(el - sh); l = ((p - sh) * a).sum(1); q = p - sh - a * l[:, None]; e1 = norm(np.cross(a, [0, 1., 0])); e2 = np.cross(a, e1); ua = np.arctan2((q * e1).sum(1), (q * e2).sum(1)) * .065
    return np.where(arm, ua, u), np.where(arm, l, v)
def kettenhemd(f, saum=.70, armlang=.62, weit=.020, tief=900, schulter=True, d=.8, guertel=1.03, hals=1.47):
    h, l = f.gewand(saum=saum, armlang=armlang, weit=weit, falten=.45, tief=tief, rockw=(.222, .185), guertel=guertel, hals=hals); f.teil('kette', h, l, lambda p, n: L.kette(*panzerkoord(f, p), p, 2), gew=f.rockgew, dichte=d)
    if schulter:   # Schulterdopplung mit Haken
        P, F = f.hP + N.normalen(f.hP, f.hF) * (weit + .016), N.tri(f.hF); V, G = N.voxel(P, F, .011); V = N.glatt(V, G, 14)
        fz = np.minimum(np.minimum(V[:, 2] - np.where(V[:, 1] < -.02, 1.315 + .25 * np.clip(np.abs(V[:, 0]) - .10, 0, 1), 1.30), .175 - np.abs(V[:, 0])), 1.468 + .30 * np.abs(V[:, 0]) - V[:, 2]); fz = np.where(V[:, 1] < -.05, np.minimum(fz, np.abs(V[:, 0]) - .035), fz); a, b = N.groesstes(*N.schneide(V, G, fz)); lo = N.dezimiere(a, b, 260)
        f.SK = N.Strahl(*fuege((f.SK.P, f.SK.F), (a, b)))
        def mal(p, n):
            m = L.kette(np.where(p[:, 2] > 1.42, p[:, 0], p[:, 0]), np.where(p[:, 2] > 1.42, p[:, 1], p[:, 2]), p, 4); return m
        f.teil('schulter', f.kante((a, b), .005, .012), f.kante(lo, .005, .012), mal, gew=lambda P: _rumpf(f, P), dichte=.9)
        _k(f, 'haken', *[schlauch(np.stack([np.linspace(-.045, .045, k), -.176 + .5 * np.linspace(-.045, .045, k) ** 2 * 6, 1.352 + .010 * np.sin(np.linspace(-1, 1, k) * np.pi)], 1), .005, s_) for k, s_ in ((20, 8), (5, 4))], lambda p, n: L.bronze(p, 3), .8, 'Spine1')
def linothorax(f, farbe=(.80, .76, .66), saum=.80, metall=False, rand=(.45, .10, .07), muskel=False, schuppen=False):
    """Leinenpanzer (Schulterklappen, Pteryges) oder Muskelpanzer"""
    P, F = f.hP + N.normalen(f.hP, f.hF) * (.020 if not muskel else .017), N.tri(f.hF); V, G = N.voxel(P, F, .011); V = N.glatt(V, G, 26 if not muskel else 5); bund = 1.02
    fz = np.minimum(np.minimum(V[:, 2] - bund - (.02 * np.exp(-(V[:, 0] / .08) ** 2) * -1 if muskel else 0), .185 - np.abs(V[:, 0]) - .035 * ss(1.40, 1.30, V[:, 2]) * ss(1.22, 1.30, V[:, 2])), 1.450 + .30 * np.abs(V[:, 0]) - V[:, 2]); a, b = N.groesstes(*N.schneide(V, G, fz)); lo = N.dezimiere(a, b, 520); C = A(*farbe); RR = A(*rand)
    def rumpf(p, n):
        if metall:
            m = L.bronze(p, 3, .25); x, z = np.abs(p[:, 0]), p[:, 2]; v = p[:, 1] < 0
            if muskel: m['h'] += v * (-.004 * np.exp(-(x / .006) ** 2) * (z > 1.08) * (z < 1.36) - .003 * sum(np.exp(-((z - q - .02 * x) / .005) ** 2) for q in (1.10, 1.155, 1.21)) * (x < .075) - .004 * np.exp(-((z - 1.255 - .5 * (x - .07) ** 2 * 10) / .006) ** 2) * (x < .15) + .003 * np.exp(-(np.hypot(x - .085, z - 1.30) / .006) ** 2))
            e = np.abs(z - bund - .012); m['h'] += .002 * np.exp(-(e / .005) ** 2); return m
        m = L.stoff(p, farbe, False, None, .8, 4); m['r'][:] = .8; z = p[:, 2]
        if schuppen: k = ss(1.10, 1.13, z) * ss(1.30, 1.27, z); u, v = np.arctan2(p[:, 0], -p[:, 1]) * .165, z; q = schupp(u, v, p, .022, .020); m = L.ueber(m, q, k)
        k = np.exp(-((z - bund - .014) / .012) ** 6) + np.exp(-((z - 1.095) / .006) ** 6); mae = ((p[:, 0] * 1. + 10) % .03 < .015) ; m['c'] = mix(m['c'], RR * (.8 + .3 * vn(p, 50))[:, None], np.clip(k, 0, 1) * .95); m['h'] += .001 * k; return m
    f.teil('panzer', f.kante((a, b), .006, .02), f.kante(lo, .006, .02), rumpf, gew=lambda P: _rumpf(f, P), dichte=1.)
    f.SK = N.Strahl(*fuege(f.SK.P and (a, b) or (a, b), (a, b))) if False else N.Strahl(*fuege((f.SK.P, f.SK.F), (a, b))) if f.SK else N.Strahl(a, b)
    # Schulterklappen
    if not muskel:
        for sg in (1, -1):
            def g(k, w):
                a_ = np.linspace(.02, .86, k) * np.pi; X = []
                for q in np.linspace(-.042, .042, w): o = np.stack([sg * (.088 + 0 * a_) + q, -np.cos(a_) * .5, 1.34 + np.sin(a_) * .42], 1); d = norm(np.array([sg * .088 + q, -.005, 1.33]) - o); t, Y, _ = f.SO.treffer(o, d); Y = np.where(np.isfinite(t)[:, None], Y, o + d * .33); X.append(Y - d * .034)
                X = np.array(X); X = X if sg > 0 else X; P, F = blech(X, .007); n = N.normalen(*gitter(X)); return (P, F) if n[:, 2].mean() > 0 else blech(X[::-1], .007)
            def mal(p, n):
                m = L.stoff(p, farbe, False, None, .8, 6) if not metall else L.bronze(p, 5); e = np.abs(np.abs(p[:, 0]) - .088); k = np.exp(-((e - .034) / .005) ** 4); m['c'] = mix(m['c'], RR, k * (0 if metall else .9)); d = np.hypot(np.abs(p[:, 0]) - .088, p[:, 2] - 1.30) * (p[:, 1] < 0) + (p[:, 1] >= 0); k = ss(.013, .011, d); m['h'] += .003 * k; q = L.bronze(p, 3); return L.ueber(m, q, k)
            f.teil('klappe%d' % sg, g(40, 7), g(9, 2), mal, gew=lambda P: _rumpf(f, P), dichte=.9)
    pteryges(f, bund + .012, saum, farbe if not metall else (.55, .42, .28), rand)
def pteryges(f, z1, z2, farbe, rand, n=20, reihe=2, breite=1.12):
    for r_ in range(reihe):
        H, Lo = [], []
        for i in range(n):
            t = (i + .5 * r_) / n * TAU; rz = lambda z: float(np.nan_to_num(f.radius(np.array([t]), np.array([1.03])), nan=.14)[0]) + .024 - .008 * r_ + (1.03 - z) * .27; w = breite * TAU * .165 / n / 2; q = np.array([np.sin(t), -np.cos(t), 0]); b = np.array([np.cos(t), np.sin(t), 0]); ze = z2 - .02 * r_ - .008 * np.sin(i * 7.1)
            for lst, nz, nx in ((H, 10, 5), (Lo, 3, 2)): zz = np.linspace(z1, ze, nz); xx = np.linspace(-1, 1, nx); X = np.array([[q * (rz(z) - .004 * x * x) + b * w * x + [0, 0, z] for z in zz] for x in xx]); lst.append(blech(X[::-1], .004))
        f.guert, sv = 1.03, getattr(f, 'saum', .56); f.saum = min(sv, z2)
        def mal(p, n, farbe=farbe, rand=rand):
            m = L.stoff(p, farbe, False, None, .9, 7) if farbe[0] > .6 else L.leder(p, farbe, 5); k = ss(z2 + .035, z2 + .030, p[:, 2]); m['c'] = mix(m['c'], A(*rand) * (.8 + .3 * vn(p, 60))[:, None], k * .8); return m
        f.teil('pteryges%d' % r_, fuege(*H), fuege(*Lo), mal, gew=f.rockgew, dichte=.8)
def schupp(u, v, p, b=.024, h=.022, metall='bronze', farbe=None, s=0.):
    """Schuppen/Lamellen"""
    j = np.floor(v / h); x = u / b + .5 * (j % 2); fx = (x - np.floor(x) - .5) * 2; fy = v / h - j; rund = fy + .45 * fx * fx; w = ss(1.0, .0, fy); hh = .0030 * (1 - fy) * (1 - .35 * fx * fx) + .0006 * (np.abs(fx) < .1); kante_ = ss(.12, .0, fy - .16 * fx * fx) ; fug = ss(.86, .98, np.abs(fx)); r = vn(np.stack([np.floor(x) * 3.3, j * 2.7, 0 * u], 1), 1., s)
    m = (L.bronze if metall == 'bronze' else L.eisen)(p, s, .4) if farbe is None else L.leder(p, farbe, s); 
    if farbe is not None: m['r'][:] = .38
    m['h'] += hh - .002 * fug; m['c'] = m['c'] * ((.62 + .5 * r) * (1 - .55 * fug) * (1 - .45 * ss(.75, 1., fy)))[:, None]; return m
def schuppenpanzer(f, saum=.72, armlang=.5, metall='bronze', farbe=None, b=.024, h=.024, d=.85, tief=900, weit=.022, streifen=None, guertel=1.03):
    h_, l = f.gewand(saum=saum, armlang=armlang, weit=weit, falten=.25, tief=tief, rockw=(.225, .188), guertel=guertel)
    def mal(p, n):
        u, v = panzerkoord(f, p); arm = (np.abs(p[:, 0]) > .195) & (p[:, 2] > 1.06); v = np.where(arm, -v, v); m = schupp(u, v, p, b, h, metall, farbe, 3)
        if streifen is not None: k = ((np.floor(v / h) % 3) == 0) * ss(.5, .6, (v / h) % 1) ; m['c'] = mix(m['c'], A(*streifen), k * .8)
        return m
    f.teil('schuppen', h_, l, mal, gew=f.rockgew, dichte=d)
def umhang(f, farbe=(.62, .60, .56), toenen=1, lang=.55, pelz=False, breit=1.):
    """Mantel im Ruecken, an den Schultern befestigt"""
    def g(nu, nv):
        X = np.zeros((nu, nv, 3)); u = np.linspace(-1, 1, nu); v = np.linspace(0, 1, nv)
        for j, q in enumerate(v):
            z = 1.475 - .035 * u ** 2 * 1.2 - q * (1.475 - lang); w = (.165 + .10 * q ** .7) * breit; ry = .115 + .05 * q; x = u * w; o = np.stack([np.clip(x, -.17, .17), 0 * x + .6, np.minimum(z, 1.42)], 1); t, _, _ = f.rumpfstrahl().treffer(o, np.tile([0, -1., 0], (nu, 1))); y = np.where(np.isfinite(t), .6 - t, .02); y = np.maximum(y, .02 + .0 * q); y = np.convolve(np.r_[y[0], y, y[-1]], np.ones(3) / 3, 'valid') if nu > 6 else y; y = y + .020 + .055 * q - .035 * u ** 4; y += (.014 * np.sin(u * 11 + 2 * np.sin(q * 3)) + .006 * np.sin(u * 21 + 1)) * q ** .6; X[:, j] = np.stack([x, y, z], 1)
        return blech(X, .006) if N.normalen(*gitter(X))[:, 1].mean() > 0 else blech(X[::-1], .006)
    f.teil('umhang', g(60, 40), g(13, 9), (lambda p, n: dict(L.haar(p, (0, 0, -1), farbe, 4))) if pelz else (lambda p, n: L.stoff(p, farbe, toenen, lang, 1.2, 8)), gew=lambda P: _umg(f, P, lang), dichte=.7)
def _umg(f, P, lang): W = np.zeros((len(P), len(f.bones))); t = ss(1.30, .85, P[:, 2]); u = ss(1.0, .6, P[:, 2]) * .35; l = ss(-.12, .12, P[:, 0]); i = f.bones.index; W[:, i('Spine1')] = 1 - t; W[:, i('Hips')] = t * (1 - u); W[:, i('LeftUpLeg')] = t * u * l; W[:, i('RightUpLeg')] = t * u * (1 - l); return W
def fell(f, farbe=(.33, .25, .17)):   # Wolfsfell der Velites: Kappe + Ruecken
    haarschopf(f, farbe, lang=.05, voll=.026, stirn=1.70, strubbel=2.)
    for sg in (1, -1): _k(f, 'ohr%d' % sg, dreher([(.022, 0), (.016, .025), (.001, .05)], 12, (sg * .058, KY - .015, 1.772), (sg * .5, 0, 1)), dreher([(.022, 0), (.001, .05)], 4, (sg * .058, KY - .015, 1.772), (sg * .5, 0, 1)), lambda p, n: L.haar(p, (0, 0, 1), farbe, 3), .7)

# ================= Beine und Fuesse =================
def schuhe(f, art='caligae', hoch=.115, farbe=(.27, .165, .10)):
    """Riemensandale / Stiefel / Bundschuh: Huelle um den Fuss mit Sohle"""
    if art != 'caligae':
        for q in f.teile:
            if q['n'] == 'hose': q['l'] = N.schneide(*q['l'], q['l'][0][:, 2] - (hoch - .03))
    for sg, b in ((1, 'Left'), (-1, 'Right')):
        k = (f.bP[:, 2] < hoch + .06) & (f.bP[:, 0] * sg > 0); P, F = N.aufraeumen(f.bP, f.bF[k[f.bF].all(1)]); n = N.normalen(P, F); 
        if art != 'caligae':   # Zehen verschmelzen
            if not hasattr(f, 'SV'): Q, H_ = f.hP + N.normalen(f.hP, f.hF) * .013, N.tri(f.hF); V, G = N.voxel(Q, H_, .0085); V, G = N.schneide(V, G, .46 - V[:, 2]); f.SV = (N.glatt(V, G, 22), G)
            V, G = f.SV; q_ = (V[:, 0] * sg > 0); P, F = N.aufraeumen(V, G[q_[G].all(1)]); P = P + N.normalen(P, F) * (.001 if hoch > .16 else -.003)
        else: P = P + n * .0025
        a, c = N.schneide(P, F, hoch - P[:, 2]); a = a.copy(); a[:, 2] = np.maximum(a[:, 2], .001); lo = N.dezimiere(a, c, 230 + int(max(0, hoch - .15) * 500)); H = N.unterteile(a, c, 1) if art == 'caligae' else (a, c)
        def mal(p, n):
            if art == 'caligae':
                m = L.haut(p, n, f.G, ton=getattr(f, 'ton', 'hell')); q = L.leder(p, farbe, 3); y, z = p[:, 1], p[:, 2]; r1 = np.abs(((y * .75 + z * .9) % .030) - .015) < .0055; r2 = np.abs(((y * .9 - z * .7) % .036) - .018) < .005; kn = (z > hoch - .022) | ((z > .078) & (z < .092)); so = z < .017; mitte = np.exp(-((np.abs(p[:, 0]) - .213) / .010) ** 4) * (y < -.03); fer = (y > .015) & (z < .06); t = np.clip((r1 | r2) * (z > .012) * (y < .02) * (y > -.19) + kn + so + fer + mitte, 0, 1); q['h'] += .003; return L.ueber(m, q, t)
            q = L.leder(p, farbe, 3); q['h'] -= .002 * np.exp(-((p[:, 2] - .018) / .003) ** 2); r = np.abs(((p[:, 2] + p[:, 1] * .3) % .034) - .017) < .004; q['h'] += .002 * r * (p[:, 2] > .06); q['c'] = mix(q['c'], q['c'] * .65, r * (p[:, 2] > .06) * .8); return q
        so = lambda n, r: _sohle(f, sg, n, r); f.teil('schuh' + b, H, f.kante(lo, .003, .010), mal, dichte=.9); f.teil('sohle' + b, so(40, 1), so(12, 0), lambda p, n: L.leder(p, (.16, .10, .065), 9), dichte=.5)
def _sohle(f, sg, n, r):
    k = (f.bP[:, 2] < .03) & (f.bP[:, 0] * sg > 0); q = f.bP[k][:, :2]; c = q.mean(0); a = np.arctan2(q[:, 1] - c[1], q[:, 0] - c[0]); d = np.hypot(*(q - c).T); t = np.arange(n) / n * TAU; rr = np.array([d[np.abs((a - x + np.pi) % TAU - np.pi) < .30].max() for x in t]) + .004; R = np.stack([c[0] + np.cos(t) * rr, c[1] + np.sin(t) * rr], 1); X = np.stack([np.c_[R, np.full(n, z)] for z in (.012, .0)]); P, F = gitter(X, zu_v=True); m = 2 * n; i = np.arange(n); P = np.r_[P, [[*c, .012], [*c, 0]]]; return P, np.r_[F[:, ::-1] * 0 + F, np.stack([i, np.roll(i, -1), i * 0 + m, i * 0 + m], 1)[:, [1, 0, 2, 2]] * 0 + np.stack([i, np.roll(i, -1), i * 0 + m, i * 0 + m], 1), np.stack([np.roll(i, -1) + n, i + n, i * 0 + m + 1, i * 0 + m + 1], 1)][:, ::1]
def beinschiene(f, seiten=('Left',), metall='bronze', oben=.545, unten=.115):
    for b in seiten:
        sg = 1 if b == 'Left' else -1; kn, an = f.J[b + 'Leg'], f.J[b + 'Foot']
        k = (f.bP[:, 0] * sg > 0) & (f.bP[:, 2] < .75); S = N.Strahl(*N.aufraeumen(f.bP, f.bF[k[f.bF].all(1)]))
        def g(nu, nv):
            u, v = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); z = oben - (oben - unten) * v + .022 * (1 - np.abs(u)) * (v < .5) * (1 - 2 * v) - .012 * np.abs(u) * (v > .8); t = np.clip((kn[2] - z) / (kn[2] - an[2]), -.15, 1.05); c = kn + (an - kn) * t[..., None]; th = u * (1.85 - .25 * v); D = np.stack([np.sin(th), -np.cos(th), 0 * th], -1); o = np.stack([c[..., 0], c[..., 1] + .012, z], -1); tt, _, _ = S.treffer((o + D * .3).reshape(-1, 3), -D.reshape(-1, 3)); r = (.3 - tt).reshape(nu, nv); r = np.where(np.isfinite(r), r, .05); import cv2; r = cv2.GaussianBlur(r, (0, 0), 1.2) if nu > 12 else r; r = r + .008 + .004 * np.exp(-(u / .12) ** 2); X = o + D * r[..., None]; P, F = blech(X, .003); n = N.normalen(*gitter(X)); return (P, F) if (n * D.reshape(-1, 3)).sum(1).mean() > 0 else blech(X[::-1], .003)
        def mal(p, n):
            m = L.bronze(p, 6, .3) if metall == 'bronze' else L.eisen(p, 6); x = np.abs(p[:, 0] - kn[0] - (an[0] - kn[0]) * np.clip((kn[2] - p[:, 2]) / (kn[2] - an[2]), 0, 1)); z = p[:, 2]; m['h'] += .002 * np.exp(-((z - unten - .02) / .003) ** 2) + .002 * np.exp(-((np.hypot(x, z - .50) - .032) / .004) ** 2) + .0015 * np.exp(-((x - .03 - .10 * np.clip(z - .2, 0, .2)) / .004) ** 2) * (z < .46); return m
        f.teil('schiene' + b, g(30, 34), g(7, 7), mal, gew=f.starr(b + 'Leg'), dichte=1.)
def hose(f, farbe, muster=None, unten=.07, toenen=0, weit=.012, wickel=False, tief=560):
    """Hosen (Kelten, Germanen, Mittelalter), wahlweise kariert/gestreift, Wadenwickel"""
    k = (f.hP[:, 2] < .98) & (np.abs(f.hP[:, 0]) < .36) & (f.bw(f.hW, *[b for b in f.bones if 'Arm' in b or 'Hand' in b or 'Finger' in b or 'Thumb' in b]) < .1); P, F = N.aufraeumen(f.hP, f.hF[k[f.hF].all(1)]); n = N.normalen(P, F); w = weit * (1 - .55 * ss(.35, .15, P[:, 2]) * (1 if wickel else .5)); P = N.glatt(P + n * w[:, None], F, 8); n = N.normalen(P, F); th = np.arctan2(np.abs(P[:, 0]) - .15, -P[:, 1]); fa = .006 * np.sin(P[:, 2] * 75 + 3 * np.sin(th * 2) + 5 * fbm(P, 7, 2, 3)) * (.35 + ss(.12, .0, np.abs(P[:, 2] - .50)) + ss(.16, .10, P[:, 2]) * (0 if wickel else 1)) + .006 * (fbm(P, 16, 3, 6) - .5); P = P + n * fa[:, None]; P, F = N.schneide(P, F, P[:, 2] - unten); lo = N.dezimiere(P, F, tief)
    def mal(p, n):
        m = L.stoff(p, farbe, toenen, .02, 1.3, 11); x = np.abs(p[:, 0]); u = np.arctan2(x - .15, -p[:, 1]) * .07; v = p[:, 2]
        if muster is not None:
            a = ((u / .040) % 1 < .30); b = ((v / .055) % 1 < .30); c = A(*muster); t = (a * .5 + b * .5) * .85 if not isinstance(muster, dict) else a; m['c'] = mix(m['c'], c * (.8 + .3 * vn(p, 70))[:, None], t); a = ((u / .040 + .45) % 1 < .07) | ((v / .055 + .45) % 1 < .07); m['c'] = mix(m['c'], A(.72, .60, .30) * .8, a * .5)
        if wickel: k = ss(.44, .43, v); w = np.abs(((v + u * .35) % .045) - .0225) / .0225; q = L.stoff(p, (.50, .44, .34), False, .05, 1.2, 13); q['h'] += .003 * (1 - w ** 4); q['c'] = q['c'] * (1 - .35 * w ** 6)[:, None]; m = L.ueber(m, q, k)
        return m
    f.teil('hose', (P, F), f.kante(lo, .005, .012), mal, dichte=.75)

# ================= Schild =================
class Muster:
    """Schildbemalung in Schildebene: x,y normiert (-1..1), liefert (Farbe|None=Volksfarbe, Deckung)"""
WEISS = (.80, .76, .66); GOLD = (.74, .55, .22); SCHWARZ = (.10, .09, .08); ROT = (.50, .08, .05)
def schild(f, w, h, form='oval', zyl=0., woelb=0., buckel='oval', spina=False, rand='leder', mal=None, dicke=.012, vor=.045, grund=None, toenen=2, oben=0., d=1.05, name='schild', holzfarbe=(.40, .28, .17), rueckgriff=True):
    G = f.Gl[0]; mit = G + SN * vor + SL * oben; ex = 2. if form in ('oval', 'rund') else 4.5
    halb = lambda y: np.where(y > .15, 1., np.sqrt(np.clip(1 - np.abs((y - .15) / 1.15) ** 1.75, 0, 1)))
    def xy(u, v):   # u Winkel, v Radius 0..1
        c, s_ = np.cos(u), np.sin(u)
        if form == 'dreieck':
            t0, t1 = np.zeros_like(c), np.full_like(c, 1.6)
            for _ in range(24): tm = (t0 + t1) / 2; ok = (np.abs(tm * c) <= halb(tm * s_)) & (tm * s_ <= .88 + .04 * (1 - (tm * c) ** 2)) & (tm * s_ >= -1); t0, t1 = np.where(ok, tm, t0), np.where(ok, t1, tm)
            return c * t0 * v * w / 2, s_ * t0 * v * h / 2
        q = (np.abs(c) ** ex + np.abs(s_) ** ex) ** (-1 / ex); 
        if form == 'sechseck': q = np.minimum(1 / np.maximum(np.abs(c), 1e-6), 1 / np.maximum(np.abs(s_) + .5 * np.abs(c), 1e-6))
        if form == 'pelta': q = np.where(s_ > .45, 1 - .55 * ss(.45, 1., s_), 1.)
        return c * q * v * w / 2, s_ * q * v * h / 2
    def tiefe(x, y): t = -zyl * (2 * x / w) ** 2; r2 = (2 * x / w) ** 2 + (2 * y / h) ** 2; return t + woelb * (1 - np.clip(r2, 0, 1.2)) if woelb else t
    welt = lambda x, y, z: mit + x[..., None] * SQ + y[..., None] * SL + z[..., None] * SN
    def g(nu, nv, fein):
        u = np.arange(nu) / nu * TAU + (np.pi / nu if form == 'eckig' else 0); v = np.r_[np.linspace(.001, 1, nv)]; U, V = np.meshgrid(u, v, indexing='ij'); x, y = xy(U, V); z = tiefe(x, y); X = welt(x, y, z); Y = welt(x, y, z - dicke); P, F = gitter(X, zu_u=True); Q, H = gitter(Y, zu_u=True); m = len(P); i = np.arange(nu) * nv + nv - 1; R = np.stack([i, np.roll(i, -1), np.roll(i, -1) + m, i + m], 1); F = F if (N.normalen(P, F) @ SN).mean() > 0 else F[:, ::-1]; H = H if (N.normalen(Q, H) @ SN).mean() < 0 else H[:, ::-1]; Pp, Ff = np.r_[P, Q], np.r_[F, H + m, R]; n = N.normalen(Pp, R + 0 if False else R); rn = N.normalen(Pp, R)[i]; aus = norm(X[:, -1] - mit); Ff = Ff if (rn * aus).sum(1).mean() > 0 else np.r_[F, H + m, R[:, ::-1]]; return verschweissen(Pp, Ff, 1e-5)
    def lok(p): q = p - mit; return q @ SQ, q @ SL, q @ SN
    def malen(p, n):
        x, y, z = lok(p); vorn = (n @ SN) > -.1; X, Y = 2 * x / w, 2 * y / h; m = L.holz(p, SL, holzfarbe, 3)
        q = L.M(len(p), np.clip(A(*(grund or (.60, .58, .54))) * (.80 + .30 * fbm(p, 12, 4, 5) - .10 * fbm(p, 90, 2, 7))[:, None], 0, 1), (fbm(p, 120, 2, 3) - .5) * .0008, .72, 0, toenen if grund is None else 0)
        if mal is not None:
            for fa, t in mal(X, Y, x, y): 
                t = np.clip(t, 0, 1) * (.88 + .12 * vn(p, 60, 2)); q['c'] = mix(q['c'], A(*fa) * (.82 + .28 * fbm(p, 20, 3, 8))[:, None], t); q['k'] = np.where(t > .45, 0, q['k'])
        ab = ss(.66, .80, fbm(p, 34, 4, 12) * .8 + .22 * np.clip(np.hypot(X, Y), 0, 1.2) ** 6); hz = L.holz(p, SL, (.46, .34, .22), 4); q = L.ueber(q, hz, ab * .9)
        kr = ss(.80, .86, fbm(np.stack([x * .6 + y * .8, (x - y) * .10, z], 1), 160, 2, 31)); q['c'] = q['c'] * (1 - .35 * kr)[:, None]; q['h'] -= .0012 * kr; q['c'] = q['c'] * (1 - .30 * ss(-.45, -1.05, Y) * fbm(p, 14, 3, 6))[:, None]
        if not callable(rand) and rand:
            e = randabst(X, Y); k = ss(.055, .045, e); b = L.leder(p, (.26, .17, .10), 9) if rand == 'leder' else (L.bronze(p, 9) if rand == 'bronze' else L.eisen(p, 9)); b['h'] += .003 + .0012 * (np.cos(np.arctan2(Y, X) * 60) > .5) * (rand == 'leder'); q = L.ueber(q, b, k)
        # Rueckseite: Bretter, Leisten, Griff
        br = np.abs(((x + 1) % .085) - .0425) / .0425; m['h'] -= .002 * ss(.93, 1, br); m['c'] = m['c'] * (1 - .5 * ss(.93, 1, br))[:, None]; m['c'] = m['c'] * .8; return L.ueber(m, q, vorn * 1.)
    def randabst(X, Y):
        if form == 'dreieck': return np.minimum(halb(Y) - np.abs(X), .90 - Y)
        if form == 'sechseck': return np.minimum(1 - np.abs(X), 1 - np.abs(Y) - .5 * np.abs(X))
        return 1 - (np.abs(X) ** ex + np.abs(Y) ** ex) ** (1 / ex)
    f.teil(name, g(72, 16, 1), g(20, 5 if (zyl or woelb) else 3, 0), malen, gew=f.starr('LeftHand'), dichte=d, gruppe='schild', weit=.02)
    n0 = lambda x, y: welt(np.asarray(float(x)), np.asarray(float(y)), np.asarray(float(tiefe(x, y))))
    if spina:
        def sp(k, s_): y = np.linspace(-.47 * h, .47 * h, k); b_ = np.stack([n0(0, q) for q in y]) + SN * .004; r = .013 * np.interp(np.abs(y) / h, [0, .13, .16, .47], [2., 2.0, 1., .45]); return schlauch(b_, r, s_, oben=SN)
        f.teil('spina', sp(40, 10), sp(9, 5), lambda p, n: L.holz(p, SL, (.36, .25, .15), 5), gew=f.starr('LeftHand'), dichte=.6, gruppe='schild')
    if buckel:
        eis = lambda p, n: L.eisen(p, 8, .3) if buckel != 'bronze' else L.bronze(p, 8)
        if buckel == 'oval':   # gewoelbte Platte ueber der Spina mit Fluegeln
            def bu(nu, nv): u, v = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(-1, 1, nv), indexing='ij'); x = u * .15 * (w / .65); y = v * .115; b_ = np.exp(-((x / .055) ** 2 + (y / .085) ** 2) * 1.0); z = tiefe(x, y) + .004 + .045 * b_ ** 1.3; X = welt(x, y, z); P, F = blech(X, .003); return (P, F) if (N.normalen(*gitter(X)) @ SN).mean() > 0 else blech(X[::-1], .003)
            def bm(p, n): m = eis(p, n); x, y, _ = lok(p); 
            f.teil('buckel', bu(28, 22), bu(8, 6), eis, gew=f.starr('LeftHand'), dichte=1., gruppe='schild')
        else:
            r = .085; pr = [(r, .0), (r, .004), (r * .72, .008), (r * .66, .028), (r * .45, .050), (r * .15, .060), (.001, .061)]; o = n0(0, 0); f.teil('buckel', dreher(pr, 36, o, SN), dreher([pr[0], pr[2], pr[3], pr[4], pr[6]], 11, o, SN), lambda p, n: _niet(eis(p, n), p, o, r), gew=f.starr('LeftHand'), dichte=1.1, gruppe='schild')
    if rueckgriff:   # Griff in der Faust
        a = G - SQ * .07; b = G + SQ * .07; bo = SN * (vor - .012); pts = np.array([a + bo, a + SN * .008, a * .75 + b * .25, a * .25 + b * .75, b + SN * .008, b + bo]); f.teil('griff', schlauch(lin(pts, 20), .011, 8), schlauch(pts, .012, 4), lambda p, n: L.leder(p, s=5), gew=f.starr('LeftHand'), dichte=.5, gruppe='schild')
def _niet(m, p, o, r):
    q = p - o; x, y = q @ SQ, q @ SL; t = np.arctan2(y, x); d = np.hypot(x, y); m['h'] += .002 * (np.exp(-(((d - r * .86) / .005) ** 2 + (np.sin(t * 4) / .22) ** 2))); return m

# ================= Waffen =================
def _w(f, name, hi, lo, mal, d=1., b='RightHand', **k): f.teil(name, hi, lo, mal, gew=f.starr(b), dichte=d, gruppe='waffe', **k)
def klinge(f, G, ax, fl, lang, breit, form='gladius', griff=.10, knauf='kugel', parier=True, metall='eisen', griffarbe=(.55, .42, .28), krumm=0., name='schwert', knochen='RightHand'):
    """ax: Klingenrichtung, fl: Breite der Klinge; G Griffmitte"""
    ax, fl = norm(ax), norm(fl - ax * (np.array(fl) @ ax)); no = np.cross(ax, fl); g0 = G + ax * (griff / 2 + .008)
    def kl(n, voll):
        t = np.linspace(0, 1, n); W = {'gladius': np.interp(t, [0, .12, .45, .78, .80, 1], [1, .94, .84, 1, .98, .02]), 'spatha': np.interp(t, [0, .85, .93, 1], [1, .84, .66, .03]), 'lang': np.interp(t, [0, .9, .97, 1], [1, .92, .72, .15]), 'falcata': np.interp(t, [0, .25, .62, .85, 1], [.62, .55, 1.05, .85, .05]), 'saebel': np.interp(t, [0, .8, 1], [.9, .8, .04]), 'dao': np.interp(t, [0, .75, .9, 1], [.8, 1.05, 1., .1]), 'tachi': np.interp(t, [0, .92, 1], [1, .78, .04]), 'falx': np.interp(t, [0, .9, 1], [1, .8, .05]), 'ritter': np.interp(t, [0, .8, 1], [1, .62, .03])}[form] * breit / 2
        kr = {'falcata': .10 * np.sin(np.clip(t * 1.05, 0, 1) * np.pi) * lang * .45 - .02 * t, 'saebel': krumm * t ** 2 * lang, 'tachi': krumm * t ** 2 * lang, 'dao': krumm * t ** 2 * lang, 'falx': krumm * t ** 3 * lang}.get(form, 0 * t); X = []
        for i in range(n): c = g0 + ax * t[i] * lang + fl * kr[i]; d_ = .0045 * (1 - .55 * t[i]); X.append([c - fl * W[i], c + no * d_, c + fl * W[i], c - no * d_])
        P, F = gitter(np.array(X), zu_v=True); return P, F[:, ::-1] if (N.normalen(P, F)[1] @ no) < 0 else F
    def km(p, n): m = L.eisen(p, 3, .12, 1.12) if metall == 'eisen' else L.bronze(p, 3, .15); s_ = np.abs((p - g0) @ fl); 
    def kmal(p, n): m = L.eisen(p, 3, .10, 1.15) if metall == 'eisen' else L.bronze(p, 3, .15); m['r'] = np.clip(m['r'] - .10, .2, 1); q = (p - g0) @ fl; m['h'] += .0008 * np.exp(-(q / (breit * .10)) ** 2); return m
    _w(f, name + '_k', kl(40, 1), kl(12 if form in ('falcata', 'falx', 'tachi', 'saebel') else 8, 0), kmal, 1., knochen)
    gp = [(.013, -griff / 2), (.0155, -griff / 2 + .01), (.012, -.018), (.0155, 0), (.012, .018), (.0155, griff / 2 - .01), (.014, griff / 2)]; _w(f, name + '_g', dreher(gp, 16, G, ax), dreher([gp[0], gp[3], gp[6]], 6, G, ax), lambda p, n: _wickel(p, G, ax, griffarbe), .9, knochen)
    if parier:
        q = .035 if parier is True else parier; pts = np.stack([g0 - ax * .004 - fl * q, g0 - ax * .004, g0 - ax * .004 + fl * q]); _w(f, name + '_p', schlauch(lin(pts, 12), .010, 8, flach=.8), schlauch(pts, .011, 4, flach=.8), lambda p, n: (L.eisen(p, 5) if parier is not True else L.holz(p, fl, (.34, .22, .13), 5)), .8, knochen)
    if knauf: r = .019 if knauf == 'kugel' else .024; k0 = G - ax * (griff / 2 + .012); fl_ = [(.004, -r), (r * .75, -r * .65), (r, 0), (r * .75, r * .65), (.008, r)]; _w(f, name + '_n', dreher(fl_, 16, k0, ax), dreher([fl_[0], fl_[1], fl_[3], fl_[4]], 6, k0, ax), lambda p, n: L.holz(p, fl, (.34, .22, .13), 6) if knauf == 'kugel' else (L.bronze(p, 4) if knauf == 'bronze' else L.eisen(p, 4)), .8, knochen)
def _wickel(p, G, ax, fa): m = L.leder(p, fa, 4); l = (p - G) @ ax; t = np.abs(((l * 1.0) % .010) - .005) / .005; m['h'] += .0015 * (1 - t ** 3); m['c'] = m['c'] * (1 - .3 * t ** 5)[:, None]; return m
def speer(f, lang=2.4, griff=.42, spitze=.24, breit=.042, r=.0125, schuh=True, fahne=None, name='speer', art='blatt', ax=None, G=None, knochen='RightHand', metall='eisen', holz_=(.43, .31, .19)):
    ax = WAFFE if ax is None else ax; G = f.Gr[0] if G is None else G; a = G - ax * lang * griff; b = G + ax * (lang * (1 - griff) - spitze); t, q, _ = N.rahmen(ax)
    _w(f, name + '_s', schlauch(lin([a, b], 24), r, 10), schlauch(np.array([a, (a + b) / 2, b]), r * 1.05, 5), lambda p, n: L.holz(p, ax, holz_, 4), .55, knochen)
    if art == 'blatt': z = np.array([0, .16, .30, .48, .75, 1]); w = np.array([.35, .30, .9, 1, .6, .02]) * breit / 2; di = np.array([.012, .010, .008, .007, .005, .001]); z = z * spitze; mitte = spitze
    elif art == 'pilum': spitze_ = .62; z = np.array([0, .85, .87, .92, 1]) * spitze_; w = np.array([.006, .0045, .011, .009, .001]); di = np.array([.006, .0045, .010, .008, .001])
    elif art == 'pike': z = np.array([0, .4, .55, 1]) * spitze; w = np.array([.014, .012, .017, .001]); di = np.array([.014, .012, .012, .001])
    def sp(k, w=w, di=di, z=z):
        zz = np.linspace(z[0], z[-1], k) if k > len(z) else z; W, D = np.interp(zz, z, w), np.interp(zz, z, di); X = np.array([[b + ax * zi - t * wi, b + ax * zi + q * d_, b + ax * zi + t * wi, b + ax * zi - q * d_] for zi, wi, d_ in zip(zz, W, D)]); P, F = gitter(X, zu_v=True); return P, F if (N.normalen(P, F)[1] @ q) > 0 else F[:, ::-1]
    _w(f, name + '_k', sp(30), sp(0), lambda p, n: L.eisen(p, 5, .15, 1.1) if metall == 'eisen' else L.bronze(p, 5, .2), 1.1, knochen)
    if art == 'pilum': _w(f, name + '_h', *[blech(np.array([[b - ax * .10 + t * x + q * .016, b + ax * .03 + t * x * .7 + q * .012] for x in np.linspace(-.02, .02, k)]), .03) for k in (4, 2)], lambda p, n: L.holz(p, ax, holz_, 6), .6, knochen)
    if schuh: _w(f, name + '_f', dreher([(.004, -.07), (.013, -.02), (.015, .05)], 10, a, ax), dreher([(.003, -.07), (.016, .05)], 5, a, ax), lambda p, n: L.eisen(p, 6), .5, knochen)
def bogen(f, hoch=1.2, art='komposit', holz_=(.38, .24, .14)):
    """Bogen in der linken Hand (22.12., vorher rechts), Sehne zum Koerper, Pfeil aufgelegt"""
    G = f.d['G_schild'][0]; ax = norm(BOGEN * [-1, 1, 1]); zi = np.array([.50, -.83, -.71]); zi = norm(zi - ax * (zi @ ax)); vo = -zi; H = hoch / 2
    def b_(n):
        s_ = np.linspace(-1, 1, n); a = np.abs(s_); 
        z = -.24 * a ** 1.3 + .05 * ss(.74, 1., a) + .03 * np.exp(-(s_ / .18) ** 2) if art == 'komposit' else -.19 * a ** 1.8   # Sehne in Ruhe .19 vor dem Griff (26.12., haltung.BR)
        return G + ax * (s_ * H * (1 - .06 * a))[:, None] + vo * z[:, None], np.interp(a, [0, .1, .7, 1], [.014, .0155, .012, .006])
    p1, r1 = b_(48); p2, r2 = b_(13); f.teil('bogen', schlauch(p1, r1, 10, flach=.7), schlauch(p2, r2, 5, flach=.7), lambda p, n: L.ueber(L.holz(p, ax, holz_, 3), L.leder(p, (.22, .13, .08), 4), ss(.055, .045, np.abs((p - G) @ ax))), gew=f.starr('LeftHand'), dichte=.8, gruppe='waffe')
    f.teil('sehne', schlauch(np.array([p1[0], (p1[0] + p1[-1]) / 2, p1[-1]]), .0024, 5), schlauch(np.array([p1[0], (p1[0] + p1[-1]) / 2, p1[-1]]), .0030, 3), lambda p, n: L.M(len(p), (.72, .66, .52), 0, .8), gew=f.starr('LeftHand'), dichte=.4, gruppe='waffe')
    q = norm(np.cross(ax, zi)); e_, a_ = G + q * .016 + zi * .185, G + q * .016 - zi * .56
    f.teil('pfeil', schlauch(lin([a_, e_], 10), .0042, 6), schlauch(np.array([a_, e_]), .005, 3), lambda p, n: L.holz(p, zi, (.55, .43, .27), 4), gew=f.starr('LeftHand'), dichte=.5, gruppe='waffe')
    X = lambda s_: np.array([[e_ - zi * .12 - s_ * .013, e_ - zi * .03 - s_ * .013], [e_ - zi * .12 + s_ * .013, e_ - zi * .03 + s_ * .013]]); f.teil('feder', blech(X(ax), .001), blech(X(ax), .001), lambda p, n: L.stoff(p, (.80, .77, .70), False), gew=f.starr('LeftHand'), dichte=.5, gruppe='waffe')
def koecher(f, ort='ruecken', farbe=(.30, .18, .10), pfeil=(.75, .72, .66)):
    if ort == 'ruecken': a, b, kn = np.array([.10, .155, 1.17]), np.array([-.13, .165, 1.56]), 'Spine1'
    else: a, b, kn = np.array([-.235, .10, .62]), np.array([-.185, .02, 1.05]), 'Hips'
    ax = norm(b - a); l = np.linalg.norm(b - a); f.teil('koecher', dreher([(.02, -.01), (.040, 0), (.043, l * .5), (.050, l), (.044, l), (.040, l - .03), (.001, l - .03)], 20, a, ax), dreher([(.01, -.01), (.042, 0), (.050, l), (.040, l - .03), (.001, l - .03)], 8, a, ax), lambda p, n: _koem(p, a, ax, l, farbe), gew=f.starr(kn), dichte=.8, gruppe='koecher')
    H, Lo = [], []; r = np.random.default_rng(4); t, q, _ = N.rahmen(ax)
    for i in range(9):
        w = i / 9 * TAU; o = b - ax * .05 + (t * np.cos(w) + q * np.sin(w)) * .024 * (i > 0); e = o + ax * (.13 + .03 * r.random()) + (t * np.cos(w) + q * np.sin(w)) * .012; s_ = norm(np.cross(ax, [np.cos(w * 3), np.sin(w * 3), .2]))
        for sw in (s_, np.cross(ax, s_)): X = np.array([[e - ax * .075 - sw * .011, e - sw * .011], [e - ax * .075 + sw * .011, e + sw * .011]]); H.append(blech(X, .001)); Lo.append(blech(X, .001)) if i % 2 == 0 else None
    f.teil('pfeile', fuege(*H), fuege(*Lo), lambda p, n: L.M(len(p), A(*pfeil) * (.7 + .4 * vn(p, 200))[:, None], 0, .8), gew=f.starr(kn), dichte=.6, gruppe='koecher')
def _koem(p, a, ax, l, fa): m = L.leder(p, fa, 7); t = (p - a) @ ax / l; k = np.exp(-((t - .06) / .03) ** 4) + np.exp(-((t - .95) / .035) ** 4); m['h'] += .003 * k; m['c'] = mix(m['c'], A(.62, .46, .22) * .8, np.clip(k, 0, 1) * .6); return m
def scheide(f, seite=-1, lang=.52, breit=.052, farbe=(.24, .12, .08), beschlag='bronze', gurt=True, neig=.12):
    """Schwertscheide an der Huefte, Schultergurt"""
    o = np.array([seite * .200, .005, 1.00]); ax = norm(np.array([seite * .10, neig * 1.6, -1.])); fl = norm(np.cross(ax, [1., 0, 0])); no = np.cross(ax, fl); w = breit / 2
    def g(n): t = np.linspace(0, 1, n); W = np.interp(t, [0, .8, .95, 1], [1, .92, .6, .25]) * w; X = np.array([[o + ax * q * lang + fl * a_ + no * b_ for a_, b_ in ((-k, 0), (-k * .6, .011), (k * .6, .011), (k, 0), (k * .6, -.011), (-k * .6, -.011))] for q, k in zip(t, W)]); P, F = gitter(X, zu_v=True); m = len(P); P = np.r_[P, [o], [o + ax * lang]]; i = np.arange(6); F = np.r_[F, np.stack([np.roll(i, -1), i, i * 0 + m, i * 0 + m], 1), np.stack([i + m - 6, np.roll(i, -1) + m - 6, i * 0 + m + 1, i * 0 + m + 1], 1)]; return P, F if (N.normalen(P, F)[1 + 6 * (n // 2)] @ (no if True else no)) > 0 else F[:, ::-1]
    def mal(p, n): m = L.leder(p, farbe, 6); t = (p - o) @ ax / lang; k = np.clip(sum(np.exp(-((t - q) / .025) ** 4) for q in (.03, .30, .62)) + ss(.86, .88, t) + ss(.80, .92, np.abs((p - o) @ fl) / w), 0, 1); b = (L.bronze if beschlag == 'bronze' else L.eisen)(p, 6); b['h'] += .002; return L.ueber(m, b, k)
    f.teil('scheide', g(24), g(5), mal, gew=f.starr('Hips'), dichte=.8, gruppe='scheide')
    if gurt:
        def b_(n): s_ = np.linspace(0, 1, n) * TAU; c = np.array([0, -.005, 1.24]); d1 = norm(np.array([-seite * .16, 0, .235])); d2 = np.array([0, -1., 0]); D = d1 * np.cos(s_)[:, None] + d2 * np.sin(s_)[:, None]; t, X, _ = f.rumpfstrahl().treffer(c + D * .6, -D); X = np.where(np.isfinite(t)[:, None], X, c + D * .2); r = np.linalg.norm(X - c, axis=1); r = np.convolve(np.r_[r[-2:], r, r[:2]], np.ones(5) / 5, 'valid') if n > 20 else r; return c + D * (r + .009)[:, None]
        f.teil('gurt', schlauch(b_(60), .015, 6, zu=True, flach=.22), schlauch(b_(18), .016, 4, zu=True, flach=.25), lambda p, n: L.leder(p, s=12), gew=lambda P: _rumpf(f, P), dichte=.7)
def guertel(f, z=1.03, breit=.045, farbe=(.24, .14, .085), schnalle='bronze', ab=.018, platten=0, cingulum=False):
    def mal(p, n):
        m = L.leder(p, farbe, 4); t = np.arctan2(p[:, 0], -p[:, 1]); q = np.maximum(np.abs(t) / .20, np.abs(p[:, 2] - z) / (breit * .62)); m['h'] += .0008 * np.exp(-((np.abs(p[:, 2] - z) - breit * .38) / .002) ** 2)
        if schnalle: b = L.bronze(p, 4) if schnalle == 'bronze' else L.eisen(p, 4); b['h'] += .003 * (np.abs(q - .78) < .2); m = L.ueber(m, b, ss(1, .96, q) * ss(.45, .5, q))
        if platten: k = np.abs(((t * platten / TAU) % 1) - .5) < .36; b = L.bronze(p, 7); b['h'] += .002 + .0015 * np.exp(-(((((t * platten / TAU) % 1) - .5) / .12) ** 2 + ((p[:, 2] - z) / .012) ** 2)); m = L.ueber(m, b, k * (np.abs(p[:, 2] - z) < breit * .42) * 1.)
        return m
    f.band(lambda t: z + 0 * t, breit, .006, ab=ab, mal=mal, dichte=.9, gew=f.rockgew if hasattr(f, 'saum') else None)
    if cingulum:
        for i in range(4):
            x = (i - 1.5) * .030; y0 = -.6 + f.SR.treffer(np.array([[x, -.6, 1.0]]), np.array([[0, 1., 0]]))[0][0]; g = lambda nz: blech(np.array([[[x + s_ * .010, y0 - .048 - .035 * q, z - .01 - q * .22] for q in np.linspace(0, 1, nz)] for s_ in (-1, 1)]), .004)
            H, Lo = g(12), g(3); H = H if N.normalen(*H)[0][1] < 0 else blech(np.array([[[x + s_ * .010, y0 - .048 - .035 * q, z - .01 - q * .22] for q in np.linspace(0, 1, 12)] for s_ in (1, -1)]), .004); Lo = blech(np.array([[[x + s_ * .010, y0 - .048 - .035 * q, z - .01 - q * .22] for q in np.linspace(0, 1, 3)] for s_ in (1, -1)]), .004)
            f.teil('cing%d' % i, H, Lo, lambda p, n: _cing(p, z), gew=f.rockgew, dichte=.7)
def _cing(p, z): m = L.leder(p, (.22, .13, .08), 6); q = ((z - p[:, 2]) % .028) - .014; x = ((p[:, 0] + .045) % .030) - .0 ; k = ss(.009, .007, np.abs(q)); b = L.bronze(p, 5); b['h'] += .003; return L.ueber(m, b, k)
def armreif(f, hand='Right', bis=.75, farbe=(.28, .17, .10), metall=False):
    """Armschutz am Unterarm"""
    e, h = f.J[hand + 'ForeArm'], f.J[hand + 'Hand']; a = norm(h - e); l = np.linalg.norm(h - e); t, q, _ = N.rahmen(a); S = f.S
    def g(nu, nv):
        X = []; 
        for v in np.linspace(.30, .92, nv): c = e + a * l * v; w = np.arange(nu) / nu * TAU; D = np.cos(w)[:, None] * t + np.sin(w)[:, None] * q; tt, _, _ = S.treffer(np.tile(c, (nu, 1)) + D * .0, D); r = np.where(np.isfinite(tt) & (tt < .08), tt, .035); X.append(c + D * (r + .006)[:, None])
        P, F = gitter(np.array(X), zu_v=True); return (P, F) if (N.normalen(P, F)[nu + 1] @ (np.array(X)[1, 1] - (e + a * l * .5))) > 0 else (P, F[:, ::-1])
    f.teil('armschutz' + hand, g(20, 10), g(8, 3), lambda p, n: L.bronze(p, 3) if metall else L.leder(p, farbe, 5), gew=f.starr(hand + 'ForeArm'), dichte=.7)

def quaste(f, z, farbe=(.55, .08, .06), lang=.15):
    """aufrechter Rosshaar-Schweif, der nach hinten faellt"""
    b = bez((0, KY, z - .01), (0, KY + .005, z + lang * .9), (0, KY + lang * .75, z + lang * .9), (0, KY + lang * .95, z - lang * .35), n=20); r = np.interp(np.linspace(0, 1, 20), [0, .1, .55, 1], [.006, .012, .024, .010]); f.teil('quaste', schlauch(b, r, 12), schlauch(lin(b, 6), np.interp(np.linspace(0, 1, 6), [0, .1, .55, 1], [.006, .012, .024, .010]), 5), lambda p, n: L.haar(p, (0, .6, -.5), farbe, 3), gew=f.starr('Head'), dichte=.8)
