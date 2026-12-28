"""Tunika unter dem Panzer verstecken (28.12.2026): Die Tunika stach durch Linothorax/Kürass (dunkle Rauten auf der Brust, zackiger
Rand, offene Schulter), weil sie den Armen stärker folgt als der Panzer. Alle Tunikapunkte unter dem Panzer wandern 14 mm nach innen
und bekommen dessen Knochengewichte. In f2_<kit>.json Lage und Gewichte; Netzgröße und Draw Calls bleiben gleich.
Außerdem in f2_<kit>_r.webp: Verschattung (R) der Tunika unter dem Panzer aufgehellt, damit das Armloch nicht schwarz wirkt.
Nach bau.py aufrufen, beliebig oft wiederholbar:  python3 unterkleid.py ../../proto/figuren [kit…]   (ohne Kit: alle passenden)"""
import sys, json, base64, glob, os, numpy as np
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

TIEF = .014      # so weit liegt die Tunika mindestens unter dem Panzer (m)

def teile(v, idx):
    _, w = np.unique(np.round(v / 1e-4).astype(int), axis=0, return_inverse=True); w = w.ravel(); f = w[idx]; m = w.max() + 1
    E = np.concatenate([f[:, [0, 1]], f[:, [1, 2]]]); _, l = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (m, m)), directed=False); return l[w]

def finde(v, l, idx):
    """(Tunika, Panzer) als Teilnummern oder None; Schultergurte (kleine Fläche) zählen nicht als Panzer"""
    A = np.linalg.norm(np.cross(v[idx[:, 1]] - v[idx[:, 0]], v[idx[:, 2]] - v[idx[:, 0]]), axis=1) / 2
    box = {c: (v[l == c].min(0), v[l == c].max(0), (l == c).sum()) for c in np.unique(l)}
    tunika = [c for c, (a, b, n) in box.items() if n > 100 and a[2] < .85 and 1.42 < b[2] < 1.56 and b[0] - a[0] > .5 and b[0] < .42 and -a[0] < .42]
    panzer = [c for c, (a, b, n) in box.items() if n > 80 and .93 < a[2] < 1.12 and 1.42 < b[2] < 1.56 and .26 < b[0] - a[0] < .46 and abs(a[0] + b[0]) < .04 and b[1] - a[1] > .18 and A[l[idx[:, 0]] == c].sum() > .22]
    if not tunika or not panzer: return None
    return max(tunika, key=lambda c: box[c][2]), max(panzer, key=lambda c: box[c][2])

def stufe(s, nb, arme):
    n = s['n']; b = lambda a, t: np.frombuffer(base64.b64decode(s[a]), t).copy()
    lo, sp = np.array(s['lo']), np.array(s['sp']); roh = b('pos', '<u2').reshape(n, 3) / 65535 * sp + lo
    v = np.stack([roh[:, 0], -roh[:, 2], roh[:, 1]], 1); idx = b('idx', '<u2').reshape(-1, 3).astype(int); si = b('si', 'u1').reshape(n, 4).astype(int); sw = b('sw', 'u1').reshape(n, 4) / 255.
    l = teile(v, idx); tp = finde(v, l, idx)
    if tp is None: return None
    t, a = tp; W = np.zeros((n, nb)); np.add.at(W, (np.arange(n)[:, None], si), sw)
    F = idx[l[idx[:, 0]] == a]
    g = 8; bary = np.array([(i, j, g - i - j) for i in range(g + 1) for j in range(g + 1 - i)]) / g
    P = np.einsum('kc,fcd->fkd', bary, v[F]).reshape(-1, 3); PW = np.einsum('kc,fcd->fkd', bary, W[F]).reshape(-1, nb)
    N = np.cross(v[F[:, 1]] - v[F[:, 0]], v[F[:, 2]] - v[F[:, 0]]); N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    mitte = v[F].mean(1); aussen = mitte - np.stack([0 * mitte[:, 0], np.full(len(F), v[l == a][:, 1].mean()), np.clip(mitte[:, 2], 1.1, 1.3)], 1)
    N[(N * aussen).sum(1) < 0] *= -1; PN = np.repeat(N, len(bary), 0)
    baum = cKDTree(P)
    T = np.where((l == t) & (v[:, 2] > .99) & (v[:, 2] < 1.475) & (np.abs(v[:, 0]) < .205))[0]
    _, j = baum.query(v[T]); d = ((v[T] - P[j]) * PN[j]).sum(1); quer = np.linalg.norm(v[T] - P[j] - d[:, None] * PN[j], axis=1)
    unter = (quer < .035) & (d < .06) & (d > -.09); T, j, d, quer = T[unter], j[unter], d[unter], quer[unter]
    f = np.clip((.205 - np.abs(v[T, 0])) / .035, 0, 1) * np.clip((.035 - quer) / .015, 0, 1)   # zum Ärmel und über den Rand hinaus weich auslaufen
    f *= np.clip((.22 - W[T][:, arme].sum(1)) / .14, 0, 1)   # Ärmelansatz und Achsel bleiben, wie sie sind – sonst klafft das Armloch
    weg = np.maximum(d + TIEF, 0) * f; v[T] -= PN[j] * weg[:, None]
    W[T] = W[T] * (1 - f[:, None]) + PW[j] * f[:, None]
    neu = np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1)
    pos = b('pos', '<u2').reshape(n, 3); pos[T] = np.clip(np.round((neu[T] - lo) / sp * 65535), 0, 65535).astype('<u2')
    SI = b('si', 'u1').reshape(n, 4); SW = b('sw', 'u1').reshape(n, 4)
    o = np.argsort(-W[T], axis=1)[:, :4]; w4 = np.take_along_axis(W[T], o, 1); w4 /= w4.sum(1)[:, None]; q = np.round(w4 * 255).astype(int); q[:, 0] += 255 - q.sum(1)
    SI[T] = np.where(q > 0, o, 0); SW[T] = q
    for k, x in (('pos', pos), ('si', SI), ('sw', SW)): s[k] = base64.b64encode(x.tobytes()).decode()
    return len(T), float(weg.max() if len(weg) else 0)

