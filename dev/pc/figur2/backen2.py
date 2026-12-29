"""Atlas packen, Texturen backen (Farbe, Normale+Maske, AO/Rauheit/Metall), Stufen dezimieren, Paket schreiben."""
import numpy as np, xatlas, cv2, json, base64, bpy, io, time
import netz as N
from netz import norm, ss
def uvpack(teile, res=1024):
    at = xatlas.Atlas(); po = xatlas.PackOptions(); po.padding = 3; po.resolution = res; po.bilinear = True; po.bruteForce = False; co = xatlas.ChartOptions(); co.max_cost = 16.; co.normal_deviation_weight = .6; co.roundness_weight = .01; co.straightness_weight = 2.; co.normal_seam_weight = 1.; co.max_iterations = 3
    for t in teile: at.add_mesh((t['l'][0] * t['d']).astype('f4'), t['l'][1].astype('u4'))
    lo, hi = 40., 1500.
    def pack(tpu):
        a = xatlas.Atlas(); p = xatlas.PackOptions(); p.padding = 3; p.resolution = res; p.texels_per_unit = tpu; p.bilinear = True
        for t in teile: a.add_mesh((t['l'][0] * t['d']).astype('f4'), t['l'][1].astype('u4'))
        a.generate(co, p); return a
    best = None
    for _ in range(9):
        m = (lo * hi) ** .5; a = pack(m)
        if a.atlas_count == 1 and max(a.width, a.height) <= res: lo = m; best = a
        else: hi = m
    print('  Texeldichte', round(lo), 'px/m, Belegung', round(best.utilization, 2), 'Inseln', best.chart_count); W, H = best.width, best.height
    for i, t in enumerate(teile):
        v, f, uv = best[i]; t['vm'] = v; t['F'] = f.astype('i8'); t['uv'] = uv * [W, H] / res if uv.max() <= 1.0001 else uv / res
    return lo
def raster(teile, res, saum=0.):
    """je Texel: Teil, Dreieck, Baryzentrik (konservativ genug durch spaeteres Ausbluten).
    saum > 0: zweiter Durchgang fuer schmale Dreiecke, die keine Texelmitte treffen (sonst blutet fremde Farbe ein: helle Zaehnchen an Mundwinkeln)."""
    ID = np.full((res, res), -1, 'i4'); PT = np.full((res, res), -1, 'i4'); B = np.zeros((res, res, 3), 'f4')
    for durchgang in (0., saum) if saum else (0.,):
        for k, t in enumerate(teile):
            U = t['uv'] * res - .5
            for j, f in enumerate(t['F']):
                a, b, c = U[f]; x0, y0 = np.floor(np.minimum(np.minimum(a, b), c) - durchgang).astype(int); x1, y1 = np.ceil(np.maximum(np.maximum(a, b), c) + durchgang).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, res - 1), min(y1, res - 1)
                if x1 < x0 or y1 < y0: continue
                X, Y = np.meshgrid(np.arange(x0, x1 + 1), np.arange(y0, y1 + 1)); d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
                if abs(d) < 1e-9: continue
                w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / d; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / d; w0 = 1 - w1 - w2
                tol = [1e-4 + durchgang * np.linalg.norm(q - r) / abs(d) for q, r in ((b, c), (c, a), (a, b))]; m = (w0 >= -tol[0]) & (w1 >= -tol[1]) & (w2 >= -tol[2])
                if durchgang: m &= PT[Y, X] < 0
                Y, X = Y[m], X[m]; W = np.clip(np.stack([w0[m], w1[m], w2[m]], 1), 0, 1); W /= np.maximum(W.sum(1, keepdims=True), 1e-9); ID[Y, X] = j; PT[Y, X] = k; B[Y, X] = W
    return PT, ID, B
def blute(I, m, n=8):
    I = I.copy(); m = m.copy(); ker = np.ones((3, 3), 'f4')
    for _ in range(n):
        w = cv2.filter2D(m.astype('f4'), -1, ker, borderType=0); s = cv2.filter2D(I * m[..., None].astype('f4'), -1, ker, borderType=0); s = s[..., None] if s.ndim == 2 else s; neu = (~m) & (w > 0); I[neu] = s[neu] / w[neu][:, None]; m |= neu
    return I
