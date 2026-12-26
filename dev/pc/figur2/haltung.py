"""Haltungen nach echten Vorlagen (26.12.2026, Hinweis Moritz): Gewehr bei Fuß, Gewehr über, quer vor dem Leib, gefällt, Anschlag, Laden; Bogensehne folgt der Zughand; Schultern hängen.
Letzter Schritt nach griff.py:  python3 haltung.py <ordner mit b2_*.json> <koerper_eu.npz> [art …]
Neu: Zusatzknochen mit eigener Lage je Bild (p = -2, Lage in d['frei'] float32 h×k×3): 'Waffe' (Muskete, löst sich von der rechten Hand), 'Sehne' und 'Pfeil' (Bogen).
Der Schlachtkern (F2.bewegung) und kartenfiguren/backen.py lesen sie. Mehrfach aufrufbar: rechnet immer von d['q'] der fertigen Clips aus, Clips in FERTIG werden neu gestellt."""
import sys, json, base64, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
import griff as g
from griff import N_, dot, aa, rahmen, Hand, Lauf, MUS, UP, glatt, ellbogen, winkel, D2
from angriffe import Fig, BL, ZL, eul
Z3 = np.array([0, 0, 1.]); KOLB, LAUF_ = -.36, 1.02
def smooth(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def bahn(t, keys):   # keys: [(t, vektor)]; weich
    T = [k[0] for k in keys]; V = np.array([np.atleast_1d(k[1]) for k in keys], 'f8'); i = np.clip(np.searchsorted(T, t, 'right') - 1, 0, len(T) - 2); a = np.array(T)[i]; b = np.array(T)[i + 1]; u = smooth((t - a) / np.maximum(b - a, 1e-6))[:, None]; return V[i] * (1 - u) + V[i + 1] * u
class Steller:
    def __init__(s, F, d, D, art): s.F, s.d, s.D, s.art = F, d, D, art; s.L = Lauf(F, d, art); s.H = s.L.H; s.ix = F.ix
    def lade(s, c): s.L.lade(c); s.L.name = c['n']; s.c = c; s.n = s.L.n; s.X, s.G = s.L.X, s.L.G
    def neu(s, name, quelle, n, loop=False):   # Clip anhängen: Kopie eines Bildlaufs in neuer Länge
        F = s.F; c = F.cl[quelle]
        if name in F.cl: k = F.cl[name]; assert k['len'] == n
        else: k = dict(n=name, row=len(F.q), len=n, loop=loop, g=1); F.q = np.concatenate([F.q, np.zeros((n,) + F.q.shape[1:])]); F.hip = np.concatenate([F.hip, np.zeros((n, 3))]); F.d['clips'].append(k); F.d['h'] = len(F.q); F.cl[name] = k
        i = c['row'] + (np.arange(n) % c['len']); F.q[k['row']:k['row'] + n] = F.q[i]; F.hip[k['row']:k['row'] + n] = F.hip[i]; return k
    def fuss(s, r, G, h, X0, G0):   # Füße bleiben stehen
        for S in ('Left', 'Right'): i = s.ix[S + 'Foot']; s.F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', X0[i], (.10 if S == 'Left' else -.10, -1, .1)); R = G0[i] @ G[i].T; s.F.dreh(G, S + 'Foot', R)
    def rumpf(s, gier, neig, seit=None, hueft=None, dh=None, kopf=None):
        """Haltung des Rumpfs umstellen (Grad je Bild), Füße bleiben; dh Versatz der Hüfte, kopf (gier, neig, seit) zusätzlich"""
        F, n = s.F, s.n; E = lambda v: np.zeros(n) if v is None else np.broadcast_to(np.asarray(v, 'f8'), (n,)); gier, neig, seit, hueft = map(E, (gier, neig, seit, hueft)); dh = np.zeros((n, 3)) if dh is None else np.broadcast_to(dh, (n, 3))
        for f in range(n):
            G = s.G[f]; G0 = G.copy(); h = F.hip[s.L.r + f].copy(); X0 = F.welt(G, h); H_ = eul(hueft[f], 0); G[0] = H_ @ G[0]
            for b in ('LHipJoint', 'RHipJoint'): G[s.ix[b]] = H_ @ G[s.ix[b]]
            h = h + dh[f]; F.hip[s.L.r + f] = h; a = gier[f]
            for b, k in (('LowerBack', .4), ('Spine', .35), ('Spine1', .25)): F.dreh(G, b, eul(a * k, neig[f] * k, seit[f] * k))
            F.dreh(G, 'Neck', eul(-a * .5, -neig[f] * .6, -seit[f] * .4)); F.dreh(G, 'Head', eul(-a * .5, -neig[f] * .3, -seit[f] * .4))
            if kopf is not None: q = np.asarray(kopf[0][f] if np.ndim(kopf[0]) else kopf); F.dreh(G, 'Neck', eul(*(q * .5))); F.dreh(G, 'Head', eul(*(q * .5)))
            s.fuss(f, G, h, X0, G0)
        s.neux()
    def neux(s):
        F = s.F; s.X[:, 0] = F.hip[s.L.r:s.L.r + s.n]
        for i in range(1, F.n): s.X[:, i] = s.X[:, F.pa[i]] + np.einsum('hij,j->hi', s.G[:, F.pa[i]], F.J[i] - F.J[F.pa[i]])
    def brust(s, glaett=2):   # Lage der Brust: Gier und halbe Neigung
        q = s.G[:, s.ix['Spine1']]; vo = -q[:, :, 1].copy(); vo[:, 2] = 0; vo = N_(vo); up = N_(q[:, :, 2] * .5 + Z3 * .5); x_ = N_(np.cross(-vo, up)); R = np.stack([x_, np.cross(up, x_), up], -1); return glatt(R.reshape(s.n, 9), s.L.loop, glaett).reshape(s.n, 3, 3), glatt(s.X[:, s.ix['Spine1']], s.L.loop, glaett)
    # --- Arme ---
    def hand(s, S, p, achse, rollen=None, grenz=None, vz=(1, -1)):
        """Faust um eine Achse durch den Punkt p; Rolle frei gesucht"""
        H = s.H[S]; n = s.n; achse = N_(np.broadcast_to(achse, (n, 3))); best = None; hv = np.tile(Z3, (n, 1)); hv = np.where(np.abs(dot(hv, achse))[:, None] > .9, np.tile([0, 1., 0], (n, 1)), hv); q = N_(hv - achse * dot(hv, achse)[:, None]); Rw = np.stack([q, np.cross(achse, q), achse], -1)
        for v in vz:
            C = g.lage(H, [0, 0, 1.], [1., 0, 0], 8, 0, v); r = s.L.suche(S, Rw, p, C, np.arange(-180, 180, 20) * D2 if rollen is None else rollen, g.VERS[:1])
            if best is None or r[0] < best[0]: best = r
        s.L.setze(S, best[2], best[3], best[4], grenz)
    def handfest(s, S, p, dj, k, knick=(0, 0, 0)):
        """Hand mit vorgegebener Richtung dj (Unterarm→Finger) und Daumenseite k, Griffmitte in p"""
        H = s.H[S]; n = s.n; R = np.stack([rahmen(a, b) for a, b in zip(np.broadcast_to(dj, (n, 3)), np.broadcast_to(k, (n, 3)))]) @ rahmen(H.dj, H.K).T; s.handrot(S, p, R, knick)
    def handrot(s, S, p, R, knick=(0, 0, 0)):
        H = s.H[S]; F = s.F; J = F.J; a = s.X[:, s.ix[S + 'Arm']]; l1, l2 = np.linalg.norm(J[s.ix[S + 'ForeArm']] - J[s.ix[S + 'Arm']]), np.linalg.norm(H.J - J[s.ix[S + 'ForeArm']]); c = p - R @ H.off; k = N_(np.asarray(knick, 'f8') + np.array([.5 if S == 'Left' else -.5, .25, -.85])); el, c2 = ellbogen(a, c, l1, l2, np.broadcast_to(k, (s.n, 3)), np.zeros(s.n)); s.L.setze(S, el, c2, R)
    def frei(s, S, schwung=None, beug=.10):   # Arm hängt locker, Handfläche zum Schenkel
        q = 1 if S == 'Left' else -1; n = s.n; w = np.zeros(n) if schwung is None else schwung; H = s.H[S]; F = s.F; J = F.J; B, _ = s.brust(); rv = lambda x, y, z: N_(np.einsum('hij,hj->hi', B, np.stack([np.broadcast_to(x, (n,)), np.broadcast_to(y, (n,)), np.broadcast_to(z, (n,))], -1)))
        o = rv(q * .20, .10 + w * .9, -1); v = np.minimum(0, w); u = rv(q * .07, -beug - .12 + w * .8 + v * .7, -1); a = s.X[:, s.ix[S + 'Arm']]; l1, l2 = np.linalg.norm(J[s.ix[S + 'ForeArm']] - J[s.ix[S + 'Arm']]), np.linalg.norm(H.J - J[s.ix[S + 'ForeArm']]); el = a + o * l1; c = el + u * l2
        hd = N_(u + rv(-q * .10, -.06, 0) * .5); kk = rv(-q * .30, -1., 0.); R = np.stack([rahmen(x, y) for x, y in zip(hd, kk)]) @ rahmen(H.dj, H.K).T; s.L.setze(S, el, c, R)
    def fertig(s): s.L.fertig(); s.c['g'] = 1
def takt(s):   # Schwung aus den Füßen: +1 linker Fuß vorn
    x = s.X[:, s.ix['RightFoot'], 1] - s.X[:, s.ix['LeftFoot'], 1]; x = x - x.mean(); f = np.fft.rfft(x); f[2:] = 0; x = np.fft.irfft(f, s.n); return x / max(np.abs(x).max(), 1e-6)
def schultern(F):
    """Schlüsselbein nicht höher als in Ruhe hängend: hochgezogene Schultern wirken erschrocken"""
    n = 0
    for S in ('Left', 'Right'):
        i, a, b, e = F.ix[S + 'Shoulder'], F.ix[S + 'Arm'], F.ix['Spine1'], F.ix[S + 'ForeArm']; v0 = F.J[a] - F.J[i]; G = Ro.from_quat(F.q.reshape(-1, 4)).as_matrix().reshape(len(F.q), F.n, 3, 3); v = np.einsum('hij,j->hi', np.swapaxes(G[:, b], 1, 2) @ G[:, i], v0); el = np.degrees(np.arcsin(v[:, 2] / np.linalg.norm(v0))); r0 = np.degrees(np.arcsin(v0[2] / np.linalg.norm(v0)))
        oa = np.einsum('hij,j->hi', np.swapaxes(G[:, b], 1, 2) @ G[:, a], F.J[e] - F.J[a]); hoch = np.degrees(np.arcsin(oa[:, 2] / np.linalg.norm(oa, axis=1))); grenze = r0 - 2 + np.clip((hoch + 25) / 60, 0, 1) * 16   # Arm gehoben: Schulter darf mit
        yield S, el, r0, hoch, grenze, G, i, b
def senke(F):
    st = []
    for c in F.d['clips']:
        r = slice(c['row'], c['row'] + c['len']); 
        if c.get('sch'): continue
        for S, el, r0, hoch, gr, G, i, b in schultern_ausschnitt(F, r):
            ab = np.maximum(0, el - gr); ab = np.convolve(np.r_[ab[-3:], ab, ab[:3]] if c.get('loop') else np.r_[[ab[0]] * 3, ab, [ab[-1]] * 3], [.05, .1, .2, .3, .2, .1, .05], 'valid'); st.append(ab.max())
            for f in range(c['len']):
                if ab[f] < .3: continue
                M = Ro.from_quat(F.q[c['row'] + f]).as_matrix(); ax = M[b] @ np.array([0, 1. if S == 'Left' else -1., 0]); R = Ro.from_rotvec(ax * ab[f] * D2).as_matrix()
                M[i] = R @ M[i]; F.q[c['row'] + f] = Ro.from_matrix(M).as_quat()   # nur das Schlüsselbein; der Arm behält seine Richtung
        c['sch'] = 1
    return np.round(np.percentile(st, [50, 90, 100]), 1) if st else None
def schultern_ausschnitt(F, r):
    q, F.q = F.q, F.q[r]
    try: return list(schultern(F))
    finally: F.q = q
# ================= Anatomie: Hals, Blick, Spurbreite, Kniestreckung (studie.py) =================
OHNE = ('sterben', 'klettern', 'testudo', 'jubeln', 'bruell', 'heben', 'schieben', 'kurbeln', 'wischen', 'laden', 'zuenden', 'ohren', 'strecken', 'helm')
def tief(x, loop, w=3):   # weicher Verlauf je Spalte
    x = np.asarray(x, 'f8'); e = x.ndim == 1; x = x[:, None] if e else x; k = np.hanning(2 * w + 3)[1:-1]; k /= k.sum(); q = np.concatenate([x[-w:], x, x[:w]] if loop else [np.repeat(x[:1], w, 0), x, np.repeat(x[-1:], w, 0)]); r = np.stack([np.convolve(q[:, i], k, 'valid') for i in range(x.shape[1])], 1); return r[:, 0] if e else r
def anatomie(F, d, D, art):
    s = Steller(F, d, D, art); reit = art.startswith('r_'); W = lambda v: np.degrees(np.arctan2(-v[..., 1], v[..., 2]))
    for c in list(F.d['clips']):
        n = c['n']
        if n.startswith(OHNE) or c['len'] < 4: continue
        s.lade(c); gang = n in ('gehen', 'gehen_b', 'laufen', 'laufen_b', 'sturm', 'sturm_b', 'vorgehen', 'nachsetzen', 'fliehen', 'fliehen2', 'hinken', 'gehen_sarissa'); steh = n in ('stehen', 'stehen_b', 'umsehen', 'schultern')
        if gang and not reit or steh and not reit:
            X0 = s.X.copy(); fl, fr = s.ix['LeftFoot'], s.ix['RightFoot']; lauf = n.startswith(('laufen', 'sturm', 'flieh', 'nach')); breit = X0[:, fl, 0] - X0[:, fr, 0]; dh = np.zeros((s.n, 3))
            if gang:
                zu = (.055 if lauf else .105) - breit.mean(); sl = X0[:, fr, 1] - X0[:, fl, 1]; q = np.fft.rfft(sl - sl.mean()); q[2:] = 0; v = np.fft.irfft(q * 1j, s.n); v /= max(np.abs(v).max(), 1e-6); dh[:, 0] = (.010 if lauf else .018) * v; hz = X0[:, 0, 2]; dh[:, 2] = (hz - hz.mean()) * (0 if lauf else .7) + (0 if lauf else .007)
            else: zu = .215 - breit.mean(); dh[:, 2] = .011
            for f in range(s.n):
                G = s.G[f]; G0 = G.copy(); h = F.hip[s.L.r + f] + dh[f]; F.hip[s.L.r + f] = h
                for S, k, sg in (('Left', fl, 1), ('Right', fr, -1)): kn = X0[f, s.ix[S + 'Leg']] - (X0[f, s.ix[S + 'UpLeg']] + X0[f, k]) / 2; F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', X0[f, k] + np.array([sg * zu / 2, 0, 0]), kn * np.array([.6, 1, 1]) + np.array([sg * .004, -.05, 0])); F.dreh(G, S + 'Foot', G0[k] @ G[k].T)
            s.neux()
        if n in ('gehen', 'gehen_b') and not reit:   # Rumpf im Marsch eine Spur vorgeneigt
            for f in range(s.n): F.dreh(s.G[f], 'LowerBack', eul(0, 3.0))
            s.neux()
        # Hals nach vorn, Kinn waagerecht: Mensch 18–28 Grad im Gehen, bei geneigtem Rumpf mehr; vorher stand er senkrecht oder nach hinten
        X = s.X; T = W(X[:, s.ix['Neck']] - X[:, 0]); un, ob = W(X[:, s.ix['Neck1']] - X[:, s.ix['Neck']]), W(X[:, s.ix['Head']] - X[:, s.ix['Neck1']]); bl = np.degrees(np.arcsin(np.clip(-s.G[:, s.ix['Head'], 2, 1], -1, 1))); re = np.clip(T, -20, 45)
        zu_, zo = 24 + .42 * re, 21 + .30 * re; m = lambda x: tief(x, c.get('loop', False), 4); a = m(zu_ - un) * .9; b = m(zo - ob) * .9 - a; zb = -4 + .25 * (bl - bl.mean()) + (0 if gang or steh else .3 * np.clip(bl.mean() + 4, -25, 10)); a, b = np.clip(a, -40, 45), np.clip(b, -40, 45)
        qu = s.X[:, s.ix['LeftArm']] - s.X[:, s.ix['RightArm']]; qu[:, 2] = 0; qu = m(N_(qu)); ks = s.G[:, s.ix['Head']] @ np.array([1., 0, 0]); ks[:, 2] = 0; ks = N_(ks)
        for f in range(s.n):
            G = s.G[f]; ax = N_(qu[f]); F.dreh(G, 'Neck', Ro.from_rotvec(ax * a[f] * D2).as_matrix()); F.dreh(G, 'Neck1', Ro.from_rotvec(ax * b[f] * D2).as_matrix()); e = np.degrees(np.arcsin(np.clip(-G[s.ix['Head'], 2, 1], -1, 1))); F.dreh(G, 'Head', Ro.from_rotvec(ks[f] * (e - zb[f]) * D2).as_matrix())
        F.q[s.L.r:s.L.r + s.n] = Ro.from_matrix(s.G.reshape(-1, 3, 3)).as_quat().reshape(s.n, F.n, 4)
# ================= Muskete =================
def muskete(F, d, D, art='muskete'):
    arm_ = art == 'armbrust'; KOLB, VO = (-.26, .22) if arm_ else (-.36, .43); s = Steller(F, d, D, art); H = s.H; C = np.array(D[art]['C']); an = np.array(D[art]['an']); galt = np.array(D[art]['g']); WR, WP = {}, {}
    def rw(dr, up): dr = np.broadcast_to(dr, (s.n, 3)); up = np.broadcast_to(up, (s.n, 3)); return np.stack([rahmen(a, b) for a, b in zip(dr, up)]) @ rahmen(MUS, UP).T
    def griffhand(p, R, roll=0.): Gh = R @ C @ aa(an, np.array(roll)).as_matrix(); return Gh
    def merke(R, p): r = s.c['row']; WR[r] = R; WP[r] = p
    def leg(R, p): return N_(R @ MUS), N_(R @ UP)
    def rechts(R, p, knick=(0, 0, 0)):   # rechte Hand am Kolbenhals
        pt = p; s.handrot('Right', pt, griffhand(p, R), knick)
    def links(R, p, t, knick=(0, 0, 0)):   # linke Hand von unten am Vorderschaft: Schaft liegt in der Handfläche
        a, u = leg(R, p); s.hand('Left', p + a * np.reshape(t, (-1, 1)) - u * .012, a)
    # --- Gewehr bei Fuß (Stehen) ---
    for n in ('stehen', 'stehen_b', 'umsehen', 'schultern', 'helm'):
        if n not in F.cl or arm_: continue
        s.lade(F.cl[n]); fr = s.X[:, s.ix['RightFoot']].mean(0); B, br = s.brust(); w = np.arange(s.n) / s.n * 2 * np.pi; ti = np.stack([-.035 + .008 * np.sin(w), .055 + .006 * np.cos(w), np.ones(s.n)], 1); ti = N_(ti); fuss_ = np.array([fr[0] - .115, fr[1] - .165, .015]); p = fuss_ - ti * KOLB; R = rw(ti, (.30, .95, 0)); merke(R, p)
        s.hand('Right', p + ti * .56, ti, grenz=52)
        if n in ('stehen', 'stehen_b', 'umsehen'): s.frei('Left', .02 * np.sin(w))
        s.fertig()
    # --- Gewehr über, links (Marsch) ---
    for n in ('gehen', 'gehen_b', 'hinken'):
        if n not in F.cl or arm_: continue
        s.lade(F.cl[n]); B, br = s.brust(); t = takt(s); off = np.array([.205, -.265, -.335]); ax = N_(np.array([.045, .235, .97])); kol = br + B @ off; a = B @ ax; p = kol - a * KOLB; R = rw(a, B @ np.array([.55, -.83, .1])); merke(R, p)
        s.handfest('Left', kol + a * .012, N_(B @ np.array([-.12, -.90, .42])), B @ np.array([.95, -.12, .1]), (0, .9, 0)); s.frei('Right', .34 * t); s.fertig()
    # --- im Lauf: quer vor dem Leib / am langen Arm ---
    if arm_:   # Armbrust: quer vor dem Bauch in beiden Händen
        for n in ('stehen', 'stehen_b', 'umsehen', 'gehen', 'gehen_b', 'hinken', 'laufen', 'laufen_b', 'fliehen', 'fliehen2', 'nachsetzen'):
            if n not in F.cl: continue
            s.lade(F.cl[n]); B, br = s.brust(3); t = np.zeros(s.n) if n.startswith(('stehen', 'ums')) else takt(s); p = br + np.einsum('hij,hj->hi', B, np.array([-.135, -.215, -.270]) + np.stack([.01 * t, 0 * t, .012 * np.abs(t)], 1)); a = N_(B @ N_(np.array([.62, -.42, .34 if n.startswith(('l', 'f', 'n')) else -.30]))); R = rw(a, B @ np.array([.1, -.45, .9])); merke(R, p); rechts(R, p, (-.3, .6, 0)); links(R, p, VO); s.fertig()
    for n in () if arm_ else ('laufen', 'fliehen2'):
        if n not in F.cl: continue
        s.lade(F.cl[n]); B, br = s.brust(3); t = takt(s); off = np.array([-.215, -.215, -.235]) + np.stack([.012 * t, -.02 * np.abs(t), .018 * np.cos(2 * np.arcsin(np.clip(t, -1, 1)))], 1); ax = N_(np.array([.66, -.22, .72])); p = br + np.einsum('hij,hj->hi', B, off); a = N_(B @ ax); R = rw(a, B @ np.array([-.70, -.12, .68])); merke(R, p); rechts(R, p, (-.3, .5, 0)); links(R, p, .40); s.fertig()
    for n in () if arm_ else ('laufen_b', 'fliehen', 'nachsetzen'):
        if n not in F.cl: continue
        s.lade(F.cl[n]); B, br = s.brust(3); t = takt(s); a = N_(np.stack([.05 + 0 * t, -1 + 0 * t, .20 + .07 * t], 1)); a = N_(np.einsum('hij,hj->hi', B * .5 + np.eye(3) * .5, a)); h_ = br + B @ np.array([-.285, .02, -.44]) + np.stack([0 * t, .10 * t, .02 * np.abs(t)], 1); p = h_ - a * .27; R = rw(a, (0, 0, 1)); merke(R, p); s.hand('Right', h_, a, grenz=45); s.frei('Left', -.42 * t, .55); s.fertig()
    # --- gefällt: Bajonett voran, Kolbenhals an der rechten Hüfte ---
    for n in ('kampf_bereit', 'stehen_bereit', 'sturm', 'sturm_b', 'vorgehen', 'schild_hoch', 'parade', 'abwehr_schild'):
        if n not in F.cl: continue
        s.lade(F.cl[n]); w = np.arange(s.n) / s.n * 2 * np.pi; st = n in ('kampf_bereit', 'stehen_bereit', 'schild_hoch', 'parade', 'abwehr_schild')
        B, br = s.brust(3); vor = N_(br * 0 + np.array([0, -1., 0])); lauf = n.startswith('sturm'); hoch = {'schild_hoch': .30, 'parade': .22, 'abwehr_schild': .22}.get(n, 0) * (np.sin(np.pi * np.arange(s.n) / (s.n - 1)) if n in ('parade', 'abwehr_schild') else 1)
        a = N_(np.stack([.13 + .012 * np.sin(w), -1 + 0 * w, (.06 if lauf else .20) + .015 * np.sin(2 * w) + hoch], 1)); re = np.array([-.205, -.055, -.245 if st else -.225]); q = B @ re; q[:, 1] = np.minimum(q[:, 1], .02); p = br + q + np.stack([0 * w, 0 * w, .5 * hoch + 0 * w], 1); R = rw(a, (.05, .1, 1)); merke(R, p); rechts(R, p, (-.2, .9, .2)); links(R, p, VO); s.fertig()
    # --- Anschlag und Schuss: Kolben in der Schulter, Wange am Schaft, rechter Ellbogen abgespreizt ---
    c = F.cl['bogen']; b = F.cl['kampf_bereit']; F.q[c['row']:c['row'] + c['len']] = F.q[b['row']]; F.hip[c['row']:c['row'] + c['len']] = F.hip[b['row']]; s.lade(c); t = np.arange(s.n) / (s.n - 1); an_ = smooth((t - .02) / .30) * smooth((1 - t) / .16); ru = np.exp(-((t - .775) / .035) ** 2) * (t > .735); w1 = an_
    s.rumpf(-24 * w1 - 3 * ru, 1.5 * w1 - 5 * ru, None, -8 * w1, np.stack([0 * t, -.03 * w1 + .02 * ru, -.012 * w1], 1), (np.stack([4 * w1, 9 * w1, 10 * w1], 1),))
    sh = s.X[:, s.ix['RightArm']]; a1 = N_(np.stack([.045 + 0 * t, -1 + 0 * t, .015 + .10 * ru], 1)); kol = sh + np.array([.035, -.075, .035]) + a1 * (-.045 * ru)[:, None]; p1 = kol - a1 * KOLB; a0, p0 = leg(WR[b['row']][:1], None)[0], WP[b['row']][:1]; k_ = w1[:, None]; mid = np.sin(np.pi * w1)[:, None]
    a = N_(a0 * (1 - k_) + a1 * k_ + mid * np.array([0, 0, .22])); p = p0 * (1 - k_) + p1 * k_ + mid * np.array([0, -.05, .02]); R = rw(a, np.stack([.05 - .10 * w1, .1 + 0 * t, 1 + 0 * t], 1)); merke(R, p); s.handrot('Right', p, griffhand(p, R), np.array([-.9, .1, .75])[None] * k_ + (1 - k_) * np.array([-.2, .9, .2])); links(R, p, VO); s.fertig()
    if arm_:   # Spannen: Fuß im Steigbügel, Sehne mit beiden Händen hochziehen
        n_ = 150; c = s.neu('laden', 'stehen', n_); f0 = F.cl['kampf_bereit']; e = f0['row'] + np.arange(n_) % f0['len']; F.q[c['row']:c['row'] + n_] = F.q[e]; F.hip[c['row']:c['row'] + n_] = F.hip[e]; s.lade(c); t = np.arange(n_) / (n_ - 1); auf = smooth(t / .16) * smooth((.86 - t) / .16); zi = smooth((t - .24) / .34) * (t < .66)
        s.rumpf(0, 52 * auf - 34 * zi, None, None, np.stack([0 * t, .10 * auf - .05 * zi, -.13 * auf + .10 * zi], 1), (np.stack([0 * t, 6 * auf, 0 * t], 1),)); rf = s.X[:, s.ix['LeftFoot']].mean(0); a1 = N_(np.array([0, -.16, -1.])); p1 = np.array([rf[0] - .02, rf[1] - .115, .02]) - a1 * .46; a0, p0 = leg(WR[f0['row']][:1], None)[0], WP[f0['row']][:1]; k_ = auf[:, None]; a = N_(a0 * (1 - k_) + a1 * k_); p = p0 * (1 - k_) + p1 * k_; R = rw(a, N_(np.array([0, -1., .1]) * k_ + (1 - k_) * np.array([.05, .1, 1.]))); merke(R, p)
        q_ = N_(np.cross(a, N_(R @ UP))); y = (VO * (1 - auf) + auf * (.22 - .25 * zi))[:, None]; am = smooth(t / .12) * smooth((1 - t) / .12)
        rechts(R, p, (-.2, .9, .2)); links(R, p, VO); GA = s.G.copy(); m_ = p + a * y - N_(R @ UP) * -.03; s.hand('Right', m_ + np.array([-.075, 0, 0]), np.tile([1., 0, 0], (n_, 1)), grenz=55); s.hand('Left', m_ + np.array([.075, 0, 0]), np.tile([1., 0, 0], (n_, 1)), grenz=55)
        for S in ('Right', 'Left'):
            for b_ in [s.ix[S + 'Arm'], s.ix[S + 'ForeArm']] + F.nk[S + 'Hand']:
                A_, B_ = Ro.from_matrix(GA[:, b_]), Ro.from_matrix(s.G[:, b_]); s.G[:, b_] = (A_ * Ro.from_rotvec((A_.inv() * B_).as_rotvec() * am[:, None])).as_matrix()
        s.fertig(); c['loop'] = False; return rest(F, H, C, WR, WP, galt)
    # --- Laden: Kolben am Boden, Pulver, Ladestock, wieder auf ---
    c = s.neu('laden', 'stehen', 255); s.lade(c); t = np.arange(s.n) / (s.n - 1); f0 = F.cl['kampf_bereit']; Gk = Ro.from_quat(F.q[f0['row']]).as_matrix()
    n_ = s.n; F.q[c['row']:c['row'] + n_] = F.q[f0['row'] + np.arange(n_) % f0['len']]; F.hip[c['row']:c['row'] + n_] = F.hip[f0['row'] + np.arange(n_) % f0['len']]; s.lade(c); auf = smooth(t / .09) * smooth((1 - t) / .09); st1 = np.zeros(n_)
    for m, h_ in ((.545, 1), (.62, 1), (.695, 1)): st1 += np.exp(-((t - m) / .018) ** 2)
    s.rumpf(-10 * auf, 7 * auf + 5 * st1, None, None, None, (np.stack([14 * auf, 10 * auf + 3 * st1, 0 * t], 1),)); lf = s.X[:, s.ix['LeftFoot']].mean(0)
    a1 = N_(np.array([.05, .10, 1.])); kol = np.array([lf[0] - .02, lf[1] - .235, .02]); a0, p0 = leg(WR[f0['row']][:1], None)[0], WP[f0['row']][:1]; k_ = auf[:, None]; a = N_(a0 * (1 - k_) + a1 * k_ + np.sin(np.pi * auf)[:, None] * np.array([0, -.1, .1])); p1 = kol - a1 * KOLB; p = p0 * (1 - k_) + p1 * k_ + np.sin(np.pi * auf)[:, None] * np.array([0, -.04, .10]); R = rw(a, N_(np.array([.3, -.9, .2]) * k_ + (1 - k_) * np.array([.05, .1, 1.]))); merke(R, p)
    li_t = bahn(t, [(0, .43), (.09, .74), (.91, .74), (1, .43)])[:, 0]; s.hand('Left', p + a * li_t[:, None], a)
    mu = p + a * LAUF_; hu = s.X[:, s.ix['Hips']] + np.array([-.20, -.10, .06]); br = s.X[:, s.ix['Spine1']] + np.array([-.02, -.20, -.02]); g0 = p + a * .0
    zi = np.zeros((n_, 3)); K = [(0, g0), (.06, g0), (.13, br), (.17, br), (.24, mu + [0, 0, .05]), (.33, mu + [0, 0, .05]), (.40, mu + [0, 0, -.30]), (.46, mu + [0, 0, .20]), (.52, mu + [0, 0, .20]), (.545, mu + [0, 0, .035]), (.585, mu + [0, 0, .20]), (.62, mu + [0, 0, .035]), (.66, mu + [0, 0, .20]), (.695, mu + [0, 0, .035]), (.74, mu + [0, 0, .22]), (.81, mu + [0, 0, -.30]), (.86, hu + [0, -.05, .12]), (.95, g0), (1.001, g0)]
    for (ta, pa), (tb, pb) in zip(K, K[1:]): k = (t >= ta) & (t < tb); u = smooth((t[k] - ta) / (tb - ta))[:, None]; zi[k] = (np.asarray(pa)[k] * (1 - u) + np.asarray(pb)[k] * u) if np.ndim(pa) == 2 else 0
    am = smooth((t - .03) / .07) * smooth((.97 - t) / .07); Gs = griffhand(p, R); s.handrot('Right', p, Gs, (-.2, .9, .2)); GA = s.G.copy(); XA = s.X.copy(); s.hand('Right', zi, a, grenz=50)
    for f in range(n_):
        for b_ in [s.ix['RightArm'], s.ix['RightForeArm']] + F.nk['RightHand']:
            A_, B_ = Ro.from_matrix(GA[f, b_]), Ro.from_matrix(s.G[f, b_]); s.G[f, b_] = (A_ * Ro.from_rotvec((A_.inv() * B_).as_rotvec() * am[f])).as_matrix()
    s.fertig(); c['loop'] = False
    return rest(F, H, C, WR, WP, galt)
def rest(F, H, C, WR, WP, galt):   # übrige Clips: Gewehr bleibt in der rechten Hand; Waffe-Knochen: Netzlage v -> gp + M (v - g)
    h = len(F.q); G = Ro.from_quat(F.q.reshape(-1, 4)).as_matrix().reshape(h, F.n, 3, 3); X = np.array([F.welt(G[f], F.hip[f]) for f in range(h)]); Gh = G[:, F.ix['RightHand']]; Rw = Gh @ C.T; gp = X[:, F.ix['RightHand']] + Gh @ H['Right'].off
    for r, R in WR.items(): Rw[r:r + len(R)] = R; gp[r:r + len(R)] = WP[r]
    return dict(Waffe=(Rw @ C, gp, galt))
def stangen(F, d, D, art):   # Pike und Hellebarde: auf dem Marsch und im Stand hält die rechte Hand, die linke ist frei
    s = Steller(F, d, D, art)
    for n in ('stehen', 'stehen_b', 'umsehen') if art == 'sarissa' else ('stehen', 'stehen_b', 'umsehen', 'gehen', 'gehen_b', 'hinken'):
        if n in F.cl:
            s.lade(F.cl[n]); w = np.arange(s.n) / s.n * 2 * np.pi; B, br = s.brust(4); st = n.startswith(('stehen', 'ums')); ti = N_(np.stack([-.03 + .006 * np.sin(w), .05 + (0 if st else .10) + .006 * np.cos(w), 1 + 0 * w], 1)); p = br + B @ np.array([-.265, -.215, -.10 if st else -.16])
            C = dict(C=np.array(D[art]['C']), an=np.array(D[art]['an'])); Rw = np.stack([rahmen(x, [0, -1., 0]) for x in ti]) @ rahmen(g.WAFFE, Z3).T; r = s.L.suche('Right', Rw, p, C, np.arange(-180, 180, 20) * D2, g.VERS[:1]); s.L.setze('Right', r[2], r[3], r[4], 60); s.frei('Left', .02 * np.sin(w) if st else -.34 * takt(s)) if art != 'sarissa' else None; s.fertig()
    return {}
# ================= Bogen =================
BR = .19   # Abstand Griff – Sehne in Ruhe (teile.bogen)
def bogen(F, d, D, art):
    s = Steller(F, d, D, art); reit = art == 'r_bogen'; C = np.array(D[art]['C']); gal = np.array(D[art]['g']); NK, PF = {}, {}
    def stelle(ax, zu, p, knick=(0, 0, 0)):   # Bogen in die linke Hand
        ax, zu = np.broadcast_to(ax, (s.n, 3)), np.broadcast_to(zu, (s.n, 3)); R = np.stack([rahmen(a, b) for a, b in zip(ax, zu)]) @ rahmen(BL, ZL).T; s.handrot('Left', p, R @ C, knick); return R, p
    def merke(nk, pf): NK[s.c['row']] = nk; PF[s.c['row']] = pf
    def zughand(p, zu, knick, grenz=None):   # Finger an der Sehne, Handrücken nach außen, Unterarm in Verlängerung des Pfeils
        zu = np.broadcast_to(zu, (s.n, 3)); s.handfest('Right', p, N_(-zu + np.array([.10, 0, 0])), np.broadcast_to([.12, -.1, 1.], (s.n, 3)), knick)
    n_ = 60; q = 'reiten' if reit else 'kampf_bereit'; name = 'bogen_reiter' if reit else 'bogen'
    # --- bereit: Pfeil aufgelegt, Bogen schräg vor dem Leib ---
    for n in (('reiten', 'reiten_umsehen') if reit else ('kampf_bereit', 'stehen_bereit')):
        if n not in F.cl or reit: continue
        s.lade(F.cl[n]); s.rumpf(-22, 0, None, -6, None, (np.tile([16., 0, 0], (s.n, 1)),)); B, br = s.brust(3); w = np.arange(s.n) / s.n * 2 * np.pi; p = br + B @ np.array([.13, -.36, -.26]) + np.stack([0 * w, 0 * w, .006 * np.sin(w)], 1); ax = N_(np.array([-.46, -.16, .87])); zu = N_(np.array([-.52, .80, .22])); R, p = stelle(ax, zu, p, (.3, .4, 0)); z_ = N_(R @ ZL); nk = p + z_ * BR; zughand(nk, z_, (-.8, .5, .1)); merke(nk, 1); s.fertig()
    # --- getragen: Bogen am hängenden Arm ---
    for n in ('stehen', 'stehen_b', 'gehen', 'gehen_b', 'laufen', 'laufen_b', 'fliehen', 'fliehen2', 'nachsetzen', 'hinken', 'umsehen'):
        if n not in F.cl or reit: continue
        s.lade(F.cl[n]); la = n.startswith(('laufen', 'flieh', 'nach')); st = n.startswith(('stehen', 'ums')); t = np.zeros(s.n) if st else takt(s); w = np.arange(s.n) / s.n * 2 * np.pi; B, br = s.brust(3)
        p = br + np.einsum('hij,hj->hi', B, np.stack([.285 + 0 * t, -.10 - (.16 if la else .02) - (.05 if la else .07) * t, (-.30 if la else -.43) + (.03 if la else .012) * np.abs(t)], 1)); ax = N_(np.stack([.10 + 0 * t, -.92 + 0 * t, (.42 if la else .50) - .10 * t], 1)); stelle(ax, np.array([-.05, .42, .92]), p, (.3, .9, 0)); s.frei('Right', .02 * np.sin(w) if st else (.42 if la else .34) * t, .55 if la else .10); s.fertig()
    # --- Schuss: 2 Sekunden, Vollauszug bis an den Kiefer ---
    c = F.cl[name]; k = F.cl[q]
    if c['len'] != n_: c['row'] = len(F.q); c['len'] = n_; F.q = np.concatenate([F.q, np.zeros((n_,) + F.q.shape[1:])]); F.hip = np.concatenate([F.hip, np.zeros((n_, 3))]); F.d['h'] = len(F.q)
    if reit: src = k['row'] + np.arange(n_) % k['len']
    else: src = np.full(n_, k['row'])
    F.q[c['row']:c['row'] + n_] = F.q[src]; F.hip[c['row']:c['row'] + n_] = F.hip[src]; s.lade(c); t = np.arange(n_) / (n_ - 1); an = smooth((t - .04) / .32) * smooth((1 - t) / .20); los = .72; zug = smooth((t - .20) / .28) * (t < los); nach = np.exp(-((t - los - .06) / .06) ** 2) * (t >= los)
    s.rumpf(-40 * an, -2 * an, None, -16 * an if not reit else None, None, (np.stack([38 * an, 3 * an, 5 * an], 1),)); LA, RA, KO = s.X[:, s.ix['LeftArm']], s.X[:, s.ix['RightArm']], s.X[:, s.ix['Head']]
    ziel = N_(np.array([.0, -1, .06])); ank = KO + np.array([-.040, -.030, -.028]); v = ank - LA; b_ = dot(v, np.broadcast_to(ziel, v.shape)); L_ = -b_ + np.sqrt(np.maximum(b_ ** 2 - (dot(v, v) - .575 ** 2), .01)); p1 = ank + ziel * L_[:, None]
    B, br = s.brust(3); p0 = br + B @ (np.array([.13, -.36, -.26]) if not reit else np.array([.16, -.36, -.12])); ax0, ax1 = N_(np.array([-.46, -.16, .87])), N_(np.array([-.16, -.02, 1.])); k_ = an[:, None]; p = p0 * (1 - k_) + p1 * k_ + np.sin(np.pi * an)[:, None] * np.array([.0, -.03, .02]); ax = N_(ax0 * (1 - k_) + ax1 * k_); zu = N_(N_(np.array([-.52, .80, .22])) * (1 - k_) + N_(ank - p) * k_)
    R, p = stelle(ax, zu, p, np.array([.5, .3, .1])); z_ = N_(R @ ZL); ru = p + z_ * BR; nk = ru * (1 - zug[:, None]) + (ank * k_ + ru * (1 - k_)) * zug[:, None]
    hand = np.where((t < los)[:, None], nk, 0); n0 = int(np.argmax(t >= los)); kl = ank[n0 - 1] + np.array([-.05, .10, .01]); u = smooth((t - los) / .07)[:, None]; w2 = smooth((t - .82) / .18)[:, None]; hand = np.where((t >= los)[:, None], (nk[n0 - 1] * (1 - u) + kl * u) * (1 - w2) + ru * w2 + np.sin(np.pi * w2) * np.array([-.06, 0, .05]), hand)
    zughand(hand, z_, np.array([-.75, .55, .25]) + k_ * np.array([-.25, .1, .55])); merke(np.where((t < los)[:, None], nk, ru), ((t < los) | (t > .965)) * 1); s.fertig()
    if reit:   # im Sattel: Bogen vor dem Leib über dem Pferdehals, Pfeil aufgelegt
        for n in ('reiten', 'reiten_umsehen'):
            if n not in F.cl: continue
            s.lade(F.cl[n]); B, br = s.brust(3); p = br + B @ np.array([.16, -.36, -.12]); R, p = stelle(N_(np.array([-.46, -.16, .87])), N_(np.array([-.52, .80, .22])), p, (.3, .4, 0)); z_ = N_(R @ ZL); nk = p + z_ * BR; zughand(nk, z_, (-.8, .5, .1)); merke(nk, 1); s.fertig()
    h = len(F.q); G = Ro.from_quat(F.q.reshape(-1, 4)).as_matrix().reshape(h, F.n, 3, 3); X = np.array([F.welt(G[f], F.hip[f]) for f in range(h)]); Gl = G[:, F.ix['LeftHand']]; gp = X[:, F.ix['LeftHand']] + Gl @ s.H['Left'].off; Rw = Gl @ C.T; z_ = N_(Rw @ ZL); ax = N_(Rw @ BL); se = gp.copy(); pf = np.tile([0, 0, -8.], (h, 1)); Mp = Gl.copy()
    for r, nk in NK.items():
        e = slice(r, r + len(nk)); dl = nk - (gp[e] + z_[e] * BR); se[e] += dl; v = np.broadcast_to(np.asarray(PF[r]), (len(nk),))
        ri = N_(nk - gp[e] - ax[e] * .016); al = z_[e]; q = np.cross(al, ri); Mp[e] = aa(N_(q + 1e-9), np.arctan2(np.linalg.norm(q, axis=1), dot(al, ri))).as_matrix() @ Gl[e]; w_ = Mp[e] @ C.T @ ZL; pp = nk - w_ * BR; pf[e] = np.where(v[:, None] > .5, pp, pf[e])
    return dict(Sehne=(Gl, se, gal), Pfeil=(Mp, pf, gal))
# ================= Reiter: linke Faust an den Zügeln =================
ZUEGEL = np.array([.09, -.40, 1.10])   # Reiterkoordinaten; im Pferd (0.09, -0.27, 1.61), siehe tiere.py
def zuegel(F, d, D, art):
    s = Steller(F, d, D, art); H = s.H['Left']
    for n in ('reiten', 'reiten_umsehen', 'lanze_gesenkt'):
        if n not in F.cl: continue
        s.lade(F.cl[n]); Gl = s.G[:, s.ix['LeftHand']].copy(); p = s.X[:, s.ix['LeftHand']] + Gl @ H.off; hp = s.X[:, 0]; ziel = ZUEGEL + (hp - np.array([0, -.01, .94])); s.handrot('Left', ziel, Gl, (.9, .3, .1)); s.fertig()
    return {}
# ================= Schreiben =================
def schreibe(F, zus, p):
    d = F.d; h = len(F.q); Q = [F.q]; frei = []
    for k, (M, X, J) in zus.items(): Q.append(Ro.from_matrix(M).as_quat()[:, None]); d['bones'].append(dict(n=k, p=-2)); d['j'].append(np.round(J, 5).tolist()); frei.append(X)
    q = np.concatenate(Q, 1); d['q'] = base64.b64encode(np.round(q * 32767).astype('<i2').tobytes()).decode(); d['hip'] = base64.b64encode(F.hip.astype('<f4').tobytes()).decode(); d['h'] = h
    if frei: d['frei'] = base64.b64encode(np.stack(frei, 1).astype('<f4').tobytes()).decode()
    d['haltung'] = 1; json.dump(d, open(p, 'w'), separators=(',', ':'))
if __name__ == '__main__':
    O, K = sys.argv[1:3]; D = json.load(open(os.path.join(g.HIER, 'griff.json'))); d = np.load(K)
    for p in sorted(glob.glob(O + '/b2_*.json')):
        art = os.path.basename(p)[3:-5]
        if art in ('pferd', 'elefant', 'kamel') or sys.argv[3:] and art not in sys.argv[3:]: continue
        x = json.load(open(p))
        if x.get('haltung'): print(art, 'schon gestellt'); continue
        F = Fig(x); st = senke(F); anatomie(F, d, D, art); zus = muskete(F, d, D, art) if art in ('muskete', 'armbrust') else stangen(F, d, D, art) if art in ('stange', 'pike', 'sarissa') else bogen(F, d, D, art) if art in ('bogen', 'r_bogen') else zuegel(F, d, D, art) if art in ('r_lanze', 'r_wurf') else {}
        schreibe(F, zus, p); print(art, 'Schultern gesenkt (Grad: Mitte, 90 %, max)', st, list(zus), len(F.q), 'Bilder', flush=True)
