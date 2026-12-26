"""Waffen wirklich in der Faust, Arme und Handgelenke im menschlichen Bereich (26.12.2026).
Aufruf als letzter Schritt nach sturm.py:  python3 griff.py <ordner mit b2_*.json> <koerper_eu.npz> [art …]
Vorher: Waffenachse lag im Netz in Richtung des Unterarms, die Faust war dafür am Gelenk geknickt, Finger drehten sich aus manchen Clips heraus.
Jetzt: Faust mit geradem Handgelenk (koerper.py 'faust'), Waffe längs der Knöchelreihe. Die Waffe bleibt im Raum, wo der Clip sie hat; Hand, Ellbogen und Unterarmdrehung
werden dazu gesucht (Knick, Seitneigung, Ein-/Auswärtsdrehung, Ellbogen frei vom Rumpf, weicher Verlauf), notfalls wird die Waffe je Clip um wenige Zentimeter versetzt.
griff.json hält je Kampfart die Lage der Waffe in der neuen Faust; figur.py setzt die Waffenteile danach. Clips mit Kennzeichen 'g' sind fertig (neue Clips einfach anhängen und erneut laufen lassen)."""
import sys, json, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig, rahmen, BL, ZL, eul
from figur import WAFFE
HIER = os.path.dirname(os.path.abspath(__file__)); N_ = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); D2 = np.pi / 180
MUS = N_(np.cross([-.12, -.49, .86], [-.86, .48, .16])); MUS = MUS if MUS @ WAFFE > 0 else -MUS; UP = N_(np.array([-.12, -.49, .86])); FB = np.array([.13, .46, -.88])
ZWEI = ('muskete', 'armbrust', 'stange', 'zweihand', 'pike', 'fahne')   # linke Hand am Schaft
STANGE = ('stange', 'pike', 'fahne'); GEWEHR = ('muskete', 'armbrust'); BOGENA = ('bogen', 'r_bogen'); KLINGE = ('schwert', 'lang', 'zweihand')
aa = lambda ax, w: Ro.from_rotvec(np.asarray(ax) * np.asarray(w)[..., None]); wrap = lambda a: (a + np.pi) % (2 * np.pi) - np.pi
def dot(a, b): return (a * b).sum(-1)
def winkel(a, b, ax): return np.arctan2(dot(np.cross(a, b), ax), dot(a, b))   # von a nach b um ax
class Hand:
    def __init__(s, d, S):
        b = list(d['bones']); J = d['J']; s.S = S; s.G, s.K, s.pal = d['G_faust' if S == 'Right' else 'G_faustl']; s.J = J[b.index(S + 'Hand')]; s.dj = N_(s.J - J[b.index(S + 'ForeArm')]); s.vor = N_(s.dj - s.K * (s.dj @ s.K)); s.rad0 = np.arcsin(s.dj @ s.K); s.off = s.G - s.J
    def achse(s, tilt): t = tilt * D2; return s.K * np.cos(t) + s.vor * np.sin(t)
def kosten(H, a, e, d, kw, hw):
    """a Schulter, e Ellbogen, d Unterarmrichtung, kw/hw Knöchel- und Handrichtung in Welt: Unbequemlichkeit des Handgelenks"""
    rad = np.arcsin(np.clip(dot(d, kw), -1, 1)) - H.rad0; ges = np.arccos(np.clip(dot(d, hw), -1, 1)); flex2 = np.maximum(ges ** 2 - rad ** 2, 0)
    oben = N_(a - e); m = oben - d * dot(oben, d)[..., None]; sin = np.linalg.norm(m, axis=-1); psi = winkel(N_(m), N_(kw - d * dot(kw, d)[..., None]), d); 
    psi = psi if H.S == 'Right' else -psi
    # Ellbogen gebeugt, Daumen oben = 0; einwaerts bis -85, auswaerts bis +85
    c = np.maximum(0, np.abs(rad) - 14 * D2) ** 2 * 3.2 + .25 * rad ** 2 + np.maximum(0, ges - 40 * D2) ** 2 * 2.2 + .12 * flex2 + np.minimum(1, sin * 1.6) * (np.maximum(0, np.abs(psi) - 72 * D2) ** 2 * 1.4 + .03 * psi ** 2)
    return c, ges, rad, psi
