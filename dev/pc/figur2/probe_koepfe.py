"""PROBE „Bewegung“: gemeinsames Kopfpaket für alle Bausätze – 12 Kopfformen (MakeHuman-Ziele, gleiche Netzstruktur), Haar und Bart als Strähnenkarten
(ebenfalls gleiche Struktur je Stil), damit EIN Netz mit Merkmalen je Mann alle Varianten zeichnet. Keine realen Personen (Zufallsmischung der Formziele).
  python3 probe_koepfe.py <koerperordner> ../../proto/figuren
Ergebnis: probe_koepfe.json, probe_koepfe_a.webp (Haut, 4×3 Kacheln), probe_koepfe_m.webp (R Braue, G Bartfläche, B Kopfhaut), probe_koepfe_h.webp (Strähnen, Alpha)."""
import sys, os, json, base64, time, numpy as np, cv2, bpy, addon_utils
O, AUS = sys.argv[1:3]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import netz as N, malen as L, backen2 as B2
from netz import ss, fbm, vn, norm, mix
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services import HumanService, TargetService
MP = os.path.join(bpy.utils.user_resource('EXTENSIONS'), 'user_default/mpfb/data/targets'); A = L.A
t0 = time.time()

# ---------- Grundkopf (derselbe, auf dem die Helme der Bausätze sitzen) ----------
d = np.load(os.path.join(O, 'koerper_eu.npz')); e_ = np.load(os.path.join(O, 'koerper_eu_reif.npz'))
names = list(d['names']); bones = list(d['bones']); W = d['W']; J = d['J']; jh = bones.index('Head')
wk = W[:, [names.index(x) for x in ('Head', 'Neck1')]].sum(1)
P0 = d['P'] + (e_['P'] - e_['J'][jh] + J[jh] - d['P']) * np.clip(wk, 0, 1)[:, None]
Fq = d['F']; F = N.tri(Fq)
g = lambda n: W[:, names.index(n)]
auge_i = [g('helper-l-eye') > .1, g('helper-r-eye') > .1]
kopf_i = (g('body') > .5) & (P0[:, 2] > 1.452) & (np.abs(P0[:, 0]) < .125)
def teilnetz(maske):
    Fk = F[maske[F].all(1)]; Fk = Fk[(Fk[:, 0] != Fk[:, 1]) & (Fk[:, 1] != Fk[:, 2]) & (Fk[:, 0] != Fk[:, 2])]; u, inv = np.unique(Fk, return_inverse=True); return u, inv.reshape(-1, 3)

# ---------- 12 Köpfe ----------
def formen(name, m, ziele):
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('bl_ext.user_default.mpfb')
    md = TargetService.get_default_macro_info_dict(); md.update(dict(gender=1., height=.52)); md.update(m); b = HumanService.create_human(scale=.1, macro_detail_dict=md)
    a = HumanService.add_builtin_rig(b, 'cmu_mb', import_weights=True)
    for x in b.modifiers:
        if x.type == 'MASK': x.show_viewport = False
    for i, (z, w) in enumerate(ziele): TargetService.load_target(b, os.path.join(MP, z + '.target.gz'), weight=w, name='z%d' % i)
    bpy.context.view_layer.update(); o = b.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = o.to_mesh(); P = np.array([(b.matrix_world @ v.co)[:] for v in me.vertices]); o.to_mesh_clear(); return P
# (Haut, Alter 0..1 MakeHuman, Muskel, Gewicht, Rasseanteile afr/asi/eur, Iris)
KOEPFE = [('hell', .50, .7, .50, (0, 0, 1), (.20, .30, .42)), ('hell', .66, .8, .38, (0, 0, 1), (.22, .15, .08)), ('hell', .80, .6, .45, (0, .1, .9), (.30, .34, .36)), ('hell', .55, .6, .72, (0, 0, 1), (.16, .24, .14)),
          ('hell', .47, .5, .30, (.1, 0, .9), (.24, .16, .08)), ('oliv', .58, .8, .45, (.15, .15, .7), (.14, .09, .05)), ('oliv', .72, .7, .60, (.1, .3, .6), (.14, .09, .05)), ('oliv', .50, .7, .40, (.3, 0, .7), (.18, .11, .05)),
          ('oliv', .85, .5, .35, (0, .2, .8), (.20, .18, .14)), ('braun', .60, .8, .45, (.55, .1, .35), (.11, .07, .04)), ('dunkel', .54, .8, .50, (1, 0, 0), (.09, .055, .035)), ('hell', .62, .9, .62, (0, .25, .75), (.24, .32, .40))]
ZIEL = [('nose/nose-hump', 1.0), ('nose/nose-scale-depth', .8), ('nose/nose-scale-horiz', .8), ('nose/nose-scale-vert', .7), ('nose/nose-point', .0), ('nose/nose-point-width', .9), ('nose/nose-flaring', .8), ('nose/nose-curve', 0),
        ('chin/chin-width', .9), ('chin/chin-height', .8), ('chin/chin-prominent', .9), ('chin/chin-bones', .9), ('chin/chin-cleft', .6), ('mouth/mouth-scale-horiz', .6), ('mouth/mouth-upperlip-volume', .5), ('mouth/mouth-lowerlip-volume', .5), ('mouth/mouth-trans', 0),
        ('forehead/forehead-scale-vert', .7), ('forehead/forehead-temple', .6), ('head/head-fat', .5), ('head/head-scale-horiz', .5), ('head/head-scale-vert', .35), ('head/head-scale-depth', .4), ('head/head-age', 0),
        ('ears/*-ear-scale', .7), ('ears/*-ear-wing', .6), ('cheek/*-cheek-bones', .9), ('cheek/*-cheek-volume', .8), ('cheek/*-cheek-inner', .6), ('eyes/*-eye-scale', .35), ('eyebrows/eyebrows-trans', .5), ('neck/neck-scale-horiz', .6), ('neck/neck-scale-depth', .5)]
def pfade(z, s):
    aus = []
    for seite in (('l', 'r') if '*' in z else ('',)):
        basis = z.replace('*', seite)
        for e in (('-incr', '-decr'), ('-up', '-down'), ('-out', '-in'), ('-convex', '-concave')):
            p = basis + e[0 if s >= 0 else 1]
            if os.path.exists(os.path.join(MP, p + '.target.gz')): aus.append(p); break
    return aus
