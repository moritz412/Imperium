"""Netz- und Rauschwerkzeuge fuer Figuren v2 (numpy, numba, embree, bpy nur fuer Unterteilen/Voxel/Dezimieren)."""
import numpy as np, numba as nb, bpy, trimesh
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector

# ---------- Rauschen ----------
@nb.njit(fastmath=True, cache=True)
def _h(i, j, k):
    h = (i * 374761393 + j * 668265263 + k * 1274126177) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1103515245) & 0xffffffff
    h = ((h ^ (h >> 16)) * 73244475) & 0xffffffff
    return ((h ^ (h >> 15)) & 0xffffff) / 16777215.
@nb.njit(parallel=True, fastmath=True, cache=True)
def _vn(P, out):
    for n in nb.prange(P.shape[0]):
        x, y, z = P[n, 0], P[n, 1], P[n, 2]; i, j, k = int(np.floor(x)), int(np.floor(y)), int(np.floor(z))
        u, v, w = x - i, y - j, z - k; u = u*u*(3-2*u); v = v*v*(3-2*v); w = w*w*(3-2*w); s = 0.
        for a in range(2):
            for b in range(2):
                for c in range(2): s += _h(i+a, j+b, k+c) * (u if a else 1-u) * (v if b else 1-v) * (w if c else 1-w)
        out[n] = s
def vn(P, f=1., s=0.):
    P = np.ascontiguousarray(np.asarray(P, 'f8') * f + s * 17.31 + 100.); o = np.empty(len(P)); _vn(P, o); return o
def fbm(P, f=1., okt=4, s=0.):
    r = 0; a = .5; t = 0
    for k in range(okt): r = r + a * vn(P, f * 2**k, s + k); t += a; a *= .5
    return r / t
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t*t*(3-2*t)
def mix(a, b, t):
    a, b, t = np.asarray(a), np.asarray(b), np.asarray(t); v = max((a, b), key=lambda q: q.ndim)
    if t.ndim == 1 and (v.ndim == 2 or (v.ndim == 1 and v.shape == (3,) and len(t) != 3)): t = t[:, None]
    return a * (1 - t) + b * t
def norm(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

# ---------- Netz: P (n,3), F (m,3) ----------
def tri(F):
    F = np.asarray(F)
    if F.shape[1] == 3: return F
    q = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]]]); return q[(q[:, 0] != q[:, 1]) & (q[:, 1] != q[:, 2]) & (q[:, 0] != q[:, 2])]
def normalen(P, F):
    F = tri(F); a = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros_like(P)
    for k in range(3): np.add.at(N, F[:, k], a)
    return norm(N)
def aufraeumen(P, F, *attr):
    u, inv = np.unique(F, return_inverse=True); return (P[u], inv.reshape(F.shape)) + tuple(a[u] for a in attr)
def verschweissen(P, F, eps=1e-5):
    k = np.round(P / eps).astype('i8'); _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True); F = inv.reshape(-1)[F]; F = tri(F)
    return P[i], F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
def fuege(*N):
    P, F, o = [], [], 0
    for p, f in N: P.append(p); F.append(tri(f) + o); o += len(p)
    return np.concatenate(P), np.concatenate(F)
def _obj(P, F):
    me = bpy.data.meshes.new('m'); me.from_pydata(P.tolist(), [], [list(dict.fromkeys(f)) for f in np.asarray(F).tolist()]); me.update()
    o = bpy.data.objects.new('o', me); bpy.context.scene.collection.objects.link(o); return o
def _aus(o, uv=False):
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh(); me.calc_loop_triangles()
    P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', P); T = np.empty(len(me.loop_triangles) * 3, 'i4'); me.loop_triangles.foreach_get('vertices', T)
    r = (P.reshape(-1, 3), T.reshape(-1, 3)); e.to_mesh_clear(); bpy.data.objects.remove(o); return r
