"""Pferde, die teilnehmen (29.12.): Kampf- und Standbewegungen für b2_pferd.json (nach pferd_fein.py).
Neu: kampf, kampf2 (nie still), zurueck, draengen, hochwerfen, ruhen (Hinterbein entlastet), schnauben. Vorhandene Clips bekommen Ohren, Maul,
Mähne und Schweif dazu. Erneuter Lauf ersetzt alles:  python3 pferd_kampf.py ../../proto/figuren"""
import sys, json, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig
from mehr import anlegen
from tiere2 import haltung, D

NEU = ('kampf', 'kampf2', 'zurueck', 'draengen', 'hochwerfen', 'ruhen', 'schnauben')
S = lambda x: x * x * (3 - 2 * x)
def welle(t, mitte, breit):
    """weicher Ausschlag um `mitte` (0..1, zyklisch), Breite `breit`"""
    d = np.abs((t - mitte + .5) % 1 - .5); return float(S(np.clip(1 - d / breit, 0, 1)))

def pose(F, f0, kopf=(0, 0, 0, 0, 0), sw=(0, 0), ohr=((0, 0), (0, 0)), maul=0., maehne=(0, 0), becken=(0, 0, 0), brust=(0, 0, 0), tief=0., vor=0., seit=0., fuss={}):
    """kopf: (Hals unten+, Kopf Nase rein+, Hals seitlich, Kopf seitlich, Kopf rollen); sw: (Schweif hoch+, seitlich);
    ohr: je (nach vorn+/angelegt-, gedreht); maul: Grad offen; maehne: (aufstellen, nach hinten)"""
    h1, k, z, zk, roll = kopf
    dr = {'becken': becken, 'brust': brust, 'hals1': (h1, 0, z), 'hals2': (h1 * .45, 0, z * .6), 'kopf': (k, roll, zk), 'schweif': (sw[0], 0, sw[1])}
    G, h = seitlich(F, f0, dr, tief, vor, fuss, seit) if seit else haltung(F, f0, dr, tief, vor, fuss)
    kopfG = G[F.ix['pf_kopf']]
    for s, (vz, dreh) in zip('lr', ohr): F.dreh(G, 'pf_ohr_' + s, kopfG @ Ro.from_euler('zx', [dreh, vz], degrees=True).as_matrix() @ kopfG.T)
    F.dreh(G, 'pf_kiefer', kopfG @ D(maul * 1.4) @ kopfG.T)
    F.dreh(G, 'pf_maehne', Ro.from_euler('xy', [maehne[1], -maehne[0]], degrees=True).as_matrix())
    F.dreh(G, 'pf_schweif2', D(sw[0] * .55, 0, sw[1] * .8))
    return G, h

def seitlich(F, f0, dr, tief, vor, fuss, seit):
    """Körper zur Seite schieben, Hufe bleiben stehen"""
    P = 'pf_'; G, h = F.mats(f0); X0 = F.welt(G, h); G0 = [g.copy() for g in G]; h = h + np.array([seit, -vor, -tief])
    for b in sorted(dr, key=lambda b: F.ix[P + b]): F.dreh(G, P + b, D(*dr[b]))
    for s in ('hl', 'hr', 'vl', 'vr'):
        v = fuss.get(s, (0, 0, 0)); k = F.ix[P + s + '_huf']
        F.ik(G, h, P + s + '_ober', P + s + '_unter', P + s + '_huf', X0[k] + np.array([v[0], -v[1], v[2]]), (0, 1, 0) if s[0] == 'h' else (0, -1, 0)); G[k] = (D(35 * min(1, v[2] / .2)) if v[2] > .02 else np.eye(3)) @ G0[k]
    return G, h

def clip(F, name, n, fn, loop):
    c = anlegen(F, name, n, loop)
    for i in range(n):
        t = i / n if loop else i / (n - 1); G, h = fn(t)
        F.q[c['row'] + i] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + i] = h
    return c