def zufall_ziele(k):
    r = np.random.default_rng(7000 + 97 * k); out = []
    for z, st in ZIEL:
        if st <= 0: continue
        s = np.clip(r.normal(0, .62), -1, 1) * st
        for p in pfade(z, s): out.append((p, float(abs(s))))
    return out
Ps = []
for k, (ton, alter, mus, gew, rasse, iris) in enumerate(KOEPFE):
    Ps.append(formen('k%d' % k, dict(age=alter, muscle=mus, weight=gew, race=dict(african=rasse[0], asian=rasse[1], caucasian=rasse[2])), zufall_ziele(k)))
    print('Kopf', k, ton, alter, len(zufall_ziele(k)), 'Ziele')

# Ausrichten: Schädeldach und Hinterkopf je Achse auf den Grundkopf (Gesicht behält seine Form, Helme und Haar passen)
auge0 = P0[auge_i[0] | auge_i[1]].mean(0)
def schaedel(P): return kopf_i & (g('body') > .5) & ((P0[:, 2] > auge0[2] + .045) | ((P0[:, 1] > 0) & (P0[:, 2] > auge0[2] - .03)))
sm = schaedel(P0)
for k, P in enumerate(Ps):
    for ax in range(3):
        a, b = np.polyfit(P[sm, ax], P0[sm, ax], 1); a = np.clip(a, .9, 1.1) if ax < 2 else np.clip(a, .92, 1.08); b = P0[sm, ax].mean() - a * P[sm, ax].mean(); P[:, ax] = a * P[:, ax] + b
    w = ss(1.452, 1.53, P0[:, 2])[:, None] * np.clip(wk / .9, 0, 1)[:, None]; Ps[k] = P0 + (P - P0) * w   # Halsansatz bleibt am Rumpf

# ---------- gemeinsames Netz: einmal am Grundkopf ausdünnen, jede Variante über Baryzentrik ----------
def duenn(u, f, ziel):
    V = P0[u]; me = bpy.data.meshes.new('d'); me.from_pydata(V.tolist(), [], f.tolist()); me.update(); ob = bpy.data.objects.new('d', me); bpy.context.scene.collection.objects.link(ob)
    m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, ziel / len(f)); m.use_collapse_triangulate = True
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); mm = ev.to_mesh(); mm.calc_loop_triangles(); p = np.array([v.co[:] for v in mm.vertices]); t = np.array([tr.vertices[:] for tr in mm.loop_triangles]); ev.to_mesh_clear(); bpy.data.objects.remove(ob)
    S = N.Strahl(V, f); nn = N.normalen(p, t); q = np.empty_like(p); tri = np.empty(len(p), int); bc = np.empty((len(p), 3))
    for i, x in enumerate(p):
        c = V[f].mean(1) if i == 0 else c; near = np.argsort(((c - x) ** 2).sum(1))[:24]; best = 1e9
        for j in near:
            a, b_, cc = V[f[j]]; v0, v1, v2 = b_ - a, cc - a, x - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; den = d00 * d11 - d01 * d01
            if abs(den) < 1e-18: continue
            w1, w2 = (d11 * d20 - d01 * d21) / den, (d00 * d21 - d01 * d20) / den; w = np.clip([1 - w1 - w2, w1, w2], 0, 1); w /= w.sum(); qq = w @ V[f[j]]; dd = ((qq - x) ** 2).sum()
            if dd < best: best, tri[i], bc[i] = dd, j, w
    return t, u[f[tri]], bc
bpy.ops.wm.read_factory_settings(use_empty=True)
u_k, f_k = teilnetz(kopf_i); tH, iH, bH = duenn(u_k, f_k, 2200)
augen = []
for m in auge_i:
    u, f = teilnetz(m); vorn = P0[u][f].mean(1)[:, 1] < P0[u][:, 1].min() + .014; f = f[vorn]; uu, inv = np.unique(f, return_inverse=True); augen.append(duenn(u[uu], inv.reshape(-1, 3), 70))
T = [tH]; I = [iH]; Bc = [bH]; o = len(iH); art = [np.zeros(len(iH), int)]
for k, (t, i, b) in enumerate(augen): T.append(t + o); I.append(i); Bc.append(b); art.append(np.full(len(i), 1 + k)); o += len(i)
T, I, Bc, art = map(np.concatenate, (T, I, Bc, art)); nv = len(I)
auf = lambda P: (P[I] * Bc[..., None]).sum(1)                      # Werte der Grundecken auf das dünne Netz
V0 = auf(P0)

def normalen_hoch(P):   # Normalen vom dichten Netz (weichere Schattierung)
    n = np.zeros_like(P);
    for m in (kopf_i, auge_i[0], auge_i[1]):
        u, f = teilnetz(m); n[u] = N.normalen(P[u], f)
    return norm(auf(n))