def unterteile(P, F, n=1): o = _obj(P, F); m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = n; return _aus(o)
def voxel(P, F, g): o = _obj(P, F); m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = g; m.use_smooth_shade = True; return _aus(o)
def glatt(P, F, n=10, lam=.5):
    F = tri(F); E = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0)
    import scipy.sparse as sp; A = sp.coo_matrix((np.ones(len(E) * 2), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (len(P),) * 2).tocsr(); d = np.maximum(np.asarray(A.sum(1)).ravel(), 1)
    for k in range(n):
        P = P + lam * (A @ P / d[:, None] - P); P = P - (lam * 1.04) * (A @ P / d[:, None] - P)
    return P
def dezimiere(P, F, ziel, gew=None):
    """gew (0..1 je Ecke): 0 = moeglichst erhalten"""
    F = tri(F)
    if len(F) <= ziel: return P, F
    o = _obj(P, F); m = o.modifiers.new('d', 'DECIMATE')
    if gew is not None:
        g = o.vertex_groups.new(name='g'); q = np.round(gew * 20).astype(int)
        for k in np.unique(q): g.add(np.flatnonzero(q == k).tolist(), k / 20, 'REPLACE')
        m.vertex_group = 'g'; m.vertex_group_factor = 1.
    m.ratio = ziel / len(F); m.use_collapse_triangulate = True; return _aus(o)
class Strahl:
    def __init__(s, P, F): s.P, s.F = P, tri(F); s.N = normalen(P, F); s.m = trimesh.Trimesh(P, s.F, process=False); s.r = RayMeshIntersector(s.m)
    def treffer(s, o, d):
        """erster Treffer je Strahl: (Abstand inf wenn keiner, Punkt, glatte Normale)"""
        ti = s.r.intersects_first(o, d); ok = ti >= 0; t = np.full(len(o), np.inf); X = o.copy(); N = np.zeros_like(o)
        T = s.F[ti[ok]]; a, b, c = s.P[T[:, 0]], s.P[T[:, 1]], s.P[T[:, 2]]; n = np.cross(b - a, c - a); den = (n * d[ok]).sum(1); den = np.where(np.abs(den) < 1e-12, 1e-12, den)
        tt = ((a - o[ok]) * n).sum(1) / den; x = o[ok] + d[ok] * tt[:, None]; A = np.maximum((n * n).sum(1), 1e-18)
        w1 = (np.cross(x - a, c - a) * n).sum(1) / A; w2 = (np.cross(b - a, x - a) * n).sum(1) / A
        w1 = np.clip(w1, 0, 1); w2 = np.clip(w2, 0, 1); w0 = np.clip(1 - w1 - w2, 0, 1)
        t[ok] = tt; X[ok] = x; N[ok] = norm(s.N[T[:, 0]] * w0[:, None] + s.N[T[:, 1]] * w1[:, None] + s.N[T[:, 2]] * w2[:, None]); return t, X, N
    def projiziere(s, p, n, weit=.03):
        o = p + n * weit; t, X, N = s.treffer(o, -n); t2, X2, N2 = s.treffer(p - n * .0005, -n * 0 + n)
        gut = (t < weit * 2.2) & ((N * n).sum(1) > .05); 
        k = ~gut
        if k.any():
            d, i = cKDTree(s.P).query(p[k]); X[k] = s.P[i]; Nn = s.N[i]; Nn[(Nn * n[k]).sum(1) < .05] = n[k][(Nn * n[k]).sum(1) < .05]; N[k] = Nn
        return X, N
def ao(S, p, n, strahlen=48, weite=.35, seed=1):
    """Umgebungsverdeckung an Punkten p gegen Strahl-Szene S."""
    r = np.random.default_rng(seed); hit = np.zeros(len(p)); t = norm(np.cross(n, np.where(np.abs(n[:, :1]) < .8, [[1., 0, 0]], [[0, 1., 0]]))); b = np.cross(n, t)
    for k in range(strahlen):
        u = (k + r.random(len(p))) / strahlen; f = 2 * np.pi * ((k * .618034) + r.random(len(p))); c = np.sqrt(u); s_ = np.sqrt(1 - u)
        d = t * (np.cos(f) * c)[:, None] + b * (np.sin(f) * c)[:, None] + n * s_[:, None]; o = p + n * .0015 + d * .0005
        ti = S.r.intersects_first(o, d); h = ti >= 0
        if h.any():
            T = S.F[ti[h]]; a = S.P[T[:, 0]]; nn = np.cross(S.P[T[:, 1]] - a, S.P[T[:, 2]] - a); den = (nn * d[h]).sum(1); tt = ((a - o[h]) * nn).sum(1) / np.where(np.abs(den) < 1e-12, 1e-12, den); hit[h] += np.clip(1 - tt / weite, 0, 1)
    return 1 - hit / strahlen

# ---------- Grundformen ----------
def gitter(X, zu_u=False, zu_v=False):
    """X (nu,nv,3) -> Netz"""
    nu, nv = X.shape[:2]; i = np.arange(nu * nv).reshape(nu, nv); I = np.r_[i, i[:1]] if zu_u else i; I = np.c_[I, I[:, :1]] if zu_v else I
    return X.reshape(-1, 3), np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4)
