"""Sarissa (28.12.): beide Hände 65 cm auseinander am Schaft, der Schild (Pelta) sitzt am linken Unterarm statt an der Faust und zeigt nach vorn links.
Dazu für Sarissa und Pike: hintere Glieder mit schräg bzw. steil gehaltener Stange (`sarissa_schraeg`, `sarissa_hoch`, `gehen_sarissa_hoch`).
Nach fallen.py (auch nach jedem erneuten fallen.py, dann nur der Schild) und vor ruhe.py:  python3 sarissa2.py ../../proto/figuren [koerper_eu.npz]   (einmal je Datei, Kennzeichen `sar2`)
Ändert auch f2_A7_phalangit.json (Gewichte des Schilds); nach einem neuen Backen des Kits erneut laufen lassen."""
import sys, json, base64, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from angriffe import Fig, nach, rahmen
import griff as g
import pike2
N_ = lambda v: np.asarray(v, 'f8') / (np.linalg.norm(v) + 1e-12)
HIER = os.path.dirname(os.path.abspath(__file__))
def schild_an_den_arm(ordner, F, kit='A7_phalangit'):
    """Schildteile (starr an der linken Hand, groß) an den Unterarm hängen: Mitte auf 60 % des Unterarms, flach daran anliegend. Liefert die Schildnormale der Ruhelage"""
    p = ordner + f'/f2_{kit}.json'; pk = json.load(open(p)); J = F.J; ha, fa = F.ix['LeftHand'], F.ix['LeftForeArm']; du = N_(J[ha] - J[fa]); R = C = Cn = nn = None
    if pk.get('schildarm'): return np.array(pk['schildarm'])
    for s in pk['stufen']:
        n = s['n']; arr = lambda k, t: np.frombuffer(base64.b64decode(s[k]), t).copy()
        pos = arr('pos', '<u2').reshape(n, 3) / 65535 * np.array(s['sp']) + np.array(s['lo']); v = np.stack([pos[:, 0], -pos[:, 2], pos[:, 1]], 1)
        nr = arr('nrm', 'i1').reshape(n, 3).astype('f8'); nr = np.stack([nr[:, 0], -nr[:, 2], nr[:, 1]], 1); si = arr('si', 'u1').reshape(n, 4); sw = arr('sw', 'u1').reshape(n, 4); idx = arr('idx', '<u2').reshape(-1, 3)
        _, inv = np.unique(np.round(v, 4), axis=0, return_inverse=True); I = inv.ravel()[idx]; m = inv.max() + 1
        _, lab = connected_components(coo_matrix((np.ones(len(I) * 3), (I.T.ravel(), np.roll(I, -1, 1).T.ravel())), shape=(m, m)), directed=False); lab = lab[inv.ravel()]
        starr = (si[:, 0] == ha) & (sw[:, 0] >= 254); teil = np.zeros(n, bool); gross = []
        for c in np.unique(lab):
            q = lab == c
            if starr[q].all(): teil |= q; gross.append((q.sum(), c))
        if R is None:   # aus der Nahstufe: Mitte und Normale der Scheibe
            q = lab == max(gross)[1]; C = v[q].mean(0); _, e = np.linalg.eigh(np.cov((v[q] - C).T)); no = e[:, 0]
            if no @ (C - J[ha]) < 0: no = -no
            nn = N_(no - du * (no @ du)); R = nach(no, nn); Cn = J[fa] + du * np.linalg.norm(J[ha] - J[fa]) * .6 + nn * .075
        v[teil] = (v[teil] - C) @ R.T + Cn; nr[teil] = nr[teil] @ R.T; si[teil, 0] = fa
        P = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); lo = P.min(0); sp = P.max(0) - lo
        b64 = lambda a: base64.b64encode(a.tobytes()).decode()
        s['lo'] = [round(float(x), 5) for x in lo]; s['sp'] = [round(float(x), 5) for x in sp]; s['pos'] = b64(np.round((P - np.array(s['lo'])) / np.array(s['sp']) * 65535).clip(0, 65535).astype('<u2'))
        s['nrm'] = b64(np.clip(np.round(np.stack([nr[:, 0], nr[:, 2], -nr[:, 1]], 1)), -127, 127).astype('i1')); s['si'] = b64(si)
    pk['schildarm'] = [round(float(x), 6) for x in nn]; json.dump(pk, open(p, 'w'), separators=(',', ':')); return nn
def schild_richten(F, nn):
    """Unterarm um seine Achse drehen, bis der Schild nach vorn links zeigt (Gefallene: flach); die Hand bleibt"""
    ix = F.ix; fa, ha, sp = ix['LeftForeArm'], ix['LeftHand'], ix['Spine1']; du = N_(F.J[ha] - F.J[fa])
    for f in range(len(F.q)):
        G = Ro.from_quat(F.q[f]).as_matrix(); X = F.welt(G, F.hip[f]); q = X[ix['LeftArm']] - X[ix['RightArm']]; quer = N_([q[0], q[1], 0]); vorn = np.array([quer[1], -quer[0], 0])
        oben = N_(X[ix['Neck']] - X[ix['LowerBack']])[2]; soll = vorn * .92 + quer * .38 + [0, 0, .1]
        d = N_(G[fa] @ du); n = G[fa] @ nn; liegt = float(np.clip((.7 - oben) / .4, 0, 1)); soll = soll * (1 - liegt) + np.array([0, 0, 1. if n[2] >= 0 else -1.]) * liegt
        s = soll - d * (soll @ d)
        if np.linalg.norm(s) < .15: s = s + (quer - d * (quer @ d)) * .3
        w = np.arctan2(np.cross(n, s) @ d, n @ s); G[fa] = Ro.from_rotvec(d * w).as_matrix() @ G[fa]; F.q[f] = Ro.from_matrix(G).as_quat()
