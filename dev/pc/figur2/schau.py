"""Schnelle Ansicht ohne Browser (29.12.): zeichnet Figurenpakete (f2_*.json) in einer Haltung aus b2_*.json mit Farbtextur und einfachem Licht.
python3 schau.py <figurenordner> <aus.png> <kit:art:clip:bild[:block[:winkel[:look]]]> …   (winkel in Grad, 0 = von vorn; ,kopf=1 für Kopfausschnitt über KOPF=1)
Nur zum Prüfen von Haltung, Umriss und Händen; Licht und Farbe des Spiels sind anders."""
import sys, os, json, base64, numpy as np, cv2
from numba import njit

def _b(s, k, t): return np.frombuffer(base64.b64decode(s[k]), t)

class Paket:
    def __init__(s, ordner, kit, stufe=0):
        d = json.load(open(f'{ordner}/f2_{kit}.json')); q = d['stufen'][stufe]; n = q['n']
        P = _b(q, 'pos', '<u2').reshape(n, 3) / 65535 * np.array(q['sp']) + np.array(q['lo']); s.P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)   # Blender-Achsen
        s.si = _b(q, 'si', 'u1').reshape(n, 4).astype(int); s.sw = _b(q, 'sw', 'u1').reshape(n, 4) / 255.
        s.uv = _b(q, 'uv', '<u2').reshape(n, 2) / 65535.; s.idx = _b(q, 'idx', '<u2').reshape(-1, 3).astype(np.int64)
        s.vg = _b(q, 'vg', 'u1').astype(int) if 'vg' in q else np.zeros(n, int); N_ = _b(q, 'nrm', 'i1').reshape(n, 3) / 127.; s.N = np.stack([N_[:, 0], -N_[:, 2], N_[:, 1]], 1); s.tex = cv2.imread(f'{ordner}/f2_{kit}_a.webp').astype(np.float64)
    def sichtbar(s, look): return (s.vg == 0) | (s.vg == 255) | ((s.vg >> look) & 1 > 0)

class Bew:
    def __init__(s, ordner, art):
        d = json.load(open(f'{ordner}/b2_{art}.json')); s.d = d; s.nm = [b['n'] for b in d['bones']]; s.pa = [b['p'] for b in d['bones']]; s.J = np.array(d['j']); n = len(s.nm)
        s.Q = _b(d, 'q', '<i2').reshape(d['h'], n, 4) / 32767.; s.H = _b(d, 'hip', '<f4').reshape(d['h'], 3); s.nf = sum(p == -2 for p in s.pa)
        s.FR = _b(d, 'frei', '<f4').reshape(d['h'], s.nf, 3) if s.nf else None; s.cl = {c['n']: c for c in d['clips']}; s.block = d.get('block', 0)
    def lage(s, zeile):
        """je Knochen Drehung R und Verschiebung t: p' = R p + t"""
        q = s.Q[zeile]; q = q / np.linalg.norm(q, axis=1)[:, None]; x, y, z, w = q.T
        R = np.stack([1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w), 2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w), 2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)], 1).reshape(-1, 3, 3)
        X = np.zeros((len(s.nm), 3)); k = 0
        for i, p in enumerate(s.pa):
            if p == -2: X[i] = s.FR[zeile, k]; k += 1
            elif p < 0: X[i] = s.H[zeile]
            else: X[i] = X[p] + R[p] @ (s.J[i] - s.J[p])
        return R, X - np.einsum('nij,nj->ni', R, s.J)

def normalen(pk, bew, zeile):
    R, _ = bew.lage(zeile); V = sum(pk.sw[:, k, None] * np.einsum('nij,nj->ni', R[pk.si[:, k]], pk.N) for k in range(4)); return V / (np.linalg.norm(V, axis=1)[:, None] + 1e-9)

def haut(pk, bew, zeile):
    R, t = bew.lage(zeile); V = np.zeros_like(pk.P)
    for k in range(4):
        b = pk.si[:, k]; V += pk.sw[:, k, None] * (np.einsum('nij,nj->ni', R[b], pk.P) + t[b])
    return V