def blech(X, dicke, N=None):
    """offene Flaeche X (nu,nv,3) mit Dicke nach innen: geschlossener Koerper"""
    P, F = gitter(X); n = normalen(P, F) if N is None else N.reshape(-1, 3); nu, nv = X.shape[:2]; Q = P - n * (dicke if np.ndim(dicke) == 0 else np.reshape(dicke, (-1, 1))); m = len(P); i = np.arange(m).reshape(nu, nv)
    r = np.r_[i[:-1, 0], i[-1, :-1], i[1:, -1][::-1], i[0, 1:][::-1]]; r2 = np.roll(r, -1)
    R = np.stack([r2, r, r + m, r2 + m], 1); return np.r_[P, Q], np.r_[F, F[:, [0, 3, 2, 1]] + m, R]
def rahmen(a): a = norm(np.asarray(a, 'f8')); t = np.cross(a, [0, 0, 1.] if abs(a[2]) < .9 else [1., 0, 0]); t = norm(t); return t, np.cross(a, t), a
def dreher(prof, seg, ort=(0, 0, 0), achse=(0, 0, 1), x=None):
    """Drehkoerper: prof [(r,h)], entlang achse"""
    t, b, a = rahmen(achse)
    if x is not None: t = norm(np.asarray(x) - a * np.dot(x, a)); b = np.cross(a, t)
    f = np.arange(seg) / seg * 2 * np.pi; pr = np.asarray(prof, 'f8')
    X = np.asarray(ort) + pr[:, None, :1] * (np.cos(f)[None, :, None] * t + np.sin(f)[None, :, None] * b) + pr[:, None, 1:2] * a; P, F = gitter(X, zu_v=True); return P, F[:, ::-1]
def schlauch(bahn, r, seg=6, zu=False, deckel=True, flach=1., oben=None):
    bahn = np.asarray(bahn, 'f8'); n = len(bahn); r = np.broadcast_to(r, n); T = norm(np.roll(bahn, -1, 0) - np.roll(bahn, 1, 0)) if zu else norm(np.gradient(bahn, axis=0)); t, b, _ = rahmen(T[0])
    if oben is not None: t = norm(np.asarray(oben, 'f8') - T[0] * np.dot(oben, T[0]))
    X = []; f = np.arange(seg) / seg * 2 * np.pi + np.pi / seg * (seg == 4)
    for i in range(n): t = norm(t - T[i] * np.dot(t, T[i])); b = np.cross(T[i], t); X.append(bahn[i] + r[i] * (np.cos(f)[:, None] * t + flach * np.sin(f)[:, None] * b))
    P, F = gitter(np.array(X), zu_u=zu, zu_v=True); F = F[:, ::-1]
    if deckel and not zu:
        P = np.r_[P, bahn[:1], bahn[-1:]]; m = n * seg; k = np.arange(seg); q = (k + 1) % seg
        F = np.r_[F, np.stack([q * 0 + m, q, k, k], 1)[:, [0, 1, 2, 2]], np.stack([q * 0 + m + 1, k + m - seg, q + m - seg, q + m - seg], 1)]
    return P, F
def schneide(P, F, f):
    """Dreiecke sauber an f=0 abschneiden (behalten wird f>0)"""
    F = tri(F); v = f[F] > 0; n = v.sum(1); Q = [P]; o = len(P); cache = {}; neu = []; aus = [F[n == 3]]
    def m(a, b):
        nonlocal o
        k = (min(a, b), max(a, b))
        if k not in cache: t = f[a] / (f[a] - f[b]); t = min(max(t, .02), .98) if False else t; neu.append(P[a] + (P[b] - P[a]) * t); cache[k] = o; o += 1
        return cache[k]
    R = []
    for T, s in zip(F[(n == 1) | (n == 2)], v[(n == 1) | (n == 2)]):
        if s.sum() == 1: i = int(np.argmax(s)); a, b, c = T[i], T[(i+1) % 3], T[(i+2) % 3]; R.append([a, m(a, b), m(a, c)])
        else: i = int(np.argmin(s)); a, b, c = T[i], T[(i+1) % 3], T[(i+2) % 3]; x, y = m(a, b), m(a, c); R += [[x, b, c], [x, c, y]]
    P2 = np.r_[P, np.array(neu)] if neu else P; F2 = np.r_[aus[0], np.array(R, 'i8').reshape(-1, 3)]; P2, F2 = aufraeumen(P2, F2)
    return verschweissen(P2, F2, 2e-4)
def groesstes(P, F):
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as cc
    n = len(P); A = sp.coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (n, n)); _, c = cc(A, directed=False); g = np.bincount(c[F[:, 0]]).argmax(); return aufraeumen(P, F[c[F[:, 0]] == g])