# UV: rund um den Kopf, vorn mehr Fläche; Augen bekommen eigene Felder unten
C = np.array([0, auge0[1] + .085, auge0[2] + .0])
def abwickeln():
    # Kopfhaut: Naht hinten in der Mitte (kürzester Kantenweg Scheitel -> Halsrand), dann winkeltreue Abwicklung ohne Überlappung
    import heapq, bmesh
    kv = np.flatnonzero(art == 0); tk = T[art[T[:, 0]] == 0]
    nach = {}
    for t in tk:
        for i in range(3): a_, b_ = int(t[i]), int(t[(i + 1) % 3]); nach.setdefault(a_, set()).add(b_); nach.setdefault(b_, set()).add(a_)
    start = max(nach, key=lambda i: V0[i, 2] - 4 * abs(V0[i, 0])); ziel = min(nach, key=lambda i: V0[i, 2] - V0[i, 1] * .9 + 2 * abs(V0[i, 0]))
    dist = {start: 0}; vor = {}; h = [(0, start)]
    while h:
        d_, a_ = heapq.heappop(h)
        if a_ == ziel: break
        if d_ > dist[a_]: continue
        for b_ in nach[a_]:
            m_ = (V0[a_] + V0[b_]) / 2; nd = d_ + np.linalg.norm(V0[a_] - V0[b_]) * (1 + 400 * m_[0] ** 2 / .01 + 20 * max(0, C[1] + .02 - m_[1]) / .05)
            if nd < dist.get(b_, 1e9): dist[b_] = nd; vor[b_] = a_; heapq.heappush(h, (nd, b_))
    weg = [ziel]
    while weg[-1] != start: weg.append(vor[weg[-1]])
    lok = {v: i for i, v in enumerate(sorted(nach))}; glob = sorted(nach)
    me = bpy.data.meshes.new('u'); me.from_pydata(V0[glob].tolist(), [], [[lok[int(i)] for i in t] for t in tk]); me.update()
    ob = bpy.data.objects.new('u', me); bpy.context.scene.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table()
    for a_, b_ in zip(weg, weg[1:]):
        e_k = bm.edges.get((bm.verts[lok[a_]], bm.verts[lok[b_]]))
        if e_k: e_k.seam = True
    bm.to_mesh(me); bm.free(); me.uv_layers.new()
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.unwrap(method='ANGLE_BASED', margin=.01); bpy.ops.object.mode_set(mode='OBJECT')
    lu = np.array([l.uv[:] for l in me.uv_layers.active.data]).reshape(-1, 3, 2)
    # aufrecht drehen (Scheitel oben) und nicht spiegeln
    vm = {}
    for t, tu in zip(tk, lu):
        for i in range(3): vm.setdefault(int(t[i]), tu[i])
    ids = np.array(list(vm)); Q = np.array([vm[i] for i in ids]); vorn = (V0[ids, 1] < C[1] - .05)
    X = np.stack([V0[ids, 0], V0[ids, 2], np.ones(len(ids))], 1)[vorn]; M = np.linalg.lstsq(X, Q[vorn], rcond=None)[0]
    U, _, Vt = np.linalg.svd(M[:2].T); R_ = U @ Vt                        # Bild von (x,z) -> uv
    lu = lu @ R_                                                             # = R_^T * uv
    # Gesicht vergrößern: radiale Lupe um die Nasenspitze (bleibt überlappungsfrei)
    nasen = int(ids[np.argmin(V0[ids, 1] + 3 * np.abs(V0[ids, 0]) + np.abs(V0[ids, 2] - auge0[2] + .035))]); mitte = vm[nasen] @ R_
    rel = lu - mitte; rr = np.linalg.norm(rel, axis=2, keepdims=True); R0 = rr.max(); lu = rel / np.maximum(rr, 1e-9) * R0 * (np.maximum(rr, 0) / R0) ** .60
    lo = lu.reshape(-1, 2).min(0); hi_ = lu.reshape(-1, 2).max(0); lu = (lu - lo) / (hi_ - lo)
    lu = lu * [.99, .875] + [.005, .12]
    # je Ecke gleiche UV zusammenfassen, sonst verdoppeln
    neu = list(range(nv)); uvl = np.zeros((nv, 2)).tolist(); gesehen = {}; T2 = T.copy(); j_ = 0
    for j in np.flatnonzero(art[T[:, 0]] == 0):
        for c in range(3):
            o_ = int(T[j, c]); q = tuple(np.round(lu[j_, c], 4)); da = gesehen.setdefault(o_, {})
            if q not in da:
                if not da: da[q] = o_; uvl[o_] = list(q)
                else: da[q] = len(neu); neu.append(o_); uvl.append(list(q))
            T2[j, c] = da[q]
        j_ += 1
    return T2, np.array(neu), np.array(uvl)
T, neu_i, uvl = abwickeln()
uvl = np.array(uvl)
for k in (1, 2):
    m = art[neu_i] == k; c = V0[neu_i[m]].mean(0); uvl[m, 0] = (.02 if k == 1 else .16) + .06 + (V0[neu_i[m], 0] - c[0]) / .036 * .12; uvl[m, 1] = .052 + (V0[neu_i[m], 2] - c[2]) / .030 * .095
# Gewichte (Kopf/Hals)
BW = np.stack([g(b) for b in bones], 1); BW = BW / np.maximum(BW.sum(1, keepdims=True), 1e-6); w = auf(BW); w[art > 0] = 0; w[art > 0, jh] = 1
si = np.argsort(-w, 1)[:, :4]; sw = np.take_along_axis(w, si, 1); sw /= sw.sum(1, keepdims=True); sw8 = np.round(sw * 255).astype(int); sw8[:, 0] += 255 - sw8.sum(1)
print('Kopfnetz', len(neu_i), 'Ecken', len(T), 'Dreiecke', round(time.time() - t0), 's')

# ---------- Haut bemalen ----------
HAUT = {'hell': (.640, .455, .350), 'oliv': (.545, .378, .270), 'braun': (.400, .262, .182), 'dunkel': (.268, .175, .128)}
def merkmale(P):
    au = [P[m].mean(0) for m in auge_i]; e = np.array([abs(au[0][0]), min(P[auge_i[0]][:, 1].min(), P[auge_i[1]][:, 1].min()), (au[0][2] + au[1][2]) / 2])
    li = P[g('lips') > .3]; mu = np.array([0, li[:, 1].min(), (li[:, 2].max() + li[:, 2].min()) / 2]); hw = np.percentile(np.abs(li[:, 0]), 98)
    nb = P[kopf_i & (np.abs(P0[:, 0]) < .012) & (P0[:, 2] > mu[2] + .012) & (P0[:, 2] < e[2])]; ns = nb[nb[:, 1].argmin()]
    return dict(e=e, m=mu, ns=ns, hw=hw)
