"""Pikengriff (28.12.): hintere Hand an der Hüfte, Ellbogen nach hinten unten, vordere Hand 0,7 m davor; der Weg des Stoßes (aus Hüfte und hinterem Bein) bleibt.
Nach tragen.py:  python3 pike2.py ../../proto/figuren [koerper_eu.npz]   (einmal je Datei, Kennzeichen `pike2`)"""
import sys, json, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig, eul
import griff as g
CLIPS = ('gehen_sarissa', 'sarissa_bereit', 'sarissa_stoss', 'vorgehen', 'sturm', 'sturm_b')
WEIT, GIER, NEIG, HINTEN = .62, -2, 12, (-.10, .22, -.13)
FEHL = []
def griff(F, an, c, H):
    ix = F.ix; r, l = ix['RightHand'], ix['LeftHand']; Gs, hs, Xs = [], [], []
    for i in range(c['len']): G, h = F.mats(c['row'] + i); Gs.append(G); hs.append(h); Xs.append(F.welt(G, h))
    # Weg der hinteren Hand gegenüber dem ersten Bild (Stoß und Schritt) bleibt erhalten
    weg = [X[r] - X[ix['Spine1']] for X in Xs]; null = weg[0]
    vor = np.array([max(0., -(w - null)[1]) for w in weg]); vor = vor / vor.max() if vor.max() > .2 else vor * 0   # Stoßprofil 0..1
    for i, (G, h, X) in enumerate(zip(Gs, hs, Xs)):
        if vor[i] > 0:   # Hüfte und hinteres Bein schieben mit, die Füße bleiben stehen
            fuss = {S: (X[ix[S + 'Foot']].copy(), G[ix[S + 'Foot']].copy()) for S in ('Left', 'Right')}; h = h + np.array([0, -.11, -.02]) * vor[i]
            for S, (p, Rf) in fuss.items():
                F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', p, (.12 if S == 'Left' else -.12, -1, .1)); F.dreh(G, S + 'Foot', Rf @ G[ix[S + 'Foot']].T)
            X = F.welt(G, h); F.hip[c['row'] + i] = h
        alt = {a: [G[j].copy() for j in F.nk[a]] for a in ('LeftHand', 'RightHand')}; wd = G[r] @ an; wd /= np.linalg.norm(wd)   # Waffenlage vor der Rumpfdrehung behalten
        for a, k in (('LowerBack', .4), ('Spine', .35), ('Spine1', .25)): F.dreh(G, a, eul(GIER * k, NEIG * k))
        F.dreh(G, 'Neck', eul(-GIER * .5, -NEIG * .6)); F.dreh(G, 'Head', eul(-GIER * .5, -NEIG * .4)); X = F.welt(G, h)
        d = weg[i] - null; br = X[ix['Spine1']]
        for a in ('LeftHand', 'RightHand'):
            for j, m in zip(F.nk[a], alt[a]): G[j] = m
        hinten = br + np.array(HINTEN) + d * np.array([.3, .65, .5]); vorn = hinten + G[r] @ H['Right'].off + wd * WEIT - G[l] @ H['Left'].off   # Griffmitte vorn liegt auf dem Schaft
        for S, ziel, pol in (('Right', hinten, (-.55, 1., -.35)), ('Left', vorn, (1., .1, -.8))):
            F.ik(G, h, S + 'Arm', S + 'ForeArm', S + 'Hand', ziel, pol)
            for j, m in zip(F.nk[S + 'Hand'], alt[S + 'Hand']): G[j] = m
        F.q[c['row'] + i] = Ro.from_matrix(G).as_quat(); X = F.welt(G, h)
        gr = X[r] + G[r] @ H['Right'].off; gl = X[l] + G[l] @ H['Left'].off; v = gl - gr; FEHL.append((np.linalg.norm(v - wd * (v @ wd)), v @ wd))
if __name__ == '__main__':
    D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'griff.json')))
    K = np.load(sys.argv[2] if len(sys.argv) > 2 else '/home/claude/fig/koerper_eu.npz', allow_pickle=True)
    for art in ('pike',):   # Sarissa bleibt: dort hängt der Schild an der vorderen Hand, der Griff aus tragen.py stimmt
        p = f'{sys.argv[1]}/b2_{art}.json'; F = Fig(json.load(open(p)))
        if F.d.get('pike2'): print(art, 'schon fertig'); continue
        F.d['pike2'] = 1; an = np.array(D[art]['an'])
        H = g.Lauf(F, K, art).H
        for n in CLIPS:
            if n in F.cl: griff(F, an, F.cl[n], H)
        F.d['q'] = __import__('base64').b64encode(np.round(F.q.reshape(-1, F.n, 4) * 32767).astype('<i2').tobytes()).decode(); F.d['hip'] = __import__('base64').b64encode(F.hip.astype('<f4').tobytes()).decode(); json.dump(F.d, open(p, 'w'), separators=(',', ':')); print(art, 'fertig; linke Hand neben dem Schaft max %.3f m, Mittel %.3f; Griffweite %.2f..%.2f m' % (max(f[0] for f in FEHL), np.mean([f[0] for f in FEHL]), min(f[1] for f in FEHL), max(f[1] for f in FEHL))); FEHL.clear()