def heller(ordner, kit, pk, unten=200):
    """Die Tunika wurde unter dem Panzer fast schwarz gebacken (AO, Kanal R in _r.webp); am Armloch sah man so in ein dunkles Loch"""
    from PIL import Image, ImageDraw
    s = pk['stufen'][0]; n = s['n']; b = lambda a, t: np.frombuffer(base64.b64decode(s[a]), t)
    r = b('pos', '<u2').reshape(n, 3) / 65535 * np.array(s['sp']) + np.array(s['lo']); v = np.stack([r[:, 0], -r[:, 2], r[:, 1]], 1)
    uv = b('uv', '<u2').reshape(n, 2) / 65535.; idx = b('idx', '<u2').reshape(-1, 3).astype(int); l = teile(v, idx); t, _ = finde(v, l, idx)
    ok = (l == t) & (v[:, 2] > 1.02) & (v[:, 2] < 1.48) & (np.abs(v[:, 0]) < .25)
    p = os.path.join(ordner, f'f2_{kit}_r.webp'); im = np.array(Image.open(p).convert('RGB')); H, W = im.shape[:2]; m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for f in idx[ok[idx].all(1)]: d.polygon([(float(uv[i, 0] * W), float(uv[i, 1] * H)) for i in f], fill=255, outline=255)
    k = (np.array(m) > 0) & (im[..., 0] < unten - 12)
    if k.sum() < 40: return 0   # schon aufgehellt
    im[..., 0][k] = unten; Image.fromarray(im).save(p, quality=85, method=6); return int(k.sum())

if __name__ == '__main__':
    ordner = sys.argv[1]; nur = sys.argv[2:]; B = json.load(open(os.path.join(ordner, 'b2_speer.json')))
    for p in sorted(glob.glob(os.path.join(ordner, 'f2_*.json'))):
        kit = os.path.basename(p)[3:-5]
        if nur and kit not in nur: continue
        pk = json.load(open(p))
        if 'stufen' not in pk or 'si' not in pk['stufen'][0]: continue
        nb = max(int(np.frombuffer(base64.b64decode(s['si']), 'u1').max()) for s in pk['stufen']) + 1
        arme = [i for i, x in enumerate(B['bones']) if x['n'].endswith(('Arm', 'ForeArm', 'Hand'))]
        r = [stufe(s, max(nb, 64), arme) for s in pk['stufen']]
        if any(r): json.dump(pk, open(p, 'w'), separators=(',', ':')); print(kit, r, heller(ordner, kit, pk))
