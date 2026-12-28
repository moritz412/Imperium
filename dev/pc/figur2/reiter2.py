"""Reiterei (28.12.): (1) Galopp/Ansturm: die Hufe in der Luft falten sich nicht mehr zu einem Knäuel unter dem Bauch (Vorderhufe weniger weit zurück, Hinterhufe
weniger weit vor, Stützphase unverändert). (2) `lanze_gesenkt`: die Lanze bleibt im Raum ruhig, weil die Hand das Nicken des Pferdes (Sattelbahn) ausgleicht.
Nach fussfest.py und fallen.py:  python3 reiter2.py ../../proto/figuren   (einmal je Datei, Kennzeichen `r2`; danach ruhe.py)"""
import sys, json, os, numpy as np
from angriffe import Fig, nach
from fussfest import Gang
HIER = os.path.dirname(os.path.abspath(__file__))
def weich(x, grenze, breite=.14): return np.where(x > grenze, grenze + breite * np.tanh((x - grenze) / breite), x)
def hufe(F, c):
    g = Gang(F, c); X = g.X(); aus = []
    for k, b in g.B.items():
        f = F.ix[b['f']]; P = g.punkte(b, X); tief = P[:, :, 2].min(1); luft = np.clip((tief - tief.min() - .05) / .16, 0, 1); ziel = X[:, f].copy()
        neu = ziel.copy()
        if k[0] == 'v': neu[:, 1] = weich(ziel[:, 1], F.J[f][1] + .10)    # Vorderhuf (vorn = -y): nicht weit hinter seinen Platz
        else: neu[:, 1] = -weich(-ziel[:, 1], -(F.J[f][1] - .26))         # Hinterhuf: nicht weit nach vorn unter den Bauch
        neu[:, 2] = weich(ziel[:, 2], .46)
        g.ik(b, ziel + (neu - ziel) * luft[:, None])
    g.schreibe()
def neigung(d, clip):
    """Nickwinkel des Sattels je Bild in Grad (wie sattelBahn im Schlachtkern; + = Nase hoch)"""
    F = Fig(d); c = F.cl[clip]; k = F.ix['pf_ruecken']; o = []
    for i in range(c['len']):
        G, _ = F.mats(c['row'] + i); v = G[k] @ np.array([0, -1., 0]); o.append(np.degrees(np.arctan2(v[2], np.hypot(v[0], v[1]))))
    return np.array(o)
if __name__ == '__main__':
    o = sys.argv[1]; D = json.load(open(os.path.join(HIER, 'griff.json')))
    p = o + '/b2_pferd.json'; F = Fig(json.load(open(p)))
    if not F.d.get('r2'):
        F.d['r2'] = 1
        for n in ('galopp', 'galopp2', 'ansturm', 'ansturm2'): hufe(F, F.cl[n])
        F.sichere(p); print('pferd fertig')
    ne = neigung(json.load(open(p)), 'ansturm')
    for art in ('r_lanze',):
        p = f'{o}/b2_{art}.json'; F = Fig(json.load(open(p)))
        if F.d.get('r2'): print(art, 'schon fertig'); continue
        F.d['r2'] = 1; c = F.cl['lanze_gesenkt']; an = np.array(D[art]['an']); hi = F.ix['RightHand']
        for i in range(c['len']):   # reiterTakt: gleiche Phase wie das Pferd
            x = i / c['len'] * len(ne); j = int(x); nk = ne[j % len(ne)] * (1 - (x - j)) + ne[(j + 1) % len(ne)] * (x - j)
            G, h = F.mats(c['row'] + i); a = G[hi] @ an; s = 1 if a[1] < 0 else -1; a = a * s; flach = np.array([a[0], a[1], 0]) / np.hypot(a[0], a[1]); w = np.radians(7. - .8 * nk)
            F.dreh(G, 'RightHand', nach(a, flach * np.cos(w) + np.array([0, 0, np.sin(w)]))); from scipy.spatial.transform import Rotation as Ro; F.q[c['row'] + i] = Ro.from_matrix(G).as_quat()
        F.sichere(p); print(art, 'fertig')