def haaransatz(az, ez): return ez + np.interp(np.abs(az), [0, .45, .75, 1.0, 1.35, 1.6, 1.9, 2.3, np.pi], [.070, .070, .052, .022, .020, .030, -.028, -.052, -.055])
def male(p, n, G, ton, alter, seed, iris):
    e, mu, ns, hw = G['e'], G['m'], G['ns'], G['hw']; b = A(*HAUT[ton]); x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; alt = np.clip((alter - .5) / .35, 0, 1)
    def fl(cx, cy, cz, rx, ry, rz): return np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2))
    vorn = y < e[1] + .075; vv = ss(e[1] + .085, e[1] + .055, y)
    c = b * (.965 + .07 * fbm(p, 26, 3, seed))[:, None] * (1 + .045 * (fbm(p, 300, 2, seed + 3) - .5))[:, None]             # ruhige Haut: nur feine Poren und leichte Tönung
    rot = b * A(1.04, .80, .76)
    c = mix(c, rot, np.clip(.55 * fl(0, ns[1], ns[2], .014, .02, .012) + .30 * fl(.040, e[1] + .02, ns[2] + .006, .020, .03, .016) + .6 * fl(.080, C[1], e[2] - .018, .016, .03, .028), 0, 1))   # Nase, Wangen, Ohren durchblutet
    c = mix(c, b * A(1.06, 1.05, 1.02), .35 * fl(0, e[1] + .012, e[2] + .045, .040, .04, .022))                                # Stirn etwas heller
    # Augenhöhle, Lider
    ax, az_ = x - e[0], z - e[2]; hoehle = np.exp(-(ax / .024) ** 2 - ((az_ - .002) / .013) ** 2) * vv; c = c * (1 - .09 * hoehle)[:, None]
    oben = np.exp(-((az_ - .0062 + 16 * ax ** 2) / .0016) ** 2) * ss(.019, .014, np.abs(ax)) * vv; unten = np.exp(-((az_ + .0052 - 12 * ax ** 2) / .0012) ** 2) * ss(.017, .012, np.abs(ax)) * vv
    falte = np.exp(-((az_ - .0108 + 14 * ax ** 2) / .0014) ** 2) * ss(.020, .014, np.abs(ax)) * vv
    c = mix(c, b * A(.34, .25, .22), np.clip(.85 * oben + .30 * unten + .32 * falte, 0, 1))
    # Nasenschatten, Löcher, Lippen
    c = c * (1 - .45 * fl(.0085, ns[1] + .010, ns[2] - .009, .0045, .012, .0032) - .14 * fl(.017, ns[1] + .014, ns[2] - .002, .004, .014, .010))[:, None]
    lx = x / max(hw, .018); lip = np.exp(-(lx ** 6 + ((z - mu[2]) / (.0085 * np.clip(1 - .5 * lx ** 2, .3, 1))) ** 4)) * ss(mu[1] + .030, mu[1] + .018, y)
    c = mix(c, b * A(.91, .66, .62), lip * .70); spalt = np.exp(-((z - mu[2] + .0006 * np.cos(lx * 3)) / .0014) ** 2 - lx ** 8) * ss(mu[1] + .030, mu[1] + .016, y); c = mix(c, b * A(.34, .20, .18), spalt * .9)
    # Alter: Stirn, Nasolabial, Krähenfüße, Tränensack
    gz = vv; fz = z - e[2]; dl = np.zeros(len(p))
    for k, zf in enumerate((.034, .046)): dl += np.exp(-((fz - zf - .002 * np.sin(x * 90 + k + seed)) / .0016) ** 2) * ss(.048, .028, x) * .55
    nl = hw * .9 + (ns[2] - z) * .42; dl += np.exp(-((x - nl - .002) / .0030) ** 2) * ss(ns[2] + .006, ns[2] - .006, z) * ss(mu[2] - .012, mu[2], z) * .9
    for a_ in (-.4, .0, .4): dl += np.exp(-((fz - (x - .048) * a_) / .0011) ** 2) * ss(.046, .050, x) * ss(.064, .056, x) * .6
    dl += np.exp(-((az_ + .012 + 10 * ax ** 2) / .0018) ** 2) * ss(.018, .012, np.abs(ax)) * .55
    c = c * (1 - np.clip(dl * gz, 0, 1) * (.10 + .26 * alt))[:, None]
    c = c * (1 - (.04 + .10 * alt) * fl(.050, e[1] + .03, mu[2] + .016, .016, .05, .022))[:, None]                          # hohle Wange
    # Masken: Brauen, Bartfläche, Kopfhaut
    br_t = np.clip((x - .008) / .046, 0, 1); bz = e[2] + .0150 + .0058 * np.sin(br_t * 2.2) - .001; dick = .0040 + .0016 * (1 - br_t)
    br = np.exp(-((z - bz) / dick) ** 4) * ss(.006, .013, x) * ss(.058, .046, x) * ss(e[1] + .05, e[1] + .035, y); br *= .75 + .25 * ss(.35, .65, fbm(np.stack([x * 3 - z, z * .3, y * .3], 1), 300, 2, seed + 9))
    kinn = ss(mu[2] + .002, mu[2] - .012, z) * ss(1.492, 1.515, z) * ss(C[1] - .010, C[1] - .040, y)
    ober = np.exp(-((x / (hw * 1.25)) ** 6 + ((z - mu[2] - .0125) / .0062) ** 4)) * ss(mu[1] + .04, mu[1] + .02, y)
    kot = .7 * ss(e[2] + .004, e[2] - .02, z) * ss(1.50, 1.54, z) * ss(.054, .066, x) * ss(C[1] + .004, C[1] - .012, y)
    bart = np.clip(np.maximum(np.maximum(kinn, ober), kot) * (1 - lip), 0, 1) * (.55 + .45 * ss(.3, .7, fbm(p, 520, 2, seed + 11)))
    azi = np.arctan2(p[:, 0], -(p[:, 1] - C[1])); kh = ss(-.004, .006, z - haaransatz(azi, e[2]) + .006 * (fbm(p, 120, 2, seed + 5) - .5) * 2)
    kh = kh * (.75 + .25 * ss(.3, .7, fbm(p, 400, 2, seed + 13)))
    c = c * (.62 + .38 * N.ss(.0, .55, p[:, 2] - 1.35 + n[:, 2] * .10))[:, None] if False else c
    return np.clip(c, 0, 1), np.stack([br, bart * .85, kh], 1)
