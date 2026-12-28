"""PROBE „Bewegung“ (28.12.): abgestimmte Zweikampf-Paare und Gefüge-Bewegungen.
Beide Männer werden in EINEM gemeinsamen Raum geschrieben: Waffenspitze und Schildmitte sind Zielpunkte, Arme und Beine werden je Bild
per Zwei-Glied-IK gelöst, die Füße stehen fest. Die Treffpunkte werden an den echten Netzen nachgemessen.
Aufruf (im Ordner dev/pc/figur2):  python3 probe_paare.py ../../proto/figuren
Ergebnis: probe_b2_<art>.json (Clips p1..p6_a/_b, g_*) und probe_paare.json (Ablaufliste mit Ereigniszeiten und Messwerten).
Eigene Koordinaten je Mann: (s, f, z) = links, vorwärts zum Gegner, hoch."""
import sys, json, base64, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig, nach, eul, rahmen
D_ = sys.argv[1]
N_ = lambda v: np.asarray(v, 'f8') / (np.linalg.norm(v) + 1e-12)
W = lambda p: np.array([p[0], -p[1], p[2]], 'f8')      # (s,f,z) -> Blender
U = lambda p: np.array([p[0], -p[1], p[2]], 'f8')      # zurück (gleiche Abbildung)
ss = lambda u: u * u * (3 - 2 * u)

class Netz:   # Netz eines Kits in Blender-Koordinaten, zum Skinnen und Messen
    def __init__(s, kit, F):
        d = json.load(open(f'{D_}/f2_{kit}.json')); q = d['stufen'][0]; n = q['n']; b = lambda k, t: np.frombuffer(base64.b64decode(q[k]), t)
        P = b('pos', '<u2').reshape(n, 3) / 65535 * np.array(q['sp']) + np.array(q['lo']); s.P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)
        s.si = b('si', 'u1').reshape(n, 4).astype(int); s.sw = b('sw', 'u1').reshape(n, 4) / 255; s.idx = b('idx', '<u2').reshape(-1, 3).astype(int); s.F = F
        vg = b('vg', 'u1') if 'vg' in q else np.zeros(n); s.look0 = (vg == 0) | (vg == 255) | (vg & 1 > 0)
        hand = lambda h: ((s.si == F.ix[h]) * s.sw).sum(1) > .97
        rel = s.P - F.J[F.ix['RightHand']]; s.waffe = hand('RightHand') & (np.linalg.norm(rel, axis=1) > .16) & s.look0
        rl = s.P - F.J[F.ix['LeftHand']]; s.schild = hand('LeftHand') & (np.linalg.norm(rl, axis=1) > .15) & s.look0
        v = rel[s.waffe]; vorn = v[v[:, 1] < 0]; s.tip = vorn[np.linalg.norm(vorn, axis=1).argmax()]
        g = vorn[np.linalg.norm(vorn, axis=1) > np.linalg.norm(s.tip) * .72]; s.achse = N_(s.tip - g.mean(0))
        V = rl[s.schild]; c = (V.max(0) + V.min(0)) / 2; e, E = np.linalg.eigh(np.cov((V - V.mean(0)).T)); n0, u0 = E[:, 0], E[:, 2]
        if n0[1] > 0: n0 = -n0                      # Schildfläche zeigt in Ruhe nach vorn (-y)
        if u0[2] < 0: u0 = -u0
        s.cs, s.n0, s.u0 = V.mean(0), N_(n0), N_(u0); s.dick = float(np.percentile((V - V.mean(0)) @ s.n0, 96))
    def skin(s, G, h, teil=None):
        X = s.F.welt(G, h); m = np.ones(len(s.P), bool) if teil is None else teil; P, si, sw = s.P[m], s.si[m], s.sw[m]; out = np.zeros_like(P)
        for k in range(4):
            b = si[:, k]; out += sw[:, k, None] * (np.einsum('nij,nj->ni', G[b], P - s.F.J[b]) + X[b])
        return out

