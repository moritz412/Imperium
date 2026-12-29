"""Echte Bewegung aus CMU-Aufnahmen (29.12.): Stand, Gehen, Marsch, Laufen, Ansturm auf unser Skelett.
  python3 aufnahme.py <ordner mit b2_*.json> <ordner mit BVH> [art …]      (einmal je Datei, Kennzeichen `aufn`; LETZTER Schritt)
BVH: cgspeed-Umwandlung der CMU-Aufnahmen (mocap.cs.cmu.edu), Spiegel github.com/una-dinosauria/cmu-mocap (data/NNN/NN_MM.bvh);
die Rohdaten liegen nicht im Repo. Danksagung und Schnitte: dev/docs/lizenzen_bewegung.md.
Weg: BVH lesen, auf unsere Knochen übertragen (Richtungen je Knochen, Hüfthöhe nach Beinlänge), auf 30 Bilder/s glätten, Schrittkreis suchen und
sauber schließen, Füße per IK festhalten (fussfest.Gang). Arme, Waffe und Schild kommen aus dem bisherigen Clip (fest am Brustkorb, damit der Griff
stimmt) und schwingen gedämpft mit der Aufnahme. Kampfclips bleiben unberührt. Achsen der Datei: vorn = -y, links = +x, oben = +z."""
import sys, os, json, base64, glob, urllib.request, numpy as np
from scipy.spatial.transform import Rotation as Ro
from scipy.ndimage import gaussian_filter1d
from angriffe import Fig
from fussfest import Gang
SPIEGEL = 'https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/%03d/%s.bvh'
ZWEIHAND = ('muskete', 'pike', 'sarissa', 'zweihand', 'stange', 'armbrust', 'fahne', 'bogen')   # beide Arme fest am Brustkorb
ARTEN = ('schwert', 'lang', 'speer', 'wurf', 'schleuder') + ZWEIHAND
sm = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
M = np.array([[1., 0, 0], [0, 0, -1], [0, 1, 0]])   # BVH (y oben, vorn +z) -> unsere Achsen

class BVH:
    def __init__(s, pfad):
        t = open(pfad).read().split(); i = 0; nm, pa, off, ch = [], [], [], []; stapel = []; ende = False
        while t[i] != 'MOTION':
            w = t[i]
            if w in ('ROOT', 'JOINT'): nm.append(t[i + 1]); pa.append(stapel[-1] if stapel else -1); off.append(None); ch.append([]); cur = len(nm) - 1; i += 2; continue
            if w == 'End': ende = True; i += 2; continue
            if w == '{': stapel.append(-2 if ende else cur)
            elif w == '}':
                if stapel.pop() == -2: ende = False
            elif w == 'OFFSET':
                if not ende: off[cur] = [float(x) for x in t[i + 1:i + 4]]
                i += 4; continue
            elif w == 'CHANNELS': k = int(t[i + 1]); ch[cur] = t[i + 2:i + 2 + k]; i += 2 + k; continue
            i += 1
        n = int(t[i + 2]); dt = float(t[i + 5]); D = np.array(t[i + 6:], 'f8').reshape(n, -1)[1:]   # Bild 0 = T-Haltung der Umwandlung
        n -= 1; s.nm, s.pa, s.off = nm, pa, np.array(off) @ M.T; s.dt = dt; c = 0; G = np.zeros((n, len(nm), 3, 3))
        for j, kan in enumerate(ch):
            if len(kan) == 6: pos = D[:, c:c + 3]; c += 3; kan = kan[3:]
            R = Ro.from_euler(''.join(k[0] for k in kan), D[:, c:c + 3], degrees=True).as_matrix(); c += 3; R = M @ R @ M.T
            G[:, j] = R if pa[j] < 0 else G[:, pa[j]] @ R
        s.G, s.pos = G, pos @ M.T
    def kette(s, a, k):
        o = []
        while k != a and k >= 0: o.append(k); k = s.pa[k]
        return o or [a]