def haende(F, H, G, h, winkel, weit, rz, an):
    """Stange um `winkel` Grad anheben (um die Querachse), rechte Hand an rz relativ zur Brust, linke `weit` davor am Schaft"""
    ix = F.ix; r, l = ix['RightHand'], ix['LeftHand']; X = F.welt(G, h); q = X[ix['LeftArm']] - X[ix['RightArm']]; quer = N_([q[0], q[1], 0]); vorn = np.array([quer[1], -quer[0], 0])
    wd = N_(G[r] @ an); flach = N_([wd[0], wd[1], 0]); wk = np.radians(winkel); neu = flach * np.cos(wk) + np.array([0, 0, np.sin(wk)]); R = nach(wd, neu)
    alt = {S: [R @ G[j] for j in F.nk[S + 'Hand']] for S in ('Right', 'Left')}
    br = X[ix['Spine1']]; hinten = br - quer * rz[0] + vorn * rz[1] + [0, 0, rz[2]]; vo = hinten + alt['Right'][0] @ H['Right'].off + neu * weit - alt['Left'][0] @ H['Left'].off
    for S, ziel, pol in (('Right', hinten, -quer * .6 - vorn * .8 - np.array([0, 0, .35])), ('Left', vo, quer * 1. - np.array([0, 0, .8]))):
        F.ik(G, h, S + 'Arm', S + 'ForeArm', S + 'Hand', ziel, pol)
        for j, m in zip(F.nk[S + 'Hand'], alt[S]): G[j] = m
STUFEN = dict(sarissa_schraeg=('sarissa_bereit', 10, 22, .60, (.21, -.12, -.14)), sarissa_hoch=('sarissa_bereit', 10, 41, .46, (.20, -.04, -.08)), gehen_sarissa_hoch=('gehen_sarissa', 34, 38, .48, (.20, -.04, -.09)))
def neue(F, H, an):
    for name, (aus, n, winkel, weit, rz) in STUFEN.items():
        if name in F.cl: continue
        c = F.cl[aus]; Q, HH = [], []
        for i in range(n):
            f = c['row'] + int(i * c['len'] / n); G, h = F.mats(f); haende(F, H, G, h, winkel, weit, rz, an); Q.append(Ro.from_matrix(G).as_quat()); HH.append(h)
        neu = dict(n=name, row=len(F.q), len=n, loop=True)
        if aus.startswith('gehen'): neu['speed'] = c.get('speed')
        F.q = np.concatenate([F.q, np.array(Q)]); F.hip = np.concatenate([F.hip, np.array(HH)]); F.d['clips'].append(neu); F.d['h'] = len(F.q); F.cl[name] = neu
if __name__ == '__main__':
    ordner = sys.argv[1]; K = np.load(sys.argv[2] if len(sys.argv) > 2 else '/home/claude/fig/koerper_eu.npz', allow_pickle=True)
    D = json.load(open(os.path.join(HIER, 'griff.json')))
    pk = Fig(json.load(open(ordner + '/b2_pike.json'))); pr, pl = pk.ix['RightHand'], pk.ix['LeftHand']
    G0, _ = pk.mats(pk.cl['sarissa_bereit']['row']); an_p = np.array(D['pike']['an']); Lrel = rahmen(G0[pr] @ an_p, [0, 0, 1.]).T @ G0[pl]   # Griff der linken Faust wie bei der Pike
    for art in ('sarissa', 'pike'):
        p = f'{ordner}/b2_{art}.json'; F = Fig(json.load(open(p))); ix = F.ix
        if F.d.get('sar2'):
            if art == 'sarissa': schild_an_den_arm(ordner, F, 'A7_silberschild'); schild_richten(F, schild_an_den_arm(ordner, F)); F.sichere(p)   # nach fallen.py: Schild der Gefallenen wieder flach
            print(art, 'schon fertig'); continue
        if any(c['n'].startswith('ruhe_') for c in F.d['clips']):   # Ruheclips abschneiden, ruhe.py legt sie danach neu an
            ab = min(c['row'] for c in F.d['clips'] if c['n'].startswith('ruhe_')); F.d['clips'] = [c for c in F.d['clips'] if not c['n'].startswith('ruhe_')]; F.d['h'] = ab; F.q = F.q[:ab]; F.hip = F.hip[:ab]; F.cl = {c['n']: c for c in F.d['clips']}
        F.d['sar2'] = 1; an = np.array(D[art]['an']); H = g.Lauf(F, K, art).H
        if art == 'sarissa':
            pike2.WEIT = .65; pike2.FEHL.clear()
            for n in pike2.CLIPS:
                c = F.cl[n]
                for i in range(c['len']):   # linke Faust um den Schaft schließen, pike2.griff behält diese Drehung
                    G, h = F.mats(c['row'] + i); neu = rahmen(G[ix['RightHand']] @ an, [0, 0, 1.]) @ Lrel; R = neu @ G[ix['LeftHand']].T; F.dreh(G, 'LeftHand', R); F.q[c['row'] + i] = Ro.from_matrix(G).as_quat()
                pike2.griff(F, an, c, H)
            print('Griffweite %.2f..%.2f m, neben dem Schaft max %.3f m' % (min(f[1] for f in pike2.FEHL), max(f[1] for f in pike2.FEHL), max(f[0] for f in pike2.FEHL)))
        neue(F, H, an)
        if art == 'sarissa': schild_an_den_arm(ordner, F, 'A7_silberschild'); schild_richten(F, schild_an_den_arm(ordner, F))
        F.sichere(p); print(art, 'fertig', F.d['h'])
