"""Schild und Klinge im Vorgehen/Sturm (28.12.): Schildoberkante unter die Augen und etwas nach links (Gesicht bleibt erkennbar), Schwert vorn rechts neben dem
Schild mit der Spitze zum Feind. Nach tragen.py:  python3 schild2.py ../../proto/figuren   (einmal je Datei, Kennzeichen `schild2`)"""
import sys, json, base64, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig, nach
CLIPS = ('vorgehen', 'sturm', 'sturm_b')
TIEF = dict(schwert=.11, lang=.11, speer=.09, wurf=.06, schleuder=.06)
if __name__ == '__main__':
    D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'griff.json')))
    for art, tief in TIEF.items():
        p = f'{sys.argv[1]}/b2_{art}.json'; F = Fig(json.load(open(p))); ix = F.ix
        if F.d.get('schild2'): print(art, 'schon fertig'); continue
        F.d['schild2'] = 1; an = np.array(D[art]['an'])
        for n in CLIPS:
            c = F.cl[n]
            for i in range(c['len']):
                G, h = F.mats(c['row'] + i); X = F.welt(G, h)
                alt = [G[j].copy() for j in F.nk['LeftHand']]; F.ik(G, h, 'LeftArm', 'LeftForeArm', 'LeftHand', X[ix['LeftHand']] + [.06, 0, -tief], (.9, .2, -.6))
                for j, m in zip(F.nk['LeftHand'], alt): G[j] = m
                if art in ('schwert', 'lang'):
                    br = X[ix['Spine1']]; w = 2 * np.pi * i / c['len']
                    F.ik(G, h, 'RightArm', 'RightForeArm', 'RightHand', br + [-.27, -.10 - .02 * np.sin(2 * w), -.27 + .012 * np.sin(2 * w)], (-.7, 1., -.3))
                    a = G[ix['RightHand']] @ an; F.dreh(G, 'RightHand', nach(a, (-.06, -1., .10 + .03 * np.sin(2 * w))))
                F.q[c['row'] + i] = Ro.from_matrix(G).as_quat()
        F.sichere(p); print(art, 'fertig')
