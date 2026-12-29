"""Bewegungen der Einwohner (29.12., ersetzt die Fassung in zivil.py): b2_zivil.json.
python3 zivil_bew.py <figurenordner>     (braucht dort b2_schwert.json: Bein- und Beckenlauf der Gangart)
Jede Haltung wird aus Zielpunkten gebaut und per Zwei-Glied-IK gelöst: Becken mit Standbein/Spielbein, Schultern gegen Hüfte,
Hände an den Griffpunkten aus lasten.py, lockere Finger, Blickwechsel. Fünf Blöcke: 0 Mann/Arbeiter, 1 Alter, 2 Frau, 3 Amphore, 4 Korb."""
import sys, os, json, base64, numpy as np
from scipy.spatial.transform import Rotation as Ro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from angriffe import Fig, rahmen
import lasten as LA
A, N_ = LA.A, LA.N_
S_, C_, P2 = np.sin, np.cos, 2 * np.pi
sm = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
def puls(t, a, b, r=.06): return float(sm((t - a) / r) * sm((b - t) / r))                 # 0 → 1 zwischen a und b, weiche Ränder
def stufen(t, pkt, r=.07):                                                               # [(zeit, wert)]: halten, dann weich wechseln (Schleife)
    w = pkt[-1][1]
    for z, v in pkt: w = w + (v - w) * sm((t - z) / r)
    return float(w) if t < 1 - r else float(w + (pkt[-1][1] - w) * sm((t - (1 - r)) / r))
rx = lambda a: Ro.from_euler('x', a, degrees=True).as_matrix()      # + = nach vorn geneigt
ry = lambda a: Ro.from_euler('y', a, degrees=True).as_matrix()      # + = linke Seite (+x) sinkt
rz = lambda a: Ro.from_euler('z', a, degrees=True).as_matrix()      # + = nach links gedreht (rechte Schulter vor)

# Handfläche in der Ruhelage (Blender): Fingerrichtung, Flächennormale, Versatz Handgelenk → Handmitte
F0 = dict(Right=N_((-.27, -.90, -.35)), Left=N_((.27, -.90, -.35))); NO = dict(Right=N_((.68, .26, -.68)), Left=N_((-.68, .26, -.68)))
for s_ in F0: NO[s_] = N_(NO[s_] - F0[s_] * (NO[s_] @ F0[s_]))
def mulde(S): return F0[S] * .082 + NO[S] * .016

