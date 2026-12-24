"""Tod des Elefanten neu (24.12.): knickt vorn ein, sinkt hinten nach, rollt schwer auf die Seite; Beine angewinkelt und schlaff statt steif ausgestreckt. Bodenhöhe aus dem echten Netz.
Aufruf nach tiere2.py:  python3 elefant_tod.py ../../proto/figuren [vorschau.png]"""
import sys, json, base64, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig
from mehr import anlegen
D = lambda x=0, y=0, z=0: Ro.from_euler('xyz', [x, y, z], degrees=True).as_matrix(); P = 'el_'
o = sys.argv[1]; p = o + '/b2_elefant.json'; F = Fig(json.load(open(p)))
s = json.load(open(o + '/f2_E_elefant.json'))['stufen'][1]; dec = lambda k, t: np.frombuffer(base64.b64decode(s[k]), t); n = s['n']
V = dec('pos', '<u2').reshape(n, 3) / 65535 * np.array(s['sp']) + np.array(s['lo']); V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); SI = dec('si', 'u1').reshape(n, 4); SW = dec('sw', 'u1').reshape(n, 4) / 255.; SW /= SW.sum(1, keepdims=True)
I4 = np.frombuffer(base64.b64decode(s['idx']), '<u2').reshape(-1, 3)
if SI.max() >= F.n: raise SystemExit('Knochenindex %d' % SI.max())
def netz(G, h): X = F.welt(G, h); G = np.array(G); return sum(SW[:, k, None] * (np.einsum('nij,nj->ni', G[SI[:, k]], V - F.J[SI[:, k]]) + X[SI[:, k]]) for k in range(4))
f0 = F.cl['stehen']['row']; hr = F.mats(f0)[1]
def pose(dr, nick=0, roll=0, schlaff=None, vor=0., seit=0.):
    G, h = F.mats(f0); h = h.copy()
    for b in sorted(dr, key=lambda b: F.ix[P + b]): F.dreh(G, P + b, D(*dr[b]))
    R = D(0, roll) @ D(nick); G = R @ G; h = np.array([seit, h[1] - vor, h[2]])
    for b, w in (schlaff or {}).items(): F.dreh(G, P + b, D(*w))
    h[2] -= netz(G, h)[:, 2].min() + .03; return G, h
k = lambda a=0, z=0, l=0, r=0, t=(0, 0, 0), sw=0: {'kopf': (a, 0, z), 'ohr_l': (0, 0, l), 'ohr_r': (0, 0, -r), 'ruessel1': (t[0], 0, 0), 'ruessel2': (t[1], 0, 0), 'ruessel3': (t[2], 0, 0), 'schwanz': (0, sw, 0)}
def bein(s, a, b, c=0): return {s + '_ober': (a, 0, 0), s + '_unter': (b, 0, 0), s + '_fuss': (c, 0, 0)}
stand = F.mats(f0)
auf = pose({**k(-20, 8, 36, 36, (-40, -50, -40), 14), **bein('vl', -8, 6), **bein('vr', 6, 4)}, -3, 4)
knie = pose({**k(6, -8, 20, 20, (10, 10, 20)), **bein('vl', -38, 112, 30), **bein('vr', -30, 104, 30), **bein('hl', 6, 0), **bein('hr', 10, 0)}, 15, 6, vor=.35)
bauch = pose({**k(-4, -10, 10, 26, (-10, -10, 10)), **bein('vl', -52, 118, 30), **bein('vr', -46, 112, 30), **bein('hl', -58, 100, 0), **bein('hr', -50, 92, 0)}, 3, 12, vor=.55)
def seite(w, u): return pose({**k(6 - 10 * u, 0, 6, 14, (12, 14, 16)), **bein('vl', -34, 42, 14), **bein('vr', -10 - 4 * u, 46, 20), **bein('hl', -22, 30, -8), **bein('hr', -2 - 6 * u, 34, -14)}, 0, w, vor=.55, seit=.55,
    schlaff={'vr_ober': (0, -30 * u, 0), 'vr_unter': (0, -8 * u, 0), 'hr_ober': (0, -26 * u, 0), 'hr_unter': (0, -10 * u, 0), 'ohr_r': (0, 0, 8 * u), 'kopf': (0, 6 * u, 0), 'ruessel2': (0, -6 * u, 0), 'ruessel3': (0, -6 * u, 0), 'schwanz': (0, -20 * u, 0)})
S = 1; kipp, aus = seite(86, .2), seite(84, 1.)
KEYS = [(0, stand, 0), (.14, auf, 'weich'), (.40, knie, 'weich'), (.58, bauch, 'weich'), (.80, kipp, 'schnell'), (.90, aus, 'weich'), (1, aus, 'weich')]
c = F.cl['sterben']; F.schreibe('sterben', KEYS)
for f in range(c['row'], c['row'] + c['len']): G, h = F.mats(f); F.hip[f, 2] -= netz(G, h)[:, 2].min() + .03
from tiere2 import spiegel
a2 = F.cl['sterben2']; c2 = a2['row']; h0 = len(F.q); spiegel(F, 'sterben', 'sterben2'); F.q[c2:c2 + c['len']] = F.q[h0:]; F.hip[c2:c2 + c['len']] = F.hip[h0:]; F.q = F.q[:h0]; F.hip = F.hip[:h0]; F.d['h'] = h0; F.d['clips'].pop(); F.sichere(p)
if len(sys.argv) > 2:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt; from mpl_toolkits.mplot3d.art3d import Poly3DCollection
    fig = plt.figure(figsize=(16, 8))
    for i, (t, az) in enumerate([(.14, 40), (.40, 40), (.58, 40), (.72, 40), (1, 40), (1, -50), (1, -90), (1, 130)]):
        G, h = F.mats(c['row'] + int(round(t * (c['len'] - 1)))); M = netz(G, h); T = M[I4]; N = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9; L = .45 + .5 * np.abs(N @ np.array([.4, -.5, .77]))
        ax = fig.add_subplot(2, 4, i + 1, projection='3d'); ax.add_collection3d(Poly3DCollection(T, facecolors=np.stack([L] * 3, 1))); ax.set(xlim=(-2.2, 2.2), ylim=(-2.8, 1.6), zlim=(0, 4.4), title=str(t)); ax.view_init(18, az); ax.set_box_aspect((1, 1, 1)); ax.set_axis_off()
    plt.tight_layout(); plt.savefig(sys.argv[2], dpi=60)