def ellbogen(a, c, l1, l2, k, phi):
    v = c - a; D = np.linalg.norm(v, axis=-1); D = np.clip(D, abs(l1 - l2) + .03, (l1 + l2) * .997); ax = N_(v); q = (l1 ** 2 - l2 ** 2 + D ** 2) / (2 * D); r = np.sqrt(np.maximum(l1 ** 2 - q ** 2, 0)); k = N_(k - ax * dot(k, ax)[..., None]); kr = k * np.cos(phi)[..., None] + np.cross(ax, k) * np.sin(phi)[..., None]
    return a + ax * q[..., None] + kr * r[..., None], a + ax * D[..., None]
def weg(L, D, loop):
    n = len(L); L3 = np.concatenate([L, L, L]) if loop else L; T = L3[0]; bp = []
    for f in range(1, len(L3)): M = T[:, None] + D; b = M.argmin(0); bp.append(b); T = M[b, np.arange(len(T))] + L3[f]
    z = [int(T.argmin())]
    for b in bp[::-1]: z.append(int(b[z[-1]]))
    z = np.array(z[::-1]); return z[n:2 * n] if loop else z
def glatt(v, loop, w=4):
    ker = np.hanning(2 * w + 1); ker /= ker.sum(); n = len(v); w = min(w, n - 1) if n < w else w; pad = np.concatenate([v[-w:], v, v[:w]]) if loop else np.concatenate([v[:1]] * w + [v] + [v[-1:]] * w); return np.stack([np.convolve(pad[:, k], ker, 'valid')[:n] for k in range(v.shape[1])], 1)