class Mensch:
    def __init__(s, ordner):
        d = json.load(open(os.path.join(ordner, 'b2_schwert.json'))); s.d = d; s.F = Fig(d); F = s.F; s.ix = F.ix; s.J = F.J
        s.lauf = {}
        for n in ('gehen', 'gehen_b'):
            c = F.cl[n]; fr = []
            for f in range(c['len']):
                G, h = F.mats(c['row'] + f); X = F.welt(G, h)
                fr.append(dict(G=G, h=h, fuss={S: X[s.ix[S + 'Foot']].copy() for S in ('Left', 'Right')}))
            m = {S: np.mean([q['fuss'][S] for q in fr], 0) for S in ('Left', 'Right')}
            s.lauf[n] = (fr, m, c.get('speed', 1.12))
        s.griffe = LA.griffe()

    def finger(s, G, S, zu):
        """zu: 0 flach, 1 Faust"""
        F = s.F; ix = s.ix; R = G[ix[S + 'Hand']]; f = R @ F0[S]; n = R @ NO[S]; ax = N_(np.cross(f, n))
        F.dreh(G, S + 'FingerBase', Ro.from_rotvec(ax * np.radians(14 * zu)).as_matrix()); F.dreh(G, S + 'HandFinger1', Ro.from_rotvec(ax * np.radians(62 * zu)).as_matrix())
        t = G[ix[S[0] + 'Thumb']] @ N_(s.J[ix[S[0] + 'Thumb']] - s.J[ix[S + 'Hand']]); F.dreh(G, S[0] + 'Thumb', Ro.from_rotvec(N_(np.cross(t, n)) * np.radians(8 + 20 * zu)).as_matrix())

    def arm(s, G, h, S, gelenk, pol, f, n, zu=.35):
        """Handgelenk nach `gelenk`, Ellbogen Richtung `pol`, Finger entlang f, Handfläche nach n"""
        F, ix = s.F, s.ix; F.ik(G, h, S + 'Arm', S + 'ForeArm', S + 'Hand', gelenk, pol)
        f = N_(f); n = N_(np.asarray(n, 'f8') - f * (f @ n)); R = rahmen(f, n) @ rahmen(F0[S], NO[S]).T
        fa = ix[S + 'ForeArm']; achse = N_(G[fa] @ (s.J[ix[S + 'Hand']] - s.J[fa]))
        # Drehung der Hand um den Unterarm: gut die Hälfte nimmt der Unterarm mit (sonst schnürt das Handgelenk ein)
        q = Ro.from_matrix(R @ G[fa].T).as_quat(); tw = 2 * np.arctan2(q[:3] @ achse, q[3]); tw = (tw + np.pi) % P2 - np.pi
        G[fa] = Ro.from_rotvec(achse * tw * .55).as_matrix() @ G[fa]
        for j in F.nk[S + 'Hand']: G[j] = R
        s.finger(G, S, zu)

    def haltung(s, p):
        """p: dict mit Becken (h, becken), Rumpf (gier, neig, seit), Kopf (kg, kn, ks), Füßen, Armen"""
        F, ix, J = s.F, s.ix, s.J
        G = np.tile(np.eye(3), (F.n, 1, 1)); h = np.array(p['h'], 'f8')
        B = p['becken']
        for n in ('Hips', 'LHipJoint', 'RHipJoint'): G[ix[n]] = B
        gier, neig, seit = p['rumpf']; bg, bn, bs = p.get('bw', (0, 0, 0))
        for n, k in (('LowerBack', .30), ('Spine', .65), ('Spine1', 1.)):
            G[ix[n]] = rz(bg + (gier - bg) * k) @ rx(bn + (neig - bn) * k) @ ry(bs + (seit - bs) * k)
        T = G[ix['Spine1']]
        for j in F.nk['Spine1'][1:]: G[j] = T
        for S, sg in (('Left', 1), ('Right', -1)):
            senk = p.get('senk', {}).get(S, 3.5); R = T @ ry(sg * senk)
            for j in F.nk[S + 'Shoulder']: G[j] = R
        KQ = rz(p['kg']) @ rx(p['kn']) @ ry(p['ks'])
        NK = Ro.from_matrix([T, KQ]); G[ix['Neck']] = (Ro.from_rotvec((NK[1] * NK[0].inv()).as_rotvec() * .35) * NK[0]).as_matrix()
        G[ix['Neck1']] = (Ro.from_rotvec((NK[1] * NK[0].inv()).as_rotvec() * .7) * NK[0]).as_matrix(); G[ix['Head']] = KQ
        for S, sg in (('Left', 1), ('Right', -1)):
            fu = p['fuss'][S]; F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', fu['ort'], fu.get('knie', (sg * .10, -1, .05)))
            G[ix[S + 'Foot']] = fu['R']; G[ix[S + 'ToeBase']] = fu['Z']
        X = F.welt(G, h); Xs, Ts = X[ix['Spine1']], T
        welt = lambda v: Xs + Ts @ (np.asarray(v) - J[ix['Spine1']])     # Punkt am Rumpf (Ruhelage) -> Welt
        Y = rz(gier)                                                      # hängende Arme: nur mitgedreht, nicht mitgeneigt
        for S, sg in (('Left', 1), ('Right', -1)):
            a = p['arme'][S]; sch = X[ix[S + 'Arm']]
            if a['art'] == 'griff':
                pt, n, f, pol = a['g']; n, f = Ts @ n, Ts @ N_(f); f = N_(f - n * (f @ n)); R = rahmen(f, n) @ rahmen(F0[S], NO[S]).T
                s.arm(G, h, S, welt(pt) - R @ mulde(S), Ts @ pol, f, n, a.get('zu', 1.15 if a.get('um') else .75))
            else:      # frei: Gelenk relativ zur Schulter, x nach außen
                q = a['q']; o = A(q[0] * sg, q[1], q[2]); pol = a.get('pol', (.35, 1, .1)); f = a.get('f', None); n = a.get('n', (-1, 0, 0))
                ziel = sch + Y @ o; F.ik(G, h, S + 'Arm', S + 'ForeArm', S + 'Hand', ziel, Y @ A(pol[0] * sg, pol[1], pol[2]))
                if f is None: X2 = F.welt(G, h); f = X2[ix[S + 'Hand']] - X2[ix[S + 'ForeArm']]; f = N_(f) + A(0, 0, -.25)
                else: f = Y @ A(f[0] * sg, f[1], f[2])
                s.arm(G, h, S, ziel, Y @ A(pol[0] * sg, pol[1], pol[2]), f, Y @ A(n[0] * sg, n[1], n[2]), a.get('zu', .35))
        return G, h

