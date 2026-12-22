"""Bewegungen für Musketenträger (22.12.): aus b2_armbrust.json wird b2_muskete.json – tragen, marschieren, fällen, anlegen und feuern, Bajonettstoß.
Die Muskete hängt starr an der rechten Hand (kits.muskete), die linke Hand greift per IK an den Schaft. Aufruf: python3 muskete.py ../../proto/figuren <koerper_eu.npz>"""
import sys, json, numpy as np
from angriffe import Fig, eul, N_, rahmen
from scipy.spatial.transform import Rotation as Ro
import figur, teile as T
O, K = sys.argv[1:3]; F = Fig(json.load(open(O + '/b2_armbrust.json'))); fg = figur.Figur(K.rsplit('/', 1)[0], 'schwert', 'leer', 'eu')
q = np.array([-.86, .48, .16]); AX = N_(np.cross([-.12, -.49, .86], q)); AX = AX if AX @ T.WAFFE > 0 else -AX; UP = N_([-.12, -.49, .86]); GR = np.asarray(fg.Gr[0], 'f8'); ix = F.ix
def mus(f, grip, d, up, links=.42, rumpf=(0, 0, 0), vor=0., tief=0., frei=True, an='Spine1', ell=(-.5, .55, -.65), lell=(.35, .1, -.9), huefte=0.):
    G, h = F.haltung(f, rumpf, vor, tief, reiter=frei, huefte=huefte); X = F.welt(G, h); d = N_(d); R = rahmen(d, up) @ rahmen(AX, UP).T
    z = X[ix[an]] + np.asarray(grip); F.ik(G, h, 'RightArm', 'RightForeArm', 'RightHand', z - R @ (GR - F.J[ix['RightHand']]), ell); H = R @ G[ix['RightHand']].T; F.dreh(G, 'RightHand', H)
    if links:
        X = F.welt(G, h); g = X[ix['RightHand']] + R @ (GR - F.J[ix['RightHand']]); o = N_(np.asarray(up) - d * (np.asarray(up) @ d)); s = N_(np.cross(d, o)); ziel = g + d * links - o * .055 - s * .0
        F.ik(G, h, 'LeftArm', 'LeftForeArm', 'LeftHand', ziel - N_(ziel - X[ix['LeftArm']]) * .055, lell); X = F.welt(G, h)
        i, k = ix['LeftHand'], ix['LeftFingerBase']; F.dreh(G, 'LeftHand', __import__('angriffe').nach(G[i] @ (F.J[k] - F.J[i]), ziel - X[i] + o * .02 - s * .05))
    return G, h
def schleife(name, **k):
    c = F.cl[name]
    for i in range(c['len']): G, h = mus(c['row'] + i, **k); F.q[c['row'] + i] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + i] = h
TRAG = dict(grip=(-.265, -.10, -.33), d=(.05, .10, 1), up=(-.25, -1, 0), links=0, ell=(-.35, .9, -.2)); PORT = dict(grip=(-.20, -.24, -.20), d=(.52, -.16, .84), up=(-.4, -.9, .1), links=.40); FAELL = dict(grip=(-.17, -.20, -.24), d=(.20, -.95, .20), up=(-.1, .1, 1), links=.46)
LINKS = lambda f: None
b0 = F.mats(F.cl['kampf_bereit']['row'])
for n in ('stehen', 'stehen_b', 'gehen', 'gehen_b'):   # linker Arm hängt locker
    c = F.cl[n]
    for i in range(c['len']):
        f = c['row'] + i; G, h = F.mats(f); t = i / c['len'] * 2 * np.pi; s = (.30 if n.startswith('gehen') else .015) * np.sin(t); F.richte(G, 'LeftArm', 'LeftForeArm', (.16, .06 + s, -.98)); F.richte(G, 'LeftForeArm', 'LeftHand', (.05, -.22 + s, -.96)); F.richte(G, 'LeftHand', 'LeftFingerBase', (.0, -.15, -.98)); F.q[f] = Ro.from_matrix(G).as_quat()
    schleife(n, **TRAG)
for n in ('laufen', 'laufen_b', 'fliehen', 'nachsetzen'): schleife(n, **PORT)
for n in ('stehen_bereit', 'kampf_bereit', 'schild_hoch', 'parade', 'abwehr_schild', 'ausweichen'): schleife(n, **FAELL)
f0 = F.cl['stehen_bereit']['row']; b = F.mats(f0)
AN = dict(grip=(.055, -.285, .06), an='RightArm', up=(-.05, .05, 1), links=.42, frei=False, huefte=-10, ell=(-.8, .2, -.35))
an = mus(f0, d=(.10, -1, .02), rumpf=(-26, 3, 0), vor=.05, tief=.02, **AN); ru = mus(f0, d=(.10, -1, .16), rumpf=(-32, -5, 0), vor=-.01, tief=.02, **AN)
F.schreibe('bogen', [(0, b, 0), (.30, an, 'weich'), (.71, an, 'weich'), (.76, ru, 'schnell'), (.86, an, 'weich'), (1, b, 'weich')])
k0 = F.cl['kampf_bereit']['row']; kb = F.mats(k0)
def stoss(name, hoch, seit, vor):
    w = mus(k0, grip=(-.20, .02, -.20 + hoch * .3), d=(.16 + seit, -1, .08 + hoch), up=(0, .1, 1), links=.46, rumpf=(-22, 2, 0), vor=-.05, tief=.04, frei=False); s = mus(k0, grip=(-.10 + seit * .3, -.40, -.13 + hoch * .5), d=(.08 + seit, -1, .06 + hoch), up=(0, .1, 1), links=.36, rumpf=(16, 13, 0), vor=vor, tief=.08, frei=False)
    F.schreibe(name, [(0, kb, 0), (.28, w, 'weich'), (.50, s, 'schnell'), (.62, s, 'weich'), (1, kb, 'weich')])
stoss('schlag_a', 0, 0, .30); stoss('schlag_a_b', .06, 0, .20); stoss('schlag_b', .16, .04, .24); stoss('schlag_b_b', .10, -.08, .18); stoss('schlag_c', -.10, .10, .26); stoss('stoss_speer', .02, 0, .30)
F.d['art'] = 'muskete'; F.sichere(O + '/b2_muskete.json'); print('muskete fertig')