class Mann:
    def __init__(s, art, kit):
        s.art = art; s.d = json.load(open(f'{D_}/b2_{art}.json')); s.F = Fig(s.d); s.N = Netz(kit, s.F); F = s.F
        f0 = F.cl['kampf_bereit']['row']; s.G0, s.h0 = F.mats(f0); X = F.welt(s.G0, s.h0)
        fu = {S: U(X[F.ix[S + 'Foot']]) for S in ('Left', 'Right')}; s.fz = min(fu['Left'][2], fu['Right'][2])
        ih, il = F.ix['RightHand'], F.ix['LeftHand']
        s.base = dict(hip=np.zeros(3), rumpf=np.zeros(3), fl=np.array([fu['Left'][0], fu['Left'][1], 0]), fr=np.array([fu['Right'][0], fu['Right'][1], 0]),
                      tip=U(X[ih] + s.G0[ih] @ s.N.tip), dir=U(s.G0[ih] @ s.N.achse),
                      sc=U(X[il] + s.G0[il] @ s.N.cs), sn=U(s.G0[il] @ s.N.n0), su=U(s.G0[il] @ s.N.u0), blick=np.array([0, 2.0, 1.55]), griff=np.zeros(1), kipp=np.zeros(3))
    def loese(s, p, blick_z=None):
        F = s.F; G, h = s.G0.copy(), s.h0.copy(); hs, hf, hz = p['hip']; h = h + W((hs, hf, hz))
        gier, neig, seit = p['rumpf']; kg, kn, ks = p['kipp']
        if kg or kn or ks: F.dreh(G, 'Hips', eul(kg, kn, ks))                  # Sturz: der ganze Körper kippt um die Hüfte
        for a in ('Hips', 'LHipJoint', 'RHipJoint'): G[F.ix[a]] = eul(gier * .3, neig * .15) @ G[F.ix[a]]
        F.dreh(G, 'LowerBack', eul(gier * .25, neig * .35, seit * .4)); F.dreh(G, 'Spine', eul(gier * .25, neig * .30, seit * .3)); F.dreh(G, 'Spine1', eul(gier * .2, neig * .2, seit * .3))
        L = {a: s.G0[F.ix[a]] for a in ('LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase')}
        for S, k, sg in (('Left', 'fl', 1), ('Right', 'fr', -1)):
            ft = p[k]; heb = ft[2]; F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', W((ft[0], ft[1], s.fz + heb)), (.16 * sg, -1, .12))
            G[F.ix[S + 'Foot']] = eul(0, heb * 90) @ L[S + 'Foot']; G[F.ix[S + 'ToeBase']] = eul(0, heb * 60) @ L[S + 'ToeBase']
        # Schildarm: Schildmitte und Flächenrichtung
        il, ih = F.ix['LeftHand'], F.ix['RightHand']; n, u = N_(W(p['sn'])), W(p['su'])
        Rs = rahmen(n, u) @ rahmen(s.N.n0, s.N.u0).T; hand = W(p['sc']) - Rs @ s.N.cs
        F.ik(G, h, 'LeftArm', 'LeftForeArm', 'LeftHand', hand, (.85, .15, -.75)); F.dreh(G, 'LeftHand', Rs @ G[il].T)
        # Waffenarm: Spitze und Klingenrichtung; die Hand dreht so wenig wie möglich
        d = N_(W(p['dir'])); R = None
        for _ in range(4):
            cur = G[ih] if R is None else R; R = nach(cur @ s.N.achse, d) @ cur; hand = W(p['tip']) - R @ s.N.tip
            F.ik(G, h, 'RightArm', 'RightForeArm', 'RightHand', hand, (-.9, .45, -.45))
        F.dreh(G, 'RightHand', R @ G[ih].T)
        # Blick zum Ziel (Hals die eine, Kopf die andere Hälfte)
        X = F.welt(G, h); ik = F.ix['Head']; ist = N_(G[ik] @ np.array([0, -1., 0])); soll = N_(W(p['blick']) - (X[ik] + [0, 0, .08]))
        rv = Ro.from_matrix(nach(ist, soll)).as_rotvec(); rv *= min(1, .9 / (np.linalg.norm(rv) + 1e-9))
        F.dreh(G, 'Neck', Ro.from_rotvec(rv * .45).as_matrix()); F.dreh(G, 'Head', Ro.from_rotvec(rv * .5).as_matrix())
        return G, h
    def punkte(s, G, h):
        X = s.F.welt(G, h); ih, il = s.F.ix['RightHand'], s.F.ix['LeftHand']
        return dict(tip=U(X[ih] + G[ih] @ s.N.tip), sc=U(X[il] + G[il] @ s.N.cs), sn=U(G[il] @ s.N.n0), x={a: U(X[i]) for a, i in s.F.ix.items()})

def mische(a, b, u, hub=0.):
    out = {k: a[k] * (1 - u) + b[k] * u for k in a}
    for k in ('fl', 'fr'):
        weg = np.linalg.norm((b[k] - a[k])[:2])
        if weg > .06: out[k] = out[k] + np.array([0, 0, min(.09, weg * .22) * np.sin(np.pi * u)])
    return out
EASE = dict(weich=ss, fall=lambda u: u ** 1.8, schnell=lambda u: u ** 2.1, aus=lambda u: 1 - (1 - u) ** 2.2, lin=lambda u: u)

class Bahn:
    """Schlüsselbilder eines Mannes: (Sekunde, Änderungen gegenüber dem vorigen Schlüssel, Kurve)."""
    def __init__(s, m): s.m = m; s.K = [(0., {k: v.copy() for k, v in m.base.items()}, 'weich')]; s.tod = None
    def __call__(s, t, kurve='weich', **ae):
        p = {k: v.copy() for k, v in s.K[-1][1].items()}
        for k, v in ae.items(): p[k] = np.asarray(v, 'f8') if k not in ('dir', 'sn', 'su') else N_(v)
        s.K.append((t, p, kurve)); return s
    def ruhe(s, t, kurve='weich'): s.K.append((t, {k: v.copy() for k, v in s.m.base.items()}, kurve)); return s
    def halte(s, t): s.K.append((t, {k: v.copy() for k, v in s.K[-1][1].items()}, 'lin')); return s
    def stirb(s, t, clip, mische_s=.16, tempo=1.0): s.tod = (t, clip, mische_s, tempo); return s
    def pose(s, t):
        K = s.K
        if t >= K[-1][0]: return K[-1][1]
        i = max(k for k in range(len(K)) if K[k][0] <= t); a, b = K[i], K[i + 1]; u = np.clip((t - a[0]) / (b[0] - a[0]), 0, 1); return mische(a[1], b[1], EASE[b[2]](u))
    def bild(s, t):
        F = s.m.F
        if s.tod is None or t < s.tod[0]: return s.m.loese(s.pose(t))
        t0, clip, ms, tempo = s.tod; p = s.pose(t0); c = F.cl[clip]; x = np.clip((t - t0) * 30 * tempo, 0, c['len'] - 1); a = int(x); b = min(a + 1, c['len'] - 1); u = x - a
        Q = lambda f: Ro.from_quat(F.q[f]); A, B = Q(c['row'] + a), Q(c['row'] + b); R = A * Ro.from_rotvec((A.inv() * B).as_rotvec() * u)
        h = F.hip[c['row'] + a] * (1 - u) + F.hip[c['row'] + b] * u
        h = h + W((p['hip'][0], p['hip'][1], 0))
        w = ss(np.clip((t - t0) / ms, 0, 1))
        if w < 1:
            G0, h0 = s.m.loese(p); A = Ro.from_matrix(G0); R = A * Ro.from_rotvec((A.inv() * R).as_rotvec() * w); h = h0 * (1 - w) + h * w
        return R.as_matrix(), h

