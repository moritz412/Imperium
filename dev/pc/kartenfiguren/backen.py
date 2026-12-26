"""Kartenfiguren (23.12.): die Schlachtfiguren f2_* in Ruhe- und sechs Gehhaltungen eingefroren, eine Textur mit Volksfarben-Maske im Alphakanal (255 ohne, 190 Ton 1, 130 Ton 2).
Reiter sitzen fertig auf dem Pferd. Aufruf in dev/:  python3 pc/kartenfiguren/backen.py  ->  proto/kf/<Paket>.json"""
import json, glob, os, base64, io, sys, numpy as np
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../proto/'); FI = D + 'figuren/'; Z = D + 'kf/'; os.makedirs(Z, exist_ok=True); NW = 6; TX = 320
u = lambda s, t: np.frombuffer(base64.b64decode(s), t)
ANIM = {}
FREI = {}
def anim(art):
    if art in ANIM: return ANIM[art]
    d = json.load(open(FI + f'b2_{art}.json')); n = len(d['bones']); q = u(d['q'], '<i2').reshape(-1, n, 4) / 32767; H = u(d['hip'], '<f4').reshape(-1, 3); J = np.array(d['j']); pa = [b['p'] for b in d['bones']]
    fr = u(d['frei'], '<f4').reshape(d['h'], -1, 3) if 'frei' in d else None; ANIM[art] = (q, H, J, pa, {c['n']: c for c in d['clips']}); FREI[art] = fr; return ANIM[art]
def matrizen(art, f):
    q, H, J, pa, _ = anim(art); x, y, z, w = q[f].T; R = np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], 1).reshape(-1, 3, 3)
    X = np.zeros((len(pa), 3))
    for i, p in enumerate(pa): X[i] = FREI[art][f][i - len(pa) + FREI[art].shape[1]] if p == -2 else H[f] if p < 0 else X[p] + R[p] @ (J[i] - J[p])
    t = X - np.einsum('bij,bj->bi', R, J); C = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0.]]); return C @ R @ C.T, t @ C.T
def haut(s, art, f):
    p = u(s['pos'], '<u2').reshape(-1, 3) / 65535 * np.array(s['sp']) + np.array(s['lo']); n = u(s['nrm'], 'i1').reshape(-1, 3) / 127; b = u(s['si'], 'u1').reshape(-1, 4); w = u(s['sw'], 'u1').reshape(-1, 4) / 255; R, t = matrizen(art, f)
    P = np.zeros_like(p); N = np.zeros_like(p)
    for k in range(4): P += w[:, k:k + 1] * (np.einsum('vij,vj->vi', R[b[:, k]], p) + t[b[:, k]]); N += w[:, k:k + 1] * np.einsum('vij,vj->vi', R[b[:, k]], n)
    return P, N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)
def bild(k):
    a = Image.open(FI + f'f2_{k}_a.webp').convert('RGB').resize((TX, TX), Image.LANCZOS); n = np.asarray(Image.open(FI + f'f2_{k}_n.webp').convert('RGB').resize((TX, TX), Image.BOX))[..., 2]; ao = np.asarray(Image.open(FI + f'f2_{k}_r.webp').convert('RGB').resize((TX, TX), Image.LANCZOS))[..., 0] / 255
    if k in ('P_pferd', 'K_kamel'):   # Fell braun statt Volksfarbe, nur die Decke bleibt gefaerbt
        A = np.asarray(a).astype('f4'); l = A @ [.3, .59, .11]; fell = n > 191; A[fell] = (np.array([1.02, .72, .48] if k == 'P_pferd' else [1.12, .86, .60]) * l[fell][:, None] * .82).clip(0, 255); a = Image.fromarray(A.astype('u1')); n = np.where(fell, 0, n)
    m = np.where(n > 191, 130, np.where(n > 76, 190, 255)).astype('u1'); c = np.asarray(a) * (.55 + .45 * ao)[..., None]; return np.dstack([c.clip(0, 255).astype('u1'), m])
def teil(k, still, geh):
    d = json.load(open(FI + f'f2_{k}.json')); s = d['stufen'][1]; art = d['clips']; cl = anim(art)[4]; st = cl.get(still) or cl.get('stehen'); g = cl.get(geh) or st
    P0, N0 = haut(s, art, st['row']); W = [haut(s, art, g['row'] + round(j * g['len'] / NW) % g['len'])[0] for j in range(NW)]
    return P0, N0, W, u(s['uv'], '<u2').reshape(-1, 2) / 65535, u(s['idx'], '<u2').reshape(-1, 3).astype('i4'), bild(k)
def schreibe(k, T):
    P = np.concatenate([t[0] for t in T]); N = np.concatenate([t[1] for t in T]); W = [np.concatenate([t[2][j] for t in T]) for j in range(NW)]; m = len(T); UV = np.concatenate([(t[3] + [i, 0]) / [m, 1] for i, t in enumerate(T)]); o = np.cumsum([0] + [len(t[0]) for t in T]); I = np.concatenate([t[4] + o[i] for i, t in enumerate(T)])
    lo, sp = P.min(0), np.ptp(P, 0) + 1e-6; dm = max(np.abs(w - P).max() for w in W) + 1e-6; b = lambda a: base64.b64encode(a.tobytes()).decode(); im = Image.fromarray(np.concatenate([t[5] for t in T], 1)); B = io.BytesIO(); im.save(B, 'WEBP', quality=80, alpha_quality=100, method=6, exact=True)
    json.dump(dict(n=len(P), lo=lo.round(5).tolist(), sp=sp.round(5).tolist(), dm=round(float(dm), 5), p=b(np.round((P - lo) / sp * 65535).astype('<u2')), nr=b(np.round(N * 127).astype('i1')), uv=b(np.round(UV * 65535).astype('<u2')), i=b(I.astype('<u2')), w=[b(np.round((w - P) / dm * 127).astype('i1')) for w in W], t=base64.b64encode(B.getvalue()).decode()), open(Z + k + '.json', 'w'), separators=(',', ':'))
pf = teil('P_pferd', 'stehen', 'trab'); s = 0
for f in sorted(glob.glob(FI + 'f2_*.json')):
    k = os.path.basename(f)[3:-5]
    if k in ('P_pferd', 'K_kamel') or len(sys.argv) > 1 and k not in sys.argv[1:]: continue
    art = json.load(open(f))['clips']
    if k == 'E_elefant': T = [teil(k, 'stehen', 'gehen')]
    elif art.startswith('r_'):
        r = teil(k, 'reiten', 'reiten'); v = np.array([0, .62, -.05]); T = [(r[0] + v, r[1], [w + v for w in r[2]], *r[3:]), pf]
    else: T = [teil(k, 'stehen', 'gehen')]
    if k in ('M3_ar_reiter', 'A2_numidisch', 'A2_beduine', 'M4_tuareg'): v = np.array([0, 1.30, -.06]); schreibe(k + '_kam', [(r[0] + v, r[1], [w + v for w in r[2]], *r[3:]), teil('K_kamel', 'stehen', 'trab')])   # Kamelreiter
    schreibe(k, T); s += os.path.getsize(Z + k + '.json')
print('Summe MB', round(s / 1e6, 1), 'Dateien', len(os.listdir(Z)))
