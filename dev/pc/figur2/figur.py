"""Figuren v2, Schritt 2: Soldat aus Koerper, Kleidung, Ruestung, Waffen bauen, Texturen backen, Stufen erzeugen, Paket schreiben.
Aufruf: python3 figur.py <kit|alle> <koerperordner> <ausgabeordner> [--schnell]"""
import sys, os, json, base64, time, io, numpy as np, bpy, cv2
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import netz as N, malen as L, foto, gesicht3d
from netz import ss, fbm, vn, mix, norm
from scipy.spatial import cKDTree
if not bpy.app.background or len(bpy.data.objects): bpy.ops.wm.read_factory_settings(use_empty=True)
DICHTE_AUGE = 3.4
WAFFE = norm(np.array([-.53, -.72, -.46])); SN = norm(np.array([.66, -.57, -.49])); SL = norm(np.array([.14, -.54, .83])); SQ = np.cross(SL, SN)
BOGEN = norm(np.array([-.23, -.55, .80]))

class Figur:
    def __init__(s, ordner, rechts='schwert', links='schild', rasse='eu', muskel=0., art=None, kit=None, kopfn=None):
        s.kit = kit
        d = np.load(os.path.join(ordner, 'koerper_eu.npz')); s.names = list(d['names']); s.bones = list(d['bones']); W = d['W']; s.J = dict(zip(s.bones, d['J']))
        P0 = d['P']; P = P0.copy(); s.art = art; j_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'griff.json'); s.griff = json.load(open(j_)).get(art) if art and os.path.exists(j_) else None   # Lage der Waffe in der Faust (griff.py)
        for h in (rechts, links):
            if h: Q = d['H_' + ('faust' if h in ('schwert', 'speer', 'bogen') else 'faustl' if art in ('bogen', 'r_bogen', 'muskete', 'armbrust', 'stange', 'zweihand', 'pike', 'fahne') else h) if s.griff else 'H_' + h]; k = np.abs(Q - P0).max(1) > 1e-4; k &= (P0[:, 0] < 0) if h in ('schwert', 'speer', 'bogen') else (P0[:, 0] > 0); P[k] = Q[k]; s.__dict__['G' + ('r' if h in ('schwert', 'speer', 'bogen') else 'l')] = d['G_' + h]
        kn = rasse + '_reif'; kp = os.path.join(ordner, 'koerper_%s.npz' % kn)   # reife Koepfe (25.12.2026); fehlt die Datei, bleibt der bisherige Kopf
        s.kopf3 = gesicht3d.mensch(kit) if not kopfn and kit and os.environ.get('KOPF3', '1') == '1' else None; s.ordner = ordner
        if s.kopf3: s.rasse = rasse; s.feld3 = gesicht3d.feld(s.kopf3, ordner, kit, rasse=rasse); kp = os.path.join(ordner, 'koerper_k_v3%s.npz' % kit); gesicht3d.lege(s.kopf3, ordner, 'v3' + kit, D=s.feld3)
        if kopfn: kp = os.path.join(ordner, 'koerper_k_%s.npz' % kopfn)   # eigener Kopf je Person (koepfe.py)
        if rasse != 'eu' or os.path.exists(kp):   # Kopfform der anderen Grundnetze, an unser Skelett verschoben
            e = np.load(kp if os.path.exists(kp) else os.path.join(ordner, 'koerper_%s.npz' % rasse)); wk = W[:, [s.names.index(x) for x in ('Head', 'Neck1')]].sum(1); jh = s.bones.index('Head'); Q = e['P'] - e['J'][jh] + d['J'][jh]; P = P + (Q - P) * np.clip(wk, 0, 1)[:, None]
        s.d, s.W0 = d, W; g = lambda x: W[:, s.names.index(x)]
        BW = np.stack([g(b) for b in s.bones], 1); BW /= np.maximum(BW.sum(1, keepdims=True), 1e-6)
        F = d['F']; k = g('body') > .5; hb = [s.names.index(b) for b in s.bones]
        ZK = ['Waffe'] if art in ('muskete', 'armbrust') else ['Sehne', 'Pfeil'] if art in ('bogen', 'r_bogen') else []   # Zusatzknochen aus haltung.py (26.12.)
        if ZK: s.bones += ZK; BW = np.c_[BW, np.zeros((len(BW), len(ZK)))]; hb += [-1] * len(ZK)
        s.bP, s.bF, s.bW, s.sk = N.aufraeumen(P, F[k[F].all(1)], BW, g('scalp'))
        s.hP, s.hF = N.unterteile(s.bP, s.bF, 1); t = cKDTree(s.bP); dd, ii = t.query(s.hP, k=4); w = 1 / np.maximum(dd, 1e-5); w /= w.sum(1, keepdims=True); s.hW = (s.bW[ii] * w[..., None]).sum(1)
        s.S = N.Strahl(s.hP, s.hF); s.tree = cKDTree(s.hP)
        # Rumpf ohne Arme fuer Maße
        arm = [s.bones.index(b) for b in s.bones if any(x in b for x in ('Arm', 'Hand', 'Finger', 'Thumb'))]; aw = s.bW[:, arm].sum(1); r = aw[s.bF].max(1) < .5; s.SR = N.Strahl(*N.aufraeumen(s.bP, s.bF[r])); kw = s.bW[:, [s.bones.index(b) for b in ('Head', 'Neck1', 'Neck')]].sum(1); r &= kw[s.bF].max(1) < .55; s.SO = N.Strahl(*N.aufraeumen(s.bP, s.bF[r])); s.huellen = []
        e = []; 
        for a in ('helper-l-eye', 'helper-r-eye'): k = g(a) > .1; e.append(N.aufraeumen(P, F[k[F].all(1)]))
        s.augen = N.fuege(*e); eye = e[0][0]; l = P[g('lips') > .1]; kopf = s.bP[s.bP[:, 2] > 1.58]; nas = s.bP[(np.abs(s.bP[:, 0]) < .01) & (s.bP[:, 2] > 1.585) & (s.bP[:, 2] < 1.64)]
        s.G = dict(auge=np.r_[eye[:, 0].mean(), eye[:, 1].min(), eye[:, 2].mean()], mund=np.r_[0, l[:, 1].min(), l[:, 2].mean()], nase=nas[nas[:, 1].argmin()], top=s.bP[:, 2].max()); s.teile = []
        def miene(P):   # Blick entschlossen: Brauenwulst innen tiefer, Oberlid gesenkt, Mundwinkel gerade (26.12.)
            e, m = s.G['auge'], s.G['mund']; x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; v = ss(e[1] + .045, e[1] + .020, y); k = lambda cx, cz, rx, rz: np.exp(-((x - cx) / rx) ** 2 - ((z - cz) / rz) ** 2) * v
            P[:, 2] += -.0042 * k(.016, e[2] + .019, .016, .009) - .0022 * k(.034, e[2] + .017, .016, .007) - .0026 * k(e[0], e[2] + .0065, .016, .0045) + .0030 * k(.027, m[2] - .001, .010, .008); P[:, 1] -= .0016 * k(.020, e[2] + .015, .018, .007); return P
        if kopfn or s.kopf3: s.form0 = np.random.default_rng(1); s.foto = None; return
        miene(s.bP); miene(s.hP); s.form0 = np.random.default_rng(sum(ord(c) * (i + 7) for i, c in enumerate(kit or art or 'x')) % 9973); s.gesichtsform(s.form0, s.bP, s.hP)
        s.foto = None
        if rasse == 'eu' and foto.an(kit): foto.form(s.G, [s.bP, s.hP, s.augen[0]]); s.foto = foto.abbildung(s.G, s.bP); s.S = N.Strahl(s.hP, s.hF); s.tree = cKDTree(s.hP)
    # Radius um senkrechte Achse (theta 0 = vorn, + = links)
    SK = None; marke = 255   # marke: Bitmaske der Looks, in denen neue Teile sichtbar sind (255 = immer)
    def richtig(s, m):
        P, F = m; F = N.tri(F); 
        if P is s.hP: return m
        a = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); q = P[F[:, 0]] - P.mean(0); zu = np.abs(a.sum(0)).max() < .02 * np.abs(a).sum(); return (P, F[:, ::-1]) if zu and (q * a).sum() < 0 else (P, F)
    def rumpfstrahl(s): return s.SK or s.SR
    def radius(s, th, z, y0=0., S=None, vor=.0):
        th, z = np.broadcast_arrays(th, z); sh = th.shape; D = np.stack([np.sin(th), -np.cos(th), 0 * th], -1).reshape(-1, 3); o = np.stack([0 * z, np.broadcast_to(y0, sh), z], -1).reshape(-1, 3)
        S = S or s.SR; far = o + D * .6; t, _, _ = S.treffer(far, -D); r = .6 - t; r[~np.isfinite(r)] = np.nan; return r.reshape(sh)
    def kopf(s, th, z):
        z = np.minimum(z, s.G['top'] - .004); return s.radius(th, z, -.045)
    def huelle(s, th, z, y0=0., gl=2):
        """geglaetteter Radius (Loecher gefuellt) auf Gitter"""
        r = s.radius(th, z, y0)
        for k in range(r.shape[1]):
            c = r[:, k]; b = np.isnan(c); 
            if b.any() and (~b).any(): c[b] = np.interp(np.flatnonzero(b), np.flatnonzero(~b), c[~b])
        return r
    def gew(s, P, k=6):
        d, i = s.tree.query(P, k=k); w = 1 / np.maximum(d, 1e-4) ** 2; w /= w.sum(1, keepdims=True); return (s.hW[i] * w[..., None]).sum(1)
    def gesichtsform(s, rg, *netze, nase=1.):
        """eigene Kopfform (26.12.): Nase, Kiefer, Kinn, Wangen, Lippen, Ohren je Figur und Look verschieden; die Augen bleiben"""
        z_ = rg.normal(0, 1, 14).clip(-1.35, 1.35); z_[:4] *= nase; e, m, ns = s.G['auge'], s.G['mund'], s.G['nase']
        for P in netze:
            x, y, z = P[:, 0], P[:, 1], P[:, 2]; ax = np.abs(x); sg = np.sign(x); k_ = (z > 1.49); K = lambda cx, cy, cz, rx, ry, rz: np.exp(-((ax - cx) / rx) ** 2 - ((y - cy) / ry) ** 2 - ((z - cz) / rz) ** 2) * k_; d = np.zeros_like(P); n1 = K(0, ns[1], ns[2], .016, .020, .014); ru = K(0, ns[1] + .012, (ns[2] + e[2]) / 2 + .004, .010, .018, .014); fl = K(.013, ns[1] + .016, ns[2] - .002, .009, .012, .009)
            d[:, 1] -= .0022 * z_[0] * n1 + (.0016 * z_[1] + .0004) * ru; d[:, 2] -= .0018 * z_[2] * n1; d[:, 0] += sg * .0020 * z_[3] * fl                                             # Nasenlänge, Höcker, Spitze, Flügel
            ki = K(.052, .0, m[2] - .006, .024, .05, .024); d[:, 0] += sg * (.0042 * z_[4] + .0012) * ki; kn = K(0, m[1] + .006, m[2] - .036, .020, .022, .014); d[:, 1] -= (.0036 * z_[5] + .0012) * kn; d[:, 2] -= .0042 * z_[6] * K(0, m[1] + .010, m[2] - .040, .032, .04, .016)   # Kiefer, Kinn
            d[:, 0] += sg * .0032 * z_[7] * K(.052, e[1] + .026, e[2] - .024, .016, .024, .012); wa = K(.040, m[1] + .032, m[2] + .014, .015, .022, .016); d[:, 0] -= sg * (.0030 * z_[8] + .0010) * wa; d[:, 1] += (.0022 * z_[8] + .0008) * wa                          # Jochbein, hohle Wange
            d[:, 1] -= .0020 * z_[9] * K(0, m[1], m[2], .020, .014, .007); d[:, 2] += .0018 * z_[10] * K(.024, m[1] + .006, m[2], .010, .014, .007); d[:, 1] -= .0024 * z_[11] * K(.018, e[1] - .002, e[2] + .017, .020, .020, .008); d[:, 0] += sg * .0040 * max(z_[12], -.6) * K(.080, .005, e[2] - .012, .014, .03, .026); d[:, 0] += sg * .0022 * z_[13] * K(.055, .02, e[2] + .06, .03, .08, .04)
            P += d
    def starr(s, b):
        def f(P): W = np.zeros((len(P), len(s.bones))); W[:, s.bones.index(b)] = 1; return W
        f.knochen = b; return f
    def teil(s, name, hoch, tief, mal, gew=None, dichte=1., gruppe='koerper', weit=.025):
        if s.griff and gruppe == 'waffe' and getattr(gew, 'knochen', '') == s.griff['hand'] + 'Hand':   # Waffe aus der alten Lage in die Faust setzen; gemalt wird in alten Koordinaten
            C, g, a = (np.array(s.griff[k]) for k in ('C', 'g', 'galt')); um = lambda m: (g + (m[0] - a) @ C, m[1]); hoch, tief = um(hoch), um(tief); m0 = mal; mal = lambda p, n: m0(a + (p - g) @ C.T, n @ C.T)
        if s.griff and gruppe == 'waffe':   # Zusatzknochen: Muskete löst sich von der Hand, Sehne und Pfeil folgen der Zughand (haltung.py)
            if s.art in ('muskete', 'armbrust') and getattr(gew, 'knochen', '') == 'RightHand': gew = s.starr('Waffe')
            elif s.art in ('bogen', 'r_bogen') and name in ('pfeil', 'feder'): gew = s.starr('Pfeil')
            elif s.art in ('bogen', 'r_bogen') and name == 'sehne':
                q_ = tief[0]; m_ = q_.mean(0); e_ = q_[np.linalg.norm(q_ - m_, axis=1).argmax()] - m_; l_ = np.linalg.norm(e_); e_ = e_ / l_; iS, iL = s.bones.index('Sehne'), s.bones.index('LeftHand')
                def gew(P): w = np.clip(1 - np.abs((P - m_) @ e_) / l_, 0, 1); w = np.where(w > .97, 1, w); W = np.zeros((len(P), len(s.bones))); W[:, iS] = w; W[:, iL] = 1 - w; return W
        hoch, tief = s.richtig(hoch), s.richtig(tief); s.teile.append(dict(weit=weit, n=name, h=hoch, l=(tief[0], N.tri(tief[1])), mal=mal, gew=gew or s.gew, d=dichte, g=gruppe, var=s.marke))

    # ---------- Haut ----------
    def haut(s, bereiche, **kw):
        """bereiche: Liste (name, Praedikat auf Punkte, Dreiecke, Dichte)"""
        for n, f, z, d in bereiche:
            k = f(s.bP, s.bW); Fk = s.bF[k[s.bF].all(1)]; P, F, sc = N.aufraeumen(s.bP, Fk, s.sk); 
            if n == 'kopf' and s.kopf3:
                e, mu, ns = s.G['auge'], s.G['mund'], s.G['nase']; P, F = N.unterteile(P, F, 1); na = lambda c, r: np.exp(-((np.abs(P[:, 0]) - abs(c[0])) / r) ** 2 - ((P[:, 1] - c[1]) / (r * 1.6)) ** 2 - ((P[:, 2] - c[2]) / r) ** 2)
                lo = N.dezimiere(P, F, max(z, 1700), np.clip(1 - .9 * np.clip(na(e, .016) + na((0, ns[1] + .008, ns[2]), .016) + na((0, mu[1], mu[2]), .018), 0, 1) - .35 * ((P[:, 1] < -.04) & (P[:, 2] > 1.53)), .05, 1))
                s.teil('haut_kopf', (s.hP, s.hF), lo, gesicht3d.maler(s.kopf3, s, L.HAUT[kw.get('ton', 'hell')], feld=s.feld3, bart=kw.get('bart', .5), haarf=kw.get('haarf'), alter=kw.get('alter', .4), info=(inf_ := {})), dichte=foto.DICHTE); inf_['t'] = s.teile[-1]; s.teile[-1]['ges'] = gesicht3d.mimikgewicht(s.kopf3, s, s.feld3); gesicht3d.zaehne(s, s.kopf3, s.feld3); [t_.pop('klasse', 0) for t_ in s.teile if t_['n'] == 'zahn']; continue
            lo = N.dezimiere(P, F, z)
            mal = lambda p, nn, kw=kw: L.haut(p, nn, s.G, **kw)
            if n == 'kopf' and s.foto: mal = foto.malen(mal, s.G, s.foto, L.HAUT[kw.get('ton', 'hell')], stoppel=kw.get('bart', .5), alter=kw.get('alter', .3)); d = foto.DICHTE
            s.teil('haut_' + n, (s.hP, s.hF), lo, mal, dichte=d)
        P, F = s.augen; v = F[(P[F][:, :, 1] < s.G['auge'][1] + .013).all(1)]; P, F = N.aufraeumen(P, v); ma = lambda p, n: L.auge(p, s.G)
        if s.kopf3: ma = gesicht3d.maler(s.kopf3, s, L.HAUT[kw.get('ton', 'hell')], auge=True, feld=s.feld3)
        if s.foto: ma = foto.malen(ma, s.G, s.foto, L.HAUT[kw.get('ton', 'hell')], auge=True)
        s.teil('auge', (P, F), N.dezimiere(P, F, 40), ma, gew=s.starr('Head'), dichte=DICHTE_AUGE if s.foto or s.kopf3 else 1.6)
    def bw(s, W, *b): return W[:, [s.bones.index(x) for x in b]].sum(1)

    # ---------- Gewand ----------
    def gewand(s, saum=.56, armlang=.55, weit=.014, hals=1.475, falten=1., tief=900, voxel=.011, rockw=(.245, .205), guertel=1.03, hose=False):
        """Huelle um Rumpf/Oberarme + Rock; liefert hohes und tiefes Netz"""
        n = N.normalen(s.hP, s.hF); schw = s.hW[:, [s.bones.index(x) for x in ('LeftArm', 'RightArm')]].sum(1); B = s.hP + n * (weit + .004 * schw)[:, None]
        zz = np.linspace(guertel + .10, saum - .06, 22); t = np.arange(120) / 120 * 2 * np.pi; T, Z = np.meshgrid(t, zz); 
        R0 = s.radius(t, np.full(120, guertel + .02)); R0 = np.nan_to_num(R0, nan=.14); q = np.clip((guertel + .02 - zz) / (guertel - saum), 0, 1.1)[:, None]
        ex = 1 / np.sqrt((np.sin(T) / rockw[0]) ** 2 + (np.cos(T) / rockw[1]) ** 2); R = mix(np.broadcast_to(R0 + weit, T.shape), ex, q ** .8); Rk = s.radius(T, np.maximum(Z, saum)); R = np.fmax(R, np.nan_to_num(Rk, nan=0) + weit)
        if s.SK: R = np.fmax(R, np.nan_to_num(s.radius(T, np.maximum(Z, max(saum, s.saum + .01)), S=s.SK), nan=0) + .012)
        # Falten im Rock
        r = np.random.default_rng(7); phase = 2.3 * np.sin(T * 2 + 1) + 1.4 * np.sin(T * 3 + 4 + q * 1.2) + .7 * np.sin(5 * T); fw = np.sin(T * 13 + phase + .8 * q); fw2 = np.sin(T * 23 + phase * 1.7)
        R = R + falten * (q ** .9) * (.013 * np.sign(fw) * np.abs(fw) ** .7 + .005 * fw2) + falten * .006 * q
        X = np.stack([np.sin(T) * R, -np.cos(T) * R, Z], -1); P, F = N.gitter(X, zu_v=True); m = len(P); P = np.r_[P, [[0, 0, zz[0]]], [[0, 0, zz[-1]]]]; k = np.arange(120); k2 = (k + 1) % 120; e = 21 * 120
        F = np.r_[F, np.stack([k2 * 0 + m, k, k2, k2], 1), np.stack([k * 0 + m + 1, e + k2, e + k, e + k], 1)]; V, G = N.voxel(*N.fuege((B, s.hF), (P, F[:, ::-1])), voxel); V = N.glatt(V, G, 14)
        # Bausch ueber dem Guertel, Faltenwurf am Rumpf
        nn = N.normalen(V, G); rump = 1 - ss(.19, .24, np.abs(V[:, 0])) * (V[:, 2] > guertel + .1); th = np.arctan2(V[:, 0], -V[:, 1]); bz = V[:, 2] - guertel
        bausch = .016 * np.exp(-((bz - .045) / .035) ** 2) - .010 * np.exp(-(bz / .014) ** 2); f1 = fbm(np.stack([th * 2.2 + bz * 1.2, bz * 1.6, 0 * th], 1), 2.2, 3, 5) - .5; f2 = np.sin(th * 15 + 5 * fbm(np.stack([th, bz * 2, 0 * th], 1), 1.5, 2, 9) * 2 * np.pi)
        ob = ss(0, .02, bz) * rump; am = 1 - rump; armz = np.where(V[:, 0] > 0, 1, -1); el = np.where(armz[:, None] > 0, s.J['LeftForeArm'], s.J['RightForeArm']); sh = np.where(armz[:, None] > 0, s.J['LeftArm'], s.J['RightArm']); a = norm(el - sh); la = ((V - sh) * a).sum(1) / np.linalg.norm(el - sh, axis=1)
        D = bausch * rump + falten * ob * (.014 * f1 + .0035 * f2 * ss(.35, .02, bz)) + falten * am * (.010 * (fbm(V, 14, 3, 3) - .5) + .003 * np.sin(la * 40 + 6 * fbm(V, 9, 2, 1)))
        V = V + nn * D[:, None]
        zh = hals + .30 * np.abs(V[:, 0]) - .030 * np.exp(-(V[:, 0] / .05) ** 2) * (V[:, 1] < -.03)
        hw = s.gew(V, 2); ua = s.bw(hw, 'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand', 'LeftFingerBase', 'RightFingerBase', 'LThumb', 'RThumb', 'LeftHandFinger1', 'RightHandFinger1')
        fern = ss(.10, .20, np.linalg.norm(V - np.where(armz[:, None] > 0, s.J['LeftArm'], s.J['RightArm']) - a * np.clip(la, 0, 1.6)[:, None] * np.linalg.norm(el - sh, axis=1)[:, None], axis=1))
        f = np.where((np.abs(V[:, 0]) < .12) | (hals < 1.2), (hals if hals < 1.2 else zh) - V[:, 2], .1); fa = np.where((np.abs(V[:, 0]) > .15) & (ua + s.bw(hw, 'LeftArm', 'RightArm') > .3), (armlang - la) * .28, 1.)
        if armlang > 1: hz = np.where(armz[:, None] > 0, s.J['LeftHand'], s.J['RightHand']); a2 = norm(hz - el); lb = ((V - el) * a2).sum(1) / np.linalg.norm(hz - el, axis=1); fa = np.where((np.abs(V[:, 0]) > .15) & (la > .7) & (ua > .3), (armlang - 1 - lb) * .24, 1.)
        welle = .006 * np.sin(np.arctan2(V[:, 0], -V[:, 1]) * 13 + 2)
        def zu(PF):
            P, F = PF; return P, F
        f = np.minimum(np.minimum(f, fa), V[:, 2] - saum - welle); P, F = N.schneide(V, G, f); P, F = N.groesstes(P, F)
        s.saum, s.guert = saum, guertel; k = (np.abs(P[:, 0]) < .20) | (P[:, 2] < .95); s.SK = N.Strahl(*N.aufraeumen(P, F[k[F].all(1)])); lo = N.dezimiere(P, F, tief); return s.kante((P, F)), s.kante(lo)
    def kante(s, m, dick=.007, rein=.035):
        """offene Raender nach innen umschlagen (Stoffdicke)"""
        P, F = m; F = N.tri(F); E = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); key = set(map(tuple, E.tolist())); R = np.array([e for e in key if (e[1], e[0]) not in key]); n = N.normalen(P, F); v = np.unique(R); mp = {a: i for i, a in enumerate(v)}
        # Richtung ins Innere der Flaeche = Mittel der Nachbarn
        nb = np.zeros((len(P), 3)); c = np.zeros(len(P)); 
        for a, b in ((0, 1), (1, 2), (2, 0)): np.add.at(nb, F[:, a], P[F[:, b]]); np.add.at(c, F[:, a], 1); np.add.at(nb, F[:, b], P[F[:, a]]); np.add.at(c, F[:, b], 1)
        rd = norm(nb[v] / c[v][:, None] - P[v]); a1 = P[v] - n[v] * dick; a2 = a1 + rd * rein - n[v] * .004; o = len(P); k = len(v); r = np.array([[mp[a], mp[b]] for a, b in R]); V = v[r]
        q1 = np.stack([V[:, 1], V[:, 0], r[:, 0] + o, r[:, 1] + o], 1); q2 = np.stack([r[:, 1] + o, r[:, 0] + o, r[:, 0] + o + k, r[:, 1] + o + k], 1); return np.r_[P, a1, a2], np.r_[F, N.tri(q1), N.tri(q2)]
    def rockgew(s, P):
        """Gewichte: oben wie Koerper, Rock zwischen Huefte und Oberschenkeln"""
        W = s.gew(P, 12); t = ss(s.guert + .02, s.saum - .02, P[:, 2]) ; W2 = np.zeros_like(W); l = ss(-.055, .055, P[:, 0]); b = getattr(s, 'rockmax', .90) * t ** .85; h = s.bones.index; W2[:, h('Hips')] = 1 - b; W2[:, h('LeftUpLeg')] = b * l; W2[:, h('RightUpLeg')] = b * (1 - l); m = ss(s.guert + .05, s.guert - .03, P[:, 2]) * (np.abs(P[:, 0]) < .34); return mix(W, W2, m)
    def verdecke(s):
        """Dreiecke entfernen, die unter einer spaeteren Huelle (Panzer, Rock, Helm, Schuh) liegen; ein Ring am Saum bleibt"""
        n0 = sum(len(t['l'][1]) for t in s.teile); H = ('kette', 'schuppen', 'panzer', 'rock', 'gambeson', 'do', 'haube', 'helm', 'schuh', 'tunika', 'haar', 'topf', 'hose', 'kusazuri', 'schiene')
        for i, t in enumerate(s.teile):
            if t['n'] == 'hose':   # Hose unter dem Rock abschneiden, sonst stoesst sie an der Huefte durch
                rock = [u['l'][0][:, 2].min() for u in s.teile if u['g'] == 'koerper' and u['n'] in ('tunika', 'rock', 'gambeson')]
                if rock: P, F = t['l']; F = N.tri(F); F = F[P[F][:, :, 2].min(1) < min(rock) + .065]; q, F = np.unique(F, return_inverse=True); t['l'] = (P[q], F.reshape(-1, 3))
                if rock:   # oberer Rand schmal, damit er beim Ausschreiten unter dem Stoff bleibt
                    for k_ in ('h', 'l'):
                        P, F = t[k_]; P = P.copy(); z0 = min(rock)
                        for sg in (-1, 1):
                            m = (P[:, 0] * sg > 0); r_ = m & (np.abs(P[:, 2] - z0) < .05); mi = P[r_][:, :2].mean(0) if r_.any() else None
                            if mi is not None: e = 1 - .34 * N.ss(z0 + .005, z0 + .065, P[m][:, 2])[:, None]; P[m, :2] = mi + (P[m, :2] - mi) * e
                        t[k_] = (P, F)
            if t['n'].startswith('tunika') and t['g'] == 'koerper':   # Untergewand unter Kettenhemd oder Panzerrock: nur der Streifen am Saum bleibt, sonst stoesst es beim Ausfallschritt durch
                ob = [u['l'][0][:, 2].min() for u in s.teile[i + 1:] if u['g'] == 'koerper' and (u['var'] & t['var']) == t['var'] and any(u['n'].startswith(x) for x in ('kette', 'schuppen', 'gambeson'))]
                if ob:
                    z0 = max(ob); P, F = t['l']; F = N.tri(F); zP = P[F][:, :, 2]; F = F[~((zP.min(1) > z0 + .05) & (zP.max(1) < 1.22) & (np.abs(P[F][:, :, 0]).max(1) < .25))]; q, F = np.unique(F, return_inverse=True); t['l'] = (P[q], F.reshape(-1, 3))
                    for k_ in ('h', 'l'):
                        P, F = t[k_]; P = P.copy(); m = (P[:, 2] > z0) & (P[:, 2] < 1.2) & (np.abs(P[:, 0]) < .25); mi = P[m][:, :2].mean(0); e = 1 - .16 * N.ss(z0, z0 + .06, P[m][:, 2])[:, None]; P[m, :2] = mi + (P[m, :2] - mi) * e; t[k_] = (P, F)
            if t['g'] != 'koerper' or not any(t['n'].startswith(x) for x in ('haut', 'tunika', 'hose', 'kette', 'schuppen', 'haar', 'haube', 'gambeson')): continue
            O = [u['l'] for j, u in enumerate(s.teile) if j != i and (u['var'] & t['var']) == t['var'] and u['g'] == 'koerper' and any(u['n'].startswith(x) for x in H) and (j > i or (t['n'].startswith('haut'))) and not (t['n'].startswith('hose') and u['n'].startswith('haut'))]
            if not O: continue
            S = N.Strahl(*N.fuege(*O)); P, F = t['l']; F = N.tri(F); n = N.normalen(P, F); c = P[F].mean(1); nc = N.norm(n[F].mean(1)); zu = lambda p, q: S.treffer(p - q * .003, q)[0] < .065
            vp = zu(P, n); fc = zu(c, nc); offen = ~vp; o2 = offen.copy(); o2[F[offen[F].any(1)]] = True; weg = fc & ~o2[F].any(1)
            if weg.all(): t['weg'] = True
            elif weg.any(): t['l'] = N.aufraeumen(P, F[~weg])
        s.teile = [t for t in s.teile if not t.get('weg')]; print('  verdeckt entfernt', n0 - sum(len(t['l'][1]) for t in s.teile), 'von', n0)
    # ---------- Riemen, Guertel ----------
    def band(s, zf, breite, dicke, th=(0, 2 * np.pi), y0=0., ab=.018, seg=(96, 22), name='guertel', mal=None, dichte=1., gew=None, S=None):
        ab = ab - .014 if s.SK else ab
        """Band um den Rumpf: zf(th) = Mitte"""
        def b(nu, fein):
            t = np.linspace(th[0], th[1], nu, endpoint=abs(th[1] - th[0]) < 6.28); z = zf(t); r = np.nan_to_num(s.radius(t, z, y0, S=S or s.rumpfstrahl()), nan=.15); r = np.convolve(np.r_[r[-3:], r, r[:3]], np.ones(5) / 5, 'same')[3:-3] + ab
            q = np.array([-1, -.92, .92, 1]) if fein else np.array([-1, 1]); e = np.array([-.6, 0, 0, -.6]) * dicke if fein else np.zeros(2)
            X = np.stack([np.stack([np.sin(t) * (r + dicke + e[i]), y0 - np.cos(t) * (r + dicke + e[i]), z + q[i] * breite / 2], -1) for i in range(len(q))] + [np.stack([np.sin(t) * (r - .01), y0 - np.cos(t) * (r - .01), z + q[i] * breite / 2], -1) for i in (-1, 0)]); X = np.r_[X, X[:1]]
            P, F = N.gitter(X, zu_v=abs(th[1] - th[0]) > 6.28); return N.verschweissen(P, F[:, ::-1])
        s.teil(name, b(seg[0], 1), b(seg[1], 0), mal or (lambda p, n: L.leder(p, s=4)), dichte=dichte, gew=gew)