# ---------- Wucht und Stürze (eigene Schlüsselbilder statt der alten Todesclips) ----------
HALT = .08   # so lange „steht“ der Treffer
def stoss(B, t, staerke=1., seite=0.):
    """Der Getroffene: in 70 ms nach hinten gerissen (Hüfte, Rumpf, Kopf), das hintere Bein fängt, der Schild sackt – nie nach oben"""
    p = B.pose(t); k = staerke
    if B.K[-1][0] < t - 1e-6: B.halte(t)                 # bis zum Treffer bleibt er, wo er getroffen wird
    B(t + .07, 'aus', hip=p['hip'] + [-.03 * seite * k, -.09 * k, -.055 * k], rumpf=p['rumpf'] + [14 * seite * k, -17 * k, -7 * seite * k], fr=p['fr'] + [0, -.16 * k, 0], sc=p['sc'] + [0, -.10 * k, -.07 * k], tip=p['tip'] + [0, -.14 * k, -.10 * k], blick=(.3 * seite, 1.2, 1.9))
    B.halte(t + .07 + HALT)
def sturz(B, t, art):
    p = B.pose(t); h = p['hip']; f = h[1]; T = t + .07 + HALT
    stoss(B, t, 1.0, {'seite': -1, 'knie': 0, 'hinten': 0, 'schild': .6, 'rueck': 0}[art])
    if art == 'knie':        # sackt auf die Knie, pendelt, kippt zur Seite
        B(T + .34, 'fall', hip=(.02, f - .06, -.46), rumpf=(8, 30, 4), fl=(.16, f - .30, .05), fr=(-.18, f - .42, .05), sc=(.30, f + .26, .40), sn=(.3, .9, .3), su=(0, 0, 1), tip=(-.55, f + .50, .12), dir=(-.1, .95, -.2), blick=(0, 1.0, .2))
        B(T + .52, 'weich', hip=(.04, f - .05, -.50), rumpf=(4, 40, 8))
        B(T + 1.00, 'fall', kipp=(0, 8, 74), hip=(.16, f - .02, -.76), rumpf=(0, 18, 10), fl=(.10, f - .50, .04), fr=(-.30, f - .46, .14), sc=(.48, f + .36, .12), sn=(0, .08, 1), su=(0, 1, -.25), tip=(-.20, f + .70, .04), dir=(.1, 1, 0), blick=(.6, f + 1.0, .2))
    elif art == 'seite':     # von oben getroffen: knickt ein und schlägt seitlich hin (eigene rechte Seite)
        B(T + .20, 'weich', hip=(-.08, f - .12, -.24), rumpf=(-22, 6, -28), fl=(.18, f + .14, .02), fr=(-.34, f - .28, 0), sc=(.14, f + .20, .78), tip=(-.62, f - .02, .66), dir=(-.4, .6, -.6))
        B(T + .72, 'fall', kipp=(0, -10, -80), hip=(-.40, f - .22, -.79), rumpf=(-8, 4, -10), fl=(.04, f + .34, .16), fr=(-.12, f + .16, .03), sc=(-.34, f + .30, .12), sn=(.1, .2, .97), su=(-1, .2, 0), tip=(-1.00, f - .50, .04), dir=(-.9, .4, 0), blick=(-1.2, f, .1))
        B(T + .86, 'aus', rumpf=(-6, 6, -6))
    elif art == 'hinten':    # zurückgeschleudert, zwei Schritte, auf den Rücken
        B(T + .24, 'weich', hip=(0, f - .30, -.17), rumpf=(4, -20, -5), fr=(-.22, f - .66, 0), fl=(.18, f - .06, .05), sc=(.48, f - .20, .84), sn=(.5, .8, .25), tip=(-.62, f - .42, .72), dir=(-.5, .6, -.5), blick=(0, 1.0, 2.4))
        B(T + .74, 'fall', kipp=(0, -84, 0), hip=(.02, f - .78, -.80), rumpf=(0, -2, 0), fl=(.22, f - .06, .04), fr=(-.24, f - .24, .02), sc=(.56, f - .96, .12), sn=(0, 0, 1), su=(0, -1, 0), tip=(-.92, f - .56, .04), dir=(-.3, .95, 0), blick=(0, f - .6, 2.0))
        B(T + .86, 'aus', fl=(.20, f - .02, 0), rumpf=(0, 4, 0)); B(T + 1.05, 'weich', rumpf=(2, -1, 0))
    elif art == 'rueck':     # Niederringen: die Beine weg, hart auf den Rücken, liegt flach und deckt sich nicht mehr
        B(T + .16, 'weich', hip=(0, f - .34, -.30), rumpf=(0, -16, 0), fr=(-.26, f - .62, .02), fl=(.24, f + .02, .14), sc=(.50, f - .26, .70), sn=(.4, .5, .75), tip=(-.66, f - .40, .80), blick=(0, 1.2, 2.0))
        B(T + .50, 'fall', kipp=(0, -90, 0), hip=(0, f - .66, -.82), rumpf=(0, 0, 0), fl=(.28, f + .10, .06), fr=(-.26, f - .02, .02), sc=(.66, f - .90, .12), sn=(0, 0, 1), su=(.3, -1, 0), tip=(-.86, f - .90, .04), dir=(-.7, -.7, 0), blick=(0, f - .5, 2.0))
        B(T + .62, 'aus', hip=(0, f - .72, -.80)); B(T + .80, 'weich', hip=(0, f - .72, -.825), fl=(.24, f + .04, .03))
    elif art == 'schild':    # Stich in die Seite: krümmt sich, fällt nach vorn über den eigenen Schild
        B(T + .22, 'weich', hip=(.04, f - .06, -.18), rumpf=(20, 34, 16), sc=(.10, f + .38, .62), sn=(0, .9, .45), su=(0, -.45, .9), tip=(-.34, f + .30, .60), dir=(.3, .7, -.65), fl=(.16, f + .16, 0), fr=(-.18, f - .36, 0), blick=(0, f + .6, .1))
        B(T + .52, 'fall', hip=(0, f + .02, -.46), kipp=(0, 24, 0), rumpf=(8, 30, 8), fl=(.16, f - .18, .03), fr=(-.20, f - .42, .03), sc=(.10, f + .52, .16), sn=(0, .35, .94), su=(0, .94, -.35), tip=(-.46, f + .56, .16), dir=(0, 1, -.1))
        B(T + .94, 'fall', kipp=(8, 78, 6), hip=(.02, f + .10, -.70), rumpf=(6, 4, 0), fl=(.20, f - .62, .05), fr=(-.22, f - .70, .12), sc=(.12, f + .62, .11), sn=(0, 0, 1), su=(0, 1, 0), tip=(-.58, f + .72, .04), dir=(-.2, 1, 0), blick=(-1.0, f + .8, .05))
        B(T + 1.05, 'aus', hip=(.02, f + .11, -.72))

