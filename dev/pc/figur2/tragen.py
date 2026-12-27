"""Waffen und Schild am Mann (27.12.2026, Review „animation“): Schild nah am Körper statt am gestreckten Arm, Klinge kippt nicht mehr im Handgelenk,
Pike waagrecht mit weitem Griff und Stoß aus der Hüfte, im Tod sinken Waffenarm und Schild zu Boden.
Nach haltung.py und fussfest.py (Beine bleiben unverändert):  python3 tragen.py <ordner mit b2_*.json> <koerper_eu.npz> [art …]     Kennzeichen `trag` je Datei."""
import sys, json, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
import griff as g
from griff import N_, dot, aa, rahmen, ellbogen
from angriffe import Fig
from figur import SN, SL
from haltung import Steller, takt, smooth
SCHILDER = ('schwert', 'lang', 'speer', 'wurf', 'schleuder', 'sarissa'); KLINGEN = ('schwert', 'lang'); R0S = rahmen(SN, SL)
def lok(B, v): return np.einsum('hij,hj->hi', B, np.broadcast_to(v, (len(B), 3)))
def schild(s, off, nor, hoch=(0, .05, 1), hub=(.012, .010, .014)):
    """Griffpunkt vor der Brust (rechts-links, vorn = -y, hoch), Schildnormale nach außen; federt mit dem Schritt"""
    n = s.n; B, br = s.brust(3); t = takt(s) if s.gang else np.zeros(n); w = np.arange(n) / n * 2 * np.pi; h2 = np.cos(2 * np.arcsin(np.clip(t, -1, 1))) if s.gang else .25 * np.sin(w)
    B = B * .6 + np.eye(3) * .4; p = br + lok(B, off) + np.stack([hub[0] * t, -hub[1] * t, hub[2] * h2], 1)
    N = N_(np.stack([nor[0] + .05 * t, np.full(n, nor[1]), nor[2] + .03 * h2], 1)); L = N_(np.stack([hoch[0] + .035 * t, hoch[1] + .02 * h2, np.full(n, hoch[2])], 1)); R = np.stack([rahmen(a, b) for a, b in zip(N, L)]) @ R0S.T; s.handrot('Left', p, R, (.45, .55, .15))
def klinge(s):   # Gang: Arm pendelt wenig, Klinge steht fest zur Hand, schräg nach vorn unten
    n = s.n; t = takt(s) if s.gang else np.zeros(s.n); s.frei('Right', .15 * t, .20); H = s.H['Right']; p = s.X[:, s.ix['RightHand']] + s.G[:, s.ix['RightHand']] @ H.off; an = np.array(s.D[s.art]['an']); a = N_(np.stack([np.full(n, -.05), np.full(n, -.80), -.60 + .16 * t], 1))
    G = s.G[:, s.ix['RightHand']]; w = G @ an; q = np.cross(w, a); s.L.setze('Right', s.X[:, s.ix['RightForeArm']], s.X[:, s.ix['RightHand']], aa(N_(q), np.arctan2(np.linalg.norm(q, axis=1), dot(w, a))).as_matrix() @ G, 48)
def pike(s, art, stoss=None):
    n = s.n; w = np.arange(n) / n * 2 * np.pi; st = np.zeros(n) if stoss is None else stoss; zwei = art == 'pike'
    if zwei: s.rumpf(-30 - 8 * st, 2 + 7 * np.maximum(st, 0), None, -12, np.stack([0 * st, -.13 * st, -.05 * np.abs(st)], 1), (np.tile([20., 0, 0], (n, 1)),))
    elif stoss is not None: s.rumpf(12 * st, 7 * np.maximum(st, 0), None, 6 * st, np.stack([0 * st, -.13 * st, -.05 * np.abs(st)], 1))
    B, br = s.brust(3); hub = .008 * np.sin(2 * w) if s.gang else .004 * np.sin(w); a = N_(np.stack([np.full(n, .03), np.full(n, -1.), .045 + .012 * np.sin(2 * w if s.gang else w)], 1)); off = np.array([-.215, .075, -.235] if zwei else [-.245, -.02, -.33])
    p = br + off + np.stack([0 * w, -.30 * st if zwei else -.26 * st, hub], 1); an = np.array(s.D[art]['an'])
    H = s.H['Right']; C = dict(C=np.array(s.D[art]['C']), an=an); Rw = np.stack([rahmen(x, [0, 0, 1.]) for x in a]) @ rahmen(g.WAFFE, np.array([0, 0, 1.])).T; r = s.L.suche('Right', Rw, p, C, np.arange(-180, 180, 20) * g.D2, g.VERS[:1]); s.L.setze('Right', r[2], r[3], r[4], 75); Gh = s.G[:, s.ix['RightHand']]; wd = Gh @ an
    if zwei: gp = s.X[:, s.ix['RightHand']] + Gh @ H.off; s.hand('Left', gp + wd * (.56 - .20 * np.maximum(st, 0))[:, None], wd, grenz=70)
