"""Zweite Bewegungslage für Pferd und Elefant (24.12.): Regungen im Stand, Ausschlagen, andere Hand im Galopp, Tod zur anderen Seite.
Hängt Clips an b2_pferd.json und b2_elefant.json an (erneuter Lauf ersetzt sie). Aufruf:  python3 tiere2.py ../../proto/figuren"""
import sys, json, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig
from mehr import anlegen
NEU = ('scharren', 'kopfwerfen', 'umsehen', 'senken', 'taenzeln', 'ausschlagen', 'treffer2', 'sterben2', 'galopp2', 'ansturm2', 'steigen2', 'ohren', 'staub', 'schaukeln', 'kopfstoss')
D = lambda x=0, y=0, z=0: Ro.from_euler('xyz', [x, y, z], degrees=True).as_matrix()   # x +: Kopf runter / Bein nach hinten, z: seitlich
def kuerze(F):
    alt = [c for c in F.d['clips'] if c['n'] in NEU]
    if alt: h = min(c['row'] for c in alt); F.q = F.q[:h].copy(); F.hip = F.hip[:h].copy(); F.d['clips'] = [c for c in F.d['clips'] if c['n'] not in NEU]; F.d['h'] = h
    F.cl = {c['n']: c for c in F.d['clips']}
def spiegel(F, alt, neu):   # links und rechts vertauscht
    a = F.cl[alt]; c = anlegen(F, neu, a['len'], a['loop'])
    if 'speed' in a: c['speed'] = a['speed']
    tausch = [F.ix[{'hl': 'hr', 'hr': 'hl', 'vl': 'vr', 'vr': 'vl'}[n[3:5]].join([n[:3], n[5:]])] if n[3:5] in ('hl', 'vl', 'hr', 'vr') else F.ix[n[:-2] + ('_r' if n[-1] == 'l' else '_l')] if n[-2:] in ('_l', '_r') else F.ix[n] for n in F.nm]
    q = F.q[a['row']:a['row'] + a['len']][:, tausch].copy(); q[..., 1] *= -1; q[..., 2] *= -1; h = F.hip[a['row']:a['row'] + a['len']].copy(); h[:, 0] *= -1
    F.q[c['row']:c['row'] + a['len']] = q; F.hip[c['row']:c['row'] + a['len']] = h
def haltung(F, f, dr={}, tief=0., vor=0., fuss={}):   # dr: Knochen -> Drehung samt Kindern; Füße bleiben am Boden, außer fuss: Versatz oder None (frei)
    P = F.nm[0][:3]; HF = P + '%s_' + ('huf' if P == 'pf_' else 'fuss'); G, h = F.mats(f); X0 = F.welt(G, h); G0 = [g.copy() for g in G]; h = h + np.array([0, -vor, -tief])
    for b in sorted(dr, key=lambda b: F.ix[P + b]): F.dreh(G, P + b, D(*dr[b]))
    for s in ('hl', 'hr', 'vl', 'vr'):
        v = fuss.get(s, (0, 0, 0))
        if v is None: continue
        k = F.ix[HF % s]; F.ik(G, h, P + s + '_ober', P + s + '_unter', HF % s, X0[k] + np.array([v[0], -v[1], v[2]]), (0, 1, 0) if s[0] == 'h' else (0, -1, 0)); G[k] = (D(35 * min(1, v[2] / .2)) if v[2] > .02 else np.eye(3)) @ G0[k]
    return G, h
