"""Angriffsbewegungen neu (22.12.): Hieb, Stich, Lanzenstoss, Bogenschuss aus Schluesselhaltungen mit Schritt, Koerperdrehung und Waffenrichtung.
Bogen sitzt in der linken Hand. Nach bewegung.py und reiterbogen.py:  python3 angriffe.py ../../proto/figuren
Achsen: rechts der Figur = -x, vorn = -y, oben = +z. Treffer liegt bei der Haelfte des Clips, Abschuss bei 0,72."""
import sys, json, base64, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro, Slerp
from figur import WAFFE, BOGEN
N_ = lambda v: np.asarray(v, 'f8') / np.linalg.norm(v)
SCHWERT = None
def nach(a, b):
    a, b = N_(a), N_(b); v = np.cross(a, b); c = a @ b
    if c < -.9999: return Ro.from_rotvec(np.pi * N_(np.cross(a, [.3, .2, 1]))).as_matrix()
    K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def eul(gier, neig, seit=0): return Ro.from_euler('xyz', [neig, seit, gier], degrees=True).as_matrix()   # gier +: rechte Schulter vor, neig +: nach vorn
BL = N_(BOGEN * [-1, 1, 1]); ZL = np.array([.50, -.83, -.71]); ZL = N_(ZL - BL * (ZL @ BL))   # Bogen in der linken Hand (Ruhelage): Achse, Richtung zum Koerper
def rahmen(a, b): a = N_(a); b = N_(np.asarray(b) - a * (np.asarray(b) @ a)); return np.stack([a, b, np.cross(a, b)], 1)
class Fig:
    def __init__(s, d):
        s.d = d; s.nm = [b['n'] for b in d['bones']]; s.pa = [b['p'] for b in d['bones']]; s.ix = {a: i for i, a in enumerate(s.nm)}; s.J = np.array(d['j']); s.n = len(s.nm)
        s.q = np.frombuffer(base64.b64decode(d['q']), '<i2').reshape(d['h'], s.n, 4).astype('f8') / 32767; s.hip = np.frombuffer(base64.b64decode(d['hip']), '<f4').reshape(d['h'], 3).astype('f8').copy(); s.q = s.q.copy(); s.cl = {c['n']: c for c in d['clips']}
        s.nk = {a: [j for j in range(s.n) if s.unter(j, s.ix[a])] for a in s.nm}
    def unter(s, j, i):
        while j >= 0:
            if j == i: return True
            j = s.pa[j]
        return False
    def mats(s, f): return Ro.from_quat(s.q[f]).as_matrix(), s.hip[f].copy()
    def welt(s, G, h):
        X = np.zeros((s.n, 3)); X[0] = h
        for i in range(1, s.n): X[i] = X[s.pa[i]] + G[s.pa[i]] @ (s.J[i] - s.J[s.pa[i]])
        return X
    def dreh(s, G, a, R):   # Knochen a samt Kindern
        for j in s.nk[a]: G[j] = R @ G[j]
    def richte(s, G, a, kind, ziel): i, k = s.ix[a], s.ix[kind]; s.dreh(G, a, nach(G[i] @ (s.J[k] - s.J[i]), ziel))
    def ik(s, G, h, a, b, c, ziel, knick):   # zwei Glieder a-b-c: Gelenk c nach ziel, Mittelgelenk Richtung knick
        X = s.welt(G, h); i, j, k = s.ix[a], s.ix[b], s.ix[c]; l1, l2 = np.linalg.norm(s.J[j] - s.J[i]), np.linalg.norm(s.J[k] - s.J[j]); v = np.asarray(ziel) - X[i]; D = np.clip(np.linalg.norm(v), abs(l1 - l2) + .02, (l1 + l2) * .998); e = N_(v); q = np.asarray(knick, 'f8'); q = N_(q - e * (q @ e)); co = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); m = X[i] + e * l1 * co + q * l1 * np.sqrt(max(0, 1 - co * co))
        s.richte(G, a, b, m - X[i]); s.richte(G, b, c, X[i] + e * D - m)
    def haltung(s, f0, rumpf=(0, 0, 0), vor=0., tief=0., arme={}, waffe=None, achse=None, reiter=False, huefte=0., bogen=None, zug=None, kopf=0., ell=(-.75, .35, .25)):
        G, h = s.mats(f0); X0 = s.welt(G, h); T = eul(*rumpf); L = {a: G[s.ix[a]].copy() for a in s.nm}
        if not reiter: h = h + np.array([0, -vor, -tief]); G[0] = eul(huefte, 0) @ G[0]; G[s.ix['LHipJoint']] = eul(huefte, 0) @ G[s.ix['LHipJoint']]; G[s.ix['RHipJoint']] = eul(huefte, 0) @ G[s.ix['RHipJoint']]
        s.dreh(G, 'LowerBack', eul(rumpf[0] * .35, rumpf[1] * .5, rumpf[2] * .5)); s.dreh(G, 'Spine', eul(rumpf[0] * .35, rumpf[1] * .3, rumpf[2] * .3)); s.dreh(G, 'Spine1', eul(rumpf[0] * .30, rumpf[1] * .2, rumpf[2] * .2))
        s.dreh(G, 'Neck', eul(-rumpf[0] * .55, -rumpf[1] * .6)); s.dreh(G, 'Head', eul(-rumpf[0] * .40 + kopf, -rumpf[1] * .3))
        if not reiter:
            for S in ('Left', 'Right'): s.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', X0[s.ix[S + 'Foot']] + (np.array([0, .0, .03]) if S == 'Right' and vor > .2 else 0), (.12 if S == 'Left' else -.12, -1, .1)); G[s.ix[S + 'Foot']] = L[S + 'Foot'] if not (S == 'Right' and vor > .2) else eul(0, 22) @ L[S + 'Foot']; G[s.ix[S + 'ToeBase']] = L[S + 'ToeBase']
        if 'Left' not in arme and bogen is None:   # Schildarm bleibt vor dem Koerper
            s.dreh(G, 'LeftArm', eul(-rumpf[0] * .8, -rumpf[1] * .7))
        for S, (o, u) in arme.items(): s.richte(G, S + 'Arm', S + 'ForeArm', o); s.richte(G, S + 'ForeArm', S + 'Hand', u)
        if waffe is not None: s.dreh(G, 'RightHand', nach(G[s.ix['RightHand']] @ achse, waffe))
        if bogen is not None:
            hb, auf, zu = bogen; X = s.welt(G, h); s.ik(G, h, 'LeftArm', 'LeftForeArm', 'LeftHand', X[s.ix['LeftArm']] + np.asarray(hb), (.7, .1, -.7)); R = rahmen(auf, zu) @ rahmen(BL, ZL).T; s.dreh(G, 'LeftHand', R @ G[s.ix['LeftHand']].T)
            if zug is not None: X = s.welt(G, h); s.ik(G, h, 'RightArm', 'RightForeArm', 'RightHand', X[s.ix['LeftHand']] + N_(zu) * zug + np.array([-.02, 0, .02]), ell); s.richte(G, 'RightHand', 'RightFingerBase', -N_(zu) + np.array([.25, 0, 0]))
        return G, h
    def schreibe(s, name, keys, neu=None):   # keys: (t, (G,h), weich)
        c = s.cl[name]; Q = [Ro.from_matrix(k[1][0]) for k in keys]
        for f in range(c['len']):
            t = f / (c['len'] - 1); k = max(0, min(len(keys) - 2, sum(t >= q[0] for q in keys) - 1)); u = np.clip((t - keys[k][0]) / (keys[k + 1][0] - keys[k][0]), 0, 1); w = keys[k + 1][2]; u = u * u * (3 - 2 * u) if w == 'weich' else u ** 1.7 if w == 'schnell' else u
            A, B = Q[k], Q[k + 1]; R = A * Ro.from_rotvec((A.inv() * B).as_rotvec() * u); s.q[c['row'] + f] = R.as_quat(); s.hip[c['row'] + f] = keys[k][1][1] * (1 - u) + keys[k + 1][1][1] * u
    def sichere(s, p): s.d['q'] = base64.b64encode(np.round(s.q * 32767).astype('<i2').tobytes()).decode(); s.d['hip'] = base64.b64encode(s.hip.astype('<f4').tobytes()).decode(); json.dump(s.d, open(p, 'w'), separators=(',', ':'))