class Lauf:
    def __init__(s, F, d, art): s.F, s.d, s.art = F, d, art; s.H = {S: Hand(d, S) for S in ('Right', 'Left')}; s.nm = F.ix; s.st = []
    def lade(s, cl):
        F = s.F; r, n = cl['row'], cl['len']; s.r, s.n, s.loop = r, n, bool(cl.get('loop')); s.G = Ro.from_quat(F.q[r:r + n].reshape(-1, 4)).as_matrix().reshape(n, F.n, 3, 3); s.X = np.zeros((n, F.n, 3)); s.X[:, 0] = F.hip[r:r + n]
        for i in range(1, F.n): s.X[:, i] = s.X[:, F.pa[i]] + np.einsum('hij,j->hi', s.G[:, F.pa[i]], F.J[i] - F.J[F.pa[i]])
    def suche(s, S, Rw, pw, C, rol, versatz, w0=None, frei=None, links=None):
        """Rw Waffenlage (Welt aus alter Waffe), pw Griffpunkt in Welt, C: neue Hand -> alte Waffe (3x3); rol zulaessiges Rollen um die Waffenachse; versatz Liste von Weltversaetzen"""
        H, F, ix = s.H[S], s.F, s.nm; J = F.J; A, U, Hd = ix[S + 'Arm'], ix[S + 'ForeArm'], ix[S + 'Hand']; l1, l2 = np.linalg.norm(J[U] - J[A]), np.linalg.norm(J[Hd] - J[U]); a, e, n = s.X[:, A], s.X[:, U], s.n
        an = C['an']; Gh0 = Rw @ C['C']; PH = np.arange(-100, 101, 10) * D2; P2, R2 = np.repeat(PH, len(rol)), np.tile(rol, len(PH))
        k0 = e - (a + s.X[:, Hd]) / 2; quer = N_(s.X[:, ix['LeftArm']] - s.X[:, ix['RightArm']]) * (1 if S == 'Left' else -1); vorn = N_(np.cross(quer, [0, 0, 1])) * (1 if S == 'Left' else -1) ; std = -.75 * np.array([0, 0, 1.]) + quer * .35 - vorn * .0; k0 = N_(k0) * np.minimum(1, np.linalg.norm(k0, axis=-1) / .10)[:, None] + std * .35
        br, ti = s.X[:, ix['Spine1']], s.X[:, ix['LowerBack']]; best = None
        def bew(phi, rho, dv):
            Gh = np.einsum('hij,...jk->h...ik', Gh0, aa(an, rho).as_matrix()) if np.ndim(rho) == 1 and len(rho) != n else np.einsum('hij,hjk->hik', Gh0, aa(an, rho).as_matrix()); return Gh
        W0 = np.einsum('nij,mjk->nmik', Gh0, aa(an, rol).as_matrix()); kw = W0 @ H.K; hw = W0 @ H.dj; of = W0 @ H.off   # n,m,3
        D = (P2[:, None] - P2) ** 2 * 5 + (R2[:, None] - R2) ** 2 * 5
        for dv in versatz:
            L = np.zeros((n, len(PH), len(rol)))
            for m in range(len(rol)):
                c = pw + dv - of[:, m]
                for i, ph in enumerate(PH):
                    el, c2 = ellbogen(a, c, l1, l2, k0, np.full(n, ph)); d = N_(c2 - el); co, *_ = kosten(H, a, el, d, kw[:, m], hw[:, m]); t = np.clip(dot(el - ti, br - ti) / dot(br - ti, br - ti), 0, 1.3); ab = np.linalg.norm(el - ti - (br - ti) * t[:, None], axis=-1)
                    L[:, i, m] = co + .10 * ph ** 2 + 40 * np.maximum(0, .215 - ab) ** 2 + 26 * np.maximum(0, .14 - dot(el - br, quer)) ** 2 + 12 * np.maximum(0, el[:, 2] - np.maximum(a[:, 2] + .03, e[:, 2])) ** 2 + 60 * np.linalg.norm(c - c2, axis=-1) ** 2 + .12 * rol[m] ** 2
            LL = L.reshape(n, -1); g = LL.min(1).mean() * 1. + 2.0 * (dv @ dv)
            if links is not None: wd = Rw @ links[1]; asl = s.X[:, ix['LeftArm']]; pp = (pw + dv)[:, None] + wd[:, None] * np.asarray(links[0])[None, :, None]; g += 60 * (np.maximum(0, np.linalg.norm(pp - asl[:, None], axis=-1).min(1) - links[2]) ** 2).mean() + 3 * np.maximum(0, np.linalg.norm(pp - asl[:, None], axis=-1).min(1) - links[2]).mean()
            if best is None or g < best[0] - 1e-9: best = (g, dv, LL)
        g, dv, LL = best; z = weg(LL, D, s.loop); v = glatt(np.stack([P2[z], R2[z]], 1), s.loop); Gh = np.einsum('hij,hjk->hik', Gh0, aa(an, v[:, 1]).as_matrix()); c = pw + dv - Gh @ H.off; el, c2 = ellbogen(a, c, l1, l2, k0, v[:, 0]); return g, dv, el, c2, Gh
    def setze(s, S, el, c, Gh, grenz=None):
        H, F, ix = s.H[S], s.F, s.nm
        if grenz:   # Handgelenk nicht über seine Grenze: lieber folgt die Waffe
            d_ = N_(c - el); h_ = Gh @ H.dj; w_ = np.arccos(np.clip(dot(d_, h_), -1, 1)); Gh = aa(N_(np.cross(h_, d_)), np.maximum(0, w_ - grenz * D2)).as_matrix() @ Gh
        s.Gh = Gh; J = F.J; A, U, Hd = ix[S + 'Arm'], ix[S + 'ForeArm'], ix[S + 'Hand']; a = s.X[:, A]; du = N_(J[U] - J[A])
        def dreh(M, v0, ziel):   # kleinste Drehung
            v = np.einsum('hij,j->hi', M, v0); ax = np.cross(v, ziel); w = np.arctan2(np.linalg.norm(ax, axis=-1), dot(v, ziel)); return aa(N_(ax), w).as_matrix() @ M
        GA = dreh(s.G[:, A], du, N_(el - a)); d = N_(c - el); kw = Gh @ H.K; hw = Gh @ H.dj; _, ges, rad, psi = kosten(H, a, el, d, kw, hw)
        GU = dreh(np.einsum('hij,hjk->hik', GA, np.einsum('hji,hjk->hik', s.G[:, A], s.G[:, U])), H.dj, d)
        # Verdrehung Unterarm gegen Hand: Knoechelachse als Zeiger
        t = winkel(N_(GU @ H.vor * 0 + (GU @ H.K) - d * dot(GU @ H.K, d)[:, None]), N_(kw - d * dot(kw, d)[:, None]), d); t = np.unwrap(t); t -= 2 * np.pi * np.round(np.median(t) / 2 / np.pi); al = t * .80; GU = aa(d, al).as_matrix() @ GU; GA = aa(N_(el - a), np.clip(al, -1.7, 1.7) * .32).as_matrix() @ GA
        s.G[:, A], s.G[:, U] = GA, GU
        for b in F.nk[S + 'Hand']: s.G[:, b] = Gh
        s.X[:, U] = el; s.X[:, Hd] = c; s.st.append((S, s.name, np.degrees(ges).max(), np.degrees(np.abs(rad)).max(), np.degrees(np.abs(psi)).max(), np.degrees(ges).mean()))
    def fertig(s): s.F.q[s.r:s.r + s.n] = Ro.from_matrix(s.G.reshape(-1, 3, 3)).as_quat().reshape(s.n, s.F.n, 4)
