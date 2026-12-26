"""Anatomiestudie (26.12.2026): misst Haltung und Gangbild der Clips gegen Referenzwerte des Menschen.
python3 studie.py <ordner mit b2_*.json> [art …]   Winkel in Grad; + = nach vorn geneigt / gebeugt."""
import sys, json, numpy as np
from angriffe import Fig
def w(v): return np.degrees(np.arctan2(-v[..., 1], v[..., 2]))
def lauf(F, c):
    X, B = [], []
    for f in range(c['len']): G, h = F.mats(c['row'] + f); X.append(F.welt(G, h)); B.append(np.degrees(np.arcsin(np.clip((G[F.ix['Head']] @ np.array([0, -1., 0]))[2], -1, 1))))
    X = np.array(X); g = lambda a, b: w(X[:, F.ix[b]] - X[:, F.ix[a]]); r = dict(Rumpf=g('Hips', 'Neck'), Hals=g('Neck', 'Head'), Blick=np.array(B))
    for S in ('Left', 'Right'):
        o = X[:, F.ix[S + 'Leg']] - X[:, F.ix[S + 'UpLeg']]; u = X[:, F.ix[S + 'Foot']] - X[:, F.ix[S + 'Leg']]; hu = np.degrees(np.arctan2(-o[:, 1], -o[:, 2])); un = np.degrees(np.arctan2(-u[:, 1], -u[:, 2])); r['Huefte' + S[0]] = hu; r['Knie' + S[0]] = hu - un; t = X[:, F.ix[S + 'ToeBase']] - X[:, F.ix[S + 'Foot']]; r['Fuss' + S[0]] = np.degrees(np.arctan2(t[:, 2], -t[:, 1])); r['FussZ' + S[0]] = X[:, F.ix[S + 'Foot'], 2]; r['FussY' + S[0]] = -X[:, F.ix[S + 'Foot'], 1]
        a = X[:, F.ix[S + 'ForeArm']] - X[:, F.ix[S + 'Arm']]; b = X[:, F.ix[S + 'Hand']] - X[:, F.ix[S + 'ForeArm']]; r['Arm' + S[0]] = np.degrees(np.arctan2(-a[:, 1], -a[:, 2])); r['Ellb' + S[0]] = np.degrees(np.arccos(np.clip((a * b).sum(1) / np.linalg.norm(a, axis=1) / np.linalg.norm(b, axis=1), -1, 1)))
    q = X[:, F.ix['LeftUpLeg']] - X[:, F.ix['RightUpLeg']]; r['BeckenDreh'] = np.degrees(np.arctan2(q[:, 1], q[:, 0])); r['BeckenSenk'] = np.degrees(np.arcsin(q[:, 2] / np.linalg.norm(q, axis=1))); s = X[:, F.ix['LeftArm']] - X[:, F.ix['RightArm']]; r['SchulterDreh'] = np.degrees(np.arctan2(s[:, 1], s[:, 0])); r['HueftZ'] = X[:, 0, 2]; r['Spur'] = X[:, F.ix['LeftFoot'], 0] - X[:, F.ix['RightFoot'], 0]; return r
REF = {'gehen': dict(Rumpf='3..6', Hals='18..28', Blick='-8..0', Huefte='-12..30', Knie='3..62', Arm='-20..15', BeckenDreh='±5', SchulterDreh='±6 gegenläufig', HueftZ='4 cm Hub', Spur='8..12 cm'), 'laufen': dict(Rumpf='8..14', Hals='24..34', Blick='-8..0', Huefte='-12..45', Knie='12..95', Ellb='80..100', HueftZ='6..8 cm Hub', Spur='3..8 cm')}
if __name__ == '__main__':
    for art in sys.argv[2:] or ['schwert']:
        F = Fig(json.load(open(f'{sys.argv[1]}/b2_{art}.json')))
        for n in ('stehen', 'gehen', 'gehen_b', 'laufen', 'laufen_b', 'sturm', 'vorgehen'):
            if n in F.cl:
                r = lauf(F, F.cl[n]); print(art, n, F.cl[n]['len'], ' '.join(f'{k} {v.min():.0f}..{v.max():.0f}' if 'Z' not in k and 'Y' not in k and k != 'Spur' else f'{k} {v.min():.2f}..{v.max():.2f}' for k, v in r.items())); print('   Soll', REF.get(n, ''))
