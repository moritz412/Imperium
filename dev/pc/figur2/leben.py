"""Leben in Gang und Lauf (26.12.): Schultern drehen gegen das Becken, der freie Arm schwingt, der Schild wippt, der Kopf bleibt ruhig, der Läufer lehnt sich vor.
Vor griff.py, einmal je Datei (Kennzeichen 'leben'):  python3 leben.py ../../proto/figuren"""
import sys, json, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig, eul
RECHTS = {'schwert': (17, 26), 'lang': (17, 26), 'zweihand': (17, 24), 'schleuder': (18, 26), 'bogen': (17, 24), 'armbrust': (8, 12), 'wurf': (6, 9), 'speer': (4, 7), 'stange': (3, 5), 'sarissa': (2, 4), 'pike': (2, 4), 'fahne': (2, 3), 'muskete': (2, 3), 'geschuetz': (12, 20)}
LINKS = {'muskete': (18, 4), 'schleuder': (17, 24), 'geschuetz': (17, 24), 'zweihand': (14, 20), 'armbrust': (4, 6), 'bogen': (6, 10)}
def messe(F, c):
    r, n = c['row'], c['len']; X = np.array([F.welt(*F.mats(r + f)) for f in range(n)]); return X
for p in sorted(glob.glob(sys.argv[1] + '/b2_*.json')):
    art = os.path.basename(p)[3:-5]
    if art.startswith('r_'):   # Reiter: Oberkörper federt im Takt des Pferdes, statt starr auf dem Rücken zu sitzen
        F = Fig(json.load(open(p)))
        if F.d.get('leben'): print(art, 'schon belebt'); continue
        for n, (st, vor) in {'reiten': (1., 3), 'lanze_gesenkt': (1.25, 11), 'reiten_umsehen': (.8, 2)}.items():
            if n not in F.cl: continue
            c = F.cl[n]; L = c['len']; z = max(1, round(L / 21))
            for f in range(L):
                r = c['row'] + f; G, h = F.mats(r); w = 2 * np.pi * z * f / L; a, b = np.sin(w), np.sin(w - .7); g = np.sin(w / z) * 2.5
                F.dreh(G, 'LowerBack', eul(g, vor * .5 + 5.5 * a * st, 1.2 * b)); F.dreh(G, 'Spine', eul(0, vor * .3 - 3.0 * b * st)); F.dreh(G, 'Spine1', eul(-g * .5, vor * .2 - 2.2 * b * st)); F.dreh(G, 'Neck', eul(0, -vor * .6 - 1.5 * a * st)); F.dreh(G, 'Head', eul(-g * .5, -vor * .3 + 2.2 * b * st))
                F.dreh(G, 'LeftArm', eul(0, -3.5 * b * st)); F.dreh(G, 'RightArm', eul(0, -2.2 * b * st)); F.q[r] = Ro.from_matrix(G).as_quat()
        F.d['leben'] = 1; F.sichere(p); print(art, 'belebt'); continue
    if art not in RECHTS: continue
    F = Fig(json.load(open(p)))
    if F.d.get('leben'): print(art, 'schon belebt'); continue
    for n in ('gehen', 'gehen_b', 'laufen', 'laufen_b', 'nachsetzen', 'hinken'):
        if n not in F.cl: continue
        c = F.cl[n]; X = messe(F, c); lauf = n.startswith(('laufen', 'nach')); s = X[:, F.ix['RightFoot'], 1] - X[:, F.ix['LeftFoot'], 1]; s = (s - s.mean()) / max(np.abs(s - s.mean()).max(), 1e-3)
        L = c['len']; sf = np.fft.rfft(s); sf[2:] = 0; s = np.fft.irfft(sf, L); s /= np.abs(s).max(); an = np.fft.rfft(s); lag = np.fft.irfft(an * np.exp(-1j * np.arange(len(an)) * .45), L); dop = np.sin(2 * np.unwrap(np.angle(np.exp(1j * (np.angle(an[1]) + 2 * np.pi * np.arange(L) / L)))) + .6)
        gb = n.endswith('_b'); k = .82 if gb else 1.; ar, al = RECHTS[art][lauf] * k, LINKS.get(art, (4, 6))[lauf] * k; G_ = (7.5 if lauf else 5) * k; ro = (2.2 if lauf else 2.6) * (1.2 if gb else 1); vor = (9 if lauf else 2.5) + (1.5 if gb else 0)
        for f in range(L):
            r = c['row'] + f; G, h = F.mats(r); alt = {b: G[b].copy() for b in F.nk['LeftArm']}; t, tl, d = s[f], lag[f], dop[f]; g = G_ * t; ne = vor + (1.8 if lauf else .8) * d
            F.dreh(G, 'LowerBack', eul(g * .5, ne * .45, ro * t * .5)); F.dreh(G, 'Spine', eul(g * .7, ne * .35, ro * tl * .3)); F.dreh(G, 'Spine1', eul(g * .8, ne * .20, 0)); F.dreh(G, 'Neck', eul(-g * 1.2, -ne * .55, -ro * t * .4)); F.dreh(G, 'Head', eul(-g * .7, -ne * .3, 0))
            F.dreh(G, 'RightShoulder', eul(1.5 * t, 0, 1.2 * d)); F.dreh(G, 'LeftShoulder', eul(1.5 * t, 0, -1.2 * d))
            F.dreh(G, 'RightArm', eul(0, -ar * tl)); F.dreh(G, 'LeftArm', eul(0, al * tl - (1.5 if lauf else .7) * d))
            if al <= 10:   # Schild bleibt überwiegend aufrecht, nur etwas Wippen
                A_ = F.ix['LeftForeArm']; R = Ro.from_matrix(G[A_] @ alt[A_].T).as_rotvec(); R = Ro.from_rotvec(R * np.array([.45, .22, .35])).as_matrix() @ alt[A_] @ G[A_].T; F.dreh(G, 'LeftForeArm', R)
            if ar > 10: F.dreh(G, 'RightForeArm', eul(0, -ar * .55 * (.5 + .5 * lag[f - 1]) - (22 if lauf else 5)))
            if al > 10: F.dreh(G, 'LeftForeArm', eul(0, -al * .55 * (.5 - .5 * lag[f - 1]) - (22 if lauf else 5)))
            F.q[r] = Ro.from_matrix(G).as_quat()
    # Stand und Kampfstellung: Gewicht verlagern statt Hüfte wie angeschraubt, Füße bleiben stehen
    for n, (seit, vorz, tief) in {'stehen': (.017, .006, .003), 'stehen_b': (.021, .008, .004), 'stehen_bereit': (.016, .018, .008), 'kampf_bereit': (.024, .036, .016), 'umsehen': (.022, .008, .004)}.items():
        if n not in F.cl: continue
        c = F.cl[n]; L = c['len']; kampf = n in ('kampf_bereit', 'stehen_bereit')
        for f in range(L):
            r = c['row'] + f; G, h = F.mats(r); X = F.welt(G, h); w = 2 * np.pi * f / L; a, b = np.sin(w), np.sin((2 if kampf else 1) * w + .9); d = np.array([seit * a, vorz * b, -tief * (1 - np.cos(w * (2 if kampf else 1) + .4))])
            fu = {S: (X[F.ix[S + 'Foot']].copy(), G[F.ix[S + 'Foot']].copy(), X[F.ix[S + 'Leg']] - (X[F.ix[S + 'UpLeg']] + X[F.ix[S + 'Foot']]) / 2) for S in ('Left', 'Right')}
            h = h + d; k = seit / .02
            F.dreh(G, 'LowerBack', eul(1.2 * b * k, 1.0 * b, -2.0 * a * k)); F.dreh(G, 'Spine1', eul(-.6 * b * k, -.4 * b, .8 * a * k)); F.dreh(G, 'Head', eul(-.8 * b * k, -.4 * b, .8 * a * k)); F.dreh(G, 'LeftShoulder', eul(0, 0, -.9 * np.sin(w + 1.3))); F.dreh(G, 'RightShoulder', eul(0, 0, .9 * np.sin(w + 1.3)))
            for S in ('Left', 'Right'): z, R, kn = fu[S]; F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', z, kn + np.array([0, -.03, 0])); q = R @ G[F.ix[S + 'Foot']].T; F.dreh(G, S + 'Foot', q)
            F.q[r] = Ro.from_matrix(G).as_quat(); F.hip[r] = h
    F.d['leben'] = 1; F.sichere(p); print(art, 'belebt')