def lage(H, ax_alt, ref_alt, tilt, rho, vz=1): an = H.achse(tilt) * vz; R = rahmen(ax_alt, ref_alt) @ rahmen(an, H.vor).T; return dict(an=an, C=(R @ aa(an, np.array(rho)).as_matrix()))
VERS = [np.array(v) for v in ((0, 0, 0), (0, 0, -.08), (0, 0, -.16), (0, .10, -.08), (0, .10, 0), (0, -.10, 0), (0, -.10, .10), (0, 0, .10), (-.05, .06, -.05), (-.05, 0, .06), (0, -.18, .06), (0, .16, -.14))]
VGEW = VERS + [np.array(v) for v in ((0, -.10, .22), (0, -.16, .30), (.04, -.14, .36), (0, -.06, .40), (.08, -.10, .10), (.08, 0, 0))]
VZWEI = VERS + [np.array(v) for v in ((.09, 0, 0), (.09, -.08, .06), (.09, .08, -.06), (.16, -.06, .06), (.16, .04, 0), (.14, -.12, .14), (.10, 0, .16), (.12, -.04, .10), (.20, -.02, .10), (.20, -.02, .18), (.14, .10, .10), (.24, .02, .05), (.24, -.05, .20), (.30, .02, .16), (.30, .06, .24), (.22, .12, .18))]
VKLEIN = [np.array(v) for v in ((0, 0, 0), (0, 0, -.03), (0, .03, -.03), (0, -.04, 0), (0, -.04, -.04), (.02, 0, -.03))]
FEST = ('sterben', 'testudo', 'klettern', 'laden', 'kurbeln')
REICH = None
def lauf(p, d, art, D):
    F = Fig(json.load(open(p))); L = Lauf(F, d, art); neu = [c for c in F.d['clips'] if not c.get('g')]
    if not neu: print(art, 'fertig'); return
    bog = art in BOGENA; S = 'Left' if bog else 'Right'; H = L.H[S]; bsp = 'speer' if art in ('stange',) or art not in KLINGE + GEWEHR else None
    ax, ref = (BL, ZL) if bog else (np.array(d['A_schwert']), FB) if art in KLINGE else (MUS, UP) if art in GEWEHR else (WAFFE, np.array([0, 0, 1.])); galt = np.array(d['G_schild' if bog else 'G_schwert' if art in KLINGE + GEWEHR else 'G_speer'][0]); offalt = galt - H.J
    rol = np.arange(-50, 51, 12.5) * D2 if not bog and art not in KLINGE + GEWEHR else np.array([-16, 0, 16.]) * D2 if art in KLINGE else np.array([-10, 0, 10.]) * D2
    def welt(c): L.lade(c); L.name = c['n']; Go = L.G[:, F.ix[S + 'Hand']].copy(); return Go, L.X[:, F.ix[S + 'Hand']] + Go @ offalt
    if art not in D:   # Lage der Waffe in der Faust einmal je Kampfart bestimmen
        prob = [c for c in F.d['clips'] if c['n'] in ('kampf_bereit', 'stehen_bereit', 'gehen', 'laufen', 'sturm', 'vorgehen', 'schlag_a', 'schlag_c', 'stoss_speer', 'reiten', 'stoss_reiter', 'lanze_gesenkt', 'bogen', 'bogen_reiter', 'sarissa_bereit') and not (bog and c['n'].startswith(('schlag', 'stoss')))]; best = None
        for vz in ((1,) if art in KLINGE + GEWEHR + BOGENA else (1,)):
            for tilt in ((0,) if bog else (6,) if art in KLINGE else (12, 24, 34) if art in GEWEHR else (12,)):
                for rho in ((180,) if bog else (0, 180) if art in KLINGE else range(0, 360, 30)):
                    C = lage(H, ax, ref, tilt, rho * D2, vz); g = 0
                    for c in prob: Go, pw = welt(c); q = slice(0, L.n, 6); L.G, L.X = L.G[q], L.X[q]; L.n = len(L.G); L.loop = False; g += L.suche(S, Go[q], pw[q], C, rol[::2] if len(rol) > 3 else rol, VERS[:1] if bog else VKLEIN if c['n'] == 'bogen' else [VGEW[k] for k in (0, 2, 6, 12, 13, 15)] if art in GEWEHR else [VERS[0], VERS[2], VERS[6]])[0]
                    if best is None or g < best[0]: best = (g, tilt, rho, vz, C)
        g, tilt, rho, vz, C = best; D[art] = dict(hand=S, C=np.round(C['C'], 6).tolist(), an=np.round(C['an'], 6).tolist(), g=np.round(H.G, 5).tolist(), galt=np.round(galt, 5).tolist(), tilt=tilt, rho=rho, vz=vz); print(art, 'Lage', tilt, rho, vz, 'Kosten %.3f' % (g / len(prob)))
    C = dict(C=np.array(D[art]['C']), an=np.array(D[art]['an'])); vorh = {}
    for c in neu:
        Go, pw = welt(c); n = L.n; Gl0 = L.G[:, F.ix['LeftHand']].copy(); pl0 = L.X[:, F.ix['LeftHand']].copy(); tot = c['n'].startswith(FEST)
        if art == 'fahne' and not c['n'].startswith('sterben'):   # Feldzeichen aufrecht vor der Brust, neigt sich etwas mit dem Schritt
            br_ = L.X[:, F.ix['Spine1']]; q1 = L.G[:, F.ix['Spine1']]; vo_ = -q1[:, :, 1]; vo_[:, 2] = 0; vo_ = N_(vo_); re_ = np.cross(vo_, [0, 0, 1.]); kipp = np.clip((q1 @ np.array([0, 0, 1.])), -.5, .5); kipp = kipp * .35; kipp[:, 2] = 1; z_ = N_(kipp + vo_ * .05); pw = br_ + vo_ * .30 + re_ * .10 + np.array([0, 0, -.20])
            pw = glatt(pw, L.loop, 3); wa = Go @ ax; q_ = np.cross(wa, z_); wi = np.arctan2(np.linalg.norm(q_, axis=-1), dot(wa, z_)); Go = aa(N_(q_), wi).as_matrix() @ Go
        if art == 'muskete' and c['n'] == 'bogen':   # Kolben höher an die Schulter, Wange an den Schaft
            t_ = np.arange(n) / (n - 1); w_ = np.clip((t_ - .14) / .16, 0, 1) * np.clip((.98 - t_) / .14, 0, 1); w_ = w_ * w_ * (3 - 2 * w_); pw = pw + w_[:, None] * np.array([.015, 0, .075])
            for f_ in range(n):
                for b_, k_ in (('Neck', .5), ('Head', .5)): F.dreh(L.G[f_], b_, eul(-7 * k_ * w_[f_], 17 * k_ * w_[f_], 15 * k_ * w_[f_]))
        if c['n'] == 'lanze_gesenkt' and not bog:   # Lanze waagerecht auf Brusthöhe des Gegners, federt nur leicht nach
            z_ = N_(np.stack([np.full(n, .05), np.full(n, -1.), -.05 + .035 * np.sin(2 * np.pi * np.arange(n) / n)], 1)); wa = Go @ ax; q_ = np.cross(wa, z_); Go = aa(N_(q_), np.arctan2(np.linalg.norm(q_, axis=-1), dot(wa, z_))).as_matrix() @ Go; c['loop'] = True; L.loop = True
        if c['n'] in ('speerwurf', 'wurf_reiter') and not bog and art not in KLINGE + GEWEHR:   # Ausholen mit waagerechtem Speer, Spitze zum Feind
            t_ = np.arange(n) / (n - 1); w_ = np.clip((t_ - .03) / .13, 0, 1) * np.clip((.66 - t_) / .16, 0, 1); w_ = w_ * w_ * (3 - 2 * w_); z_ = N_(np.array([.05, -1, .14])); wa = Go @ ax; q_ = np.cross(wa, z_); wi = np.arctan2(np.linalg.norm(q_, axis=-1), wa @ z_); Go = aa(N_(q_), wi * w_).as_matrix() @ Go
        VV = VERS[:1] if bog or tot or art == 'fahne' else VKLEIN if c['n'] == 'bogen' and art in GEWEHR else (VGEW if c['n'].startswith(('stehen', 'gehen', 'hinken')) else VERS + [np.array(v) for v in ((0, -.10, .15), (.05, -.14, .20), (-.03, -.05, .20), (.06, -.05, .12))]) if art == 'muskete' else VZWEI if art in ZWEI else VERS
        RL = np.linalg.norm(F.J[F.ix['LeftForeArm']] - F.J[F.ix['LeftArm']]) + np.linalg.norm(F.J[F.ix['LeftHand']] - F.J[F.ix['LeftForeArm']]) + .06
        li = ([.36], ax, RL) if art == 'fahne' else ([.24, .3, .4, .5], ax, RL) if art in STANGE else ([.22], ax, RL) if art == 'armbrust' else ([-.145], ax, RL) if art == 'zweihand' else None
        g, dv, el, ch, Gh = L.suche(S, Go, pw, C, rol, VV, links=li); L.setze(S, el, ch, Gh, 35 if bog else (None if c['n'] == 'bogen' else 60) if art in GEWEHR else 85 if c['n'] in ('speerwurf', 'wurf_reiter', 'lanze_gesenkt') else 58); Gh = L.Gh; L.dv = dv
        if bog:   # freie Zughand: Handgelenk gerade
            H2 = L.H['Right']; U, Hd = F.ix['RightForeArm'], F.ix['RightHand']; dd = N_(L.X[:, Hd] - L.X[:, U]); el2 = L.X[:, U]; a2 = L.X[:, F.ix['RightArm']]; m = N_(a2 - el2); m = m - dd * dot(m, dd)[:, None]; m = N_(m + 1e-3 * np.array([0, 0, 1.])); R0 = np.stack([rahmen(H2.dj, H2.K)] * n); Rz = np.stack([dd, m, np.cross(dd, m)], -1); L.setze('Right', el2, L.X[:, Hd], Rz @ np.swapaxes(R0, 1, 2))
        if art in ZWEI:
            Hl = L.H['Left']; wd = Gh @ C['an']; gp = ch + Gh @ H.off; as_ = L.X[:, F.ix['LeftArm']]
            if art == 'muskete':   # hielt die linke Hand im Clip den Schaft?
                alt = pl0 + Gl0 @ (np.array(d['G_leer'][0]) * 0 + N_(Hl.G - Hl.J) * .09) + dv; t = dot(alt - gp, wd); ab = np.linalg.norm(alt - gp - wd * t[:, None], axis=-1); w = np.clip((.17 - ab) / .05, 0, 1); ziel = np.clip(t, .20, .40)
            else:
                z0 = -.145 if art == 'zweihand' else .22; ziel = np.full(n, z0); w = np.ones(n) * (0 if tot and c['n'] != 'testudo' else 1)
                if art in STANGE:
                    t = np.clip(dot(as_ - gp, wd) + .02, .22, .50); ziel = np.full(n, .36 if art == 'fahne' else np.median(t))
            zp = gp + wd * ziel[:, None]; weit = np.linalg.norm(zp - as_, axis=-1); w = w * np.clip((RL + .05 - weit) / .05, 0, 1)
            if (w > .5).mean() > .25:
                best = None
                for vz in ((1,) if art == 'zweihand' else (1, -1)):
                    Cl = lage(Hl, [0, 0, 1.], [1., 0, 0], 8, 0, vz); hv = np.tile([0., 0, 1.], (n, 1)); hv = np.where(np.abs(dot(hv, wd))[:, None] > .9, np.tile([0, 1., 0], (n, 1)), hv); q = N_(hv - wd * dot(hv, wd)[:, None]); Rw = np.stack([q, np.cross(wd, q), wd], -1)
                    r = L.suche('Left', Rw, zp, Cl, np.arange(-180, 180, 24) * D2, VERS[:1])
                    if best is None or r[0] < best[0]: best = r
                g2, _, el2, c2, Gl = best; X0, G0 = L.X.copy(), L.G.copy(); L.setze('Left', el2, c2, Gl); wg = glatt(w[:, None], L.loop, 3)[:, 0]
                if wg.min() < .99:   # Uebergang zur alten Haltung
                    for b in [F.ix['LeftArm'], F.ix['LeftForeArm']] + F.nk['LeftHand']: a_, b_ = Ro.from_matrix(G0[:, b if b not in F.nk['LeftHand'] else F.ix['LeftHand']]), Ro.from_matrix(L.G[:, b]); L.G[:, b] = (a_ * Ro.from_rotvec((a_.inv() * b_).as_rotvec() * wg[:, None])).as_matrix()
            else:
                for b in F.nk['LeftHand']: L.G[:, b] = L.G[:, F.ix['LeftHand']]
        elif not bog:
            for b in F.nk['LeftHand']: L.G[:, b] = L.G[:, F.ix['LeftHand']]
        L.fertig(); c['g'] = 1; vorh[c['n']] = np.round(dv, 2).tolist()
    if art == 'fahne': F.d['faust'] = dict(g=D[art]['g'], an=D[art]['an'])   # Lage der Stange für den Schlachtkern (handBahn)
    F.sichere(p); z = [x for x in L.st if x[0] == S]; print(art, 'Knick Mittel %.0f' % np.mean([x[5] for x in z]), 'schlimmste', [(x[1], int(x[2]), int(x[3]), int(x[4])) for x in sorted(z, key=lambda x: -x[2])[:6]]); 
    if art in ZWEI: z = [x for x in L.st if x[0] == 'Left']; print('   links', len(z), 'von', len(neu), 'Knick Mittel %.0f' % (np.mean([x[5] for x in z]) if z else 0), [(x[1], int(x[2])) for x in sorted(z, key=lambda x: -x[2])[:5]])
    print('   versetzt', {k: v for k, v in vorh.items() if any(v)} if len(vorh) < 9 else sum(any(v) for v in vorh.values()), flush=True)