# ---------- Füße im Stand ----------
def fuss_stand(S, ort, aus, heb=0.):
    """aus: Fußspitze nach außen (Grad), heb: Ferse angehoben (Grad)"""
    sg = 1 if S == 'Left' else -1; rest_aus = 29.   # in der Ruhelage zeigen die Füße schon leicht nach außen
    R = rz(sg * (aus - 6)) @ rz(-sg * 6)
    R = rz(sg * (aus - 9)) @ rx(heb)
    return dict(ort=np.asarray(ort, 'f8'), R=R, Z=rz(sg * (aus - 9)) @ rx(heb * .25), knie=(sg * (.06 + aus * .006), -1, .05))

# ---------- freie Arme ----------
def haeng(vor=0., aus=.050, tief=.505, zu=.35):
    return dict(art='frei', q=(aus, -.015 - vor, -tief + .12 * vor * vor), pol=(.45, 1, .15), zu=zu, n=(-1, .12, 0))
def mix(a, b, w):
    if w <= 0: return a
    if w >= 1: return b
    o = dict(art='frei', zu=a.get('zu', .35) * (1 - w) + b.get('zu', .35) * w)
    for k, d in (('q', None), ('pol', (.35, 1, .1)), ('n', (-1, 0, 0))): o[k] = tuple(np.asarray(a.get(k, d)) * (1 - w) + np.asarray(b.get(k, d)) * w)
    fa = a.get('f'); fb = b.get('f')
    if fa is not None or fb is not None: fa = fa if fa is not None else (.05, -.2, -1.); fb = fb if fb is not None else (.05, -.2, -1.); o['f'] = tuple(np.asarray(fa) * (1 - w) + np.asarray(fb) * w)
    return o
HUEFTE = dict(art='frei', q=(.085, .06, -.335), pol=(1, .35, .05), f=(-.55, -.45, -.70), n=(-1, .2, -.1), zu=.25)      # Hand in der Hüfte
RUECKEN = dict(art='frei', q=(-.125, .155, -.44), pol=(.8, 1, .2), f=(-.85, .15, -.5), n=(.1, 1, .1), zu=.55)         # Hände hinter dem Rücken
VORN = dict(art='frei', q=(-.135, -.150, -.385), pol=(1, .5, .1), f=(-.8, -.3, -.35), n=(0, 1, -.2), zu=.45)          # Hände vor dem Leib
TOGA = dict(art='frei', q=(-.035, -.215, -.215), pol=(.55, .5, -1), f=(-.9, -.4, .1), n=(0, .2, 1), zu=.55)           # linker Unterarm trägt den Bausch
PALLA = dict(art='frei', q=(-.125, -.175, -.150), pol=(.8, .4, -1), f=(-.8, -.1, .45), n=(0, 1, 0), zu=.6)            # hält die Palla vor der Brust
GEST_R = dict(art='frei', q=(.075, -.300, -.135), pol=(.6, .5, -1), f=(.10, -.92, .30), n=(-.55, 0, .80), zu=.18)     # offene Hand beim Erklären
GEST_H = dict(art='frei', q=(.040, -.250, .010), pol=(.8, .3, -1), f=(-.15, -.55, .82), n=(-.3, -.9, .2), zu=.12)     # erhobene Hand
GEST_T = dict(art='frei', q=(.195, -.215, -.230), pol=(.6, .8, -.6), f=(.55, -.80, .05), n=(-.3, 0, 1), zu=.12)       # Hand nach außen
KINN = dict(art='frei', q=(-.145, -.160, .085), pol=(.3, .2, -1), f=(-.45, -.10, .88), n=(-.1, 1, .1), zu=.6)
AKIMBO = HUEFTE