def backe(fig, res=1024, strahlen=40, ss_=1, ruhe=True):
    fig.verdecke(); T = fig.teile; t0 = time.time(); tpu = uvpack(T, res); R = res * ss_; PT, ID, B = raster(T, R, getattr(fig, 'saum_texel', 0.)); print('  Raster', round(time.time() - t0, 1))
    alb = np.zeros((R, R, 3), 'f4'); nor = np.zeros((R, R, 3), 'f4'); nor[..., 2] = 1; orm = np.zeros((R, R, 3), 'f4'); orm[..., 0] = 1; msk = np.zeros((R, R), 'f4'); H = np.zeros((R, R), 'f4')
    szenen = {}
    sicht = lambda t: t['var'] if t['var'] != 255 else 1   # Verschattung nur durch Teile, die im selben Look zu sehen sind
    for g in {(t['g'], sicht(t)) for t in T}: szenen[g] = N.Strahl(*N.fuege(*[t['l'] for t in T if t['g'] == g[0] and (t['var'] & g[1]) == g[1]]))
    for k, t in enumerate(T):
        P, F = t['l'][0][t['vm']], t['F']; n0 = N.normalen(*t['l']); 
        if t.get('hart'): n0 = None
        t['P'] = P; t['N'] = (N.normalen(t['l'][0], t['l'][1]) if n0 is None else n0)[t['vm']]
        # harte Kanten: Normale je Ecke nur bei Flachteilen ueber Winkel getrennt (kommt aus der Normalkarte)
        y, x = np.nonzero(PT == k)
        if not len(y): continue
        f = F[ID[y, x]]; b = B[y, x][..., None]; p = (P[f] * b).sum(1); n = norm((t['N'][f] * b).sum(1)); hs = t.setdefault('hs', fig.S if t['h'][0] is fig.hP else N.Strahl(*t['h'])); q, hn = hs.projiziere(p, n, t.get('weit', .025))
        A = N.ao(szenen[(t['g'], sicht(t))], p + n * .001, n, strahlen); m = t['mal'](q, hn)
        if t['g'] == 'koerper':   # Feldzugsschmutz (25.12.2026): Staub und Schlamm von unten, Griffspuren, weniger satte Farben
            zz = p[:, 2]; fl = N.fbm(p, 8, 3, 31); sk = np.clip((.62 - zz) / .55, 0, 1) ** 1.3 * (.35 + .9 * fl); sk = sk * (.30 * N.ss(.07, .11, zz) if t['n'].startswith('fell') else 1.); fl = fl * (.55 if t['n'] == 'decke' else 1.); lu = m['c'] @ np.array([.3, .59, .11]); m['c'] = lu[:, None] + (m['c'] - lu[:, None]) * .88
            m['c'] = N.mix(m['c'], np.array([.36, .295, .215]) * (.75 + .5 * fl)[:, None], np.clip(sk, 0, .72)); m['r'] = np.clip(m['r'] + sk * .25, 0, 1); m['m'] = m['m'] * (1 - np.clip(sk, 0, .7)); m['c'] = m['c'] * (1 - .16 * N.ss(.52, .78, fl))[:, None]
        else:   # Schild und Waffen: abgegriffen, matter, Schrammen
            fl = N.fbm(p, 9, 3, 37); lu = m['c'] @ np.array([.3, .59, .11]); m['c'] = (lu[:, None] + (m['c'] - lu[:, None]) * .86) * (1 - .24 * N.ss(.48, .78, fl) - .06)[:, None]
        if 'klasse' in t: m['m'] = np.full(len(p), t['klasse'])   # Einwohner: Stoffklasse statt Metall (Haut .5, Stoff 1, Haar .25) für den Schlachtkern
        # Tangentenrahmen aus UV (wie im Shader: dP/du, dP/dv)
        u = t['uv'] * R; a0, a1, a2 = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; d1, d2 = u[F[:, 1]] - u[F[:, 0]], u[F[:, 2]] - u[F[:, 0]]; det = d1[:, 0] * d2[:, 1] - d2[:, 0] * d1[:, 1]; det = np.where(np.abs(det) < 1e-9, 1e-9, det)[:, None]
        S = ((a1 - a0) * d2[:, 1:] - (a2 - a0) * d1[:, 1:]) / det; Tt = ((a2 - a0) * d1[:, :1] - (a1 - a0) * d2[:, :1]) / det; mpt = (np.linalg.norm(S, axis=1) + np.linalg.norm(Tt, axis=1)) / 2; S, Tt = norm(S)[ID[y, x]], norm(Tt)[ID[y, x]]
        M3 = np.stack([S, Tt, n], -1); de = np.linalg.det(M3); M3[np.abs(de) < 1e-3] = np.eye(3); nt = np.linalg.solve(M3, hn[..., None])[..., 0]; nt[np.abs(de) < 1e-3] = [0, 0, 1]
        for q_ in ('c', 'h', 'r', 'm'): 
            if not np.isfinite(m[q_]).all(): print('   NaN', t['n'], q_, (~np.isfinite(m[q_])).sum()); m[q_] = np.nan_to_num(m[q_])
        if not np.isfinite(nt).all() or not np.isfinite(A).all(): print('   NaN nt', t['n'], (~np.isfinite(nt)).sum(), (~np.isfinite(hn)).sum(), (~np.isfinite(A)).sum()); nt[~np.isfinite(nt).all(1)] = [0, 0, 1]
        alb[y, x] = m['c']; nor[y, x] = nt; orm[y, x] = np.stack([A, m['r'], m['m']], 1); msk[y, x] = m['k']; H[y, x] = m['h'] / np.maximum(mpt[ID[y, x]], 1e-6)
    voll = PT >= 0; ab = blute(orm[..., :1].copy(), voll, 3); ab = cv2.medianBlur((ab.reshape(R, R) * 255).astype('u1'), 7).astype('f4') / 255; orm[..., 0] = cv2.GaussianBlur(ab, (0, 0), .8)
    voll = PT >= 0; Hb = blute(H[..., None], voll, 3); Hb = Hb[..., 0] if Hb.ndim == 3 else Hb; dx = cv2.Sobel(Hb.astype('f4'), cv2.CV_32F, 1, 0, ksize=3) / 8; dy = cv2.Sobel(Hb.astype('f4'), cv2.CV_32F, 0, 1, ksize=3) / 8
    nor[..., 0] -= np.clip(dx, -2, 2) * nor[..., 2]; nor[..., 1] -= np.clip(dy, -2, 2) * nor[..., 2]; nor = norm(nor); nor[..., 2] = np.maximum(nor[..., 2], .05)
    # Hoehlungen in der Farbe leicht betonen
    ho = cv2.GaussianBlur(Hb, (0, 0), 2.2) - Hb; alb *= (1 - np.clip(ho, 0, 1.2) * .28)[..., None]; alb *= (.80 + .20 * orm[..., :1])
    alb, nor, orm = blute(alb, voll), norm(blute(nor, voll)), blute(orm, voll); mk = blute(msk[..., None], voll, 8); mk = mk[..., 0] if mk.ndim == 3 else mk
    if ss_ > 1: z = lambda i: cv2.resize(i, (res, res), interpolation=cv2.INTER_AREA); alb, nor, orm, mk = z(alb), norm(z(nor)), z(orm), z(mk)
    fig.tex = dict(a=np.clip(alb, 0, 1), n=np.dstack([nor[..., 0] * .5 + .5, nor[..., 1] * .5 + .5, np.round(mk) / 2]), r=np.clip(orm, 0, 1)); fig.tpu = tpu; print('  gebacken', round(time.time() - t0, 1), 's'); return fig