def male_auge(p, G, m, iris):
    c0 = p[m].mean(0); cx, cz = c0[0], G['e'][2]; dd = np.hypot(p[:, 0] - cx + np.sign(cx) * .0008, p[:, 2] - cz)
    c = np.tile(A(.62, .57, .52), (len(p), 1)); c = mix(c, A(.50, .36, .32), ss(.009, .014, np.abs(p[:, 0] - cx)))
    c = mix(c, A(*iris), ss(.0066, .0056, dd)); c = mix(c, A(*iris) * .4, ss(.0048, .0064, dd) * ss(.0068, .0060, dd)); c = mix(c, A(.015, .012, .010), ss(.0030, .0022, dd))
    c = c * (1 - .50 * ss(cz + .0005, cz + .0055, p[:, 2]))[:, None]                                                          # Lidschatten oben
    return np.where((np.hypot(p[:, 0] - cx + .0018, p[:, 2] - cz - .0022) < .0009)[:, None], A(.85, .84, .80), c)

TW, TH = 256, 341
alb = np.zeros((1024, 1024, 3), 'f4'); msk = np.zeros((1024, 1024, 3), 'f4')
Vs, Ns, Gs = [], [], []
for k, P in enumerate(Ps):
    V = auf(P); Vn = normalen_hoch(P); G = merkmale(P); Vs.append(V); Ns.append(Vn); Gs.append(G); ton, alter, *_, iris = KOEPFE[k]
    u_d, f_d = teilnetz(kopf_i); S = N.Strahl(P[u_d], f_d); ao_s = N.Strahl(*N.fuege((P[u_d], f_d), *[(P[teilnetz(m)[0]], teilnetz(m)[1]) for m in auge_i]))
    pt = dict(uv=(uvl * [1, 1]) * [TW / TH, 1], F=T)
    PT, ID, Bb = B2.raster([pt], TH); PT, ID, Bb = PT[:, :TW], ID[:, :TW], Bb[:, :TW]; yy, xx = np.nonzero(PT == 0); f = T[ID[yy, xx]]; b = Bb[yy, xx][..., None]
    p = (V[neu_i][f] * b).sum(1); n = norm((Vn[neu_i][f] * b).sum(1)); a0 = art[neu_i][f[:, 0]]
    q, qn = S.projiziere(p, n, .006); q = np.where((a0 == 0)[:, None], q, p)
    ao = N.ao(ao_s, q + qn * .0022, qn, 96); ao = np.where(a0 == 0, ao, 1.)
    col, mk = male(q, n, G, ton, alter, 31 * k + 5, iris)
    for i in (1, 2):
        m = a0 == i
        if m.any(): col[m] = male_auge(p[m], G, np.ones(m.sum(), bool), iris); mk[m] = 0
    aoa = np.zeros((TH, TW), 'f4'); aoa[yy, xx] = ao; aoa = B2.blute(aoa[..., None].repeat(3, 2), PT == 0, 8)[..., 0]; ao = cv2.GaussianBlur(aoa.astype('f4'), (0, 0), 1.3)[yy, xx]
    col = col * np.where(a0 == 0, .62 + .38 * np.clip(ao * 1.1, 0, 1), 1.)[:, None]
    ka = np.zeros((TH, TW, 3), 'f4'); km = np.zeros((TH, TW, 3), 'f4'); ka[yy, xx] = col; km[yy, xx] = mk; voll = PT == 0
    ka = B2.blute(ka, voll, 8); km = B2.blute(km, voll, 8); r, c_ = k // 4, k % 4
    alb[r * TH:r * TH + TH, c_ * TW:c_ * TW + TW] = ka; msk[r * TH:r * TH + TH, c_ * TW:c_ * TW + TW] = km
    print('bemalt', k, round(time.time() - t0), 's')
cv2.imwrite(os.path.join(AUS, 'probe_koepfe_a.webp'), (alb[..., ::-1] * 255 + .5).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 90])
cv2.imwrite(os.path.join(AUS, 'probe_koepfe_m.webp'), cv2.resize((msk[..., ::-1] * 255 + .5).astype('u1'), (512, 512), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 92])

# ---------- Strähnentextur: 4 Büschel nebeneinander, oben Ansatz ----------
def straehnen():
    W_, H = 1024, 512; I = np.zeros((H, W_), 'f4'); Al = np.zeros((H, W_), 'f4'); r = np.random.default_rng(3)
    for s in range(4):
        x0 = s * 256; n = (170, 130, 100, 150)[s]
        for i in range(n):
            xa = 128 + r.normal(0, 52); ende = r.uniform(.45, 1.0) if i > n * .25 else r.uniform(.8, 1.0); amp = r.uniform(3, 14) * (2.6 if s == 3 else 1); fr = r.uniform(1, 2.4) * (2.2 if s == 3 else 1); ph = r.uniform(0, 6.28); zug = (128 - xa) * r.uniform(.1, .7)
            t = np.linspace(r.uniform(0, .06), ende, 40); x = x0 + np.clip(xa + amp * np.sin(t * fr * 6.28 + ph) + zug * t ** 2, 6, 250); y = t * (H - 1); hell = r.uniform(.5, 1.0)
            for j in range(39):
                dick = max(1, int(round(3.2 * (1 - (t[j] / ende) ** 3))))
                cv2.line(I, (int(x[j]), int(y[j])), (int(x[j + 1]), int(y[j + 1])), float(hell * (.75 + .25 * np.sin(t[j] * 3 + ph))), dick, cv2.LINE_AA); cv2.line(Al, (int(x[j]), int(y[j])), (int(x[j + 1]), int(y[j + 1])), 1.0, dick, cv2.LINE_AA)
    xx = (np.arange(W_) % 256 - 128) / 128.; kern = np.clip(1 - np.abs(xx) ** 2.4, 0, 1) * 1.; yy = np.linspace(0, 1, H)
    grund = kern[None, :] * np.clip((.62 - yy) * 2.4, 0, 1)[:, None]                                     # dichter Ansatz, weicher Rand
    I = np.where(Al > .05, I / np.maximum(Al, .05) * np.minimum(Al, 1), 0) + grund * (1 - np.clip(Al, 0, 1)) * .55; Al = np.clip(np.maximum(Al, grund * .72), 0, 1)
    I = I / np.maximum(Al, 1e-3); I = np.where(Al > .02, np.clip(I, 0, 1), .6)
    Al = Al * np.clip(yy * 9 + .15, 0, 1)[:, None]                                                      # Ansatz verläuft in die Haut
    a = cv2.resize((np.dstack([I, I, I, Al]) * 255 + .5).astype('u1'), (512, 256), interpolation=cv2.INTER_AREA); cv2.imwrite(os.path.join(AUS, 'probe_koepfe_h.webp'), a, [cv2.IMWRITE_WEBP_QUALITY, 92])