def tod(s):
    """Arme erschlaffen beim Fallen und liegen am Ende neben dem Körper, Klinge und Schild flach"""
    F, n = s.F, s.n; X, G = s.X, s.G; kopf = X[:, s.ix['Head'], 2]; auf = np.clip((kopf - X[:, :, 2].min(1) - .30) / .95, 0, 1); lieg = smooth((.62 - auf) / .45); W = np.maximum(lieg, .75 * smooth(np.arange(n) / 7.)); ker = np.array([1, 2, 3, 2, 1.]) / 9; W = np.convolve(np.pad(W, 2, 'edge'), ker, 'valid')
    A = {}
    for S in ('Right', 'Left'):
        q = 1 if S == 'Left' else -1; M = G[:, s.ix['Spine1']]; a = X[:, s.ix[S + 'Arm']].copy(); G0 = G.copy(); up, vo, se = M[:, :, 2], -M[:, :, 1], q * M[:, :, 0]; hz = lambda v: N_(v * [1, 1, 0] + 1e-4)
        d = hz(-up * .80 + se * .62 + vo * .10 + 1e-3); bo = a + d * .47; bo[:, 2] = .075 if S == 'Right' else .12; bo[:, 2] = np.minimum(bo[:, 2], a[:, 2] + .1)
        sl = a + np.array([0, 0, -.44]) + se * .10 + vo * .20; k = lieg[:, None]; p = sl * (1 - k) + bo * k; po = N_(se * .8 + np.array([0, 0, .25]) - vo * .3 * (1 - k)); J = F.J; H = s.H[S]; l1, l2 = np.linalg.norm(J[s.ix[S + 'ForeArm']] - J[s.ix[S + 'Arm']]), np.linalg.norm(H.J - J[s.ix[S + 'ForeArm']]); el, c = ellbogen(a, p, l1, l2, po, np.zeros(n)); el[:, 2] = np.maximum(el[:, 2], .05); ua = N_(c - el)
        # Hand in Verlängerung des Unterarms, dann Waffe bzw. Schild flach
        Gh = G[:, s.ix[S + 'Hand']]; hd = Gh @ H.dj; x = np.cross(hd, ua); Gh = aa(N_(x + 1e-9), np.arctan2(np.linalg.norm(x, axis=1), dot(hd, ua))).as_matrix() @ Gh
        if S == 'Right' and s.art in s.D and s.D[s.art]['hand'] == 'Right': an = np.array(s.D[s.art]['an']); w = Gh @ an; z = w.copy(); z[:, 2] = -.02; z = N_(z); gr = 1.5
        elif S == 'Left' and s.art in SCHILDER: w = Gh @ SN; z = N_(np.array([0, 0, 1.]) * np.where((w[:, 2] + .3) >= 0, 1, -1)[:, None] + ua * .12); gr = 2.
        else: w = z = None
        if w is not None: x = np.cross(w, z); wi = np.minimum(np.arctan2(np.linalg.norm(x, axis=1), dot(w, z)), gr) * lieg; Gh = aa(N_(x + 1e-9), wi).as_matrix() @ Gh
        s.L.setze(S, el, c, Gh); A[S] = (G0, S)
        for b in [s.ix[S + 'Arm'], s.ix[S + 'ForeArm']] + F.nk[S + 'Hand']: P, Q = Ro.from_matrix(G0[:, b]), Ro.from_matrix(s.G[:, b]); s.G[:, b] = (P * Ro.from_rotvec((P.inv() * Q).as_rotvec() * W[:, None])).as_matrix()
        s.neux()
    for S in ('Right', 'Left'):   # nichts unter den Boden
        z = s.X[:, s.ix[S + 'Hand'], 2]; f = np.minimum(0, z - .05)
        if f.min() < -.001: s.hebe(S, -f)