def stufen(fig, ziele=(None, 1700, 480)):
    """alle Teile zu einem Netz, Gewichte je Ecke, dann je Look-Gruppe getrennt Dezimieren mit UV (Varianten liegen ineinander)"""
    P = []; Nn = []; U = []; W = []; F = []; G = []; o = 0
    for t in fig.teile:
        w = t['gew'](t['P']); P.append(t['P']); Nn.append(t['N']); U.append(t['uv']); W.append(w); F.append(t['F'] + o); G.append(np.full(len(t['P']), t['var'])); o += len(t['P'])
    P, Nn, U, W, F, G = map(np.concatenate, (P, Nn, U, W, F, G)); MK = np.concatenate([np.round(t['ges'](t['P'], t['N']) * 255).astype('u1') if 'ges' in t else np.zeros((len(t['P']), 3), 'u1') for t in fig.teile]); aus = [pack(P, Nn, U, W, F, G)]; aus[0]['mk'] = b64(MK) if MK.any() else None; aus[0] = {k_: v_ for k_, v_ in aus[0].items() if v_ is not None}; gF = G[F[:, 0]]; eins = (gF & 1).astype(bool).sum()
    for z in ziele[1:]:
        T = []; n = 0
        for g in np.unique(G):
            kg = G == g; mp = np.cumsum(kg) - 1; Fg = mp[F[gF == g]]; p, nn, uv, ww, f = dez(P[kg], U[kg], W[kg], Fg, min(1, z / eins) * (1.15 if g != 255 and z < 1000 else 1)); T.append((p, nn, uv, ww, f + n, np.full(len(p), g))); n += len(p)
        aus.append(pack(*[np.concatenate([t[k] for t in T]) for k in range(6)]))
    fig.stufen = aus; print('  Dreiecke', [s['tris'] for s in aus], 'davon Look 1', eins, 'Ecken', [s['n'] for s in aus]); return fig
