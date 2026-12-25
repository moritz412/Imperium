"""Sturmangriff (26.12.): Laufen und Vorrücken mit der Waffe voran statt mit hängender oder senkrechter Waffe.
Beine und Hüfte aus 'laufen' bzw. 'gehen' (nach glatt.py nahtlos), Oberkörper vorgebeugt, Schild vor dem Leib, Waffe zum Feind.
Clips: sturm, sturm_b (Speer über der Schulter, Schwert erhoben), vorgehen. Aufruf ganz zuletzt:  python3 sturm.py ../../proto/figuren   (erneuter Lauf ersetzt sie)"""
import sys, json, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from figur import WAFFE
from angriffe import Fig, eul, nach
from mehr import anlegen
AX = np.load('/home/claude/fig/koerper_eu.npz')['A_schwert']; NEU = ('sturm', 'sturm_b', 'vorgehen'); TAU = 2 * np.pi
ARM = lambda F, S: [j for j in range(F.n) if F.unter(j, F.ix[S + 'Shoulder'])]
SCHILD = ((.34, -.22, -.91), (-.50, -.86, .06))
A = {   # Oberarm, Unterarm, Waffe rechts
 'speer': dict(sturm=((-.30, .52, -.80), (-.10, -.98, .02), (.05, -1, .03)), sturm_b=((-.66, .16, .73), (.06, -.38, .92), (.05, -.96, -.22)), vorgehen=((-.32, .40, -.86), (-.08, -.95, .22), (.05, -1, .06))),
 'schwert': dict(sturm=((-.42, .72, -.55), (-.10, -.80, -.10), (.06, -.96, .26)), sturm_b=((-.74, .20, .64), (-.02, .06, 1), (.10, .30, .95)), vorgehen=((-.40, .34, -.85), (-.10, -.92, .36), (.08, -.90, .42)))}
for p in sorted(glob.glob(sys.argv[1] + '/b2_*.json')):
    art = os.path.basename(p)[3:-5]
    if art in ('pferd', 'elefant', 'kamel', 'geschuetz') or art.startswith('r_'): continue
    F = Fig(json.load(open(p)))
    alt = [c for c in F.d['clips'] if c['n'] in NEU]
    if alt: h0 = min(c['row'] for c in alt); assert all(c['n'] in NEU for c in F.d['clips'] if c['row'] >= h0); F.q = F.q[:h0].copy(); F.hip = F.hip[:h0].copy(); F.d['clips'] = [c for c in F.d['clips'] if c['n'] not in NEU]; F.d['h'] = h0; F.cl = {c['n']: c for c in F.d['clips']}
    sp = art in ('speer', 'wurf'); nah = art in ('schwert', 'lang', 'schleuder'); ax = WAFFE if sp else AX
    if art == 'sarissa': quelle = dict(sturm='sarissa_bereit', sturm_b='sarissa_bereit', vorgehen='sarissa_bereit')
    elif art == 'muskete': quelle = dict(sturm='kampf_bereit', sturm_b='kampf_bereit', vorgehen='kampf_bereit')
    elif not (sp or nah): continue
    for name in NEU:
        lauf = name != 'vorgehen'; c0 = F.cl['laufen' if lauf else 'gehen']; n = c0['len']; c = anlegen(F, name, n, True)
        if c0.get('speed'): c['speed'] = c0['speed']
        for f in range(n):
            t = f / n * TAU; G, h = F.mats(c0['row'] + f); hub = np.sin(2 * t + .6); s = np.sin(t)
            neig = (25 if lauf else 15) + 1.5 * hub; gier = (-10 if name == 'sturm' else -16) + 3.5 * s
            # vorhandene Neigung des Laufclips stehen lassen, Kopf bleibt oben
            F.dreh(G, 'LowerBack', eul(gier * .4, neig * .45)); F.dreh(G, 'Spine', eul(gier * .3, neig * .30)); F.dreh(G, 'Spine1', eul(gier * .3, neig * .25)); F.dreh(G, 'Neck', eul(-gier * .7, -neig * .55)); F.dreh(G, 'Head', eul(-gier * .25, -neig * .25))
            if sp or nah:
                o, u, w = [np.array(v, float) for v in A['speer' if sp else 'schwert'][name]]; a = .055 if lauf else .03
                o = o + [0, a * s, a * hub * .6]; u = u + [0, 0, a * hub]; w = w + [a * .5 * s, 0, a * .5 * hub]
                F.richte(G, 'RightArm', 'RightForeArm', o); F.richte(G, 'RightForeArm', 'RightHand', u); F.dreh(G, 'RightHand', nach(G[F.ix['RightHand']] @ ax, w))
                lo, lu = [np.array(v, float) for v in SCHILD]
                if not lauf: lo, lu = np.array((.36, -.30, -.88)), np.array((-.50, -.85, .14))
                F.richte(G, 'LeftArm', 'LeftForeArm', lo + [a * s, 0, a * hub]); Q0 = G[F.ix['LeftForeArm']].copy(); F.richte(G, 'LeftForeArm', 'LeftHand', lu + [a * .5 * s, 0, a * .6 * hub])
            else:   # zweihändig: Haltung aus dem Kampfclip starr am Brustkorb übernehmen
                P, _ = F.mats(F.cl[quelle[name]]['row']); b = F.ix['Spine1']; R = eul(2.5 * s + (6 if name == 'sturm_b' else 0), 2 * hub - (5 if name == 'sturm_b' else 0)) @ G[b] @ P[b].T
                R = eul(gier * -.6, -neig * .5) @ R   # Waffe bleibt waagerecht zum Feind, auch wenn der Rumpf sich beugt
                for S in ('Left', 'Right'):
                    for j in ARM(F, S): G[j] = R @ P[j]
            F.q[c['row'] + f] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + f] = h - [0, 0, .015 if lauf else .02]
    F.sichere(p); print(art, F.d['h'], [c['n'] for c in F.d['clips']][-3:])