def pferd(F):
    f = F.cl['stehen']['row']; sin = lambda t, k=1, p=0: float(np.sin(2 * np.pi * (k * t + p)))
    def heben(t, mitte, breit, hoch, vor=0.): w = welle(t, mitte, breit); return (0, vor * w, hoch * w)
    def kampf(t):   # unruhig auf der Stelle: stampft, Hals gewölbt gegen den Zügel, wirft einmal den Kopf, Schweif schlägt
        w = welle(t, .62, .13); beiss = welle(t, .30, .09)
        return pose(F, f, kopf=(-9 + 5 * sin(t, 2) - 16 * w + 9 * beiss, 27 + 7 * sin(t, 2, .2) - 46 * w, 9 * sin(t, 1, .1), 7 * sin(t, 2, .4), 6 * sin(t, 3)),
                    sw=(10 + 22 * welle(t, .5, .2), 30 * sin(t, 2) * (welle(t, .2, .25) + welle(t, .75, .25))), ohr=((-52 + 14 * sin(t, 2), 6), (-48 - 14 * sin(t, 3), -6)),
                    maul=13 * beiss + 15 * w, maehne=(14 * w + 4, 6 * sin(t, 2)), becken=(3 + 2 * sin(t, 2, .3), 0, 3 * sin(t)), brust=(0, 2 * sin(t, 1, .25), 0), tief=.035 - .015 * sin(t, 4),
                    vor=.05 * sin(t), seit=.035 * sin(t, 1, .25), fuss={'vl': heben(t, .14, .11, .27, .10), 'vr': heben(t, .47, .10, .17, -.05), 'hl': heben(t, .80, .12, .11, .14), 'hr': heben(t, .33, .12, .09, -.16)})
    def kampf2(t):   # Hinterhand untergesetzt, federt vorn hoch, Kopf hoch mit offenem Maul
        auf = welle(t, .40, .22); w = welle(t, .80, .14)
        return pose(F, f, kopf=(-14 - 8 * auf + 24 * w, 30 - 30 * auf + 8 * w, -11 * sin(t, 1, .3), -8 * sin(t, 1, .2), -8 * sin(t, 2)),
                    sw=(16 + 14 * auf, 26 * sin(t, 3) * welle(t, .7, .3)), ohr=((-55, 10), (-55 + 30 * w, -10)), maul=18 * auf + 4, maehne=(8 + 16 * auf, 5 * sin(t, 3)),
                    becken=(5 + 9 * auf, 0, -4 * sin(t)), brust=(-8 * auf, 0, 0), tief=.04 + .11 * auf, vor=-.07 * auf,
                    fuss={'vl': (0, .10 * auf, .34 * auf + .10 * welle(t, .78, .1)), 'vr': (0, .04 * auf, .22 * welle(t, .46, .2)), 'hl': (0, .18 * auf, 0) if t < .62 else heben(t, .72, .1, .10, .18 * auf), 'hr': (0, .14 * auf, .10 * welle(t, .12, .1))})
    def einmal(keys):
        """keys: (t, dict) – Haltungen weich überblendet, Anfang und Ende = kampf bei t=0"""
        def fn(t):
            for (ta, a), (tb, b) in zip(keys[:-1], keys[1:]):
                if t <= tb: break
            u = S(np.clip((t - ta) / max(tb - ta, 1e-6), 0, 1)); Ga, ha = pose(F, f, **a); Gb, hb = pose(F, f, **b)
            A, B = Ro.from_matrix(Ga), Ro.from_matrix(Gb)
            return (A * Ro.from_rotvec((A.inv() * B).as_rotvec() * u)).as_matrix(), ha * (1 - u) + hb * u
        return fn
    an = dict(kopf=(-7, 22, 0, 0, 0), ohr=((-45, 5), (-45, -5)), tief=.03, sw=(10, 0))
    zurueck = einmal([(0, an), (.22, dict(kopf=(-18, 44, 6, 4, 0), ohr=((-55, 8), (-55, -8)), maul=12, becken=(12, 0, 0), tief=.13, vor=-.14, sw=(24, 14), fuss={'vl': (0, -.16, .14), 'hr': (0, .20, 0)})),
                      (.45, dict(kopf=(-16, 40, -6, -5, 0), ohr=((-55, 8), (-55, -8)), maul=8, becken=(14, 0, 0), tief=.16, vor=-.20, sw=(18, -18), fuss={'vl': (0, -.22, 0), 'vr': (0, -.16, .16), 'hl': (0, .18, .06), 'hr': (0, .20, 0)})),
                      (.70, dict(kopf=(-2, 8, 0, 0, 0), ohr=((-30, 0), (-40, 0)), becken=(6, 0, 0), tief=.07, vor=-.06, sw=(12, 10), fuss={'vr': (0, -.04, .10), 'hl': (0, .06, .06)})), (1, an)])
    drk = dict(kopf=(14, 18, 24, 16, -10), ohr=((-60, 12), (-60, -12)), maul=14, becken=(2, -4, -9), brust=(0, 5, 6), tief=.07, vor=.14, seit=.17, sw=(14, -32), maehne=(10, -8))
    draengen = einmal([(0, an), (.20, dict(kopf=(0, 26, -14, -10, 6), ohr=((-50, 0), (-50, 0)), becken=(4, 4, 6), tief=.08, seit=-.07, sw=(12, 22))), (.45, drk),
                       (.68, dict(drk, maul=4, sw=(10, 26), seit=.13, fuss={'vl': (0, .10, .12)})), (1, an)])
    hochwerfen = einmal([(0, an), (.18, dict(kopf=(16, 26, -5, 0, 0), ohr=((-40, 0), (-40, 0)), tief=.05)),
                         (.40, dict(kopf=(-30, -34, 10, 12, 16), ohr=((-60, 10), (-60, -10)), maul=20, maehne=(24, 12), becken=(6, 0, 0), tief=.06, sw=(34, 24), fuss={'vr': (0, .08, .22)})),
                         (.58, dict(kopf=(-12, -6, -12, -14, -18), ohr=((-52, 0), (-52, 0)), maul=10, maehne=(16, -14), tief=.04, sw=(16, -30))),
                         (.76, dict(kopf=(6, 34, 6, 4, 8), ohr=((-30, 0), (-30, 0)), maehne=(6, 6), tief=.05, sw=(8, 16))), (1, an)])
    def ruhen(t):   # ein Hinterbein entlastet (Spitze auf, Kruppe schief), Ohren drehen einzeln, träger Schweifschlag
        ent = welle(t, .5, .46); pendel = sin(t)
        return pose(F, f, kopf=(10 + 6 * sin(t, 1, .15), 4 + 3 * sin(t, 2), 4 * sin(t), 5 * sin(t, 1, .2), 0), sw=(2, 24 * sin(t, 4) * welle(t, .66, .16)),
                    ohr=((12 - 50 * welle(t, .22, .1), 34 * welle(t, .25, .16) - 8), (-6 + 18 * welle(t, .55, .1), -38 * welle(t, .7, .14) + 6)),
                    becken=(0, 3 + 3.5 * ent, 0), tief=.012 + .022 * ent, seit=-.02 - .025 * ent + .006 * pendel, fuss={'hl': (0, .05 * ent, .035 * ent)})
    def schnauben(t):   # Hals runter, schnaubt, schüttelt den Kopf
        ru = welle(t, .5, .46); sch = welle(t, .58, .24); r = float(np.sin(2 * np.pi * 6 * t))
        return pose(F, f, kopf=(30 * ru, -10 * ru, 9 * sch * r, 10 * sch * r, 22 * sch * r), ohr=((-30 * sch, 20 * sch * r), (-30 * sch, 20 * sch * r)), maul=9 * welle(t, .34, .1),
                    maehne=(20 * sch * abs(r), 14 * sch * r), sw=(0, 10 * sch * r), tief=.015 * ru)
    clip(F, 'kampf', 96, kampf, True); clip(F, 'kampf2', 80, kampf2, True)
    for name, fn, n in (('zurueck', zurueck, 44), ('draengen', draengen, 40), ('hochwerfen', hochwerfen, 38), ('schnauben', schnauben, 48)): clip(F, name, n, fn, False)
    clip(F, 'ruhen', 180, ruhen, True)