def dez(P, U, W, F, anteil):
    from scipy.spatial import cKDTree; tr = cKDTree(P); me = bpy.data.meshes.new('l')
    kP, inv = np.unique(np.round(P, 5), axis=0, return_inverse=True); inv = inv.reshape(-1); f2 = inv[F]; ok = (f2[:, 0] != f2[:, 1]) & (f2[:, 1] != f2[:, 2]) & (f2[:, 0] != f2[:, 2]); f2 = f2[ok]; F2 = F[ok]
    _, ui = np.unique(np.sort(f2, 1), axis=0, return_index=True); ui.sort(); f2, F2 = f2[ui], F2[ui]
    me.from_pydata(kP.tolist(), [], f2.tolist()); uvl = me.uv_layers.new(name='u'); uvl.data.foreach_set('uv', U[F2].reshape(-1)); me.update(); ob = bpy.data.objects.new('l', me); bpy.context.scene.collection.objects.link(ob); m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = anteil; m.use_collapse_triangulate = True
    e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); mm = e.to_mesh(); mm.calc_loop_triangles(); p = np.empty(len(mm.vertices) * 3); mm.vertices.foreach_get('co', p); p = p.reshape(-1, 3); l = np.empty(len(mm.loop_triangles) * 3, 'i4'); mm.loop_triangles.foreach_get('loops', l); lv = np.empty(len(mm.loops), 'i4'); mm.loops.foreach_get('vertex_index', lv); lu = np.empty(len(mm.loops) * 2); mm.uv_layers[0].data.foreach_get('uv', lu); lu = lu.reshape(-1, 2); e.to_mesh_clear(); bpy.data.objects.remove(ob)
    key = np.c_[lv[l], np.round(lu[l] * 4096)]; _, i, iv = np.unique(key, axis=0, return_index=True, return_inverse=True); pv = p[lv[l][i]]; uv = lu[l][i]; f = iv.reshape(-1, 3)
    d, j = tr.query(pv, k=min(3, len(P))); w = 1 / np.maximum(d, 1e-5); w /= w.sum(1, keepdims=True); ww = (W[j] * w[..., None]).sum(1)
    hart = (W[j[:, 0]].max(1) > .999); ww[hart] = W[j[hart, 0]]; return pv, N.normalen(p, lv[l].reshape(-1, 3))[lv[l][i]], uv, ww, f
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
def pack(P, Nn, U, W, F, G):
    i = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, i, 1); w /= np.maximum(w.sum(1, keepdims=True), 1e-9); w8 = np.round(w * 255).astype(int); w8[:, 0] += 255 - w8.sum(1); T = lambda v: np.stack([v[:, 0], v[:, 2], -v[:, 1]], 1); p = T(P); lo, sp = p.min(0), np.ptp(p, 0)
    return dict(n=len(P), tris=len(F), lo=[round(float(x), 5) for x in lo], sp=[round(float(x), 5) for x in sp], pos=b64(np.round((p - lo) / sp * 65535).astype('<u2')), nrm=b64(np.round(T(Nn) * 127).astype('i1')), uv=b64(np.round(np.clip(U, 0, 1) * 65535).astype('<u2')), idx=b64(F.astype('<u2')), si=b64(i.astype('u1')), sw=b64(w8.clip(0, 255).astype('u1')), vg=b64(G.astype('u1')))
def schreibe(fig, id_, ordner, clips):
    import os; q = dict(a=(86, 1), n=(90, 1), r=(82, .5)); u = {}
    for k, (qq, f) in q.items():
        I = (fig.tex[k] * 255 + .5).astype('u1')[..., ::-1]
        if f != 1: I = cv2.resize(I, None, fx=f, fy=f, interpolation=cv2.INTER_AREA)
        cv2.imwrite(os.path.join(ordner, f'f2_{id_}_{k}.webp'), I, [cv2.IMWRITE_WEBP_QUALITY, qq])
    json.dump(dict(v=2, id=id_, clips=clips, stufen=fig.stufen), open(os.path.join(ordner, f'f2_{id_}.json'), 'w'), separators=(',', ':'))
    print('  geschrieben', [f'{x}: {os.path.getsize(os.path.join(ordner, x))//1024} KB' for x in sorted(os.listdir(ordner)) if x.startswith('f2_' + id_ + '.') or x.startswith('f2_' + id_ + '_')])