def nach(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
KIND = dict(LeftUpLeg='LeftLeg', LeftLeg='LeftFoot', LeftFoot='LeftToeBase', LeftShoulder='LeftArm', LeftArm='LeftForeArm', LeftForeArm='LeftHand', LowerBack='Spine', Spine='Spine1', Spine1='Neck', Neck='Neck1', Neck1='Head')
KIND.update({k.replace('Left', 'Right'): v.replace('Left', 'Right') for k, v in KIND.items() if k.startswith('Left')})
RUMPF = ('Hips', 'LowerBack', 'Spine', 'Spine1', 'Neck', 'Neck1', 'Head')

class Aufnahme:
    """Eine Aufnahme auf unserem Skelett: G (n, Knochen, 3, 3) Weltdrehungen, h Hüftort, 30 Bilder/s"""
    cache = {}
    def __init__(s, F, ordner, name):
        if name not in Aufnahme.cache:
            p = os.path.join(ordner, name + '.bvh')
            if not os.path.exists(p): os.makedirs(ordner, exist_ok=True); urllib.request.urlretrieve(SPIEGEL % (int(name.split('_')[0]), name), p)
            Aufnahme.cache[name] = BVH(p)
        b = Aufnahme.cache[name]; bx = {a: i for i, a in enumerate(b.nm)}; n = len(b.G); step = 1 / 30 / b.dt; t = np.arange(0, n - 1, step)
        sig = step * .38; q = Ro.from_matrix(b.G.reshape(-1, 3, 3)).as_quat().reshape(n, -1, 4)
        for f in range(1, n): q[f] *= np.where((q[f] * q[f - 1]).sum(1) < 0, -1, 1)[:, None]
        q = gaussian_filter1d(q, sig, axis=0); i0 = t.astype(int); u = (t - i0)[:, None, None]; q = q[i0] * (1 - u) + q[i0 + 1] * u
        pos = gaussian_filter1d(b.pos, sig, axis=0); pos = pos[i0] * (1 - u[:, :, 0]) + pos[i0 + 1] * u[:, :, 0]
        Gb = Ro.from_quat(q.reshape(-1, 4)).as_matrix().reshape(len(t), -1, 3, 3); m = len(t)
        G = np.zeros((m, F.n, 3, 3))
        for i, a in enumerate(F.nm):
            if a in bx:
                C = np.eye(3); k = KIND.get(a)
                if k and a not in ('Neck', 'Neck1'):
                    v = sum(b.off[j] for j in b.kette(bx[a], bx[k]))
                    if np.linalg.norm(v) > 1e-3: C = nach(F.J[F.ix[k]] - F.J[i], v)
                G[:, i] = Gb[:, bx[a]] @ C
            else: G[:, i] = G[:, F.pa[i]] if F.pa[i] >= 0 else np.eye(3)
        bein = lambda o, nm: np.linalg.norm(o[nm('LeftLeg')]) + np.linalg.norm(o[nm('LeftFoot')])
        mass = (np.linalg.norm(F.J[F.ix['LeftLeg']] - F.J[F.ix['LeftUpLeg']]) + np.linalg.norm(F.J[F.ix['LeftFoot']] - F.J[F.ix['LeftLeg']])) / bein(b.off, lambda a: bx[a])
        s.F, s.G, s.h, s.n, s.name = F, G, pos * mass, m, name
    def X(s, G, h):
        F = s.F; X = np.zeros((len(G), F.n, 3)); X[:, 0] = h
        for i in range(1, F.n):
            if F.pa[i] >= 0: X[:, i] = X[:, F.pa[i]] + G[:, F.pa[i]] @ (F.J[i] - F.J[F.pa[i]])
        return X
    def blick(s, G):   # Gierwinkel der Hüfte je Bild (0 = vorn)
        v = G[:, 0] @ np.array([1., 0, 0]); return np.unwrap(np.arctan2(v[:, 1], v[:, 0]))
    def merkmale(s):
        if not hasattr(s, '_m'):
            X = s.X(s.G, s.h); g = s.blick(s.G); R = Ro.from_euler('z', -g[:, None]).as_matrix()
            P = np.einsum('fij,fkj->fki', R, X - X[:, :1]); P[:, :, 2] += s.h[:, None, 2]; s._m = P[:, [s.F.ix[a] for a in ('LeftFoot', 'RightFoot', 'LeftLeg', 'RightLeg', 'LeftHand', 'RightHand', 'Head', 'Spine1')]].reshape(s.n, -1)
        return s._m
    def schleife(s, lmin, lmax, stand=False, ab=0):
        """Anfang und Länge des am besten schließenden Abschnitts (Gang: gerade und gleichmäßig; Stand: ohne Ortswechsel)"""
        P = s.merkmale(); V = np.gradient(P, axis=0); g = s.blick(s.G); v = np.gradient(s.h[:, :2], axis=0) * 30; sp = np.linalg.norm(gaussian_filter1d(v, 4, axis=0), axis=1)
        best = None; lmax = min(lmax, s.n - 4)
        for L in range(min(lmin, lmax), lmax + 1):
            for a in range(max(1, ab), s.n - L - 1):
                e = np.sqrt(((P[a] - P[a + L]) ** 2).mean()) + 3 * np.sqrt(((V[a] - V[a + L]) ** 2).mean())
                e += .02 * abs(g[a + L] - g[a]) + .03 * np.ptp(g[a:a + L])
                if stand: w = s.h[a:a + L, :2]; e += .12 * np.ptp(w, axis=0).max() + .4 * max(0, np.ptp(s.h[a:a + L, 2]) - .06) + .25 * max(0, sp[a:a + L].max() - .25) - .00012 * L
                else: q = sp[a:a + L]; e += .06 * q.std() / max(q.mean(), .1) + (1 if q.mean() < .5 else 0)
                if best is None or e < best[0]: best = (e, a, L)
        return best[1], best[2], best[0]

class Gang2(Gang):
    """wie fussfest.Gang, aber das Knie zeigt immer nach vorn (aus der Aufnahme liegt der Fuß oft weit vom Ziel, sonst klappt das Knie nach hinten)"""
    def ik(s, b, ziel):
        F = s.F; o, u, f = (F.ix[b[k]] for k in 'ouf'); X = s.X(); fehl = np.zeros(s.n); l = np.linalg.norm(F.J[u] - F.J[o]) + np.linalg.norm(F.J[f] - F.J[u])
        for t in range(s.n):
            v = ziel[t] - X[t, o]; D = np.linalg.norm(v); fehl[t] = max(0, D - l * .998); fuss = s.G[t, F.ix[b['f']]].copy(); zeh = F.nk[b['f']]; kinder = [s.G[t, j].copy() for j in zeh]
            knie = s.G[t, 0] @ np.array([.08 if b['o'][0] == 'L' else -.08, -1., 0])
            F.ik(s.G[t], s.h[t], b['o'], b['u'], b['f'], ziel[t], knie)
            for j, m in zip(zeh, kinder): s.G[t, j] = m
        return fehl

def rot_anteil(R, k): return Ro.from_rotvec(Ro.from_matrix(R).as_rotvec() * k).as_matrix()

def gang_schleife(A, lmin, lmax):
    """nahtlose Schleife auf der Stelle: Drehungen (L, n, 3, 3), Hüfte (L, 3), Tempo in m/s"""
    a, L, fehler = A.schleife(lmin, lmax); G, h = A.G[a:a + L + 1].copy(), A.h[a:a + L + 1].copy()
    v = h[L, :2] - h[0, :2]; gier = -np.pi / 2 - np.arctan2(v[1], v[0]); R = Ro.from_euler('z', gier).as_matrix(); G = R @ G; h = h @ R.T
    v = h[L, :2] - h[0, :2]; tempo = np.linalg.norm(v) / L * 30; h[:, :2] -= v * np.arange(L + 1)[:, None] / L; h[:, :2] -= h[:L, :2].mean(0)
    dz = h[L, 2] - h[0, 2]; h[:, 2] -= dz * np.arange(L + 1) / L
    naht = Ro.from_matrix(G[L] @ G[0].transpose(0, 2, 1)).as_rotvec()
    for f in range(L): G[f] = Ro.from_rotvec(-naht * (f / L)).as_matrix() @ G[f]
    return G[:L], h[:L], tempo, fehler

class Quelle:
    """bisheriger Clip: Haltung der Arme, Waffe und Zusatzknochen relativ zum Brustkorb"""
    def __init__(s, F, name):
        c = F.cl[name]; r = slice(c['row'], c['row'] + c['len']); G = Ro.from_quat(F.q[r].reshape(-1, 4)).as_matrix().reshape(c['len'], F.n, 3, 3)
        s.F = F; brust = F.ix['Spine1']; X = np.zeros((c['len'], F.n, 3)); X[:, 0] = F.hip[r]; k = 0
        s.extra = [i for i in range(F.n) if F.pa[i] == -2]
        for i in range(1, F.n):
            if F.pa[i] >= 0: X[:, i] = X[:, F.pa[i]] + G[:, F.pa[i]] @ (F.J[i] - F.J[F.pa[i]])
            else: X[:, i] = F.frei.reshape(F.d['h'], len(s.extra), 3)[r, k]; k += 1
        s.arme = [j for a in ('LeftShoulder', 'RightShoulder') for j in F.nk[a]]; inv = G[:, brust].transpose(0, 2, 1)
        s.rel = {j: Ro.from_matrix(inv @ G[:, j]).mean().as_matrix() for j in s.arme + s.extra + ['Head' and F.ix['Head']]}
        s.ort = {j: np.einsum('fij,fj->fi', inv, X[:, j] - X[:, brust]).mean(0) for j in s.extra}
        s.G, s.X = G, X

def oberkoerper(F, Q, G, h, k_schild, k_waffe, kopf=.35, neig=0.):
    """G (L, n, 3, 3): Arme, Waffe, Schild aus Q an den Brustkorb hängen, Armschwung der Aufnahme gedämpft dazu"""
    L = len(G); brust = F.ix['Spine1']; frei = np.zeros((L, len(Q.extra), 3))
    if neig:
        N = Ro.from_euler('x', neig, degrees=True).as_matrix()
        for j in F.nk['LowerBack']: G[:, j] = N @ G[:, j]
    inv = G[:, brust].transpose(0, 2, 1).copy(); zwei = F.d['art'] in ZWEIHAND
    for S, k in (('Left', k_schild), ('Right', k_waffe)):
        a = F.ix[S + 'Arm']; rel = inv @ G[:, a]; D = rel @ Ro.from_matrix(rel).mean().as_matrix().T
        vor = inv @ G[:, F.ix[S + 'ForeArm']]; vor = rel.transpose(0, 2, 1) @ vor; E = vor @ Ro.from_matrix(vor).mean().as_matrix().T
        for f in range(L):
            d = rot_anteil(D[f], 0 if zwei else k); e = rot_anteil(E[f], 0 if zwei else k * .5)
            for j in F.nk[S + 'Shoulder']:
                R = Q.rel[j]
                if F.unter(j, F.ix[S + 'ForeArm']): R = Q.rel[a] @ e @ Q.rel[a].T @ R
                if F.unter(j, a): R = d @ R
                G[f, j] = G[f, brust] @ R
    ko = F.ix['Head']; rel = G[:, brust].transpose(0, 2, 1) @ G[:, ko]
    soll = G[:, brust] @ Q.rel[ko]; G[:, ko] = Ro.from_matrix(G[:, ko]).as_matrix()
    for f in range(L): G[f, ko] = rot_anteil(soll[f] @ G[f, ko].T, kopf) @ G[f, ko]
    X = np.zeros((L, F.n, 3)); X[:, 0] = h
    for i in range(1, F.n):
        if F.pa[i] >= 0: X[:, i] = X[:, F.pa[i]] + G[:, F.pa[i]] @ (F.J[i] - F.J[F.pa[i]])
    for k, j in enumerate(Q.extra): G[:, j] = G[:, brust] @ Q.rel[j]; frei[:, k] = X[:, brust] + G[:, brust] @ Q.ort[j]
    return frei

def gang(F, ordner, Q, name, lmin, lmax, schild=.3, waffe=.55, neig=0., breit=.0, hoch=.03):
    A = Aufnahme(F, ordner, name); G, h, tempo, fehler = gang_schleife(A, lmin, lmax); L = len(G)
    for S in ('Left', 'Right'):   # Zehen der Aufnahme zittern: gedämpft dem Fuß folgen
        fi, zi = F.ix[S + 'Foot'], F.ix[S + 'ToeBase']; rel = G[:, fi].transpose(0, 2, 1) @ G[:, zi]; G[:, zi] = G[:, fi] @ rot_anteil(rel, .45)
    frei = oberkoerper(F, Q, G, h, schild, waffe, neig=neig)
    # Füße auf den Boden der Figur
    X = A.X(G, h); tief = np.minimum(X[:, F.ix['LeftFoot'], 2], X[:, F.ix['RightFoot'], 2]); d = F.J[F.ix['LeftFoot'], 2] - np.percentile(tief, 8)
    h[:, 2] += d; frei[:, :, 2] += d
    return dict(G=G, h=h, frei=frei, speed=tempo, fehler=fehler, fuss=True, quelle=name)

def stand(F, ordner, Q, name, L, k_rumpf=.8, k_hueft=.8, atem=1.0, schritt=0., seite=0, ab=0, blick=0.):
    """Stand: Grundhaltung des bisherigen Clips, dazu Gewichtsverlagern, Atmen und Blick aus der Aufnahme; Füße bleiben (bis auf kleine Schritte) stehen"""
    A = Aufnahme(F, ordner, name); a, L, fehler = A.schleife(L - 8, L, stand=True, ab=ab); G = A.G[a:a + L + 1].copy(); h = A.h[a:a + L + 1].copy()
    g = A.blick(G); R = Ro.from_euler('z', -g[:L].mean()).as_matrix(); G = R @ G; h = h @ R.T
    naht = Ro.from_matrix(G[L] @ G[0].transpose(0, 2, 1)).as_rotvec(); f_ = np.arange(L) / L
    for f in range(L): G[f] = Ro.from_rotvec(-naht * f_[f]).as_matrix() @ G[f]
    h = h[:L] - (h[L] - h[0]) * f_[:, None]; G = G[:L]
    basis = Q.G[0]; B = np.repeat(basis[None], L, 0); eltern = F.pa
    lok = lambda Gx, i: Gx[:, i] if eltern[i] < 0 else Gx[:, eltern[i]].transpose(0, 2, 1) @ Gx[:, i]
    for nm in RUMPF:
        i = F.ix[nm]; l = lok(G, i); mit = Ro.from_matrix(l).mean().as_matrix(); D = l @ mit.T
        k = k_hueft if nm == 'Hips' else (k_rumpf if nm not in ('Neck', 'Neck1', 'Head') else min(1, k_rumpf + blick))
        lb = basis[i] if eltern[i] < 0 else basis[eltern[i]].T @ basis[i]
        for f in range(L):
            neu = rot_anteil(D[f], k) @ lb
            B[f, i] = neu if eltern[i] < 0 else B[f, eltern[i]] @ neu
        for j in range(i + 1, F.n):   # Kinder, die nicht zum Rumpf gehören, hängen starr an ihrem Elternteil
            if eltern[j] == i and F.nm[j] not in RUMPF:
                for u in F.nk[F.nm[j]]:
                    B[:, u] = B[:, i] @ basis[i].T @ basis[u]
    weg = (h - h.mean(0)) * k_hueft; weg = np.clip(weg, -.055, .055); H = Q.X[0, 0] + weg
    t = np.arange(L) / L; atmen = np.sin(2 * np.pi * t * max(1, round(L / 100)))   # ein Atemzug je ~3,3 s
    for f in range(L):
        Ra = Ro.from_euler('x', -1.1 * atem * atmen[f], degrees=True).as_matrix()
        for j in F.nk['Spine1']: B[f, j] = Ra @ B[f, j]
        for nm, k in (('Neck', 1.), ('LeftShoulder', .8), ('RightShoulder', .8)):
            for j in F.nk[nm]: B[f, j] = Ra.T @ B[f, j] if k == 1. else B[f, j]
    X0 = Q.X[0]; fuss = {S: (X0[F.ix[S + 'Foot']].copy(), basis[F.ix[S + 'Foot']].copy(), basis[F.ix[S + 'ToeBase']].copy()) for S in ('Left', 'Right')}
    Sf = ('Left', 'Right')[seite]; ziel = {S: np.repeat(fuss[S][0][None], L, 0) for S in fuss}
    if schritt:   # kleiner Schritt hin und später zurück, mit Gewichtsverlagerung aufs andere Bein vorher
        hin = sm((t - .28) / .13) - sm((t - .70) / .15); heb = np.sin(np.pi * np.clip((t - .28) / .13, 0, 1)) + np.sin(np.pi * np.clip((t - .70) / .15, 0, 1))
        sx = 1 if Sf == 'Left' else -1; weg_ = np.array([sx * .045, -.11, 0]) * (schritt / .12)
        ziel[Sf] = ziel[Sf] + weg_ * hin[:, None] + np.array([0, 0, .045]) * heb[:, None]
        entl = sm((t - .20) / .10) - sm((t - .40) / .12) + sm((t - .62) / .10) - sm((t - .85) / .12)
        H = H + np.array([-sx * .035, 0, -.008]) * entl[:, None] + weg_ * .45 * hin[:, None]
    for S in ('Left', 'Right'):
        sg = 1 if S == 'Left' else -1; o, u, f_i = (F.ix[S + q] for q in ('UpLeg', 'Leg', 'Foot'))
        for f in range(L):
            F.ik(B[f], H[f], S + 'UpLeg', S + 'Leg', S + 'Foot', ziel[S][f], (sg * .12, -1, .05)); B[f, f_i] = fuss[S][1]; B[f, F.ix[S + 'ToeBase']] = fuss[S][2]
    frei = oberkoerper(F, Q, B, H, .35, .45, kopf=.25)
    return dict(G=B, h=H, frei=frei, speed=None, fehler=fehler, fuss=False, quelle=name)

def plan(F, ordner):
    art = F.d['art']; C = F.cl; q = {}
    def Q(n):
        if n not in q: q[n] = Quelle(F, n)
        return q[n]
    P = {}; marsch = art == 'muskete'
    if 'gehen' in C:
        P['gehen'] = lambda: gang(F, ordner, Q('gehen'), '20_06' if marsch else '07_01', 26, 44)
        P['gehen_b'] = lambda: gang(F, ordner, Q('gehen_b'), '21_06' if marsch else '35_01', 26, 44)
    if 'vorgehen' in C: P['vorgehen'] = lambda: gang(F, ordner, Q('vorgehen'), '16_15', 26, 44, schild=.12, waffe=.2, neig=7)
    if 'laufen' in C:
        P['laufen'] = lambda: gang(F, ordner, Q('laufen'), '35_17', 18, 27, schild=.25, waffe=.4, neig=3)
        P['laufen_b'] = lambda: gang(F, ordner, Q('laufen_b'), '09_01', 18, 27, schild=.25, waffe=.45, neig=5)
    if 'sturm' in C: P['sturm'] = lambda: gang(F, ordner, Q('sturm'), '09_03', 17, 26, schild=.15, waffe=.3, neig=9)
    if 'sturm_b' in C: P['sturm_b'] = lambda: gang(F, ordner, Q('sturm_b'), '16_55', 17, 26, schild=.2, waffe=.35, neig=11)
    if 'stehen' in C: P['stehen'] = lambda: stand(F, ordner, Q('stehen'), '139_02', 120, k_rumpf=.75, k_hueft=.7)
    if 'stehen_b' in C: P['stehen_b'] = lambda: stand(F, ordner, Q('stehen_b'), '140_06', 135, k_rumpf=.8, k_hueft=.7, blick=.2)
    if 'stehen_bereit' in C: P['stehen_bereit'] = lambda: stand(F, ordner, Q('stehen_bereit'), '137_28', 90, k_rumpf=.7, k_hueft=.6, schritt=.07, seite=1)
    if 'kampf_bereit' in C: P['kampf_bereit'] = lambda: stand(F, ordner, Q('kampf_bereit'), '144_07', 150, k_rumpf=.35, k_hueft=.3, atem=1.4, schritt=.12, seite=0)
    return P

def baue(pfad, ordner):
    d = json.load(open(pfad))
    if d.get('aufn'): print(os.path.basename(pfad), 'schon gesetzt'); return
    F = Fig(d); extra = sum(b['p'] == -2 for b in d['bones'])
    F.frei = np.frombuffer(base64.b64decode(d['frei']), '<f4').astype('f8').reshape(d['h'], extra, 3) if d.get('frei') else np.zeros((d['h'], extra, 3))
    s_ = F.cl['stehen']['row']; G0, h0 = F.mats(s_); d['ruhe_hand'] = np.round(F.welt(G0, h0)[[F.ix['LeftHand'], F.ix['RightHand']]], 5).tolist()   # für jubelTief im Schlachtkern
    neu = {}
    for n, fn in plan(F, ordner).items():
        neu[n] = fn()
    q, hip, frei, clips, zeile = [], [], [], [], 0
    for c in d['clips']:
        c = dict(c); r = slice(c['row'], c['row'] + c['len']); N = neu.get(c['n'])
        if N:
            L = len(N['G']); L != c['len'] and c.setdefault('len0', c['len']); q.append(Ro.from_matrix(N['G'].reshape(-1, 3, 3)).as_quat().reshape(L, F.n, 4)); hip.append(N['h']); frei.append(N['frei']); c['len'] = L; c['loop'] = True
            if N['speed']: c['speed'] = round(float(N['speed']), 2)
        else: q.append(F.q[r]); hip.append(F.hip[r]); frei.append(F.frei[r])
        c['row'] = zeile; zeile += c['len']; clips.append(c)
    d['clips'] = clips; d['h'] = zeile; F.cl = {c['n']: c for c in clips}; F.q = np.concatenate(q); F.hip = np.concatenate(hip); fr = np.concatenate(frei)
    bericht = []
    for n, N in neu.items():
        c = F.cl[n]
        if not N['fuss']: bericht.append('   %-14s %-6s %3d Bilder, Naht %.3f' % (n, N['quelle'], c['len'], N['fehler'])); continue
        F.frei = fr.reshape(-1).copy() if extra else None; g = Gang2(F, c); vorher = g.rutsch(c['speed']); ab, fehlt = g.fest(c['speed']); g.schreibe()
        if extra: fr = F.frei.reshape(-1, extra, 3)
        bericht.append('   %-14s %-6s %3d Bilder, %.2f m/s, Naht %.3f, Rutschen %4.1f -> %4.1f cm' % (n, N['quelle'], c['len'], c['speed'], N['fehler'], vorher, g.rutsch(c['speed'])))
    if extra: d['frei'] = base64.b64encode(fr.astype('<f4').tobytes()).decode()
    d['aufn'] = 1
    for c in d['clips']:
        if c.get('loop') is False: del c['loop']
    alt = os.path.getsize(pfad); F.sichere(pfad); print(os.path.basename(pfad), 'Zeilen %d, Größe %+.1f %%' % (zeile, 100 * (os.path.getsize(pfad) / alt - 1))); print('\n'.join(bericht), flush=True)

if __name__ == '__main__':
    for art in (sys.argv[3:] or ARTEN):
        p = os.path.join(sys.argv[1], 'b2_%s.json' % art)
        if os.path.exists(p): baue(p, sys.argv[2])