@njit
def _raster(X, Y, Z, U, V, S, F, tex, bild, zb):
    H, W = zb.shape; th, tw = tex.shape[0], tex.shape[1]
    for i in range(F.shape[0]):
        a, b, c = F[i, 0], F[i, 1], F[i, 2]
        d = (X[b]-X[a])*(Y[c]-Y[a])-(X[c]-X[a])*(Y[b]-Y[a])
        if abs(d) < 1e-9: continue
        x0 = max(int(min(X[a], X[b], X[c])), 0); x1 = min(int(max(X[a], X[b], X[c]))+1, W-1)
        y0 = max(int(min(Y[a], Y[b], Y[c])), 0); y1 = min(int(max(Y[a], Y[b], Y[c]))+1, H-1)
        for y in range(y0, y1+1):
            for x in range(x0, x1+1):
                w1 = ((x-X[a])*(Y[c]-Y[a])-(X[c]-X[a])*(y-Y[a]))/d; w2 = ((X[b]-X[a])*(y-Y[a])-(x-X[a])*(Y[b]-Y[a]))/d; w0 = 1-w1-w2
                if w0 < -1e-4 or w1 < -1e-4 or w2 < -1e-4: continue
                z = w0*Z[a]+w1*Z[b]+w2*Z[c]
                if z >= zb[y, x]: continue
                zb[y, x] = z; u = w0*U[a]+w1*U[b]+w2*U[c]; v = w0*V[a]+w1*V[b]+w2*V[c]; l = w0*S[a]+w1*S[b]+w2*S[c]
                tx = min(max(int(u*tw), 0), tw-1); ty = min(max(int(v*th), 0), th-1)
                for k in range(3): bild[y, x, k] = min(tex[ty, tx, k]*l, 255.)

def zeichne(bild, zb, pk, V, winkel, look, mitte, massstab, auge=0., nrm=None):
    """orthografisch; winkel 0 = Kamera vor der Figur (-y), auge = Neigung von oben in Grad"""
    a = np.radians(winkel); c, s = np.cos(a), np.sin(a)
    x = V[:, 0]*c + V[:, 1]*s; tiefe = -V[:, 0]*s + V[:, 1]*c; z = V[:, 2]
    e = np.radians(auge); hoch = z*np.cos(e) + tiefe*np.sin(e); tiefe = tiefe*np.cos(e) - z*np.sin(e)
    X = mitte[0] + x*massstab; Y = mitte[1] - hoch*massstab; F = pk.idx[pk.sichtbar(look)[pk.idx].all(1)]
    cam = np.stack([x, tiefe, hoch], 1); n = np.zeros_like(cam); fn = np.cross(cam[F[:, 1]]-cam[F[:, 0]], cam[F[:, 2]]-cam[F[:, 0]])
    if nrm is None:
        for k in range(3): np.add.at(n, F[:, k], fn)
    else: n = np.stack([nrm[:, 0]*c + nrm[:, 1]*s, -nrm[:, 0]*s + nrm[:, 1]*c, nrm[:, 2]], 1)   # Ecknormalen wie im Spiel
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12
    if nrm is None: n[n[:, 1] > 0] *= -1   # beidseitig beleuchtet (sonst flackert es im Video)
    L = np.array([-.45, -.65, .62]); L /= np.linalg.norm(L); licht = .55 + .75*np.clip(n @ L, 0, 1) + .12*np.clip(n[:, 2], 0, 1)
    _raster(X, Y, tiefe, pk.uv[:, 0], pk.uv[:, 1], licht, F, pk.tex, bild, zb)

def leinwand(W, H, grund=(150, 160, 168)): b = np.empty((H, W, 3)); b[:] = grund; return b, np.full((H, W), 1e9)

if __name__ == '__main__':
    ordner, aus = sys.argv[1:3]; kopf = os.environ.get('KOPF'); kacheln = []
    for spez in sys.argv[3:]:
        t = spez.split(':'); kit, art, clip, f = t[:4]; block = int(t[4]) if len(t) > 4 else 0; winkel = float(t[5]) if len(t) > 5 else 0; look = int(t[6]) if len(t) > 6 else 0
        pk = Paket(ordner, kit); B = Bew(ordner, art); c = B.cl[clip]; V = haut(pk, B, c['row'] + block*B.block + int(f) % c['len'])
        if kopf: b, z = leinwand(300, 340); zeichne(b, z, pk, V, winkel, look, (150, 170 + 1.66*900), 900)
        else: b, z = leinwand(300, 520); zeichne(b, z, pk, V, winkel, look, (150, 490), 230)
        b = np.ascontiguousarray(b.astype(np.uint8)); cv2.putText(b, f'{kit} {clip} {f} {int(winkel)}', (6, 14), 0, .38, (20, 20, 20), 1); kacheln.append(b)
    n = int(os.environ.get('SPALTEN', 6))
    while len(kacheln) % n: kacheln.append(np.zeros_like(kacheln[0]))
    cv2.imwrite(aus, np.vstack([np.hstack(kacheln[i:i+n]) for i in range(0, len(kacheln), n)]).astype(np.uint8)); print(aus)