straehnen()

# ---------- Haar- und Bartkarten ----------
V = Vs[0]; G0 = Gs[0]; ez = G0['e'][2]; u_d, f_d = teilnetz(kopf_i)
# Hülle über alle Köpfe: je Richtung der größte Radius
def radien(P, D, ursprung):
    S = N.Strahl(P[u_d], f_d); far = ursprung + D * .5; t, _, _ = S.treffer(far, -D); r = .5 - t; return np.where(np.isfinite(t) & (r > 0), r, 0)
TH_, PH_ = 72, 40
az_g = np.linspace(-np.pi, np.pi, TH_ + 1); el_g = np.linspace(-1.2, np.pi / 2, PH_)
AZ, EL = np.meshgrid(az_g, el_g); D = np.stack([np.sin(AZ) * np.cos(EL), -np.cos(AZ) * np.cos(EL), np.sin(EL)], -1).reshape(-1, 3)
Rg = radien(Ps[0], D, C).reshape(PH_, TH_ + 1)
for i in range(PH_):
    for j in range(TH_ + 1):
        if Rg[i, j] < .03: Rg[i, j] = Rg[i - 1, j] if i and Rg[i - 1, j] > .03 else .075
def huelle(p):
    q = p - C; r = np.linalg.norm(q); a = np.arctan2(q[0], -q[1]); e = np.arcsin(np.clip(q[2] / max(r, 1e-6), -1, 1))
    fa = (a + np.pi) / (2 * np.pi) * TH_; fe = np.clip((e + 1.2) / (np.pi / 2 + 1.2) * (PH_ - 1), 0, PH_ - 1.001); j, i = int(min(fa, TH_ - 1e-3)), int(fe); u_, v_ = fa - j, fe - i
    return (Rg[i, j] * (1 - u_) + Rg[i, j + 1] * u_) * (1 - v_) + (Rg[i + 1, j] * (1 - u_) + Rg[i + 1, j + 1] * u_) * v_, q / max(r, 1e-6)
def aussen(p, off):
    if p[2] < C[2] - .085:                                                   # unterhalb des Kopfes: Hals und Schultern freihalten
        q = p[:2] - [0, C[1] - .02]; r = np.linalg.norm(q); mr = .066 + off + max(0, 1.49 - p[2]) * 1.0
        if r < mr: p = p.copy(); p[:2] = [0, C[1] - .02] + q / max(r, 1e-6) * mr
        return p
    R, n = huelle(p); r = np.linalg.norm(p - C)
    return C + n * (R + off) if r < R + off else p
def wurzel(az, el):
    n = np.array([np.sin(az) * np.cos(el), -np.cos(az) * np.cos(el), np.sin(el)]); R, _ = huelle(C + n * .2); return C + n * R, n
NH, NB, K = 190, 120, 5
rg = np.random.default_rng(11)
kand = []
while len(kand) < 4000:
    n = norm(rg.normal(0, 1, 3)); az = np.arctan2(n[0], -n[1]); el = np.arcsin(n[2]); p, _ = wurzel(az, el)
    if p[2] > haaransatz(az, ez) + .002: kand.append(p)
kand = np.array(kand)
def verteile(k, n):   # möglichst gleichmäßig (fernster Punkt)
    idx = [0]; dd = ((k - k[0]) ** 2).sum(1)
    for _ in range(n - 1): i = int(dd.argmax()); idx.append(i); dd = np.minimum(dd, ((k - k[i]) ** 2).sum(1))
    return k[idx]
hw_ = verteile(kand, NH)
def karte(wur, richt, lang, breit, off0, off1, schwer=0., welle=0., phase=0.):
    pts = [aussen(wur, off0)]; p = pts[0]; dirn = norm(richt); ds = lang / (K - 1) / 3
    for i in range(1, (K - 1) * 3 + 1):
        t = i / ((K - 1) * 3); R, n = huelle(p); tang = norm(dirn - n * (dirn @ n)) if p[2] > C[2] - .05 else dirn
        dirn = norm(tang * (1 - schwer * t) + np.array([0, 0, -1]) * (schwer * t + (0 if p[2] > C[2] - .02 else .5 * schwer)))
        p = aussen(p + dirn * ds + n * welle * np.sin(t * 9 + phase) * ds, off0 + (off1 - off0) * t)
        if i % 3 == 0: pts.append(p)
    pts = np.array(pts); X = np.zeros((K, 2, 3)); Nn = np.zeros((K, 2, 3))
    for i in range(K):
        t = i / (K - 1); tg = norm(pts[min(i + 1, K - 1)] - pts[max(i - 1, 0)]); _, n = huelle(pts[i]) if pts[i][2] > C[2] - .085 else (0, norm(np.r_[pts[i][:2] - [0, C[1]], 0]))
        q = norm(np.cross(tg, n)); w = breit * (1 - .55 * t ** 2) / 2; X[i, 0] = pts[i] - q * w; X[i, 1] = pts[i] + q * w; Nn[i] = norm(n + q * np.array([[-.45], [.45]]))
    return X, Nn