def dauer_bilder(T): return int(round(T * 30)) + 1
def nimm(bahn, T): return [bahn.bild(f / 30) for f in range(dauer_bilder(T))]

# ---------- Werkzeuge für die Choreografie ----------
def gegen(p, D): return np.array([-p[0], D - p[1], p[2]])       # Punkt des einen in den Koordinaten des anderen
def kontakt_schild(ziel_mann, pose, D, hoch=0., seite=0., tiefe=.015):
    """Treffpunkt auf der Vorderseite des Schilds von ziel_mann (in Koordinaten des Angreifers)"""
    G, h = ziel_mann.loese(pose); q = ziel_mann.punkte(G, h); n = N_(q['sn'])
    return gegen(q['sc'] + n * (ziel_mann.N.dick + tiefe) + np.array([seite, 0, hoch]), D)
def koerper(ziel_bahn, t, D, knochen, v=(0, 0, 0)):
    G, h = ziel_bahn.bild(t); q = ziel_bahn.m.punkte(G, h); return gegen(q['x'][knochen] + np.array(v), D)

M = {}
def mann(art, kit):
    if (art, kit) not in M: M[art, kit] = Mann(art, kit)
    return M[art, kit]
ROM = lambda: mann('schwert', 'A1_hastatus'); KELT = lambda: mann('lang', 'A6_keltisch'); SPEER = lambda: mann('speer', 'A6_speer')

# Grundhaltung der Deckung (kampf_bereit selbst hält den Schild weit vom Leib)
for get in (ROM, KELT, SPEER):
    m = get(); b = m.base
    b.update(sc=np.array([.13, .40, 1.06]), sn=N_([.06, 1, .06]), su=np.array([0, 0, 1.]), hip=np.array([0, 0, -.06]), rumpf=np.array([-10, 8, 0.]), fl=np.array([.14, .24, 0]), fr=np.array([-.17, -.26, 0]))
ROM().base.update(tip=np.array([-.24, .84, 1.08]), dir=N_([.08, 1, .10]))
KELT().base.update(tip=np.array([-.44, .80, 1.50]), dir=N_([-.05, .75, .66]))
SPEER().base.update(tip=np.array([-.22, 1.02, 1.42]), dir=N_([.06, 1, -.02]))

ABL = []
def ablauf(id_, name, ma, mb, D, T, bau, **info):
    A, B = Bahn(ma), Bahn(mb); ev = bau(A, B, D); ABL.append(dict(id=id_, name=name, a=(ma, A), b=(mb, B), D=D, T=T, ev=ev, **info))

def a1(A, B, D):   # Keltenhieb von oben, Römer fängt ihn auf dem Schild und sticht darunter in den Leib
    B_ = B; R, K = B.m, A.m   # A = Kelte, B = Römer
    B(.35, hip=(0, .02, -.08)); B(.78, 'aus', sc=(.06, .34, 1.50), sn=(0, .62, .78), su=(0, -.75, .66), hip=(0, .0, -.13), rumpf=(-12, 2, 0), blick=(0, 1.3, 1.9))
    A(.30, hip=(0, -.05, -.02), rumpf=(-26, -8, 0), tip=(-.42, -.45, 2.10), dir=(-.12, -.62, .77), sc=(.30, .36, 1.05), sn=(.5, .86, 0), blick=(0, 1.4, 1.6)); A.halte(.48)
    hit = kontakt_schild(R, B.pose(.80), D, hoch=.06, tiefe=.01)
    A(.80, 'schnell', hip=(0, .34, -.12), fr=(-.17, -.26, 0), fl=(.14, .62, 0), rumpf=(22, 22, 0), tip=hit, dir=(.05, .80, -.60))
    B.halte(.80); B(.86, 'aus', hip=(0, -.11, -.23), sc=(.09, .27, 1.34), rumpf=(-16, -6, 0), fr=(-.19, -.40, 0), tip=(-.30, .52, .94), dir=(.05, 1, .05))       # Wucht geht in die Beine, Schild gibt nach
    A.halte(.80 + HALT); B.halte(.94)
    A(.99, 'aus', tip=hit + np.array([0, -.09, .13]))
    A(1.22, hip=(0, .26, -.10), rumpf=(14, 12, 0), sc=(.60, .10, 1.20), sn=(.85, .50, .1))
    ziel = koerper(A, 1.30, D, 'Spine', (0, .09, -.02))
    B(1.30, 'schnell', hip=(0, .30, -.16), fl=(.16, .52, 0), rumpf=(30, 24, 0), sc=(.30, .50, 1.36), sn=(.35, .85, .40), su=(0, -.35, .94), tip=ziel + np.array([0, .10, 0]), dir=(.10, .98, .04), blick=(0, 1.0, 1.4))
    A.halte(1.34); sturz(A, 1.30, 'knie')
    B.halte(1.30 + HALT); B(1.58, 'aus', tip=ziel + np.array([-.08, -.34, .06]), hip=(0, .20, -.14)); B(1.95, 'weich', tip=(-.28, .74, 1.02), hip=(0, .12, -.09), sc=(.13, .40, 1.10), sn=(.05, 1, .05), su=(0, 0, 1), rumpf=(-6, 8, 0), fl=(.14, .30, 0)); B(2.6, blick=(0, 1.0, .5))
    return dict(treffer=[[.80, 'schild'], [1.30, 'leib']], sieger='b')