def hebe(s, S, e):
    F = s.F
    for t in np.where(e > 1e-4)[0]: i = s.ix[S + 'Hand']; R = {j: s.G[t, j].copy() for j in F.nk[S + 'Hand']}; h = F.hip[s.L.r + t]; F.ik(s.G[t], h, S + 'Arm', S + 'ForeArm', S + 'Hand', s.X[t, i] + [0, 0, e[t]], s.X[t, s.ix[S + 'ForeArm']] - (s.X[t, s.ix[S + 'Arm']] + s.X[t, i]) / 2 + 1e-3); [s.G[t].__setitem__(j, m) for j, m in R.items()]
    s.neux()
Steller.hebe = hebe
MARSCH = ('gehen', 'gehen_b', 'hinken'); LAUF = ('laufen', 'laufen_b', 'fliehen', 'fliehen2'); VOR = ('vorgehen', 'sturm', 'sturm_b'); RUHE = ('stehen', 'stehen_b', 'umsehen', 'schultern', 'helm')
def alle(F, K, D, art):
    s = Steller(F, K, D, art); r = []; frei = bool(F.d.get('frei')); reit = art.startswith('r_')
    for c in F.d['clips']:
        n = c['n']
        if frei: continue
        t = 0
        if n.startswith('sterben'): s.lade(c); s.gang = False; tod(s); t = 1
        elif reit: continue
        else:
            s.lade(c); s.gang = n in MARSCH + LAUF + VOR + ('gehen_sarissa',)
            if art in ('pike', 'sarissa') and n in ('gehen_sarissa', 'sarissa_bereit') + VOR: pike(s, art); t = 1
            elif art in ('pike', 'sarissa') and n == 'sarissa_stoss': x = np.arange(s.n) / (s.n - 1); pike(s, art, -.35 * np.exp(-((x - .27) / .11) ** 2) + smooth((x - .30) / .18) * smooth((1 - x) / .42) * 1.); t = 1
            if art in SCHILDER:
                if n in MARSCH: schild(s, (.195, -.285, -.255), (.42, -.90, -.02)); t = 1
                elif n in LAUF: schild(s, (.215, -.30, -.215), (.36, -.92, .02), (.05, .12, 1), (.02, .02, .022)); t = 1
                elif n in VOR and art != 'sarissa': schild(s, (.12, -.33, -.13 if n == 'vorgehen' else -.12), (.10, -.99, .03), (-.03, .07, 1), (.010, .012, .014)); t = 1
                elif art == 'sarissa' and n in ('gehen_sarissa', 'sarissa_bereit', 'sarissa_stoss') + VOR: schild(s, (.17, -.33, -.10), (.25, -.96, 0), (0, .05, 1)); t = 1
                elif n in RUHE: schild(s, (.20, -.285, -.26), (.45, -.89, -.04), (.02, .04, 1)); t = 1
                elif n == 'stehen_bereit': schild(s, (.15, -.33, -.17), (.22, -.97, 0), (0, .04, 1)); t = 1
            if art in KLINGEN and n in MARSCH + ('stehen', 'stehen_b', 'umsehen'): klinge(s); t = 1
        if t: s.L.fertig(); r.append(n)
    kn = {}
    for S, n, ges, rad, psi, mi in s.L.st: kn[(S, n)] = int(ges)
    return r, sorted(kn.items(), key=lambda x: -x[1])[:5]
if __name__ == '__main__':
    O, Kp = sys.argv[1:3]; K = np.load(Kp, allow_pickle=True); D = json.load(open(os.path.join(g.HIER, 'griff.json')))
    for p in sorted(glob.glob(O + '/b2_*.json')):
        art = os.path.basename(p)[3:-5]
        if art in ('pferd', 'elefant', 'kamel') or sys.argv[3:] and art not in sys.argv[3:]: continue
        x = json.load(open(p))
        if x.get('trag'): print(art, 'schon fertig'); continue
        x['trag'] = 1; F = Fig(x); r, k = alle(F, K, D, art)
        for c in F.d['clips']:
            if c.get('loop') is False: del c['loop']   # fehlt = einmalig
        F.sichere(p)
        print(art, len(r), 'Clips, größter Knick im Handgelenk', k, flush=True)
