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
    haeng = lambda schw=0., beug=.12: ((.14, -S(schw), -np.cos(schw)), (.06, -S(schw + beug + .1), -np.cos(schw + beug + .1)))
    g = C['gehen']['len']; gb = C['gehen_b']['len']
    clip('gehen', 'gehen', g, lambda t, ph: dict(Left=haeng(-.34 * ph, .16 - .1 * ph), Right=haeng(.34 * ph, .16 + .1 * ph), dreh=.05 * ph, neig=.05), 1.12)
    clip('gehen_b', 'gehen_b', gb, lambda t, ph: dict(Left=haeng(-.18 * ph, .3), Right=haeng(.18 * ph, .3), dreh=.03 * ph, neig=.10, kopfx=.14), 1.12)
    clip('tragen_schulter', 'gehen', g, lambda t, ph: dict(Right=((.55, -.62, .10), (-.28, -.10, .95)), Left=haeng(-.26 * ph, .2), neig=.03, dreh=.03 * ph), 1.12)
    clip('tragen_korb', 'gehen', g, lambda t, ph: dict(Left=((.18, -.18, -.97), (-.30, -.95, .08)), Right=((.18, -.18, -.97), (-.30, -.95, .08)), neig=-.02, kopfx=.08), 1.12)
    st = C['stehen']['len']; atm = lambda t: .012 * S(t * P2)
    clip('stehen', 'stehen', st, lambda t, ph: dict(Left=haeng(.02 + atm(t), .08), Right=haeng(-.02 - atm(t), .1), neig=.02 + atm(t), kopfz=.28 * S(t * P2)))
    clip('stehen_b', 'stehen_b', C['stehen_b']['len'], lambda t, ph: dict(Left=((.10, .10, -.99), (-.55, -.45, -.70)), Right=haeng(0, .1), neig=.01, kopfz=-.35 * S(t * P2), dreh=.06 * S(t * P2)))
    clip('reden', 'stehen', st * 2, lambda t, ph: dict(Right=((.28, -.35, -.89), (-.05 + .22 * S(t * P2 * 3), -.90, .30 + .30 * S(t * P2 * 4))), Left=haeng(0, .12), neig=.03 + .02 * S(t * P2 * 2), kopfz=.14 * S(t * P2 * 2), kopfx=.05 * S(t * P2 * 5)), beine=False)
    clip('reden_b', 'stehen', st * 2, lambda t, ph: dict(Right=((.35, -.30, -.89), (.25, -.80, .10 + .22 * S(t * P2 * 3))), Left=((.35, -.30, -.89), (.25, -.80, .10 + .22 * S(t * P2 * 3 + 2))), neig=.0, kopfz=.10 * S(t * P2)), beine=False)
    clip('bieten', 'stehen', st * 2, lambda t, ph: dict(Right=((.20, -.70, -.68), (-.05, -.97, .12 * S(t * P2 * 2) + .10)), Left=((.14, -.20, -.97), (-.40, -.90, -.10)), neig=.10 + .05 * S(t * P2 * 2), kopfx=.08), beine=False)
    clip('arbeiten', 'stehen', 54, lambda t, ph: (lambda s: dict(Right=((.30, -.55 - .2 * s, -.62 + .9 * s), (-.10, -.85 + .5 * s, -.45 + 1.3 * s)), Left=((.20, -.60, -.77), (-.25, -.95, -.20)), neig=.42 - .08 * s, kopfx=.45, dreh=-.05 * s))(max(0, S(t * P2 * 2)) ** 1.5), beine=False)
    Qn = np.stack(rows); out = dict(v=d['v'], art='zivil', fps=d['fps'], h=len(rows), bones=d['bones'], j=d['j'], clips=clips,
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
    import kits as K, teile as T, backen2 as B, malen as L
    from netz import ss
    import netz as N
    kit, haut, tunika, BRAUN, BLOND, DUNK, GRAU, ROTB = K.kit, K.haut, K.tunika, K.BRAUN, K.BLOND, K.DUNK, K.GRAU, K.ROTB
    def sauber(p, farbe=(.62, .60, .56), toenen=True, saum=None, grob=1., s=0.):
        """Stoff der Einwohner: gleichmäßig gewebt mit senkrechten Falten, ohne Flecken (sonst wirkt es wie Tarnmuster)."""
        n = len(p); q = L.fbm(p * [1, 1, .07], 26, 2, s + 15); f = L.fbm(p * [1, 1, .22], 260, 2, s + 3); w = L.fbm(p * [.25, .25, 1], 300, 2, s + 5)
        falte = L.ss(.34, .66, q); v = .84 + .24 * falte + .09 * (f - .5) + .08 * (w - .5) + .04 * L.fbm(p, 5, 2, s)
        c = np.clip(A(*farbe) * v[:, None], 0, 1); h = (f + w - 1) * .0006 * grob + (falte - .5) * .006
        if saum is not None: d = np.clip(1 - (p[:, 2] - saum) / .10, 0, 1) ** 2; c = L.mix(c, c * A(.80, .74, .66), d * .6)
        return L.M(n, c, h, .93, 0, 1. if toenen else 0.)
    L.stoff = sauber
    ton_ = lambda p, n: L.leder(p, (.55, .27, .15), 5); bast = lambda p, n: L.leder(p, (.50, .36, .17), 9)
    def guert(f, farbe=(.24, .14, .085), b=.035): T.guertel(f, schnalle=None, breit=b, farbe=farbe)
    def amphore(f):
        o = A(-.215, .02, 1.50); pr = [(.012, -.05), (.075, .02), (.125, .14), (.135, .26), (.105, .38), (.055, .45), (.048, .52), (.066, .545), (.001, .55)]
        f.teil('amphore', N.dreher(pr, 20, o), N.dreher([pr[0], pr[2], pr[3], pr[4], pr[6], pr[7], pr[8]], 9, o), ton_, gew=f.starr('Spine1'), dichte=.7, gruppe='traglast')
    def korb(f):
        o = A(0, -.33, .98); pr = [(.001, .0), (.13, .005), (.175, .09), (.19, .15), (.20, .165), (.17, .17), (.001, .19)]
        f.teil('korb', N.dreher(pr, 20, o), N.dreher([pr[0], pr[1], pr[3], pr[4], pr[6]], 9, o), bast, gew=f.starr('Spine1'), dichte=.6, gruppe='traglast')
        for i, (x, y) in enumerate([(-.07, -.02), (.06, .03), (.02, -.08), (-.03, .07), (.1, -.05)]):
            q = o + A(x, y, .19); pk = [(.001, -.045), (.042, -.02), (.048, .012), (.03, .042), (.001, .05)]
            f.teil('frucht%d' % i, N.dreher(pk, 10, q), N.dreher(pk, 6, q), (lambda c: lambda p, n: L.leder(p, c, 3))([(.52, .12, .07), (.62, .45, .10), (.33, .36, .10)][i % 3]), gew=f.starr('Spine1'), dichte=.4, gruppe='traglast')
    def mann(f, haar=DUNK, bart=.35, saum=.55, arm=.42, farbe=(.66, .62, .54), borte=None, alter=.4):
        tunika(f, saum, arm, farbe=farbe, toenen=True, borte=borte); haut(f, saum, ton='oliv', bart=bart, haar=haar, arm=.22, alter=alter); T.schuhe(f, 'caligae', .09, (.30, .19, .11))
    @kit('Z_mann', 'zivil', None, None)
    def _(f): mann(f); guert(f); T.haarschopf(f, DUNK, .0, voll=.016, strubbel=1.2)
    @kit('Z_alt', 'zivil', None, None)
    def _(f): mann(f, haar=GRAU, bart=.95, saum=.26, arm=.55, farbe=(.70, .67, .59), alter=1.); guert(f, (.40, .12, .08)); T.umhang(f, (.66, .60, .50), 1, .90, breit=1.05); T.haarschopf(f, GRAU, .02, voll=.012, strubbel=1.)
    @kit('Z_arbeiter', 'zivil', None, None)
    def _(f): mann(f, haar=BRAUN, bart=.7, saum=.66, arm=.30, farbe=(.50, .40, .28)); guert(f, (.28, .18, .10), .07); T.haarschopf(f, BRAUN, .02, voll=.020, strubbel=2.0)
    @kit('Z_traeger', 'zivil', None, None)
    def _(f): mann(f, haar=DUNK, bart=.55, saum=.62, arm=.30, farbe=(.56, .48, .36)); guert(f); T.haarschopf(f, DUNK, .0, voll=.014, strubbel=.8); amphore(f)
    @kit('Z_haendler', 'zivil', None, None)
    def _(f): mann(f, haar=BRAUN, bart=.2, saum=.40, arm=.50, farbe=(.72, .66, .54), borte=(.42, .10, .12)); guert(f, (.30, .16, .09), .05); T.haarschopf(f, BRAUN, .03, voll=.014, strubbel=1.); korb(f)
    def frau(f, haar, farbe, schleier=None, saum=.10):
        tunika(f, saum, .48, farbe=farbe, toenen=True, borte=(.60, .48, .30)); haut(f, saum, ton='oliv', bart=0., haar=haar, arm=.20, alter=.2); T.schuhe(f, 'caligae', .08, (.42, .26, .15))
        guert(f, (.45, .30, .16), .03); T.haarschopf(f, haar, .10, voll=.030, strubbel=.7, stirn=1.69)
        if schleier: T.umhang(f, schleier, 1, .72, breit=1.15)
    kit('Z_frau', 'zivil', None, None, 'frau')(lambda f: frau(f, BRAUN, (.70, .60, .46)))
    kit('Z_matrone', 'zivil', None, None, 'frau')(lambda f: frau(f, DUNK, (.62, .54, .50), schleier=(.60, .44, .30)))
    ZN = ['Z_mann', 'Z_alt', 'Z_arbeiter', 'Z_traeger', 'Z_haendler', 'Z_frau', 'Z_matrone']
    fo = frauen_ordner()
    for n in (ZN if 'alle' in namen else namen):
        t = time.time(); frauen = K.K[n][3] == 'frau'
        art, r, l, ra, fn = K.K[n]
        import figur, looks
        f = figur.Figur(fo if frauen else O, r, l, 'eu', art=art, kit=n); fn(f); looks.dazu(f, n); f.art = art
        B.backe(f, 1024, 32); B.stufen(f); B.schreibe(f, n, AUS, art); print(n, round(time.time() - t), 's', flush=True)

if 'bew' in W: bewegungen(); W = [w for w in W if w != 'bew']
if W: bauen(W)