def a2(A, B, D):   # Hieb mit Treffer: Scheinstoß tief, dann von oben an die Schulter
    R = B.m
    A(.30, tip=(-.30, .80, 1.00), dir=(.05, 1, -.12), hip=(0, .10, -.08), rumpf=(8, 10, 0))
    B(.40, 'aus', sc=(.10, .42, .90), sn=(0, 1, -.15), hip=(0, -.02, -.12), tip=(-.30, .66, 1.00), blick=(0, 1.2, 1.2))
    B(.86, sc=(.10, .42, .92)); B(1.12, 'aus', sc=(.12, .34, 1.30), sn=(0, .8, .6), su=(0, -.5, .86), hip=(0, -.06, -.14), blick=(0, 1.0, 2.0))
    A(.72, hip=(0, .05, -.04), rumpf=(-30, -10, 6), tip=(-.62, -.35, 2.02), dir=(-.35, -.40, .85), sc=(.36, .30, 1.10), sn=(.6, .8, 0), blick=(0, 1.3, 1.6)); A.halte(.84)
    ziel = koerper(B, 1.12, D, 'RightArm', (.07, .02, .05))
    A(1.12, 'schnell', hip=(0, .40, -.13), fl=(.14, .70, 0), rumpf=(30, 26, -8), tip=ziel, dir=(.45, .78, -.44))
    sturz(B, 1.12, 'seite')
    A.halte(1.12 + HALT); A(1.40, 'aus', tip=ziel + np.array([.22, -.10, -.38]), dir=(.60, .50, -.62), rumpf=(40, 34, -8))
    A.halte(1.58); A(2.3, hip=(0, .12, -.07), fl=(.14, .34, 0), rumpf=(-6, 8, 0), tip=(-.36, .78, 1.36), dir=(0, .8, .6), sc=(.13, .40, 1.06), sn=(.06, 1, .06), blick=(0, 1.4, .3))
    return dict(treffer=[[1.12, 'leib']], sieger='a')

def a3(A, B, D):   # Schildstoß, der Gegner taumelt, Stich in die offene Seite
    K = B.m
    A(.35, hip=(0, -.08, -.14), rumpf=(14, 16, 0), sc=(.04, .30, 1.10), tip=(-.30, .52, 1.00), dir=(.05, 1, .12))
    B(.45, sc=(.11, .40, 1.14), hip=(0, 0, -.08))
    hit = kontakt_schild(K, B.pose(.64), D, hoch=.0, tiefe=.05)
    off = A.m.base
    A(.64, 'schnell', hip=(0, .44, -.14), fr=(-.17, .06, 0), fl=(.15, .80, 0), rumpf=(-30, 24, 0), sc=hit, sn=(-.12, 1, .10), tip=(-.36, .82, 1.02))
    B(.66, 'lin'); B(.90, 'aus', hip=(0, -.34, -.10), fr=(-.24, -.72, 0), fl=(.20, -.02, 0), rumpf=(8, -20, -8), sc=(.66, .12, 1.24), sn=(.80, .55, .1), tip=(-.66, -.10, 1.62), dir=(-.5, .2, .84), blick=(0, 1.3, 1.5))
    A(.92, hip=(0, .46, -.13), sc=(.30, .72, 1.12), sn=(.55, .83, 0), rumpf=(-14, 12, 0), tip=(-.30, .80, 1.04), dir=(.08, 1, .02))
    ziel = koerper(B, 1.28, D, 'Spine1', (-.02, .10, -.06))
    A(1.28, 'schnell', hip=(0, .72, -.17), fr=(-.17, .30, 0), fl=(.15, 1.10, 0), rumpf=(34, 24, 0), tip=ziel + np.array([0, .09, 0]), dir=(.08, .99, .03))
    sturz(B, 1.28, 'hinten')
    A.halte(1.28 + HALT); A(1.45, 'aus', tip=ziel + np.array([0, -.16, 0])); A(1.75, tip=(-.30, 1.30, 1.02), rumpf=(6, 14, 0)); A(2.4, hip=(0, .60, -.07), fr=(-.17, .30, 0), sc=(.13, 1.0, 1.06), sn=(.06, 1, .06), tip=(-.24, 1.44, 1.10), blick=(0, 1.9, .4))
    return dict(treffer=[[.64, 'schild'], [1.28, 'leib']], sieger='a')

def a4(A, B, D):   # Niederringen: mit Schild und Leib überrannt, Stich am Boden
    K = B.m
    A(.30, hip=(0, -.06, -.16), rumpf=(10, 18, 0), sc=(.05, .32, 1.14), tip=(-.30, .50, 1.00), dir=(.05, 1, .1))
    B(.45, hip=(0, .0, -.10), sc=(.10, .42, 1.20))
    hit = kontakt_schild(K, B.pose(.70), D, hoch=.08, tiefe=.05)
    A(.55, hip=(0, .26, -.15), fr=(-.17, .12, 0), rumpf=(-20, 22, 0))
    A(.70, 'schnell', hip=(0, .56, -.12), fl=(.16, .92, 0), sc=hit, sn=(0, 1, .22), rumpf=(-34, 30, 0))
    sturz(B, .70, 'rueck')
    A.halte(.70 + HALT); A(1.02, 'aus', hip=(0, .86, -.10), fr=(-.20, .70, 0), fl=(.20, 1.20, 0), sc=(.22, 1.30, 1.24), sn=(.1, 1, .3), rumpf=(-18, 16, 0))
    A(1.55, hip=(0, 1.18, -.04), fr=(-.26, 1.00, 0), fl=(.28, 1.46, 0), rumpf=(6, 8, 0), sc=(.42, 1.42, 1.20), sn=(.3, .95, 0), tip=(-.20, 1.52, 1.55), dir=(.05, .30, -.95), blick=(0, 2.1, .1))
    ziel = koerper(B, 2.05, D, 'Spine1', (0, 0, .09))
    A(2.02, 'schnell', hip=(0, 1.34, -.34), rumpf=(16, 48, 0), tip=ziel, dir=(.06, .36, -.93), sc=(.46, 1.52, .95), blick=(0, 2.0, .0))
    A.halte(2.30); A(2.75, hip=(0, 1.18, -.08), rumpf=(-4, 10, 0), tip=(-.24, 1.90, 1.00), dir=(.05, .9, -.35), sc=(.16, 1.60, 1.10), sn=(.06, 1, .06)); A(3.3, blick=(0, 3.0, 1.5))
    return dict(treffer=[[.70, 'schild'], [2.02, 'leib']], sieger='a')

