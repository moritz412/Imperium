"""Bärte der Soldaten weicher (29.12.): bearbeitet nur die Farbtextur f2_<kit>_a.webp im Bartbereich (Geometrie, UV, Normalen unverändert).
Statt eines harten dunklen Blocks: Farbton über der Haut mit weichem, ausgefranstem Rand und Strähnen. Römer (A1_…) werden rasiert (Stoppelschatten).
Einmal je Paket (Liste bartweich.json neben diesem Skript; nach dem Neubacken eines Kits dort streichen):  python3 bartweich.py ../../proto/figuren [kit …]"""
import sys, os, json, base64, glob, numpy as np, cv2
from schau import Paket
import netz as N
from netz import ss, fbm
LISTE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bartweich.json')
FERTIG = set(json.load(open(LISTE))) if os.path.exists(LISTE) else set()
def bearbeite(o, kit):
    pfad = f'{o}/f2_{kit}.json'; d = json.load(open(pfad))
    if kit in FERTIG or kit.startswith(('Z_', 'P_', 'E_', 'K_')): return None
    pk = Paket(o, kit); T = cv2.imread(f'{o}/f2_{kit}_a.webp').astype('f4'); S = T.shape[0]; P = pk.P
    B = json.load(open(f'{o}/b2_{d["clips"]}.json')); nm = [b['n'] for b in B['bones']]; h = nm.index('Head')
    hw = ((pk.si == h) * pk.sw).sum(1); kopf = (hw > .9) & (P[:, 2] > 1.49) & (P[:, 2] < 1.70) & (np.abs(P[:, 0]) < .095)
    weit = (hw > .3) & (P[:, 2] > 1.46) & (P[:, 2] < 1.72) & (np.abs(P[:, 0]) < .11)
    Fk = pk.idx[weit[pk.idx].all(1)]
    if not len(Fk): return None
    # Mundhöhe: Nasenspitze = am weitesten vorn liegender Punkt mittig
    mitte = kopf & (np.abs(P[:, 0]) < .012) & (P[:, 2] > 1.56) & (P[:, 2] < 1.66)
    nase = P[mitte][P[mitte][:, 1].argmin()]; mu_z = nase[2] - .037; ay = nase[1]
    pos = np.zeros((S, S, 3), 'f4'); wer = np.zeros((S, S), bool); welche = np.zeros((S, S), 'i4')
    for f in Fk:
        U = pk.uv[f] * S - .5; lo = np.maximum(np.floor(U.min(0)).astype(int) - 1, 0); hi = np.minimum(np.ceil(U.max(0)).astype(int) + 1, S - 1)
        if (hi < lo).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); a, b, c = U
        dn = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(dn) < 1e-9: continue
        w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / dn; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / dn; w0 = 1 - w1 - w2; m = (w0 > -.08) & (w1 > -.08) & (w2 > -.08)
        Y, X = Y[m], X[m]; pos[Y, X] = (lambda W: W / W.sum(1, keepdims=True))(np.clip(np.stack([w0[m], w1[m], w2[m]], 1), 0, 1)) @ P[f]; wer[Y, X] = True; welche[Y, X] = int(pk.vg[f[0]])
    from scipy.ndimage import distance_transform_edt
    d_, (iy, ix) = distance_transform_edt(~wer, return_indices=True); saum = (d_ > 0) & (d_ <= 2.5); pos[saum] = pos[iy[saum], ix[saum]]; welche[saum] = welche[iy[saum], ix[saum]]; wer = wer | saum
    y_, x_ = np.nonzero(wer); p = pos[y_, x_].astype('f8'); ax, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; px = T[y_, x_]; vg = welche[y_, x_]
    bg = ss(mu_z + .034, mu_z + .002, z) * ss(ay + .085, ay + .050, y) * ss(mu_z - .085, mu_z - .060, z)
    lippe = np.exp(-((ax / .024) ** 4 + ((z - mu_z) / .008) ** 4)) * (y < ay + .045); bg = np.clip(bg * (1 - lippe), 0, 1)
    rein = ss(.012, .03, z - mu_z - .02) * ss(mu_z + .075, mu_z + .05, z) * (ax > .02) * (ax < .055) * (y < ay + .06)     # Wange über dem Bart
    lum = px @ np.array([.11, .59, .3]); roemer = kit.startswith('A1_'); neu = px.copy(); zahl = 0
    rausch = fbm(p * [1, 1, .28], 420, 2, 11); rand = fbm(p, 130, 3, 33)
    for v in np.unique(vg):
        m = vg == v; w = m & (rein > .5)
        if w.sum() < 8: w = m & (z > mu_z + .03) & (z < mu_z + .08) & (ax < .06)
        if w.sum() < 8: continue
        haut = np.percentile(px[w], 62, axis=0); hl = haut @ np.array([.11, .59, .3])
        dunkel = ss(.90, .50, lum[m] / max(hl, 1.))        # wie sehr der Texel Bart ist
        if (dunkel * bg[m]).sum() < 4: continue
        dicht = np.clip(bg[m] * (1 + 1.4 * (rand[m] - .5)), 0, 1)
        if roemer: ziel = haut * .80 + px[m] * .10; k = np.clip(bg[m] * 1.6, 0, 1) * ss(.98, .72, lum[m] / max(hl, 1.))
        else:
            bart = np.median(px[m][(dunkel > .6) & (bg[m] > .5)], axis=0) if ((dunkel > .6) & (bg[m] > .5)).any() else haut * .5
            ziel = (haut * .50 + bart * .50) * (.86 + .28 * rausch[m])[:, None]                       # ein Farbton mit feinen Strähnen
            ziel = ziel * dicht[:, None] + (haut * .82) * (1 - dicht[:, None]); k = np.clip(bg[m] * 2.2, 0, 1) * ss(.95, .72, lum[m] / max(hl, 1.))
        neu[m] = px[m] * (1 - k[:, None]) + ziel * k[:, None]; zahl += int((k > .3).sum())
    if not zahl: return 0
    T[y_, x_] = neu
    # einzelne schwarze Punkte (Reste der Stoppelbemalung) im Bartbereich glätten
    med = cv2.medianBlur(np.clip(T, 0, 255).astype('u1'), 5).astype('f4'); L_ = lambda q: q @ np.array([.11, .59, .3], 'f4')
    punkt = (bg > .12) & (L_(med[y_, x_]) - L_(T[y_, x_]) > 9); T[y_[punkt], x_[punkt]] = med[y_[punkt], x_[punkt]]
    cv2.imwrite(f'{o}/f2_{kit}_a.webp', np.clip(T + .5, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 88])
    FERTIG.add(kit); return zahl
if __name__ == '__main__':
    o = sys.argv[1]
    for kit in sys.argv[2:] or sorted(os.path.basename(x)[3:-5] for x in glob.glob(o + '/f2_*.json')):
        n = bearbeite(o, kit)
        if n is not None: print(kit, n, end='; ', flush=True)
    print(); json.dump(sorted(FERTIG), open(LISTE, 'w'))