def zusatz(F, c):
    """Ohren, Maul, Mähne, Schweif für die vorhandenen Clips (Körper und Beine bleiben)"""
    n = c['len']; art = c['n'].rstrip('2')
    for i in range(n):
        t = i / n; s = lambda k, p=0: float(np.sin(2 * np.pi * (k * t + p))); h = welle(t, .5, .45)
        ohr = ((0, 0), (0, 0)); maul = 0.; mae = (0, 0); sch2 = (0, 0)
        if art in ('ansturm', 'galopp'):
            st = 1. if art == 'ansturm' else .55
            ohr = ((-58 * st - 6 * s(1), 8), (-58 * st - 6 * s(1, .3), -8)); maul = (10 + 6 * s(1, .2)) * st; mae = ((26 + 12 * s(2)) * st, (12 + 6 * s(1, .4)) * st); sch2 = (20 * st + 10 * s(1, .5), 6 * s(1))
        elif art in ('trab', 'schritt'):
            ohr = ((-8 + 6 * s(1), 10 * s(1, .2)), (-8 - 6 * s(1), -10 * s(1, .7))); mae = (4 + 3 * s(2), 3 * s(2, .2)) if art == 'trab' else (0, 2 * s(2)); sch2 = (0, 7 * s(1, .2))
        elif art in ('steigen', 'ausschlagen', 'treffer', 'sterben'):
            ohr = ((-55 * min(1, h * 2), 10), (-55 * min(1, h * 2), -10)); maul = 20 * h; mae = (20 * h, 8 * s(3) * h); sch2 = (18 * h, 16 * s(2) * h)
        elif art == 'taenzeln':
            ohr = ((-35 + 20 * s(1), 8), (-35 - 20 * s(1, .2), -8)); maul = 8 * max(0, s(2)); mae = (6 + 5 * s(2), 4 * s(2, .3)); sch2 = (10, 22 * s(2))
        else:   # stehen, umsehen, scharren, kopfwerfen, senken: Ohren wandern einzeln
            ohr = ((-28 * welle(t, .3, .14) + 8, 36 * welle(t, .2, .2)), (8 - 30 * welle(t, .72, .12), -40 * welle(t, .6, .2))); sch2 = (0, 14 * s(3) * welle(t, .8, .16))
            if art == 'kopfwerfen': maul = 14 * welle(t, .3, .12); mae = (22 * welle(t, .4, .3), 12 * s(4) * h); ohr = ((-35 * h, 12), (-35 * h, -12))
        G, _ = F.mats(c['row'] + i); K = G[F.ix['pf_kopf']]; G = G.copy()
        for b, el in (('pf_ohr_l', ohr[0]), ('pf_ohr_r', ohr[1])): G[F.ix[b]] = K @ Ro.from_euler('zx', [el[1], el[0]], degrees=True).as_matrix()
        G[F.ix['pf_kiefer']] = K @ D(maul * 1.4)
        G[F.ix['pf_maehne']] = Ro.from_euler('xy', [mae[1], -mae[0]], degrees=True).as_matrix() @ G[F.ix['pf_hals2']]
        G[F.ix['pf_schweif2']] = D(sch2[0], 0, sch2[1]) @ G[F.ix['pf_schweif']]
        F.q[c['row'] + i] = Ro.from_matrix(G).as_quat()

if __name__ == '__main__':
    p = sys.argv[1] + '/b2_pferd.json'; F = Fig(json.load(open(p)))
    alt = [c for c in F.d['clips'] if c['n'] in NEU]
    if alt: h = min(c['row'] for c in alt); F.q = F.q[:h].copy(); F.hip = F.hip[:h].copy(); F.d['clips'] = [c for c in F.d['clips'] if c['n'] not in NEU]; F.d['h'] = h
    F.cl = {c['n']: c for c in F.d['clips']}
    for c in list(F.d['clips']): zusatz(F, c)
    pferd(F); F.d['h'] = len(F.q); F.sichere(p); print('Zeilen', F.d['h'], 'Clips', len(F.d['clips']))