def a5(A, B, D):   # Speer tief aus der Hüfte: weit ausholen (lange sichtbar), dann durchstoßen – unter dem gehobenen Schwertarm hindurch
    A(.30, tip=(-.34, .90, 1.02), dir=(.08, 1, .08), hip=(0, -.04, -.10), rumpf=(-24, 6, 0))
    B(.50, hip=(0, .10, -.08), tip=(-.45, .10, 1.75), dir=(-.2, .1, .97), rumpf=(-22, -4, 0), blick=(0, 1.8, 1.5))
    B(.90, 'weich', hip=(0, .20, -.08), fl=(.14, .50, 0), tip=(-.46, -.10, 1.96), dir=(-.2, -.35, .91), sc=(.62, .20, 1.14), sn=(.82, .56, .08), rumpf=(-30, -6, 0))
    A(.66, 'weich', tip=(-.44, .36, .92), dir=(.12, .99, .13), hip=(0, -.22, -.16), fr=(-.22, -.52, 0), rumpf=(-42, -2, 0), sc=(.40, .46, 1.20), sn=(.55, .83, 0)); A.halte(.80)
    ziel = koerper(B, .98, D, 'Spine', (-.08, .08, .02))
    A(.98, 'schnell', hip=(0, .44, -.22), fl=(.14, .82, 0), rumpf=(30, 30, 0), tip=ziel, dir=(.14, .97, .16), sc=(.52, .50, 1.14), blick=(0, 2.0, 1.1))
    sturz(B, .98, 'schild')
    A.halte(.98 + HALT); A(1.34, 'aus', tip=(-.40, .72, 1.00), dir=(.1, .98, .1), hip=(0, .04, -.14), rumpf=(-26, 12, 0)); A(1.70, hip=(0, .0, -.10), fr=(-.17, -.26, 0), fl=(.14, .28, 0), tip=(-.22, .95, 1.40), dir=(.05, 1, -.03), rumpf=(-14, 8, 0), sc=(.13, .40, 1.08)); A(2.4, blick=(0, 1.6, .2))
    return dict(treffer=[[.98, 'leib']], sieger='a')

def a6(A, B, D):   # Abwehr mit Gegenstoß, keiner fällt
    R, K = B.m, A.m   # A = Kelte (Stich), B = Römer
    A(.32, hip=(0, -.04, -.08), rumpf=(-24, 2, 0), tip=(-.44, .60, 1.22), dir=(.10, .99, .0))
    B(.40, 'weich', hip=(0, -.02, -.12), sc=(.10, .40, 1.18), tip=(-.28, .64, 1.00), dir=(.05, 1, .08))
    hit = kontakt_schild(R, B.pose(.62), D, hoch=.05, seite=-.04)
    A(.62, 'schnell', hip=(0, .34, -.12), fl=(.14, .62, 0), rumpf=(24, 18, 0), tip=hit, dir=(.06, 1, -.02))
    B.halte(.62); B(.69, 'aus', sc=(.10, .31, 1.14), hip=(0, -.09, -.19), rumpf=(-18, -4, 0), fr=(-.19, -.40, 0)); A.halte(.62 + HALT); B.halte(.75)
    B(.84, 'aus', sc=(.34, .42, 1.22), sn=(.42, .90, .05), hip=(0, -.05, -.15), rumpf=(-22, 4, 0))        # Schild wischt die Klinge nach außen
    A(.86, 'aus', tip=gegen((.52, .50, 1.18), D), dir=(.45, .89, -.02), sc=(.20, .36, 1.12))
    A(1.00, hip=(0, .16, -.11), rumpf=(-4, 8, 0), sc=(.08, .42, 1.22), sn=(.0, 1, .05), tip=(-.44, .72, 1.34), dir=(.0, .9, .45))
    A(1.30, 'aus', hip=(0, -.16, -.13), fr=(-.20, -.50, 0), fl=(.16, .22, 0), rumpf=(0, -8, 0), sc=(.08, .26, 1.18))
    hit2 = kontakt_schild(K, A.pose(1.14), D, hoch=.02)
    B(1.14, 'schnell', hip=(0, .32, -.14), fl=(.15, .58, 0), rumpf=(28, 20, 0), tip=hit2, dir=(.04, 1, -.01), sc=(.26, .44, 1.14), sn=(.25, .97, 0))
    A(1.20, 'aus', hip=(0, -.21, -.17), rumpf=(0, -16, 0), sc=(.08, .20, 1.10))
    B.halte(1.14 + HALT); B(1.32, 'aus', tip=hit2 + np.array([0, -.08, -.03]))
    B(1.75, hip=(0, .0, -.07), fl=(.14, .24, 0), rumpf=(-10, 8, 0), tip=(-.24, .84, 1.08), dir=(.08, 1, .10), sc=(.13, .40, 1.06), sn=(.06, 1, .06))
    A(1.95, hip=(0, .0, -.06), fr=(-.17, -.26, 0), fl=(.14, .24, 0), rumpf=(-10, 8, 0), tip=(-.44, .80, 1.50), dir=(-.05, .75, .66), sc=(.13, .40, 1.06))
    A.ruhe(2.2); B.ruhe(2.2)
    return dict(treffer=[[.62, 'schild'], [1.14, 'schild']], sieger=None)