if __name__ == '__main__':
    nur = '--ableiten' in sys.argv; A_ = [a for a in sys.argv[1:] if a != '--ableiten']; O, K = A_[:2] 
    J = os.path.join(HIER, 'griff.json'); D = json.load(open(J)) if os.path.exists(J) else {}
    for neu, alt in (('stange', 'speer'), ('zweihand', 'lang'), ('pike', 'sarissa'), ('fahne', 'speer')):   # Zweihandfassungen aus den Einhandclips
        q = f'{O}/b2_{neu}.json'
        if not os.path.exists(q) and os.path.exists(f'{O}/b2_{alt}.json'):
            x = json.load(open(f'{O}/b2_{alt}.json')); assert not any(c.get('g') for c in x['clips']), 'erst vor griff.py ableiten'; x['art'] = neu; json.dump(x, open(q, 'w'), separators=(',', ':'))
    if nur: sys.exit()   # nur die Zweihandfassungen anlegen (danach leben.py, dann griff.py)
    d = np.load(K)
    for p in sorted(glob.glob(O + '/b2_*.json')):
        art = os.path.basename(p)[3:-5]
        if art in ('pferd', 'elefant', 'kamel') or A_[2:] and art not in A_[2:]: continue
        lauf(p, d, art, D); json.dump(D, open(J, 'w'), indent=1)
