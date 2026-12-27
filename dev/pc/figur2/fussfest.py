"""Füße stehen fest (27.12.2026): Stützfuß bleibt am Boden, Schritttempo `speed` stimmt mit dem Fuß überein. LETZTER Schritt nach haltung.py / kamel.py / gangart.py:
  python3 fussfest.py <ordner mit b2_*.json> [art …]        (Kennzeichen `fest` je Datei verhindert einen zweiten Lauf)
Weg: Auftrittspunkt (Ferse, Ballen, Zehe bzw. Huf) je Bild suchen, sein Rutschen gegen den Boden aufsummieren und das Bein per Zwei-Glied-IK um genau diesen Betrag
zurückversetzen; im Schwung läuft der Versatz weich zurück. Reicht das Bein nicht, sinkt der Rumpf etwas. Oberkörper, Waffe und Schild bleiben unberührt.
Tiere: Huf rollt am Ende der Stütze über die Zehe ab, Kamel geht im Pass, der Elefant bekommt einen neuen Gang (vorher lief der Stützfuß nach vorn).
Achsen der Datei: vorn = -y, oben = +z. Messung dazu: node dev/tests/fussgleiten.js"""
import sys, json, glob, os, base64, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig
sm = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
RX = lambda w: Ro.from_euler('x', w, degrees=True).as_matrix()   # + = Zehe nach unten (Abrollen)
def beine(F):
    if 'LeftFoot' in F.ix: return {S: dict(o=S + 'UpLeg', u=S + 'Leg', f=S + 'Foot', p=[(S + 'Foot', (0, .046)), (S + 'Foot', (0, -.162)), (S + 'ToeBase', (0, -.225))]) for S in ('Left', 'Right')}
    el = 'el_becken' in F.ix; r = {}
    for l in ('hl', 'hr', 'vl', 'vr'):
        a = ('el_' if el else 'pf_') + l; f = a + ('_fuss' if el else '_huf'); y = F.J[F.ix[f]][1]; h = l[0] == 'h'
        r[l] = dict(o=a + '_ober', u=a + '_unter', f=f, p=[(f, (0, y + q)) for q in ((.13, -.20) if el else (.03, -.17) if h else (.02, -.145))])
    return r