leer = lambda wur: (np.tile(wur, (K, 2, 1)), np.tile(norm(wur - C), (K, 2, 1)))
# Stile: kurz, gescheitelt, mittel, lang, knoten, zopf, kranz, stacheln   (0 = Glatze)
HAARSTIL = ['glatze', 'kurz', 'scheitel', 'mittel', 'lang', 'knoten', 'zopf', 'kranz', 'kalk']
def haar(stil):
    r = np.random.default_rng(100 + HAARSTIL.index(stil)); aus = []
    for i, w in enumerate(hw_):
        q = w - C; az = np.arctan2(q[0], -q[1]); hoch = np.clip((w[2] - ez) / .11, 0, 1); j = r.normal(0, 1, 3); seite = 1 if w[0] > -.028 else -1
        if stil == 'glatze': aus.append(leer(w)); continue
        if stil == 'kurz': aus.append(karte(w, np.array([.25 * j[0] + .2, -1 if w[1] < C[1] else .2, -.45]) + j * .12, .026 + .012 * r.random(), .020, .0003, .0026)); continue
        if stil == 'kranz':
            if w[2] > ez + .055 and not (w[1] > C[1] + .075): aus.append(leer(w)); continue
            aus.append(karte(w, np.array([.3 * np.sign(w[0]), .7, -.6]) + j * .2, .028 + .01 * r.random(), .019, .0006, .005)); continue
        if stil == 'scheitel': aus.append(karte(w, np.array([seite * .9, .45 if w[1] > e1 else .1, -.35]) + j * .08, .065 + .02 * r.random() - (.02 if w[1] < e1 else 0), .019, .001, .008, .35)); continue
        if stil == 'mittel':
            s2 = 1 if w[0] > 0 else -1; vorn = w[1] < e1
            aus.append(karte(w, np.array([s2 * (1.0 if vorn else .6), .35 if vorn else .55, -.4]) + j * .14, .10 + .03 * r.random(), .022, .0015, .016, .65, .10, i)); continue
        if stil == 'lang':
            s2 = 1 if w[0] > 0 else -1; vorn = w[1] < e1
            aus.append(karte(w, np.array([s2 * (1.0 if vorn else .45), .45 if vorn else .6, -.35]) + j * .10, (.20 + .06 * r.random()) * (1 if hoch < .8 or not vorn else .9), .024, .0015, .018, .75, .09, i)); continue
        if stil in ('knoten', 'zopf'):
            ziel = np.array([0, C[1] + .105, ez + .045]) if stil == 'knoten' else np.array([0, C[1] + .092, ez - .045])
            if i < 140: aus.append(karte(w, norm(ziel - w) + j * .05, max(.02, np.linalg.norm(ziel - w) * 1.02), .022, .001, .004)); continue
            k_ = i - 140
            if stil == 'knoten':
                a = k_ * 2.4; c0 = ziel + [0, .004, 0]; p = c0 + np.array([np.cos(a) * .024, .010 + .012 * np.sin(k_ * .7), np.sin(a) * .024]); tg = np.array([-np.sin(a), .1, np.cos(a)])
                X = np.zeros((K, 2, 3)); Nn = np.zeros((K, 2, 3))
                for m in range(K):
                    am = a + m * .55; pm = c0 + np.array([np.cos(am) * .022, .012 + .010 * np.sin(k_ * .7 + m * .4), np.sin(am) * .022]); nn = norm(pm - c0 + [0, .012, 0]); X[m, 0] = pm - np.array([0, .008, 0]); X[m, 1] = pm + np.array([0, .010, 0]); Nn[m] = nn
                aus.append((X, Nn)); continue
            z0 = ziel[2] - k_ * .0042; sg = 1 if k_ % 2 else -1; X = np.zeros((K, 2, 3)); Nn = np.zeros((K, 2, 3)); dicke = .019 * (1 - k_ / 70)
            for m in range(K):
                t = m / (K - 1); pm = np.array([sg * dicke * (1 - 2 * t), C[1] + .10 - .012 * min(1, k_ / 14) + .007 * np.sin(np.pi * t), z0 - .030 * t]); pm = aussen(pm, .004); X[m, 0] = pm + [0, 0, .007]; X[m, 1] = pm - [0, 0, .007]; Nn[m] = norm([sg * .3, 1, 0])
            aus.append((X, Nn)); continue
        if stil == 'kalk':
            aus.append(karte(w, np.array([j[0] * .15, .9, .55 * hoch - .1]) + j * .12, .040 + .045 * r.random() * hoch, .016, .001, .020 * hoch + .004)); continue
    return aus
e1 = C[1] - .02
# Bart: Wurzeln auf Kinn, Wangen, Oberlippe
mu = G0['m']; hwm = G0['hw']
Sk = N.Strahl(V0 if False else Ps[0][u_d], f_d)
def vorn_punkt(x, z):
    t, _, _ = Sk.treffer(np.array([[x, -.5, z]]), np.array([[0, 1., 0]])); return np.array([x, -.5 + t[0], z]) if np.isfinite(t[0]) else np.array([x, mu[1] + .03, z])
def seiten_punkt(sg, y, z):
    t, _, _ = Sk.treffer(np.array([[sg * .3, y, z]]), np.array([[-sg, 0, 0.]])); return np.array([sg * (.3 - t[0]), y, z]) if np.isfinite(t[0]) else np.array([sg * .06, y, z])
kb = []
for i in range(24): x = (i % 12 + .5) / 12 * 2 - 1; kb.append(('schnurr', vorn_punkt(x * hwm * 1.05, mu[2] + .0095 + (.004 if i >= 12 else 0) - .004 * abs(x))))
ku = []
for z in np.linspace(mu[2] - .010, mu[2] - .046, 6):
    for x in np.linspace(-.046, .046, 11): ku.append(('kinn', vorn_punkt(x + rg.normal(0, .002), z + rg.normal(0, .002))))
kb += ku
for sg in (1, -1):
    for y, z in [(C[1] - .030, ez - .030), (C[1] - .030, ez - .048), (C[1] - .040, mu[2] + .010), (C[1] - .048, mu[2] - .006), (C[1] - .032, mu[2] - .012), (C[1] - .022, mu[2] - .030), (C[1] - .055, mu[2] + .008), (C[1] - .022, ez - .062), (C[1] - .040, mu[2] - .028), (C[1] - .030, ez - .012), (C[1] - .062, mu[2] - .022), (C[1] - .050, mu[2] - .040), (C[1] - .034, mu[2] - .044), (C[1] - .064, mu[2] + .012)]:
        kb.append(('wange', seiten_punkt(sg, y, z)))
