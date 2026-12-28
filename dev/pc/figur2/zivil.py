"""Einwohner der Besuchsstadt (28.12.2026): zivile Figuren ohne Waffen, Helm und Schild, dazu eigene Bewegungen.
python3 zivil.py <koerperordner> <ausgabe> [kit …|alle|bew]
<koerperordner> braucht koerper_eu.npz, koerper_eu_reif.npz und koerper_eu_frau.npz (NUR=eu_frau python3 koerper.py <ordner>).
Bewegungen (b2_zivil.json) entstehen aus Bein- und Hüftlauf von b2_schwert.json; Arme, Rumpf und Kopf sind neu gesetzt."""
import sys, os, json, base64, shutil, tempfile, time, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
O, AUS = sys.argv[1:3]; W = sys.argv[3:] or ['alle', 'bew']
A = lambda *c: np.array(c, 'f8')

# ---------- Bewegungen ----------
def bewegungen():
    d = json.load(open(os.path.join(AUS, 'b2_schwert.json'))); B = [b['n'] for b in d['bones']]; J = np.array(d['j']); nb = len(B); I = B.index
    Q = np.frombuffer(base64.b64decode(d['q']), np.int16).reshape(-1, nb, 4).astype('f8') / 32767; H = np.frombuffer(base64.b64decode(d['hip']), np.float32).reshape(-1, 3)
    C = {c['n']: c for c in d['clips']}
    def mat(q):
        x, y, z, w = q / np.linalg.norm(q)
        return np.array([[1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w)], [2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w)], [2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]])
    def quat(R):
        t = np.trace(R)
        if t > 0: s = np.sqrt(t + 1) * 2; return A((R[2,1]-R[1,2])/s, (R[0,2]-R[2,0])/s, (R[1,0]-R[0,1])/s, s/4)
        i = int(np.argmax(np.diag(R))); j, k = (i+1) % 3, (i+2) % 3; s = np.sqrt(1 + R[i,i] - R[j,j] - R[k,k]) * 2; q = np.zeros(4); q[i] = s/4; q[j] = (R[j,i]+R[i,j])/s; q[k] = (R[k,i]+R[i,k])/s; q[3] = (R[k,j]-R[j,k])/s; return q
    def bogen(a, b):
        a = a/np.linalg.norm(a); b = b/np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3) + K + K @ K / (1 + c + 1e-9)
    rx = lambda a: np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])   # + = nach vorn geneigt (vorn = -y)
    rz = lambda a: np.array([[np.cos(a),-np.sin(a),0],[np.sin(a),np.cos(a),0],[0,0,1]])
    ARM = {s: [I(s + n) for n in ('Arm', 'ForeArm', 'Hand')] for s in ('Left', 'Right')}
    FINGER = {s: [I(n) for n in (s + 'FingerBase', s + 'HandFinger1', s[0] + 'Thumb')] for s in ('Left', 'Right')}
    def bein_phase(f): k = J[I('LeftLeg')] - J[I('LeftUpLeg')]; r = mat(Q[f, I('LeftUpLeg')]) @ k; return float(np.clip(-r[1] / np.linalg.norm(k) / .42, -1, 1))   # +1: linkes Bein vorn
    rows = []; hips = []; clips = []
    def clip(name, quelle, n, pose, speed=None, neig=.04, beine=True):
        q0 = C[quelle]; row = len(rows)
        for f in range(n):
            fq = q0['row'] + (f % q0['len']); t = f / n; q = Q[fq].copy(); ph = bein_phase(fq) if speed else 0.
            P = pose(t, ph); lean = P.get('neig', neig); dreh = P.get('dreh', 0.)
            T = rz(dreh) @ rx(lean); TK = rz(dreh + P.get('kopfz', 0.)) @ rx(P.get('kopfx', lean * .3))
            for n_, k in (('LowerBack', .35), ('Spine', .65), ('Spine1', 1.)): q[I(n_)] = quat(rz(dreh * k) @ rx(lean * k))
            for n_ in ('LeftShoulder', 'RightShoulder'): q[I(n_)] = quat(T)
            q[I('Neck')] = quat(T); q[I('Neck1')] = quat(TK); q[I('Head')] = quat(TK)
            for s, sg in (('Left', 1), ('Right', -1)):
                o, u = P[s]; a, fa, h = ARM[s]; o = A(o[0] * sg, o[1], o[2]); u = A(u[0] * sg, u[1], u[2])
                q[a] = quat(T @ bogen(J[fa] - J[a], o)); Ru = T @ bogen(J[h] - J[fa], u); q[fa] = quat(Ru); q[h] = quat(Ru)
                for k in FINGER[s]: q[k] = quat(Ru)
            rows.append(q); hips.append(H[fq] if beine else H[q0['row']])
        c = dict(n=name, row=row, len=n, loop=True, g=1)
        if speed: c['speed'] = speed
        clips.append(c)
    S, P2 = np.sin, 2 * np.pi
    # Arm: (Oberarm-Richtung, Unterarm-Richtung) als (außen, vorn = -y, hoch = z)
    def haeng(schw=0., beug=.16, aus=.11):
        vor = beug + .55 * max(0., schw)
        return ((aus, -S(schw), -np.cos(schw)), (aus * .25, -S(schw + vor), -np.cos(schw + vor)))
    g = C['gehen']['len']; gb = C['gehen_b']['len']; st = C['stehen']['len']; atm = lambda t: .010 * S(t * P2)
    TOGA = ((.13, -.06, -.99), (-.42, -.90, -.06))          # linker Unterarm traegt den Bausch
    PALLA = ((.10, .02, -.99), (-.62, -.72, .16))           # linke Hand haelt die Palla vor dem Leib
    AMPH = ((.52, -.52, -.24), (-.30, .02, .95))           # rechte Hand am Bauch der Amphore
    KORB = ((.17, -.02, -.98), (-.14, -.98, -.08))          # beide Haende seitlich am Korb
    bloecke = []
    for V in range(5):                                       # 0 Mann, 1 Alter (Toga), 2 Frau, 3 Amphore, 4 Korb
        start = len(rows)
        sw = (1., .45, .55, .8, 0.)[V]; aus = (.12, .10, .085, .17, .12)[V]; lean = (.035, .15, .03, .015, -.035)[V]
        def arme(L_, R_):
            if V == 1: L_ = TOGA
            if V == 2: L_ = PALLA
            if V == 3: R_ = AMPH
            if V == 4: L_ = R_ = KORB
            return dict(Left=L_, Right=R_)
        def pose(L_, R_, **k): d = arme(L_, R_); d.update(k); d['neig'] = d.get('neig', 0.) + lean; d['kopfx'] = d.get('kopfx', 0.) + (.02, -.04, .03, -.02, .06)[V]; return d
        H_ = lambda schw=0., beug=.16: haeng(schw, beug, aus)
        rc = lambda n_, quelle, n, fn, speed=None, beine=True: clip(n_, quelle, n, fn, speed, beine=beine)
        rc('gehen', 'gehen', g, lambda t, ph: pose(H_(-.36 * sw * ph, .14), H_(.36 * sw * ph, .14), dreh=.045 * ph * (1 if V < 3 else .4), neig=.02), 1.12)
        rc('gehen_b', 'gehen_b', gb, lambda t, ph: pose(H_(-.16 * sw * ph, .22), H_(.16 * sw * ph, .22), dreh=.03 * ph * (1 if V < 3 else .4), neig=.055, kopfx=.09), 1.12)
        rc('tragen_schulter', 'gehen', g, lambda t, ph: pose(H_(-.22 * sw * ph, .2), H_(.22 * sw * ph, .2), neig=.04, dreh=.025 * ph), 1.12)
        rc('tragen_korb', 'gehen', g, lambda t, ph: pose(H_(-.22 * sw * ph, .2), H_(.22 * sw * ph, .2), neig=.02), 1.12)
        rc('stehen', 'stehen', st, lambda t, ph: pose(H_(.01 + atm(t), .12), H_(-.02 - atm(t), .2), neig=atm(t), kopfz=.22 * S(t * P2)))
        rc('stehen_b', 'stehen_b', C['stehen_b']['len'], lambda t, ph: pose(((.12, .04, -.99), (-.50, -.62, -.60)), H_(0, .16), kopfz=-.30 * S(t * P2), dreh=.05 * S(t * P2)))
        rc('reden', 'stehen', st * 2, lambda t, ph: pose(H_(0, .14), ((.20, -.24, -.95), (-.12 + .20 * S(t * P2 * 3), -.90, .22 + .26 * S(t * P2 * 4))), neig=.02 + .015 * S(t * P2 * 2), kopfz=.14 * S(t * P2 * 2), kopfx=.05 * S(t * P2 * 5)), beine=False)
        rc('reden_b', 'stehen', st * 2, lambda t, ph: pose(((.22, -.20, -.95), (.18, -.86, -.04 + .20 * S(t * P2 * 3 + 2))), ((.22, -.20, -.95), (.18, -.86, -.04 + .20 * S(t * P2 * 3))), kopfz=.10 * S(t * P2)), beine=False)
        rc('bieten', 'stehen', st * 2, lambda t, ph: pose(((.14, -.20, -.97), (-.36, -.90, -.10)), ((.18, -.62, -.76), (-.05, -.98, .10 * S(t * P2 * 2) + .06)), neig=.09 + .04 * S(t * P2 * 2), kopfx=.08), beine=False)
        rc('arbeiten', 'stehen', 54, lambda t, ph: (lambda s: pose(((.20, -.60, -.77), (-.25, -.95, -.20)), ((.30, -.55 - .2 * s, -.62 + .9 * s), (-.10, -.85 + .5 * s, -.45 + 1.3 * s)), neig=.40 - .08 * s, kopfx=.45, dreh=-.05 * s))(max(0, S(t * P2 * 2)) ** 1.5), beine=False)
        bloecke.append(len(rows) - start)
    assert len(set(bloecke)) == 1
    clips = [c for c in clips if c['row'] < bloecke[0]]
    Qn = np.stack(rows); out = dict(v=d['v'], art='zivil', fps=d['fps'], h=len(rows), block=bloecke[0], bones=d['bones'], j=d['j'], clips=clips,
        q=base64.b64encode((np.clip(Qn, -1, 1) * 32767).astype('<i2').tobytes()).decode(), hip=base64.b64encode(np.array(hips, '<f4').tobytes()).decode())
    json.dump(out, open(os.path.join(AUS, 'b2_zivil.json'), 'w'), separators=(',', ':')); print('b2_zivil', len(rows), 'Bilder', os.path.getsize(os.path.join(AUS, 'b2_zivil.json')) // 1024, 'KB')

# ---------- Frauenkörper auf das Skelett der Bewegungen bringen ----------
def frauen_ordner():
    m = np.load(os.path.join(O, 'koerper_eu.npz')); f = np.load(os.path.join(O, 'koerper_eu_frau.npz')); names = list(m['names']); bones = list(m['bones']); g = f['W']
    BW = np.stack([g[:, names.index(b)] for b in bones], 1); BW /= np.maximum(BW.sum(1, keepdims=True), 1e-6); D = m['J'] - f['J']; dv = BW @ D
    ohne = BW.sum(1) < .5; 
    if ohne.any():
        from scipy.spatial import cKDTree
        t = cKDTree(f['P'][~ohne]); _, ii = t.query(f['P'][ohne]); dv[ohne] = dv[~ohne][ii]
    out = {k: f[k] for k in f.files}; out['J'] = m['J']
    for k in f.files:
        if k == 'P' or (k.startswith('H_') and f[k].shape == f['P'].shape): out[k] = f[k] + dv
    d = tempfile.mkdtemp(); np.savez(os.path.join(d, 'koerper_eu.npz'), **out); return d

# ---------- Figuren ----------
def bauen(namen):
    import kits as K, teile as T, backen2 as B, malen as L, kopf as KP, figur
    from netz import ss, gitter, blech
    import netz as N

    def tuch(farbe, toenen=False, saum=None, s=0., flecken=1.):
        """Leinen/Wolle: ruhiger Grundton, feine Schwankungen, Schmutz am Saum. Webstruktur legt der Schlachtkern in der Naehe darueber."""
        def mal(p, n):
            g = L.fbm(p, 7, 3, s); f = L.fbm(p, 70, 3, s + 3); quer = L.fbm(p * [.12, .12, 1], 130, 2, s + 5); laengs = L.fbm(p * [1, 1, .08], 90, 2, s + 9)
            v = .93 + .16 * (g - .5) + .09 * (f - .5) + .07 * (quer - .5) + .05 * (laengs - .5); c = np.clip(A(*farbe) * v[:, None], 0, 1)
            fl = ss(.62, .82, L.fbm(p, 11, 3, s + 17)) * flecken; c = L.mix(c, c * A(.80, .73, .64), fl * .45)
            if saum is not None: d = np.clip(1 - (p[:, 2] - saum) / .20, 0, 1) ** 1.7 * (.4 + .9 * L.fbm(p, 22, 3, s + 9)); c = L.mix(c, c * A(.66, .56, .45), np.clip(d, 0, .8))
            return L.M(len(p), c, (f - .5) * .0009 + (quer - .5) * .0004, .93, 0, 1. if toenen else 0.)
        return mal
    def klasse(f, k=KP.KL_STOFF): f.teile[-1]['klasse'] = k

    def tunika(f, saum, arm, farbe, toenen=False, borte=None, falten=1.35, **k):
        h, l = f.gewand(saum=saum, armlang=arm, tief=880, falten=falten, voxel=.009, **k); basis = tuch(farbe, toenen, saum)
        def mal(p, n):
            m = basis(p, n)
            if borte is not None: q = np.maximum(ss(.026, .022, p[:, 2] - saum), np.exp(-((p[:, 2] - saum - .042) / .004) ** 2)); m['c'] = L.mix(m['c'], A(*borte) * (.85 + .3 * L.vn(p, 60))[:, None], q * .85); m['k'] = np.where(q > .5, 0, m['k'])
            r = np.hypot(p[:, 0], p[:, 1] * 1.2); hals = np.exp(-((p[:, 2] - 1.455 - .25 * np.abs(p[:, 0])) / .010) ** 2) * (np.abs(p[:, 0]) < .11); m['c'] = m['c'] * (1 - .28 * hals)[:, None]; m['h'] += .002 * hals
            return m
        f.teil('tunika', h, l, mal, gew=f.rockgew, dichte=.72); klasse(f)

    def tuchbahn(f, punkte, breite, farbe, name='bahn', ab=.022, falten=.012, zahl=3, toenen=False, borte=None, s=0., fein=(44, 14), grob=(14, 5), leder=False, gew=None):
        """Stoffbahn ueber den Leib (Toga, Palla, Schuerze): Stuetzpunkte im Raum, auf das Gewand projiziert, mit Faltenwurf"""
        Pk = np.array(punkte, 'f8'); br = np.broadcast_to(np.asarray(breite, 'f8'), (len(Pk),))
        def spline(t):
            n = len(Pk) - 1; i = np.minimum((t * n).astype(int), n - 1); u = (t * n - i)[:, None]; p0, p1, p2, p3 = Pk[np.maximum(i - 1, 0)], Pk[i], Pk[i + 1], Pk[np.minimum(i + 2, n)]
            return .5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u ** 2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u ** 3)
        def achse(q): c = np.zeros_like(q); c[:, 2] = np.where(q[:, 2] < 1.0, q[:, 2], np.minimum(q[:, 2], 1.27)); return c
        def netz(nu, nv):
            t = np.linspace(0, 1, nu); C = spline(t); tg = N.norm(np.gradient(C, axis=0)); aus = N.norm(C - achse(C)); quer = N.norm(np.cross(tg, aus)); w = np.interp(t, np.linspace(0, 1, len(br)), br)
            v = np.linspace(-1, 1, nv); q = (C[:, None] + quer[:, None] * (v[None, :, None] * w[:, None, None] / 2)).reshape(-1, 3); c = achse(q); D = N.norm(q - c)
            S = f.rumpfstrahl(); tr, _, _ = S.treffer(c + D * .7, -D); r = np.where(np.isfinite(tr), .7 - tr, np.linalg.norm(q - c, axis=1)); r = np.clip(r, .03, .30).reshape(nu, nv)
            for _ in range(3): r[1:-1] = np.maximum(r[1:-1], (r[:-2] + r[2:]) / 2); r[:, 1:-1] = np.maximum(r[:, 1:-1], (r[:, :-2] + r[:, 2:]) / 2)
            T_, V_ = np.meshgrid(t, v, indexing='ij'); wurf = np.sin(V_ * np.pi * zahl + 2.2 * np.sin(T_ * 7 + s)) * (.55 + .45 * np.sin(T_ * 11 + V_ * 2 + s))
            r = r + ab + falten * wurf + .006 * np.abs(V_) ** 3
            X = (c + D * r.reshape(-1, 1)).reshape(nu, nv, 3)
            P, F = blech(X, .005); nn = N.normalen(*gitter(X)); m = X.reshape(-1, 3)
            return (P, F) if (nn * (m - achse(m))).sum(1).mean() > 0 else blech(X[::-1], .005)
        basis = (lambda p, n: L.leder(p, farbe, 6)) if leder else tuch(farbe, toenen, None, s)
        h = netz(*fein); lo = netz(*grob)
        if borte is None: mal = basis
        else:
            mitte = spline(np.linspace(0, 1, 200)); 
            def mal(p, n):
                m = basis(p, n); from scipy.spatial import cKDTree; d, i = cKDTree(mitte).query(p); w = np.interp(i / 199., np.linspace(0, 1, len(br)), br) / 2; q = ss(w - .030, w - .022, d)
                m['c'] = L.mix(m['c'], A(*borte) * (.85 + .3 * L.vn(p, 60))[:, None], q * .9); return m
        f.teil(name, h, lo, mal, gew=gew or f.rockgew, dichte=.62); klasse(f, 0. if leder else KP.KL_STOFF)

    def schleier(f, farbe, s=0.):
        """Palla ueber dem Hinterkopf, faellt auf Schultern und Ruecken"""
        def netz(nu, nv):
            u = np.linspace(.78, 2 * np.pi - .78, nu); X = np.zeros((nu, nv, 3)); vs = np.linspace(0, 1, nv)
            for j, v in enumerate(vs):
                hinten = np.clip((-np.cos(u)), 0, 1)
                if v <= .55:
                    el = 1.50 - (1.50 + .50) * (v / .55); D = np.stack([np.sin(u) * np.cos(el), -np.cos(u) * np.cos(el), np.full(nu, np.sin(el))], 1)
                    M_ = A(0, T.KY, 1.660); t, _, _ = f.S.treffer(M_ + D * .4, -D); r = np.where(np.isfinite(t), .4 - t, .09); r = np.clip(r, .07, .125)
                    X[:, j] = M_ + D * (r + .036 + .030 * hinten * np.sin(np.pi * min(1, v / .55)) + .005 * np.sin(u * 9 + v * 6))[:, None]
                else:
                    q = (v - .55) / .45; oben = X[:, int(np.searchsorted(vs, .55, 'right')) - 1]
                    z = 1.50 - q * (.42 + .12 * hinten); D = np.stack([np.sin(u), -np.cos(u), 0 * u], 1); c = np.stack([0 * z, 0 * z, np.minimum(z, 1.36)], 1)
                    t, _, _ = f.rumpfstrahl().treffer(c + D * .7, -D); r = np.where(np.isfinite(t), .7 - t, .15); r = np.clip(r, .10, .24) + .028 + .014 * np.sin(u * 11 + 3 * q) * q
                    ziel = c + D * r[:, None]; ziel[:, 2] = z; w = ss(0, .45, q); X[:, j] = oben * (1 - w) + ziel * w
            P, F = blech(X, .005); nn = N.normalen(*gitter(X)); m = X.reshape(-1, 3); return (P, F) if (nn * (m - A(0, 0, 1.45))).sum(1).mean() > 0 else blech(X[::-1], .005)
        def gew(P): t = ss(1.50, 1.62, P[:, 2])[:, None]; return f.gew(P, 8) * (1 - t) + f.starr('Head')(P) * t
        f.teil('schleier', netz(40, 24), netz(14, 9), tuch(farbe, False, None, s), gew=gew, dichte=.62); klasse(f)

    def guert(f, farbe=(.22, .13, .08), b=.032, z=1.03): T.guertel(f, z=z, schnalle=None, breit=b, farbe=farbe)
    ton_ = lambda p, n: L.leder(p, (.56, .30, .18), 5); bast = lambda p, n: L.leder(p, (.47, .34, .17), 9)
    def amphore(f):
        o = A(-.232, -.015, 1.575); a = N.norm(A(-.17, -.36, .92))
        pr = [(.001, -.215), (.022, -.205), (.040, -.165), (.092, -.075), (.122, .025), (.118, .10), (.085, .165), (.046, .205), (.038, .285), (.055, .305), (.040, .318), (.001, .31)]
        f.teil('amphore', N.dreher(pr, 22, o, a), N.dreher([pr[0], pr[2], pr[4], pr[6], pr[8], pr[9], pr[11]], 9, o, a), ton_, gew=f.starr('Spine1'), dichte=.6, gruppe='traglast'); klasse(f, 0.)
        for sg in (-1, 1):
            quer = N.norm(np.cross(a, A(0, 1, 0))) * sg; bahn = np.array([o + a * .27 + quer * .037, o + a * .275 + quer * .082, o + a * .22 + quer * .093, o + a * .14 + quer * .088])
            f.teil('henkel%d' % (sg + 1), N.schlauch(bahn, .011, 6), N.schlauch(bahn[::3], .011, 4), ton_, gew=f.starr('Spine1'), dichte=.5, gruppe='traglast'); klasse(f, 0.)
    def korb(f):
        o = A(0, -.335, .95); pr = [(.001, .0), (.115, .004), (.150, .055), (.172, .12), (.186, .135), (.170, .142), (.001, .12)]
        def flecht(p, n):
            m = L.leder(p, (.47, .34, .17), 9); w = np.arctan2(p[:, 0], p[:, 1] + .335); q = np.sin(w * 30 + np.floor(p[:, 2] / .016) * np.pi) * np.sin(p[:, 2] / .016 * np.pi); m['c'] *= (1 + .28 * q)[:, None]; m['h'] += .002 * q; return m
        f.teil('korb', N.dreher(pr, 28, o), N.dreher([pr[0], pr[1], pr[3], pr[4], pr[6]], 9, o), flecht, gew=f.starr('Spine1'), dichte=.55, gruppe='traglast'); klasse(f, 0.)
        rg = np.random.default_rng(5)
        for i in range(9):
            w = i * 2.4; r = .035 + .012 * i; q = o + A(np.cos(w) * r, np.sin(w) * r, .135 + rg.uniform(0, .02)); R = .036
            pk = [(.001, -R), (R * .8, -R * .55), (R, .0), (R * .75, R * .65), (.001, R * .9)]; fa = [(.48, .10, .06), (.60, .44, .09), (.34, .36, .11), (.52, .22, .08)][i % 4]
            f.teil('frucht%d' % i, N.dreher(pk, 10, q), N.dreher(pk[::2], 6, q), (lambda c: lambda p, n: L.leder(p, c, 3))(fa), gew=f.starr('Spine1'), dichte=.35, gruppe='traglast'); klasse(f, 0.)

    def glieder(f, ton, saum, arm=.20):
        k = KP.stil(ton=ton); f.ton = 'oliv'
        for n_, pred, z, d in (('armR', lambda P, W_: (P[:, 0] < -arm) & (P[:, 2] > .8), 780, .9), ('armL', lambda P, W_: (P[:, 0] > arm) & (P[:, 2] > .8), 740, .85), ('bein', lambda P, W_: (P[:, 2] < saum + .045) & (P[:, 2] > .09) & (np.abs(P[:, 0]) < .4), 440, .75)):
            q = pred(f.bP, f.bW); Fk = f.bF[q[f.bF].all(1)]; P, F, sc = N.aufraeumen(f.bP, Fk, f.sk); lo = N.dezimiere(P, F, z)
            f.teil('haut_' + n_, (f.hP, f.hF), lo, KP.koerperhaut_mal(f, k), dichte=d); klasse(f, KP.KL_HAUT)
        T.schuhe(f, 'caligae', .085, (.30, .19, .11))

    LEINEN = (.74, .68, .55); WOLLE = (.71, .66, .55); BRAUNW = (.40, .29, .19); OCKER = (.60, .45, .24); ROST = (.48, .25, .17); OLIV = (.40, .40, .26); GRAUW = (.46, .43, .38); SCHIEFER = (.33, .37, .41)
    KOEPFE = {
     'Z_mann': [('jung', dict(ton='oliv', haar='dunkel', frisur='kurz', stoppel=.10, alter=.22)), ('kraeftig', dict(ton='oliv', haar='schwarz', frisur='locken', bart='kurz', alter=.32))],
     'Z_alt': [('greis', dict(ton='sonne', haar='weiss', frisur='glatze', alter=1., braue=.8)), ('alt', dict(ton='sonne', haar='grau', frisur='cato', stoppel=.20, alter=.82))],
     'Z_arbeiter': [('breit', dict(ton='sonne', haar='braun', frisur='cato', stoppel=.55, alter=.55, braue=1.2)), ('kantig', dict(ton='sonne', haar='schwarz', frisur='locken', bart='voll', alter=.45))],
     'Z_traeger': [('schmal', dict(ton='braun', haar='schwarz', frisur='kurz', stoppel=.15, alter=.12, bogen=1.3)), ('wuchtig', dict(ton='braun', haar='dunkel', frisur='cato', stoppel=.65, alter=.62, braue=1.25, bogen=.5))],
     'Z_haendler': [('rund', dict(ton='oliv', haar='rotbraun', frisur='glatze', stoppel=.30, alter=.58, bogen=1.2)), ('hager', dict(ton='oliv', haar='grau', frisur='kurz', stoppel=.22, alter=.70, bogen=.6))],
     'Z_frau': [('f_jung', dict(ton='hell', haar='dunkel', frisur='knoten', frau=True, alter=.05)), ('f_rund', dict(ton='hell', haar='rotbraun', frisur='welle', frau=True, alter=.20, lippe=1.2)), ('f_reif', dict(ton='hell', haar='schwarz', frisur='tutulus', frau=True, alter=.45, bogen=1.3))],
     'Z_matrone': [('f_alt', dict(ton='oliv', haar='grau', frisur='haube', frau=True, alter=.85, braue=.8)), ('f_reif', dict(ton='oliv', haar='braun', frisur='haube', frau=True, alter=.45))],
    }
    def Z_mann(f): tunika(f, .55, .44, LEINEN, True); glieder(f, 'oliv', .55); guert(f)
    def Z_alt(f):
        f.rockmax = .68; tunika(f, .20, .55, WOLLE, False, falten=.9); glieder(f, 'sonne', .20); guert(f, (.34, .12, .09))
        t = (.68, .63, .52)
        tuchbahn(f, [(.10, -.20, .42), (.15, -.18, .85), (.16, -.12, 1.20), (.17, -.02, 1.47), (.08, .18, 1.36), (-.12, .18, 1.14), (-.21, .0, 1.03), (-.13, -.19, 1.07), (.03, -.17, 1.24), (.14, -.09, 1.45), (.19, .08, 1.36), (.17, .18, 1.02), (.14, .18, .62)],
                 [.14, .17, .19, .15, .24, .26, .20, .20, .20, .15, .22, .26, .24], t, 'toga', ab=.026, falten=.014, zahl=3, s=2., fein=(84, 16), grob=(26, 5))
        tuchbahn(f, [(-.20, -.02, 1.02), (-.17, -.18, .82), (-.01, -.21, .62), (.14, -.18, .70), (.20, -.06, .95), (.17, -.11, 1.22), (.15, -.08, 1.42)], [.16, .24, .30, .28, .20, .15, .11], t, 'sinus', ab=.040, falten=.016, zahl=3, s=5., fein=(50, 16), grob=(16, 5))
    def Z_arbeiter(f):
        tunika(f, .66, .10, BRAUNW, False, falten=1.1); glieder(f, 'sonne', .66, .185); guert(f, (.26, .17, .09), .065)
        tuchbahn(f, [(0, -.20, 1.02), (0, -.22, .80), (.01, -.20, .60)], [.26, .30, .32], (.27, .17, .09), 'schurz', ab=.020, falten=.006, zahl=1, leder=True, fein=(22, 12), grob=(8, 4))
    def Z_traeger(f): tunika(f, .60, .16, GRAUW, True); glieder(f, 'braun', .60); guert(f); amphore(f)
    def Z_haendler(f):
        tunika(f, .40, .50, (.70, .60, .43), False, borte=(.40, .11, .10)); glieder(f, 'oliv', .40); guert(f, (.28, .15, .08), .045)
        tuchbahn(f, [(.19, -.12, 1.06), (.17, -.12, 1.28), (.15, -.03, 1.47), (.0, .17, 1.49), (-.15, -.03, 1.47), (-.17, -.12, 1.28), (-.19, -.12, 1.06)], [.12, .13, .15, .26, .15, .13, .12], ROST, 'mantel', ab=.026, falten=.010, zahl=2, s=3.); korb(f)
    def frau(f, ton, kleid, toenen, borte):
        f.rockmax = .66
        tunika(f, .06, .60, kleid, toenen, borte=borte, falten=1.5, guertel=1.14, rockw=(.235, .205)); glieder(f, ton, .06, .21); guert(f, (.42, .28, .14), .026, 1.14)
    def Z_frau(f):
        frau(f, 'hell', (.68, .60, .46), True, (.50, .38, .24))
        tuchbahn(f, [(-.18, .12, .80), (-.21, -.03, .95), (-.09, -.19, 1.06), (.07, -.19, 1.24), (.15, -.08, 1.45), (.11, .16, 1.38), (-.08, .18, 1.14), (-.20, .06, .97)], [.16, .20, .22, .18, .15, .24, .28, .22], OLIV, 'palla', ab=.028, falten=.013, zahl=3, s=1., borte=(.54, .42, .25), fein=(60, 16), grob=(18, 5))
    def Z_matrone(f):
        frau(f, 'oliv', (.56, .42, .38), True, (.62, .52, .34))
        tuchbahn(f, [(-.14, .14, .70), (-.21, -.02, .86), (-.02, -.21, .93), (.17, -.13, 1.05), (.17, -.05, 1.30), (.13, .14, 1.35)], [.20, .24, .26, .20, .14, .16], (.56, .46, .33), 'palla', ab=.032, falten=.014, zahl=3, s=4., fein=(46, 16), grob=(16, 5))
        schleier(f, (.56, .46, .33), 4.)
    BAU = dict(Z_mann=Z_mann, Z_alt=Z_alt, Z_arbeiter=Z_arbeiter, Z_traeger=Z_traeger, Z_haendler=Z_haendler, Z_frau=Z_frau, Z_matrone=Z_matrone)
    fo = frauen_ordner()
    for n in (list(BAU) if 'alle' in namen else namen):
        t = time.time(); frauen = n in ('Z_frau', 'Z_matrone'); o_ = fo if frauen else O
        if frauen:
            for q in os.listdir(O):
                if q.startswith('koerper_k_'): shutil.copy(os.path.join(O, q), o_)
        f = figur.Figur(o_, None, None, 'eu', art='zivil', kit=n)
        BAU[n](f)
        marken = {2: [5, 10], 3: [9, 2, 4]}[len(KOEPFE[n])]
        for i, ((name, st), m) in enumerate(zip(KOEPFE[n], marken)): KP.setze(f, o_, name, KP.stil(**st), m, saat=sum(map(ord, name)) + i)
        f.art = 'zivil'; f.saum_texel = 1.2; B.backe(f, 1024, 32); B.stufen(f, (None, 950, 300, 4500)); aus = f.stufen; aus[0]['billig'] = aus.pop(3); B.schreibe(f, n, AUS, 'zivil'); print(n, round(time.time() - t), 's', flush=True)

if 'bew' in W: bewegungen(); W = [w for w in W if w != 'bew']
if W: bauen(W)