def spiel(F, name, n, keys, loop=False): anlegen(F, name, n, loop); F.schreibe(name, [(t, p, w) for t, p, w in keys])
def pferd(F):
    f = F.cl['stehen']['row']; b = F.mats(f); H = lambda **k: haltung(F, f, **k)
    kopf = lambda a, c, z=0, zk=0, sw=0: {'hals1': (a, 0, z), 'hals2': (a * .45, 0, z * .6), 'kopf': (c, 0, zk), 'schweif': (8 if sw else 0, 0, sw)}
    # Scharren mit dem Vorderhuf, Kopf gesenkt
    hoch = lambda: H(dr=kopf(16, -10, 4), tief=.01, fuss={'vl': (0, .16, .26)}); vorn = lambda: H(dr=kopf(20, -10, 4), tief=.02, fuss={'vl': (0, .34, .04)}); hint = lambda: H(dr=kopf(22, -8, 4), tief=.02, fuss={'vl': (0, -.14, .02)})
    spiel(F, 'scharren', 96, [(0, b, 0), (.14, hoch(), 'weich'), (.24, vorn(), 'weich'), (.36, hint(), 'schnell'), (.46, hoch(), 'weich'), (.56, vorn(), 'weich'), (.68, hint(), 'schnell'), (.80, H(dr=kopf(10, -4, 2, 0, 20), fuss={'vl': (0, .06, .12)}), 'weich'), (1, b, 'weich')])
    # Kopf werfen, Mähne schütteln
    spiel(F, 'kopfwerfen', 66, [(0, b, 0), (.14, H(dr=kopf(14, 10)), 'weich'), (.28, H(dr=kopf(-20, -24, 6), tief=-.01), 'schnell'), (.44, H(dr=kopf(12, 14, -4, 0, -22)), 'weich'), (.56, H(dr=kopf(-14, -20, -8)), 'schnell'), (.70, H(dr=kopf(8, 4, 8, 12, 24)), 'weich'), (.80, H(dr=kopf(4, 2, -8, -12, -10)), 'schnell'), (1, b, 'weich')])
    spiel(F, 'umsehen', 120, [(0, b, 0), (.18, H(dr=kopf(-6, -4, 24, 20, 14)), 'weich'), (.40, H(dr=kopf(-8, -4, 27, 24, -12)), 'weich'), (.62, H(dr=kopf(-2, 0, -22, -18, 16)), 'weich'), (.80, H(dr=kopf(-4, 0, -24, -20, -8)), 'weich'), (1, b, 'weich')])
    spiel(F, 'senken', 150, [(0, b, 0), (.22, H(dr=kopf(46, -22), tief=.02, fuss={'vr': (0, .12, 0)}), 'weich'), (.40, H(dr=kopf(52, -26, 6, 4, 26), tief=.03, fuss={'vr': (0, .12, 0)}), 'weich'), (.55, H(dr=kopf(48, -18, -6, -4, -20), tief=.02, fuss={'vr': (0, .12, 0)}), 'weich'), (.72, H(dr=kopf(50, -26, 0, 0, 12), tief=.03, fuss={'vr': (0, .12, 0)}), 'weich'), (1, b, 'weich')])
    # Tänzeln auf der Stelle, Hals gewölbt
    t1 = H(dr=kopf(-10, 26, 3, 0, 10), tief=.0, fuss={'vl': (0, .06, .20), 'hr': (0, .04, .13)}); t2 = H(dr=kopf(-10, 26, -3, 0, -10), tief=.0, fuss={'vr': (0, .06, .20), 'hl': (0, .04, .13)}); m = H(dr=kopf(-7, 24), tief=.03)
    spiel(F, 'taenzeln', 48, [(0, m, 0), (.25, t1, 'weich'), (.5, m, 'weich'), (.75, t2, 'weich'), (1, m, 'weich')], True)
    # Ausschlagen: Vorhand steht, Hinterhand fliegt nach hinten
    zu = H(dr={'becken': (16, 0, 0), **kopf(20, -6)}, tief=-.20, fuss={'hl': (0, .30, .42), 'hr': (0, .26, .40)}); aus = H(dr={'becken': (22, 0, 0), **kopf(24, -8, 0, 0, 0)}, tief=-.26, fuss={'hl': (0, -.95, .92), 'hr': (0, -.90, .80)})
    spiel(F, 'ausschlagen', 42, [(0, b, 0), (.20, H(dr=kopf(18, 0), tief=.06), 'weich'), (.40, zu, 'schnell'), (.54, aus, 'schnell'), (.66, zu, 'weich'), (.84, H(dr=kopf(8, 0), tief=.05), 'weich'), (1, b, 'weich')])
    spiel(F, 'treffer2', 24, [(0, b, 0), (.28, H(dr={'becken': (0, 4, 8), **kopf(-22, -18, 22, 10, 26)}, tief=.10, fuss={'hl': (.06, -.10, 0)}), 'schnell'), (.55, H(dr={'becken': (0, 2, 5), **kopf(-10, -8, 14, 6, -14)}, tief=.06), 'weich'), (1, b, 'weich')])
    for a in ('sterben', 'galopp', 'ansturm', 'steigen'): spiegel(F, a, a + '2')