NB = len(kb)
BARTSTIL = ['keiner', 'schnauz', 'kurz', 'lang', 'kinn']
def bartk(w, richt, lang, breit, off0, off1, schwer=0., welle=0., phase=0.):
    pts = [w]; dirn = norm(richt); ds = lang / (K - 1)
    for i in range(1, K):
        t = i / (K - 1); dirn = norm(dirn + np.array([0, 0, -1]) * schwer * .5); p = pts[-1] + dirn * ds; pts.append(p)
    pts = np.array(pts); X = np.zeros((K, 2, 3)); Nn = np.zeros((K, 2, 3))
    n0 = norm(w - np.array([0, C[1], w[2] + .02]))
    for i in range(K):
        t = i / (K - 1); p = pts[i] + n0 * (off0 + (off1 - off0) * np.sin(np.pi * min(1, t * .9))) + n0 * welle * np.sin(t * 8 + phase) * lang
        tg = norm(pts[min(i + 1, K - 1)] - pts[max(i - 1, 0)]); q = norm(np.cross(tg, n0)); ww = breit * (1 - .5 * t ** 2) / 2; X[i, 0] = p - q * ww; X[i, 1] = p + q * ww; Nn[i] = norm(n0 + q * np.array([[-.5], [.5]]))
    return X, Nn
def bart(stil):
    r = np.random.default_rng(200 + BARTSTIL.index(stil)); aus = []
    for i, (art_, w) in enumerate(kb):
        j = r.normal(0, 1, 3); sx = np.sign(w[0]) or 1
        if stil == 'keiner': aus.append(leer(w)); continue
        if art_ == 'schnurr':
            if stil == 'kinn': aus.append(leer(w)); continue
            lg = dict(schnauz=.046, kurz=.015, lang=.028)[stil]; aus.append(bartk(w, np.array([sx * 1.0, .15, -.55 if stil != 'schnauz' else -.35]) + j * .08, lg * (.8 + .4 * r.random()), .011, .0015, .0035, 1.1 if stil == 'schnauz' else .5)); continue
        kinn = art_ == 'kinn' and abs(w[0]) < .030 and w[2] < mu[2] - .014
        if stil == 'schnauz' or (stil == 'kinn' and not kinn): aus.append(leer(w)); continue
        unten = np.clip((mu[2] - w[2]) / .04, 0, 1)
        lg = .013 + .008 * unten if stil == 'kurz' else (.018 + .042 * unten * np.clip(1 - abs(w[0]) / .07, .2, 1)) if stil == 'lang' else .026
        richt = np.array([sx * .12 * (abs(w[0]) > .02), -.30, -1.0]) + j * .14
        if art_ == 'wange' and abs(w[0]) > .046 and w[2] > mu[2] - .02:   # Koteletten: flach anliegend, nach unten
            aus.append(bartk(w - norm(richt) * .006, np.array([0, -.12, -1.0]) + j * .10, .024 + .008 * r.random(), .016, -.0004, .0022, 0, 0, i)); continue
        aus.append(bartk(w - norm(richt) * .004, richt, lg * (.75 + .5 * r.random()), (.019 if stil == 'kurz' else .020), .0006, .0050 if stil == 'kurz' else .009, .5 if stil == 'lang' else 0, .06, i))
    return aus
# Ecken: erst Haar (NH Karten), dann Bart (NB Karten); Stile laufen über dieselbe Struktur
idx = []
for c in range(NH + NB):
    o = c * K * 2
    for i in range(K - 1): a = o + i * 2; idx += [[a, a + 1, a + 3], [a, a + 3, a + 2]]
idx = np.array(idx)
huv = np.zeros(((NH + NB), K, 2, 2))
for c in range(NH + NB):
    s = c % 3 if c < NH else 3 if (c - NH) >= 24 else 1; u0 = s * .25
    for i in range(K): huv[c, i] = [[u0 + .006, i / (K - 1)], [u0 + .244, i / (K - 1)]]
To = lambda v: np.stack([v[..., 0], v[..., 2], -v[..., 1]], -1)   # Blender -> three
def satz(liste): return To(np.stack([x for x, n in liste])).reshape(-1, 3), To(np.stack([n for x, n in liste])).reshape(-1, 3)
HS = [satz(haar(s)) for s in HAARSTIL]; BS = [satz(bart(s)) for s in BARTSTIL]
# Anker: nächste Kopfecke (dort folgt die Karte der Kopfform)
from scipy.spatial import cKDTree
baum = cKDTree(V[art == 0]); ak = np.flatnonzero(art == 0)
wurz = np.r_[hw_, np.array([w for _, w in kb])]; anker = ak[baum.query(wurz)[1]]
b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
aus = dict(nv=int(len(neu_i)), idx=b64(T.astype('<u2')), uv=b64(uvl.astype('<f4')), si=b64(si[neu_i].astype('u1')), sw=b64(sw8[neu_i].clip(0, 255).astype('u1')), auge=b64((art[neu_i] > 0).astype('u1')),
           pos=b64(np.stack([To(v[neu_i]) for v in Vs]).astype('<f4')), nrm=b64(np.stack([To(n[neu_i]) for n in Ns]).astype('<f4')), ton=[k[0] for k in KOEPFE], alter=[k[1] for k in KOEPFE], tris=int(len(T)),
           haar=dict(stile=HAARSTIL, bart=BARTSTIL, nh=NH, nb=NB, k=K, idx=b64(idx.astype('<u2')), uv=b64(huv.reshape(-1, 2).astype('<f4')), anker=b64(np.repeat(anker, K * 2).astype('<u2')),
                     hpos=b64(np.stack([p for p, n in HS]).astype('<f4')), hnrm=b64(np.stack([n for p, n in HS]).astype('<f4')), bpos=b64(np.stack([p for p, n in BS]).astype('<f4')), bnrm=b64(np.stack([n for p, n in BS]).astype('<f4'))),
           kopfbone=jh, haut=[HAUT[k[0]] for k in KOEPFE], augez=float(auge0[2]))
json.dump(aus, open(os.path.join(AUS, 'probe_koepfe.json'), 'w'), separators=(',', ':'))
print('Haarnetz', NH, '+', NB, 'Karten,', len(idx), 'Dreiecke;', os.path.getsize(os.path.join(AUS, 'probe_koepfe.json')) // 1024, 'KB;', round(time.time() - t0), 's')