class Gang:
    def __init__(s, F, c): s.F, s.c, s.n = F, c, c['len']; s.G = Ro.from_quat(F.q[c['row']:c['row'] + s.n].reshape(-1, 4)).as_matrix().reshape(s.n, F.n, 3, 3); s.h = F.hip[c['row']:c['row'] + s.n].copy(); s.B = beine(F)
    def X(s):
        F = s.F; X = np.zeros((s.n, F.n, 3)); X[:, 0] = s.h
        for i in range(1, F.n):
            if F.pa[i] >= 0: X[:, i] = X[:, F.pa[i]] + s.G[:, F.pa[i]] @ (F.J[i] - F.J[F.pa[i]])
        return X
    def punkte(s, b, X=None):   # Welt-Lage der Auftrittspunkte (n, k, 3)
        X = s.X() if X is None else X; F = s.F; o = []
        for bn, (x, y) in b['p']: i = F.ix[bn]; o.append(X[:, i] + s.G[:, i] @ (np.array([F.J[F.ix[b['f']]][0] + x, y, 0.]) - F.J[i]))
        return np.stack(o, 1)
    def stuetze(s, P, tol=.012): z = P[:, :, 2].min(1); return z < z.min() + tol
    def lauf(s, on):   # längste zusammenhängende Stütze (Lücken bis 2 Bilder zählen mit)
        n = s.n; on = on.copy()
        for t in range(n):
            if not on[t] and on[t - 1] and (on[(t + 1) % n] or on[(t + 2) % n]): on[t] = True
        best = (0, 0)
        for t in range(n):
            if on[t] and not on[t - 1]:
                L = 1
                while on[(t + L) % n]: L += 1
                best = max(best, (L, t))
        return best
    def ik(s, b, ziel):   # ziel (n,3) für das Fußgelenk, Fußdrehung bleibt; gibt fehlende Reichweite zurück
        F = s.F; o, u, f = (F.ix[b[k]] for k in 'ouf'); X = s.X(); l1, l2 = np.linalg.norm(F.J[u] - F.J[o]), np.linalg.norm(F.J[f] - F.J[u]); fehl = np.zeros(s.n)
        for t in range(s.n):
            v = ziel[t] - X[t, o]; D0 = np.linalg.norm(v); fehl[t] = max(0, D0 - (l1 + l2) * .997); D = min(D0, (l1 + l2) * .997); e = v / D0; k = X[t, u] - (X[t, o] + e * ((X[t, u] - X[t, o]) @ e))
            if '_' in b['o']: k = np.array([k[0] * .5, 1. if 'pf_h' in b['o'] else -1., 0]); k = k - e * (k @ e)   # Tiere: Vorderfußwurzel und Elefantenknie nach vorn, Sprunggelenk nach hinten
            elif np.linalg.norm(k) < .012: k = k + np.array([0, -.02, 0]); k = k - e * (k @ e)
            k /= np.linalg.norm(k); co = (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D); m = X[t, o] + e * l1 * co + k * l1 * np.sqrt(max(0, 1 - co * co)); z = X[t, o] + e * D
            for i, a, c_ in ((o, m - X[t, o], F.J[u] - F.J[o]), (u, z - m, F.J[f] - F.J[u])):
                w = s.G[t, i] @ c_; w /= np.linalg.norm(w); a = a / np.linalg.norm(a); q = np.cross(w, a); s.G[t, i] = Ro.from_rotvec(q / max(np.linalg.norm(q), 1e-12) * np.arctan2(np.linalg.norm(q), w @ a)).as_matrix() @ s.G[t, i]
        return fehl
    def fest(s, v, st=None, boden=0., heb=.03, mitte=False):
        """Stützfüße festhalten bei Bodentempo v; st {bein: bool je Bild} oder aus der Höhe gemessen"""
        n = s.n; X = s.X(); ziele, steht = {}, {}
        for k, b in s.B.items():
            P = s.punkte(b, X); on = s.stuetze(P, .022) if st is None else st[k]; j = X[:, s.F.ix[b['f']]]
            if on.all() or not on.any(): continue
            L, a = s.lauf(on)
            off = np.zeros((n, 3)); lauf = np.zeros((L, 2))
            for q in range(1, L):
                t0, t1 = (a + q - 1) % n, (a + q) % n; i = (P[t0, :, 2] + P[t1, :, 2]).argmin(); d = P[t1, i, :2] - P[t0, i, :2] - np.array([0, v / 30]); lauf[q] = lauf[q - 1] - d
            lauf -= (lauf.max(0) + lauf.min(0)) / 2; S_ = n - L
            for q in range(L): off[(a + q) % n, :2] = lauf[q]; off[(a + q) % n, 2] = boden - P[(a + q) % n, :, 2].min()
            z0, z1 = off[(a + L - 1) % n, 2], off[a, 2]
            va, ve = (lauf[-1] - lauf[-2] if L > 1 else 0 * lauf[0]), (lauf[1] - lauf[0] if L > 1 else 0 * lauf[0])
            for q in range(S_):   # Schwung: Versatz läuft weich (Hermite mit gedämpfter Anfangs- und Endgeschwindigkeit) zurück
                u = (q + 1) / (S_ + 1); t = (a + L + q) % n; w = S_ + 1; H = 2 * u ** 3 - 3 * u ** 2 + 1, u ** 3 - 2 * u ** 2 + u, -2 * u ** 3 + 3 * u ** 2, u ** 3 - u ** 2
                off[t, :2] = H[0] * lauf[-1] + H[1] * va * w * .5 + H[2] * lauf[0] + H[3] * ve * w * .5; z = z0 + (z1 - z0) * sm(u); off[t, 2] = max(z, boden + heb * np.sin(np.pi * u) ** .5 - P[t, :, 2].min())
            if mitte: st_ = [(a + q) % n for q in range(L)]; r = (j + off)[st_, 1] - X[st_, s.F.ix[b['o']], 1]; off[:, 1] -= (r.max() + r.min()) / 2 - .015   # Stütze mittig unter Schulter bzw. Hüfte
            ziele[k] = j + off; steht[k] = np.zeros(n, bool); steht[k][[(a + q) % n for q in range(L)]] = True
        # Reichweite: Rumpf senken, wo nötig (weich über den Schritt)
        ab = np.zeros(n)
        for k, z in ziele.items():
            b = s.B[k]; o, u, f = (s.F.ix[b[q]] for q in 'ouf'); J = s.F.J; l = (np.linalg.norm(J[u] - J[o]) + np.linalg.norm(J[f] - J[u])) * .994; d = z - X[:, o]; q = np.hypot(d[:, 0], d[:, 1]); tief = -d[:, 2] - np.sqrt(np.maximum(l * l - q * q, .01)); ab = np.where(steht[k], np.maximum(ab, tief), ab)   # im Schwung darf der Huf einfach höher bleiben
        if ab.max() > 0:
            w = min(5, n // 3); e = np.maximum.reduce([np.roll(ab, i) for i in range(-w // 2, w // 2 + 1)]); ker = np.hanning(w + 2)[1:-1]; ker /= ker.sum(); e = np.convolve(np.tile(e, 3), ker, 'same')[n:2 * n]; s.senk(e)
        fe = max((s.ik(s.B[k], z)[steht[k]].max() for k, z in ziele.items()), default=0); return ab.max(), fe
    def senk(s, e):
        s.h[:, 2] -= e
        if s.F.d.get('frei'):
            k = sum(b['p'] == -2 for b in s.F.d['bones']); fr = s.F.frei.reshape(-1, k, 3); fr[s.c['row']:s.c['row'] + s.n, :, 2] -= e[:, None]
    def schreibe(s): F, r = s.F, s.c['row']; F.q[r:r + s.n] = Ro.from_matrix(s.G.reshape(-1, 3, 3)).as_quat().reshape(s.n, F.n, 4); F.hip[r:r + s.n] = s.h
    def rutsch(s, v):   # cm je Schritt (Summe des Rutschens einer Stützphase), Mittel über die Beine
        X = s.X(); o = []
        for b in s.B.values():
            P = s.punkte(b, X); on = s.stuetze(P); g = 0
            for t in range(s.n):
                t1 = (t + 1) % s.n
                if on[t] and on[t1]: i = (P[t, :, 2] + P[t1, :, 2]).argmin(); g += np.hypot(*(P[t1, i, :2] - P[t, i, :2] - np.array([0, v / 30])))
            o.append(g * 100)
        return np.mean(o)
def phase(n, p0): return (np.arange(n) / n - p0) % 1
MENSCH = {**{k: 1.12 for k in ('gehen', 'gehen_b', 'vorgehen', 'gehen_sarissa', 'testudo_dach', 'testudo_vorn', 'testudo_links', 'testudo_rechts')}, 'hinken': .92, **{k: 2.95 for k in ('laufen', 'laufen_b', 'sturm', 'sturm_b', 'fliehen', 'fliehen2')}}
def mensch(F):
    for c in F.d['clips']:
        v = MENSCH.get(c['n'])
        if not v: continue
        g = Gang(F, c); a0 = g.rutsch(c.get('speed') or v); ab, fe = g.fest(v); g.schreibe(); c['speed'] = v; yield c['n'], a0, g.rutsch(v), ab, fe
# Pferd und Kamel: Folge der Hufe, Anteil Stütze, Tempo
def huf(g, reihe, st, rolle):
    """Huf flach auf dem Boden, rollt am Ende der Stütze über die Zehe ab, kommt flach auf"""
    F, n = g.F, g.n; on = {}
    for l, p0 in reihe.items():
        ph = phase(n, p0); i = F.ix[g.B[l]['f']]; on[l] = ph < st - 1e-6; W = np.degrees(np.arctan2(g.G[:, i, 2, 1], g.G[:, i, 1, 1]))   # + = Zehe unten
        for t in range(n):
            p = ph[t]; w = rolle * sm((p - .66 * st) / (.34 * st)) if p < st else W[t] + (rolle - W[t]) * (1 - sm((p - st) / .10)) if p < st + .10 else W[t] * (1 - sm((p - .88) / .12)); g.G[t, i] = RX(w - W[t]) @ g.G[t, i]
    return on
def versetze(g, k, dp):   # Bein k zeitlich um dp (Anteil des Zyklus) später
    n = g.n; x = (np.arange(n) - dp * n) % n; i0 = np.floor(x).astype(int); u = x - i0
    for q in 'ouf':
        i = g.F.ix[g.B[k][q]]; A, B = Ro.from_matrix(g.G[i0 % n, i]), Ro.from_matrix(g.G[(i0 + 1) % n, i]); g.G[:, i] = (A * Ro.from_rotvec((A.inv() * B).as_rotvec() * u[:, None])).as_matrix()
def beugung(g, lim=58, rest=.35):   # Sammelphase im Galopp: Beine nicht zu einem Knäuel falten
    F = g.F; W = lambda i: np.degrees(np.arctan2(g.G[:, i, 2, 1], g.G[:, i, 1, 1]))
    for b in g.B.values():
        o, u, f = (F.ix[b[q]] for q in 'ouf'); d = W(u) - W(o); z = np.sign(d) * np.minimum(np.abs(d), lim + (np.abs(d) - lim) * rest)
        for t in range(g.n): R = RX(z[t] - d[t]); g.G[t, u] = R @ g.G[t, u]; g.G[t, f] = R @ g.G[t, f]
G1, G2 = dict(hr=0, hl=.13, vr=.31, vl=.45), dict(hl=0, hr=.13, vl=.31, vr=.45)
PF = dict(schritt=(dict(hl=0, vl=.25, hr=.5, vr=.75), .60, 1.35, 28), trab=(dict(vl=0, hr=0, vr=.5, hl=.5), .37, 2.9, 32), galopp=(G1, .20, 7.2, 34), galopp2=(G2, .20, 7.2, 34), ansturm=(G1, .18, 8.4, 34), ansturm2=(G2, .18, 8.4, 34))
PASS = dict(schritt=dict(hl=0, vl=.10, hr=.5, vr=.60), trab=dict(hl=0, vl=.04, hr=.5, vr=.54))   # Kamel: beide Beine einer Seite fast zugleich
def pferd(F, kamel=False):
    for c in F.d['clips']:
        if c['n'] not in PF: continue
        reihe, st, v, ro = PF[c['n']]; g = Gang(F, c); a0 = g.rutsch(c['speed'])
        if kamel:
            v *= KAMEL_V
            if c['n'] in PASS:
                neu = PASS[c['n']]
                for l in neu: versetze(g, l, neu[l] - reihe[l])
                reihe = neu
        if c['n'][:2] in ('ga', 'an'): beugung(g)
        on = huf(g, reihe, st, ro); ab, fe = g.fest(v, on, mitte=True); g.schreibe(); c['speed'] = round(v, 2); yield c['n'], a0, g.rutsch(v), ab, fe
KAMEL_V = 1.3
def elefant(F):   # Beine neu: langes Stehen, seitliche Folge, Knie beugt im Schwung; Rumpf, Kopf und Rüssel wiegen mit
    for c in F.d['clips']:
        lauf = c['n'] in ('ansturm', 'panik')
        if c['n'] not in ('gehen', 'ansturm', 'panik'): continue
        g = Gang(F, c); n = g.n; a0 = g.rutsch(c['speed']); st, v, hub = (.42, 3.7, .26) if lauf else (.62, 1.15, .15); reihe = dict(hl=0, vl=.18, hr=.5, vr=.68); J = F.J; on = {}; t = np.arange(n) / n
        g.h[:, 2] = J[0][2] - (.085 if lauf else .035) + (.022 if lauf else .010) * np.cos(4 * np.pi * (t - .08)); g.h[:, 0] = J[0][0] + (.02 if lauf else .035) * np.sin(2 * np.pi * (t - .05))
        for b in ('el_becken', 'el_ruecken', 'el_brust'): i = F.ix[b]; g.G[:, i] = np.array([Ro.from_euler('xy', [.8 * np.sin(4 * np.pi * (x + .1)), 1.6 * np.sin(2 * np.pi * (x - .05))], degrees=True).as_matrix() for x in t])
        kopf = F.ix['el_kopf']; K0 = g.G[:, kopf].copy(); D = np.array([RX((4.5 if lauf else 3.) * np.sin(4 * np.pi * (x + .02))) @ Ro.from_euler('z', 2 * np.sin(2 * np.pi * x), degrees=True).as_matrix() for x in t])
        for j in F.nk['el_kopf']: g.G[:, j] = D @ g.G[:, j]
        for m, b in enumerate(('el_ruessel1', 'el_ruessel2', 'el_ruessel3')): i = F.ix[b]; g.G[:, i] = np.array([Ro.from_euler('xz', [(3 + 2.5 * m) * np.sin(4 * np.pi * (x - .06 * m)) - 9 * m, 0], degrees=True).as_matrix() @ Ro.from_euler('y', (3 + 2 * m) * np.sin(2 * np.pi * (x - .07 * m)), degrees=True).as_matrix() for x in t]) @ g.G[:, i]
        X = g.X(); weg = v * st * n / 30; ziele = {}
        for l, p0 in reihe.items():
            b = g.B[l]; o, u, f = (F.ix[b[q]] for q in 'ouf'); ph = phase(n, p0); on[l] = ph < st - 1e-6; s_ = np.where(ph < st, 0, (ph - st) / (1 - st)); zeh = J[f][1] - .20; fer = J[f][1] + .13; y = np.where(ph < st, -weg / 2 + v * ph * n / 30, weg / 2 - weg * (s_ + (sm(s_) - s_) * .85)); w = np.where(ph < st, 26 * sm((ph - .72 * st) / (.28 * st)), 26 * (1 - sm(s_ / .6)) + (30 if l[0] == 'v' else 14) * np.sin(np.pi * np.clip(s_ / .9, 0, 1)) ** 2)
            z = hub * np.sin(np.pi * s_) ** .6 * (ph >= st); P = np.zeros((n, 3))
            for q in range(n):
                R = RX(w[q]); an = np.array([J[f][0], zeh + .30 * 0, 0]); P[q] = np.array([X[q, o, 0] + (J[f][0] - J[o][0]), zeh + y[q] + (J[o][1] * 0), z[q]]) + R @ (J[f] - an); g.G[q, f] = R; g.G[q, u] = RX(0); g.G[q, o] = RX(0)
            ziele[l] = P
        ab = np.zeros(n)
        for l, z in ziele.items():
            b = g.B[l]; o, u, f = (F.ix[b[q]] for q in 'ouf'); L = (np.linalg.norm(J[u] - J[o]) + np.linalg.norm(J[f] - J[u])) * .994; d = z - X[:, o]; q = np.hypot(d[:, 0], d[:, 1]); ab = np.maximum(ab, -d[:, 2] - np.sqrt(np.maximum(L * L - q * q, .01)))
        e = np.maximum.reduce([np.roll(ab, i) for i in range(-2, 3)]); ker = np.hanning(7)[1:-1]; ker /= ker.sum(); g.senk(np.convolve(np.tile(e, 3), ker, 'same')[n:2 * n])
        for l, z in ziele.items():
            b = g.B[l]; 
            g.ik(b, z)
        ra = g.rutsch(v); g.schreibe(); c['speed'] = v; yield c['n'], a0, ra, ab.max(), 0
if __name__ == '__main__':
    for p in sorted(glob.glob(sys.argv[1] + '/b2_*.json')):
        art = os.path.basename(p)[3:-5]
        if sys.argv[2:] and art not in sys.argv[2:] or art.startswith('r_'): continue
        x = json.load(open(p))
        if x.get('fest'): print(art, 'steht schon fest'); continue
        x['fest'] = 1; F = Fig(x); F.frei = np.frombuffer(base64.b64decode(F.d['frei']), '<f4').copy() if F.d.get('frei') else None
        Z = list(pferd(F) if art == 'pferd' else pferd(F, True) if art == 'kamel' else elefant(F) if art == 'elefant' else mensch(F))
        if F.frei is not None: F.d['frei'] = base64.b64encode(F.frei.astype('<f4').tobytes()).decode()
        for c in F.d['clips']:
            if c.get('loop') is False: del c['loop']   # fehlt = einmalig
        F.sichere(p); print(art); [print('   %-15s Rutschen je Schritt %5.1f → %4.1f cm, Rumpf tiefer %4.1f cm, fehlt %4.1f cm' % (n, a, b, 100 * c, 100 * d)) for n, a, b, c, d in Z]