ablauf('p1', 'Stich nach Parade', KELT(), ROM(), 1.62, 3.0, a1, kit=('A6_keltisch', 'A1_hastatus'))
ablauf('p2', 'Hieb mit Treffer', KELT(), ROM(), 1.62, 3.0, a2, kit=('A6_keltisch', 'A1_hastatus'))
ablauf('p3', 'Schildstoß und Stich', ROM(), KELT(), 1.60, 3.0, a3, kit=('A1_hastatus', 'A6_keltisch'))
ablauf('p4', 'Niederringen und Stich', ROM(), KELT(), 1.62, 3.6, a4, kit=('A1_hastatus', 'A6_keltisch'))
ablauf('p5', 'Speer in die Lücke', SPEER(), ROM(), 2.05, 2.8, a5, kit=('A6_speer', 'A1_hastatus'))
ablauf('p6', 'Abwehr und Gegenstoß', KELT(), ROM(), 1.62, 2.5, a6, kit=('A6_keltisch', 'A1_hastatus'))

# ---------- Messen an den Netzen ----------
def segment_abstand(P, a, b):
    d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[:, None] * d, axis=1)
def messe(x):
    res = []
    for t, art in x['ev']['treffer']:
        best = 9.
        # wer schlägt: die Spitze, die dem Gegner zum Zeitpunkt am nächsten ist
        for (m1, B1), (m2, B2) in ((x['a'], x['b']), (x['b'], x['a'])):
            for dt in (-1 / 30, 0, 1 / 30):
                G1, h1 = B1.bild(t + dt); G2, h2 = B2.bild(t + dt); q = m1.punkte(G1, h1)
                teil = m2.N.schild if art == 'schild' else (~m2.N.schild & ~m2.N.waffe & m2.N.look0)
                P = m2.N.skin(G2, h2, teil); P = np.stack([-P[:, 0], -x['D'] - P[:, 1], P[:, 2]], 1)     # in die Welt des anderen
                tip = W(q['tip']);
                wer = tip
                if art == 'schild' and x['id'] in ('p3', 'p4') and t < 1.0:   # Stoß mit dem Schild: Schild gegen Schild
                    Q = m1.N.skin(G1, h1, m1.N.schild); from scipy.spatial import cKDTree; d = cKDTree(Q).query(P)[0].min()
                else:
                    d = np.linalg.norm(P - wer, axis=1).min()
                best = min(best, d)
        res.append(dict(t=t, art=art, abstand_cm=round(float(best) * 100, 1)))
    return res

# ---------- Gefüge-Bewegungen (Trupp) ----------
def schleife(m, T, keys):
    B = Bahn(m); B.K = [(0, {k: v.copy() for k, v in m.base.items()}, 'weich')]
    for t, kurve, ae in keys: B(t, kurve, **ae)
    B.K[0] = (0, B.K[-1][1], 'weich'); return nimm(B, T)[:-1]
def gefuege(m):
    b = m.base; out = {}
    # vorn: hinter dem Schild, kleines Arbeiten, Blick über den Rand
    # Schritte auf der Stelle: das Standbein läuft genau mit v0 nach hinten; die Seite spielt den Clip mit v/v0 ab (kein Rutschen)
    def schritt(achse, weg, dauer):
        n = int(round(dauer * 30)); bilder = []
        for i in range(n):
            p = {k: v.copy() for k, v in b.items()}
            for k, versatz, mitte in (('fl', 0., .12), ('fr', .5, -.14)):
                u = (i / n + versatz) % 1; ft = p[k].copy()
                if achse == 1: ft[1] = mitte
                if u < .5: ft[achse] += weg * (.5 - 2 * u)                              # Standphase: gleichmäßig zurück
                else: w = (u - .5) * 2; ft[achse] += weg * (ss(w) - .5); ft[2] = .09 * np.sin(np.pi * w)
                p[k] = ft
            hub = np.cos(4 * np.pi * i / n)
            p['hip'] = b['hip'] + np.array([.018 * np.sin(2 * np.pi * i / n), 0, -.012 * hub - (.02 if achse == 0 else 0)])
            p['rumpf'] = b['rumpf'] + np.array([3 * np.sin(2 * np.pi * i / n), 1.5 * hub, 0])
            p['sc'] = b['sc'] + np.array([0, 0, -.012 * hub]); p['tip'] = b['tip'] + np.array([0, .03 * np.sin(2 * np.pi * i / n), -.015 * hub])
            bilder.append(m.loese(p))
        return bilder
    out['g_vor'] = schritt(1, .36, .8); out['g_seit'] = schritt(0, .24, .7)
    out['g_deckung'] = schleife(m, 2.0, [(.5, 'weich', dict(sc=(.10, .42, 1.16), hip=(0, .02, -.14), rumpf=(-14, 14, 0))), (1.0, 'weich', dict(sc=(.14, .38, 1.10), hip=(0, -.02, -.11))), (1.5, 'weich', dict(sc=(.08, .43, 1.18), hip=(0, .03, -.14), tip=b['tip'] + [0, -.08, .03])), (2.0, 'weich', dict(sc=b['sc'], hip=b['hip'], tip=b['tip'], rumpf=b['rumpf']))])
    # vorn: kurzer Stich am Schild vorbei
    out['g_stich'] = schleife(m, 1.1, [(.30, 'weich', dict(hip=(0, -.04, -.11), rumpf=(-26, 8, 0), tip=(-.34, .66, 1.06), dir=(.08, 1, .04))), (.52, 'schnell', dict(hip=(0, .26, -.13), fl=(.14, .46, 0), rumpf=(20, 18, 0), tip=(-.08, 1.06, 1.12), dir=(.12, .99, .02), sc=(.24, .42, 1.14))), (.66, 'aus', dict(tip=(-.09, .98, 1.12))), (1.1, 'weich', dict(b))])
    # zweite Reihe: hoch über die rechte Schulter des Vordermanns
    out['g_schulter'] = schleife(m, 1.5, [(.45, 'weich', dict(hip=(0, -.03, -.04), rumpf=(-24, -4, 0), tip=(-.36, .42, 1.90), dir=(.06, .97, -.22), sc=(.20, .36, 1.14), blick=(0, 1.8, 1.5))), (.70, 'schnell', dict(hip=(0, .30, -.08), fl=(.14, .50, 0), rumpf=(22, 18, 0), tip=(-.26, 1.55, 1.56), dir=(.06, .96, -.27))), (.90, 'aus', dict(tip=(-.27, 1.40, 1.62))), (1.5, 'weich', dict(b))])
    # hinten: Schild an den Rücken des Vordermanns, Beine gestemmt
    d = dict(hip=(0, .06, -.14), rumpf=(-8, 26, 0), fl=(.16, .36, 0), fr=(-.18, -.46, 0), sc=(.10, .50, 1.22), sn=(0, 1, .05), tip=(-.34, .50, .62), dir=(.02, .75, -.66), blick=(0, 1.6, 1.6))
    out['g_schieben'] = schleife(m, 1.6, [(.01, 'lin', d), (.55, 'weich', dict(hip=(0, .14, -.17), rumpf=(-6, 31, 0), sc=(.10, .58, 1.20))), (1.1, 'weich', dict(hip=(0, .05, -.13), rumpf=(-8, 25, 0), sc=(.10, .49, 1.22))), (1.6, 'weich', d)])
    # keltisch: weit ausholen und von oben, dabei Platz brauchen
    out['g_hieb'] = schleife(m, 1.5, [(.45, 'weich', dict(hip=(0, -.08, -.02), rumpf=(-30, -10, 0), tip=(-.52, -.40, 2.08), dir=(-.2, -.6, .77), sc=(.40, .30, 1.04), sn=(.55, .83, 0))), (.72, 'schnell', dict(hip=(0, .34, -.14), fl=(.15, .60, 0), rumpf=(30, 24, -6), tip=(.02, 1.14, 1.06), dir=(.22, .76, -.61))), (.90, 'aus', dict(tip=(.20, .92, .78), dir=(.45, .5, -.74))), (1.5, 'weich', dict(b))])
    return out