B_NAMEN = ('mann', 'alt', 'frau', 'amphore', 'korb')
def bau(ordner):
    M = Mensch(ordner); F, ix, J = M.F, M.ix, M.J; griffe = M.griffe; rows = []; hips = []; frei = []; clips = []
    HOEHE = .930
    def schreib(name, n, fn, speed=None, tempo=None, last=None):
        row = len(rows)
        for f in range(n):
            p = fn(f / n, f); G, h = M.haltung(p); X = F.welt(G, h)
            rows.append(Ro.from_matrix(np.concatenate([G, [np.eye(3)]])).as_quat()); hips.append(h)
            if last is None: frei.append((0, 0, -60.))
            else:                       # Zusatzknochen macht die Bewegung von Rumpf bzw. Kopf mit
                k = ix['Head' if last == 'krug' else 'Spine1']; R = G[k]; rows[-1][-1] = Ro.from_matrix(R).as_quat(); frei.append(X[k] - R @ J[k])
        c = dict(n=name, row=row, len=n, loop=True, g=1)
        if speed: c['speed'] = round(speed, 3)
        if tempo: c['tempo'] = tempo
        clips.append(c)

    bloecke = []
    for V, vn_ in enumerate(B_NAMEN):
        start = len(rows)
        lean = (.5, 8.5, 1.0, 1.0, -4.5)[V]                        # Grundneigung des Rumpfs
        kn0 = (1.0, -1.0, 2.0, -1.0, 4.0)[V]
        def arme(L_, R_, last=None):
            """Traglast und Gewand haben Vorrang vor den freien Armen"""
            if V == 1: L_ = TOGA
            if V == 2 and last is None: L_ = PALLA
            if V == 3: R_ = dict(art='griff', g=griffe['amphore']['Right'])
            if V == 4: L_ = dict(art='griff', g=griffe['korb']['Left']); R_ = dict(art='griff', g=griffe['korb']['Right'])
            if last:
                for S, g in griffe[last].items():
                    if S == 'Left': L_ = dict(art='griff', g=g, um=last == 'joch')
                    else: R_ = dict(art='griff', g=g)
            return dict(Left=L_, Right=R_)
        # ---------- Stehen ----------
        def stand(s, t, L_, R_, gier=0., neig=0., kopf=(0, 0, 0), atem=1., last=None):
            """s: Gewicht +1 links, -1 rechts"""
            traeg = .55 if V == 3 else 1.
            breit = .012 if V == 2 else 0.
            h = A(.048 * s * (1 if V != 3 else .55) + (-.012 if V == 3 else 0), -.004 * abs(s), HOEHE - (.012 if V == 1 else 0) - (.006 if last else 0))
            B = rz(3.5 * s) @ ry(-6.5 * s * traeg)
            fl = sm(-s * .5 + .5); fr = 1 - fl          # 1 = dieser Fuß ist entlastet (Spielbein)
            fuss = dict(Left=fuss_stand('Left', (.112 - breit, -.020 - .055 * fl, .073 + .004 * fl), 13 + 11 * fl, 5 * fl),
                        Right=fuss_stand('Right', (-.108 + breit, .035 - .095 * fr, .073 + .004 * fr), 12 + 14 * fr, 5 * fr))
            a = atem * S_(t * P2 * 2)
            seit = 4.2 * s * traeg + ((-5.5) if V == 3 else 0) + (-6.0 if last == 'buendel' else 0)
            d = dict(h=h + A(0, 0, .002 * a), becken=B, rumpf=(gier - 4.0 * s, neig + lean + .7 * a + (6 if last == 'joch' else 0), seit), bw=(2.0 * s, lean * .3, -2.5 * s * traeg), fuss=fuss,
                     kg=kopf[0] - 1.5 * s, kn=kopf[1] + kn0, ks=kopf[2] - 1.5 * s + (6 if V == 3 else 0), arme=arme(L_, R_, last))
            if V == 3: d['senk'] = dict(Right=-2.0, Left=5.5)
            if last == 'krug': d['kg'] = kopf[0] * .25; d['kn'] = 1.0; d['ks'] = 0.; d['rumpf'] = (d['rumpf'][0] * .5, neig + lean, seit * .4)
            return d
        def schau(t, plan): return stufen(t, plan, .09)
        # 'stehen': Gewicht wechselt, Blick wandert; 'stehen_b': Hand in der Hüfte; 'stehen_c': Hände hinter dem Rücken bzw. vor dem Leib
        schreib('stehen', 64, lambda t, f: stand(stufen(t, [(.40, -.9), (.90, .9)], .12), t, haeng(.01), haeng(-.02, .055), kopf=(schau(t, [(.15, 24), (.45, -6), (.70, -28), (.90, 0)]), schau(t, [(.3, 4), (.7, -2)]), schau(t, [(.2, 4), (.6, -3), (.9, 1)]))), tempo=.27)
        zweit = HUEFTE if V != 1 else haeng(.03)
        schreib('stehen_b', 48, lambda t, f: stand(-.95 + .08 * S_(t * P2), t, zweit, haeng(.0, .06) if V != 2 else zweit, kopf=(schau(t, [(.2, -22), (.55, 8), (.8, -34)]), 1, -3), gier=2.5 * S_(t * P2)), tempo=.22)
        hinten = RUECKEN if V in (0, 1, 3) else VORN
        schreib('stehen_c', 48, lambda t, f: stand(.92 - .10 * S_(t * P2), t, hinten if V != 3 else haeng(.0, .06), hinten if V != 3 else haeng(), kopf=(schau(t, [(.25, 30), (.6, 4), (.85, 18)]), schau(t, [(.4, 6), (.75, -3)]), 3), gier=-2.0 * S_(t * P2)), tempo=.22)
        # ---------- Gespräch ----------
        def reden(t, f, b):
            w1 = puls(t, .04, .30, .09); w2 = puls(t, .44, .60, .08); w3 = puls(t, .68, .88, .09)    # Geste, Pause, Geste
            tick = S_(t * P2 * 7) * .022
            if b: R_ = mix(haeng(.02, .06), GEST_T, w1); R_ = mix(R_, GEST_H, w3); L_ = mix(haeng(.0), GEST_R, max(w2, w3 * .55))
            else: R_ = mix(haeng(.02, .06), GEST_R, w1); R_ = mix(R_, GEST_H, w2); R_ = mix(R_, GEST_T, w3); L_ = mix(haeng(.0), GEST_T, w3 * .7) if V != 0 else mix(HUEFTE, GEST_R, w3 * .6)
            for q in (L_, R_):
                if q['art'] == 'frei' and q['q'][2] > -.40: q['q'] = (q['q'][0], q['q'][1] - tick, q['q'][2] + tick)
            akt = max(w1, w2, w3)
            return stand(stufen(t, [(.36, -.75), (.82, .7)], .14), t, L_, R_, gier=5.0 * w1 - 6 * w3, neig=3.0 * akt, kopf=(8 * w1 - 9 * w3 + 4 * w2, 4.0 * S_(t * P2 * 5) * akt - 2 * w2, 7 * w2 - 4 * w3))
        schreib('reden', 72, lambda t, f: reden(t, f, False), tempo=.34)
        schreib('reden_b', 72, lambda t, f: reden(t, f, True), tempo=.34)
        def hoeren(t, f):
            nick = puls(t, .20, .34, .05) * S_((t - .20) * P2 * 9) + puls(t, .66, .76, .04) * S_((t - .66) * P2 * 10)
            w = puls(t, .45, .92, .12)
            L_ = mix(haeng(.0), VORN, puls(t, .3, .95, .15)); R_ = mix(haeng(.02), KINN, w) if V == 0 else mix(haeng(.02), VORN, puls(t, .3, .95, .15))
            return stand(.8 - 1.5 * puls(t, .10, .55, .14), t, L_, R_, neig=2.5 * w, kopf=(-3 * w, 8.0 * nick + 2.0, 7.0 * puls(t, .4, .9, .1) - 2))
        schreib('zuhoeren', 48, hoeren, tempo=.22)
        def bieten(t, f):
            w = puls(t, .08, .46, .12); w2 = puls(t, .58, .86, .10)
            R_ = mix(haeng(.02), dict(GEST_R, q=(.02, -.33, -.24), f=(.05, -.95, .05), n=(-.2, 0, 1)), w); R_ = mix(R_, GEST_T, w2)
            return stand(-.6 + 1.1 * w2, t, mix(haeng(), GEST_R, w2 * .6), R_, neig=9 * w + 3, kopf=(5 * w - 8 * w2, 7 * w, 3 * w2))
        schreib('bieten', 60, bieten, tempo=.30)
        def arbeit(t, f):
            s_ = max(0., S_(t * P2 * 2)) ** 1.4
            fuss = dict(Left=fuss_stand('Left', (.16, -.16, .073), 16), Right=fuss_stand('Right', (-.15, .15, .085), 26, 14))
            L_ = dict(art='frei', q=(-.02, -.34, -.30), pol=(1, .6, .1), f=(-.3, -.9, -.2), n=(0, 0, -1), zu=.55)
            R_ = dict(art='frei', q=(.03 + .05 * s_, -.33 + .10 * s_, -.30 + .28 * s_), pol=(1, .5, -.3), f=(-.2, -.9, -.2 + .6 * s_), n=(-.4, 0, -1), zu=.85)
            return dict(h=A(.012, -.012 * s_, .885), becken=rx(9) @ rz(-3 - 5 * s_), rumpf=(-4 - 9 * s_, 30 - 9 * s_, 0), bw=(0, 14, 0), fuss=fuss, kg=-3, kn=26 - 5 * s_, ks=0, arme=arme(L_, R_))
        schreib('arbeiten', 48, arbeit)
        # ---------- Gehen und Tragen ----------
        def gang(name, quelle, weite, last=None, arm=1., beug=0., neig=0., tempo_kopf=1.):
            fr, mitte, v0 = M.lauf[quelle]; n = len(fr)
            d_ = np.array([q['fuss']['Left'][1] - q['fuss']['Right'][1] for q in fr]); amp = np.abs(d_).max()
            def p(t, f):
                q = fr[f]; ph = float(-d_[f] / amp)                   # +1: linkes Bein vorn
                lz = q['fuss']['Left'][2]; rz_ = q['fuss']['Right'][2]
                stz = float(np.clip((rz_ - lz) / .09, -1, 1))          # +1: Gewicht links
                fuss = {}
                for S, sg in (('Left', 1), ('Right', -1)):
                    o = q['fuss'][S].copy(); o[1] = mitte[S][1] + (o[1] - mitte[S][1]) * weite; o[2] = .073 + (o[2] - .073) * weite
                    o[0] = sg * (.066 if V != 2 else .052) + (o[0] - mitte[S][0]) * .5
                    RF = q['G'][ix[S + 'Foot']]; TZ = q['G'][ix[S + 'ToeBase']]
                    if weite < 1: k = Ro.from_rotvec(Ro.from_matrix(RF).as_rotvec() * weite).as_matrix(); TZ = k @ RF.T @ TZ; RF = k
                    fuss[S] = dict(ort=o, R=rz(sg * 2.0) @ RF, Z=rz(sg * 2.0) @ TZ, knie=(sg * .10, -1, .05))
                wiege = (1.5 if V == 2 else 1.)
                h = q['h'].copy(); h[0] = .022 * stz * wiege; h[2] = .937 + (h[2] - .950) * 1.15 * weite - (.012 if V == 1 else 0) - (.006 if last else 0); h[1] = q['h'][1]
                gier_b = 5.5 * ph * weite
                B = rz(gier_b) @ ry(-4.0 * stz * wiege)
                seit = 2.4 * stz + ((-5.5) if V == 3 else 0) + (-6.5 if last == 'buendel' else 0)
                gier = -6.0 * ph * weite * (1 if not last and V < 3 else .35)
                nick = S_(t * P2 * 2)
                L_ = haeng(-.17 * ph * arm - beug * .3, .050, .500 - .03 * max(0., -ph) * arm, .4)
                R_ = haeng(.17 * ph * arm - beug * .3, .052, .500 - .03 * max(0., ph) * arm, .4)
                d = dict(h=h, becken=B, rumpf=(gier, lean + neig + 2.0 + .9 * nick * tempo_kopf, seit), bw=(gier_b * .3, lean * .3 + neig * .3, -1.5 * stz), fuss=fuss,
                         kg=gier * .1, kn=kn0 + neig * 1.1 + .5 * nick * tempo_kopf, ks=-.8 * stz + (6 if V == 3 else 0), arme=arme(L_, R_, last))
                if V == 3: d['senk'] = dict(Right=-2.0, Left=5.5)
                if last == 'joch': d['rumpf'] = (gier * .5, lean + 8 + 1.2 * nick, seit * .5); d['kn'] = 3.0
                if last == 'krug': d['rumpf'] = (gier * .4, lean, seit * .25); d['kg'] = 0; d['kn'] = .5; d['ks'] = 0
                return d
            schreib(name, n, p, speed=v0 * weite, last=last)
        w_ = (1.0, .66, .72, .80, .82)[V]
        arm_ = (1.0, .5, .65, .9, .0)[V]
        gang('gehen', 'gehen', w_, arm=arm_)
        gang('gehen_b', 'gehen_b', w_ * .94, arm=arm_ * .55, neig=4.0, beug=.05)
        gang('tragen_schulter', 'gehen', w_ * .82, last='buendel' if V in (0,) else None, arm=arm_ * .6, neig=2.0, tempo_kopf=.5)
        gang('tragen_joch', 'gehen', w_ * .72, last='joch' if V == 0 else None, arm=arm_ * .4, tempo_kopf=.6)
        gang('tragen_kopf', 'gehen', w_ * (.90 if V == 2 else .75), last='krug' if V == 2 else None, arm=arm_ * .45, tempo_kopf=.15)
        gang('tragen_korb', 'gehen', w_ * .92, arm=arm_ * .5, tempo_kopf=.5)
        # Stehen mit Last (die Last bleibt oben, nichts verschwindet)
        for n_, la in (('tragen_schulter_steht', 'buendel' if V == 0 else None), ('tragen_joch_steht', 'joch' if V == 0 else None), ('tragen_kopf_steht', 'krug' if V == 2 else None), ('tragen_korb_steht', None)):
            schreib(n_, 24, lambda t, f, la=la: stand((-.55 if la != 'buendel' else .5) + .12 * S_(t * P2), t, haeng(.01), haeng(-.01), kopf=(14 * S_(t * P2), 0, 0), last=la), tempo=.12, last=la)
        bloecke.append(len(rows) - start)
    assert len(set(bloecke)) == 1, bloecke
    Q = np.array(rows); 
    for i in range(1, len(Q)):
        neg = (Q[i] * Q[i - 1]).sum(1) < 0; Q[i][neg] *= -1       # gleiche Halbkugel: der Schlachtkern mischt Matrizen, die Daten bleiben aber stetig
    bones = M.d['bones'] + [dict(n='Last', p=-2)]; j = M.d['j'] + [[0, 0, 0]]
    b64 = lambda a: base64.b64encode(a.tobytes()).decode()
    out = dict(v=M.d['v'], art='zivil', fps=M.d['fps'], h=len(rows), block=bloecke[0], bones=bones, j=j, clips=[c for c in clips if c['row'] < bloecke[0]],
               q=b64((np.clip(Q, -1, 1) * 32767).astype('<i2')), hip=b64(np.array(hips, '<f4')), frei=b64(np.array(frei, '<f4')))
    ziel = os.path.join(ordner, 'b2_zivil.json'); json.dump(out, open(ziel, 'w'), separators=(',', ':')); print('b2_zivil', len(rows), 'Bilder,', bloecke[0], 'je Block,', os.path.getsize(ziel) // 1024, 'KB')

if __name__ == '__main__': bau(sys.argv[1])
