"""Misst jede Verbindung Hand-Gegenstand über alle Bilder aller Bewegungen (29.12.), an den echten Paketnetzen (nahe Stufe).
python3 mess_griff.py <figurenordner>
Je Hand: kleinster Abstand Handhaut-Gegenstand in cm (Ziel <= 3), dazu wie weit die Last dem Kopf/Gesicht nahekommt."""
import sys, numpy as np, trimesh
from scipy.spatial import cKDTree
from schau import Paket, Bew, haut
import netz as N, malen as L, lasten as LA
O = sys.argv[1]; B = Bew(O, 'zivil'); G = LA.teile(N, L); GR = LA.griffe()
def punkte(was):
    P = []
    for _, hoch, _t, _m, _d in G[was]:
        V, F = hoch; m = trimesh.Trimesh(V, N.tri(F), process=False); n = max(200, int(m.area / 4e-6)); P.append(trimesh.sample.sample_surface(m, n, seed=1)[0])
    return np.concatenate(P)
FAELLE = [('Z_traeger', 3, 'amphore', 'Spine1', ['gehen', 'gehen_b', 'tragen_schulter', 'tragen_joch', 'tragen_kopf', 'tragen_korb', 'tragen_schulter_steht', 'stehen', 'stehen_b', 'stehen_c', 'reden', 'reden_b', 'zuhoeren', 'bieten']),
          ('Z_haendler', 4, 'korb', 'Spine1', ['gehen', 'gehen_b', 'tragen_korb', 'tragen_korb_steht', 'stehen', 'stehen_b', 'stehen_c', 'reden', 'reden_b', 'zuhoeren', 'bieten']),
          ('Z_arbeiter', 0, 'buendel', 'Last', ['tragen_schulter', 'tragen_schulter_steht']), ('Z_mann', 0, 'joch', 'Last', ['tragen_joch', 'tragen_joch_steht']),
          ('Z_frau', 2, 'krug', 'Last', ['tragen_kopf', 'tragen_kopf_steht'])]
schlimm = 0
for kit, block, was, knochen, clips in FAELLE:
    pk = Paket(O, kit); Q = punkte(was); k = B.nm.index(knochen); erg = {}
    hand = {S: (np.isin(pk.si, [B.nm.index(n) for n in (S + 'Hand', S + 'FingerBase', S + 'HandFinger1', S[0] + 'Thumb')]) * pk.sw).sum(1) > .6 for S in ('Left', 'Right')}
    kopf = (((pk.si == B.nm.index('Head')) * pk.sw).sum(1) > .9) & (pk.P[:, 1] < -.04) & (pk.P[:, 2] > 1.53) & (pk.P[:, 2] < 1.72) & (np.abs(pk.P[:, 0]) < .085) & pk.sichtbar(0)   # Gesicht
    for cn in clips:
        c = B.cl[cn]
        for f in range(c['len']):
            z = c['row'] + block * B.block + f; V = haut(pk, B, z); R, t = B.lage(z); W = Q @ R[k].T + t[k]; tr = cKDTree(W)
            for S in GR[was]:
                d = tr.query(V[hand[S]])[0]; e = erg.setdefault((S, cn), [0, 9, 0]); e[0] = max(e[0], d.min()); e[1] = min(e[1], d.min()); e[2] = max(e[2], int((d < .012).sum()))
            e = erg.setdefault(('Gesicht', cn), [9]); e[0] = min(e[0], tr.query(V[kopf])[0].min())
    for S in GR[was]:
        w = max(v[0] for kk, v in erg.items() if kk[0] == S); b = min(v[1] for kk, v in erg.items() if kk[0] == S); schlimm = max(schlimm, w)
        print(f'{was:8s} {kit:10s} {S:5s} Abstand {b*100:4.1f} … {w*100:4.1f} cm ({len(clips)} Bewegungen, {sum(B.cl[c]["len"] for c in clips)} Bilder; schlechteste: {max((v[0], kk[1]) for kk, v in erg.items() if kk[0] == S)[1]})')
    print(f'{was:8s} Gesicht frei um mindestens {min(v[0] for kk, v in erg.items() if kk[0] == "Gesicht")*100:.1f} cm')
print('GRIFF', 'ok' if schlimm <= .03 else 'ZU WEIT', f'größter Abstand {schlimm*100:.1f} cm')