# ---------- Schreiben ----------
BEHALTEN = ('kampf_bereit', 'stehen_bereit', 'stehen', 'stehen_b', 'gehen', 'gehen_b', 'laufen', 'vorgehen', 'sturm', 'nachsetzen', 'draengen', 'schild_hoch', 'sterben_hinten', 'sterben_vorn', 'sterben_knie', 'sterben_dreh', 'sterben_seite', 'treffer', 'treffer2', 'stolpern', 'abwehr_schild', 'parade', 'ausweichen', 'schlag_a', 'schlag_b', 'schlag_c', 'tiefstich', 'ueberkopf', 'schild_stoss', 'stoss_speer', 'bruell', 'jubeln', 'niederstoss')
clips = {}
for x in ABL:
    for seite in 'ab':
        m, B = x[seite]; clips.setdefault(m.art, {})[x['id'] + '_' + seite] = (nimm(B, x['T']), False)
    x['mess'] = messe(x); print(x['id'], x['name'], x['mess'])
for get in (ROM, KELT, SPEER):
    m = get()
    for n, bilder in gefuege(m).items(): clips.setdefault(m.art, {})[n] = (bilder, True)
# Stürze als eigene Bausteine (Trupp und Einbau: nach dem feststehenden Treffer gewählt)
for get in (ROM, KELT, SPEER):
    m = get()
    for art_ in ('knie', 'seite', 'hinten', 'rueck', 'schild'):
        B = Bahn(m); sturz(B, .02, art_); clips.setdefault(m.art, {})['g_fall_' + art_] = (nimm(B, 1.3), False)
for art, neu in clips.items():
    m = next(v for (a, k), v in M.items() if a == art); F = m.F; q = []; hip = []; cl = []; row = 0
    for c in F.d['clips']:
        if c['n'] not in BEHALTEN: continue
        r = c['row']; q.append(F.q[r:r + c['len']]); hip.append(F.hip[r:r + c['len']]); cl.append(dict(c, row=row)); row += c['len']
    for n, (bilder, loop) in neu.items():
        Q = Ro.from_matrix(np.concatenate([g for g, h in bilder])).as_quat().reshape(len(bilder), F.n, 4)
        q.append(Q); hip.append(np.array([h for g, h in bilder])); cl.append(dict(n=n, row=row, len=len(bilder), loop=loop)); row += len(bilder)
    q = np.concatenate(q); hip = np.concatenate(hip)
    out = dict(v=F.d['v'], art=art, fps=30, h=row, bones=F.d['bones'], j=F.d['j'], clips=cl, q=base64.b64encode(np.round(q * 32767).astype('<i2').tobytes()).decode(), hip=base64.b64encode(hip.astype('<f4').tobytes()).decode())
    json.dump(out, open(f'{D_}/probe_b2_{art}.json', 'w'), separators=(',', ':')); print('probe_b2_' + art, row, 'Bilder', os.path.getsize(f'{D_}/probe_b2_{art}.json') // 1024, 'KB')
json.dump([dict(id=x['id'], name=x['name'], D=x['D'], T=x['T'], a=dict(art=x['a'][0].art, kit=x['kit'][0]), b=dict(art=x['b'][0].art, kit=x['kit'][1]), treffer=x['ev']['treffer'], sieger=x['ev']['sieger'], mess=x['mess']) for x in ABL], open(f'{D_}/probe_paare.json', 'w'), ensure_ascii=False, indent=1)
