"""Clip 'klettern' für alle Fußkits (24.12.): Hände und Füße greifen über Kreuz Sprosse um Sprosse, 0,62 m je Umlauf.
Aufruf nach mehr2.py:  python3 klettern.py ../../proto/figuren"""
import sys, json, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from figur import WAFFE
from angriffe import Fig, eul
from mehr import anlegen
AX = np.load('/home/claude/fig/koerper_eu.npz')['A_schwert']; N = 32; HUB = .62
def glied(u, hi):   # 62 % des Umlaufs hält das Glied die Sprosse (wandert am Körper abwärts), dann greift es nach oben
    u %= 1; k = .62
    if u < k: return hi - HUB * u / k, 0.
    t = (u - k) / (1 - k); s = t * t * (3 - 2 * t); return hi - HUB * (1 - s), np.sin(np.pi * t)
for p in sorted(glob.glob(sys.argv[1] + '/b2_*.json')):
    art = os.path.basename(p)[3:-5]
    if art in ('pferd', 'elefant', 'kamel') or art.startswith('r_'): continue
    F = Fig(json.load(open(p)))
    if 'klettern' in F.cl:
        c = F.cl['klettern']; assert c['row'] + c['len'] == len(F.q); F.q = F.q[:c['row']].copy(); F.hip = F.hip[:c['row']].copy(); F.d['clips'] = [x for x in F.d['clips'] if x['n'] != 'klettern']; F.d['h'] = len(F.q); del F.cl['klettern']
    f0 = F.cl['stehen_bereit']['row']; c = anlegen(F, 'klettern', N, True); c['speed'] = round(HUB / (N / 30), 3); ax = WAFFE if art in ('speer', 'wurf', 'sarissa') else AX; bogen = art in ('bogen', 'muskete', 'armbrust')
    for j in range(N):
        u = j / N; w = np.sin(2 * np.pi * u); G, h = F.haltung(f0, (7 * w, 13, 4 * w), reiter=True); h = h + np.array([.02 * w, .10, .02 * abs(w) - .03]); X = F.welt(G, h); sz = X[F.ix['LeftArm']][2]
        for S, x, o in (('Right', -1, 0.), ('Left', 1, .5)):
            z, l = glied(u + o + .5, sz + .36); X = F.welt(G, h); F.ik(G, h, S + 'Arm', S + 'ForeArm', S + 'Hand', (x * .21, -.44 + .12 * l, z), (x * .75, .35, -.75))
            z, l = glied(u + o, .60); F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', (x * .13, -.27 + .13 * l, z + .10), (x * .42, -1, .15)); i = F.ix[S + 'Foot']; R0 = F.mats(f0)[0]; G[i] = eul(0, 8 + 16 * l) @ R0[i]; G[F.ix[S + 'ToeBase']] = eul(0, 0) @ R0[F.ix[S + 'ToeBase']]
        if not bogen: F.dreh(G, 'RightHand', __import__('angriffe').nach(G[F.ix['RightHand']] @ ax, (-.25, .30, .92)))
        F.dreh(G, 'Head', eul(0, -24)); F.q[c['row'] + j] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + j] = h
    F.sichere(p); print(art, F.d['h'])