def elefant(F):
    f = F.cl['stehen']['row']; b = F.mats(f); H = lambda **k: haltung(F, f, **k)
    k = lambda a=0, z=0, ohr=0, r=(0, 0, 0), rz=0, sw=0: {'kopf': (a, 0, z), 'ohr_l': (0, 0, ohr), 'ohr_r': (0, 0, -ohr), 'ruessel1': (r[0], 0, rz), 'ruessel2': (r[1], 0, rz), 'ruessel3': (r[2], 0, rz), 'schwanz': (0, sw, 0)}
    K = [(0, b, 0)]
    for i in range(6): K.append(((i + 1) / 7, H(dr=k(-4, 2 * (-1) ** i, 34 if i % 2 == 0 else -4, (0, 0, 0), 4 * (-1) ** i, 12 * (-1) ** i)), 'weich'))
    spiel(F, 'ohren', 110, K + [(1, b, 'weich')])
    spiel(F, 'staub', 130, [(0, b, 0), (.20, H(dr=k(8, 0, 4, (10, 10, 24))), 'weich'), (.34, H(dr=k(10, 6, 6, (6, 20, 50))), 'weich'), (.52, H(dr=k(-10, 0, 26, (-46, -56, -50), 6)), 'schnell'), (.62, H(dr=k(-14, -4, 30, (-56, -66, -64), -6)), 'weich'), (.78, H(dr=k(-2, 0, 4, (-10, -10, -6))), 'weich'), (1, b, 'weich')])
    spiel(F, 'umsehen', 140, [(0, b, 0), (.22, H(dr=k(-3, 22, 16, (0, 0, 0), 10)), 'weich'), (.42, H(dr=k(-5, 24, 26, (-10, -8, 0), 12, 10)), 'weich'), (.64, H(dr=k(-2, -22, 14, (0, 0, 0), -10)), 'weich'), (.80, H(dr=k(-4, -24, 24, (-8, -8, 0), -12, -10)), 'weich'), (1, b, 'weich')])
    s1 = H(dr={'becken': (0, 3, 0), **k(2, 10, 8, (0, 0, 0), 14, 14)}, fuss={'vr': (0, .04, .10)}); s2 = H(dr={'becken': (0, -3, 0), **k(2, -10, 8, (0, 0, 0), -14, -14)}, fuss={'vl': (0, .04, .10)})
    spiel(F, 'schaukeln', 120, [(0, b, 0), (.2, s1, 'weich'), (.4, s2, 'weich'), (.6, s1, 'weich'), (.8, s2, 'weich'), (1, b, 'weich')])
    spiel(F, 'kopfstoss', 40, [(0, b, 0), (.28, H(dr=k(20, -6, 20, (20, 30, 30)), tief=.06, vor=-.10), 'weich'), (.50, H(dr=k(-24, 10, 34, (-30, -40, -30)), tief=.0, vor=.34), 'schnell'), (.66, H(dr=k(-18, -8, 30, (-24, -30, -20)), tief=.02, vor=.30), 'weich'), (1, b, 'weich')])
    spiel(F, 'treffer2', 26, [(0, b, 0), (.28, H(dr=k(-16, -20, 36, (-26, -30, -20), -14), tief=.08), 'schnell'), (.55, H(dr=k(-8, -10, 20, (-12, -10, -8), -8), tief=.05), 'weich'), (1, b, 'weich')])
    spiegel(F, 'sterben', 'sterben2')
if __name__ == '__main__':
    for n, fn in (('pferd', pferd), ('elefant', elefant)):
        p = f'{sys.argv[1]}/b2_{n}.json'; F = Fig(json.load(open(p))); kuerze(F); v = len(F.cl); fn(F); F.sichere(p); print(n, 'vorher', v, 'nachher', len(F.cl), os.path.getsize(p) // 1024, 'KB')