def hieb(F, name, f0, ax, w, hi, na, vor=.26, tief=.07, **k):
    b = F.mats(f0); m = lambda p, v, t: F.haltung(f0, p[0], v, t, {'Right': (p[1], p[2])}, p[3], ax, **k); F.schreibe(name, [(0, b, 0), (.30, m(w, -.06, .03), 'weich'), (.50, m(hi, vor, tief), 'schnell'), (.64, m(na, vor * .9, tief), 'weich'), (1, b, 'weich')])
def alles(ordner, ax_schwert):
    for p in sorted(glob.glob(ordner + '/b2_*.json')):
        art = os.path.basename(p)[3:-5]
        if art in ('pferd', 'elefant'): continue
        F = Fig(json.load(open(p))); f0 = F.cl['kampf_bereit']['row']; ax = WAFFE if art in ('speer', 'wurf', 'sarissa', 'r_lanze', 'r_wurf') else ax_schwert
        stich = [((-26, 2, 0), (-.40, .62, -.62), (-.06, -.92, .25), (.02, -1, .05)), ((30, 13, 0), (.02, -.97, -.22), (.10, -1, .06), (.04, -1, .02)), ((24, 10, 0), (.0, -.95, -.3), (.12, -1, .0), (.05, -1, -.02))]
        oben = [((-24, -7, 0), (-.55, .10, .80), (-.10, .45, .88), (.05, .80, .60)), ((28, 17, 0), (.0, -.93, -.10), (.12, -.97, -.18), (.12, -.88, -.46)), ((34, 20, 0), (.28, -.72, -.62), (.38, -.72, -.58), (.45, -.55, -.70))]
        seite = [((-42, -2, -4), (-.86, .42, .10), (-.62, .20, .76), (-.45, .55, .70)), ((26, 9, 0), (-.05, -.97, .0), (.25, -.96, .04), (.22, -.97, .08)), ((44, 10, 0), (.52, -.80, -.12), (.88, -.46, -.05), (.95, -.05, .10))]
        if art in ('schwert', 'lang', 'schleuder', 'armbrust', 'bogen', 'r_bogen'):
            hieb(F, 'schlag_a', f0, ax, *stich, vor=.30); hieb(F, 'schlag_a_b', f0, ax, *stich, vor=.20); hieb(F, 'schlag_b', f0, ax, *oben); hieb(F, 'schlag_b_b', f0, ax, *oben, vor=.18); hieb(F, 'schlag_c', f0, ax, *seite, vor=.22)
        sp = [((-26, 2, 0), (-.34, .74, -.58), (-.14, -.55, -.35), (.02, -1, .05)), ((30, 13, 0), (-.02, -.93, -.36), (.06, -1, .02), (.03, -1, .0)), ((24, 10, 0), (-.05, -.88, -.45), (.05, -1, -.02), (.03, -1, -.02))]
        if ax is WAFFE: hieb(F, 'stoss_speer', f0, ax, *sp, vor=.32)
        if art in ('r_lanze', 'r_wurf'):
            r0 = F.cl['reiten']['row']; u = [((-22, 0, 0), (-.40, .66, -.62), (-.16, -.62, .10), (-.04, -.98, -.20)), ((24, 17, 0), (-.12, -.92, -.36), (-.02, -.98, -.18), (.0, -.96, -.28)), ((18, 14, 0), (-.16, -.85, -.5), (-.03, -.98, -.18), (.0, -.96, -.28))]
            o = [((-20, -4, 0), (-.62, .20, .75), (.05, -.30, .95), (.02, -.94, -.34)), ((24, 19, 0), (-.18, -.92, .30), (.02, -.94, -.32), (.02, -.86, -.52)), ((20, 18, 0), (-.2, -.9, .1), (.02, -.92, -.4), (.02, -.84, -.55))]
            hieb(F, 'stoss_reiter', r0, ax, *u, reiter=True); hieb(F, 'schlag_reiter', r0, ax, *o, reiter=True)
        if art in ('bogen', 'r_bogen'):
            for n, c in F.cl.items():   # Bogenarm links: ruhig vor der Huefte, Bogen leicht geneigt; rechte Hand am Pfeilende
                if n in ('stehen', 'stehen_b', 'stehen_bereit', 'kampf_bereit', 'gehen', 'gehen_b', 'laufen', 'laufen_b', 'reiten', 'schild_hoch', 'fliehen'):
                    for f in range(c['row'], c['row'] + c['len']):
                        G, h = F.mats(f); T = eul(0, 0); s_ = F.haltung(f, bogen=((.10, -.30, -.42), (-.30, -.45, .85), (-.25, .95, .35)), zug=.30 if n not in ('laufen', 'laufen_b', 'fliehen', 'gehen', 'gehen_b') else None, reiter=True, ell=(-.45, .25, -.85)); F.q[f] = Ro.from_matrix(s_[0]).as_quat()
            def schuss(name, g0, reiter):
                b = F.mats(g0); kw = dict(reiter=reiter); hz = 0 if reiter else -14
                an = F.haltung(g0, (-34, 2, 0), 0, .02, bogen=((.02, -.50, -.06), (-.06, -.10, 1), (-.04, 1, .02)), zug=.24, huefte=hz, ell=(-.65, .1, -.45), **kw); vo = F.haltung(g0, (-52, -3, 0), .02, .03, bogen=((.0, -.57, .05), (-.10, .02, 1), (-.05, 1, -.10)), zug=.66, huefte=hz, **kw); lo = F.haltung(g0, (-56, -3, 0), .02, .03, bogen=((.0, -.58, .03), (-.12, -.10, 1), (-.05, 1, -.10)), zug=.80, huefte=hz, **kw)
                F.schreibe(name, [(0, b, 0), (.24, an, 'weich'), (.58, vo, 'weich'), (.71, vo, 'weich'), (.76, lo, 'schnell'), (.86, lo, 'weich'), (1, b, 'weich')])
            schuss('bogen', F.cl['stehen_bereit']['row'], False)
            if 'bogen_reiter' in F.cl: schuss('bogen_reiter', F.cl['reiten']['row'], True)
        F.sichere(p); print(art, 'fertig')
if __name__ == '__main__': alles(sys.argv[1], np.load(sys.argv[2])['A_schwert'] if len(sys.argv) > 2 else np.load('/home/claude/fig/koerper_eu.npz')['A_schwert'])
