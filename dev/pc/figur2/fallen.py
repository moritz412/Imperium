"""Sterben neu (28.12.): erst einknicken, dann aufschlagen, neun verschiedene Endlagen; Waffe und Schild fallen flach auf den Boden, nichts steckt im Boden.
Schlüsselhaltungen (Becken, Rumpf, Kopf, Füße, Hände) werden weich überblendet und je Bild per Zwei-Glied-IK gelöst; Höhe und flache Lage kommen aus den Ecken
einer Figur der Kampfart. Cliplängen bleiben (kein Speicher dazu).  Nach tragen.py:  python3 fallen.py ../../proto/figuren [art …]   (mehrfach unschädlich)"""
import sys, json, base64, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from scipy.interpolate import PchipInterpolator
from angriffe import Fig, eul
N_ = lambda v: v / (np.linalg.norm(v) + 1e-12)
sm = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
def netz(ordner, art):
    """Ecken (Blender-Achsen) und Knochengewichte der ersten Figur dieser Kampfart, Grundlook"""
    for p in sorted(glob.glob(ordner + '/f2_*.json'), key=lambda p: (not os.path.basename(p)[3:4] in 'AM', p)):
        pk = json.load(open(p))
        if pk.get('clips') != art: continue
        s = pk['stufen'][0]; n = s['n']; b = lambda k, t: np.frombuffer(base64.b64decode(s[k]), t)
        v = b('pos', '<u2').reshape(n, 3) / 65535 * np.array(s['sp']) + np.array(s['lo']); v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)
        si = b('si', 'u1').reshape(n, 4).astype(int); sw = b('sw', 'u1').reshape(n, 4) / 255.
        vg = b('vg', 'u1') if s.get('vg') else np.zeros(n, 'u1'); ok = (vg == 0) | (vg % 2 == 1)
        return v[ok], si[ok], sw[ok]
class Leib:
    def __init__(s, F, ordner, art):
        s.F = F; v, si, sw = netz(ordner, art); ix = F.ix; dom = si[np.arange(len(v)), sw.argmax(1)]
        s.v, s.si, s.sw = v, si, sw; s.obj = {}; hand = np.zeros(len(v), bool); extra = [i for i, b in enumerate(F.d['bones']) if b['p'] == -2]
        for S in ('Left', 'Right'):
            h = np.isin(dom, F.nk[S + 'Hand']); hand |= h; far = h & (np.linalg.norm(v - F.J[ix[S + 'Hand']], axis=1) > .15)
            if far.sum() > 12:
                q = v[far] - F.J[ix[S + 'Hand']]; c = q.mean(0); _, e = np.linalg.eigh(np.cov((q - c).T)); lang, nor = e[:, 2], e[:, 0]
                if lang @ c < 0: lang = -lang
                s.obj[S] = (np.stack([lang, np.cross(nor, lang), nor], 1), np.concatenate([np.where(far)[0], np.where(h & ~far)[0][::3]]))
            else: s.obj[S] = (None, np.where(h)[0])
        s.leib = np.where(~hand & ~np.isin(dom, extra))[0][::4]; s.extra = {i: np.where(dom == i)[0] for i in extra if (dom == i).any()}
    def ecken(s, G, X, idx):
        P = 0
        for k in range(4):
            i = s.si[idx, k]; P = P + s.sw[idx, k, None] * (np.einsum('nij,nj->ni', G[i], s.v[idx] - s.F.J[i]) + X[i])
        return P
# ---------- Haltungen ----------
# Achsen: vorn = -y, links der Figur = +x, oben = +z. rot = (Neigung: -90 Rücken, +90 Bauch; Drehung; Rollen um die Körperachse)
STAND = dict(hip=(0, 0, .93), rot=(4, 0, 0), sp=(8, 0, 0), kopf=(0, 0, 0), lf=(.17, -.20, .09), rf=(-.17, .16, .09), lk=(.2, -1, 0), rk=(-.2, -1, 0), flach=(1, 1),
             lh=(.28, -.30, 1.05), rh=(-.30, -.20, .95), le=(.8, .3, -.4), re=(-.8, .4, -.3), flachh=(0, 0), ly=-90, ry=-90, luft=0)
def K(t, **kw): return (t, kw)
def knick(t, z=.66, y=.06, **kw):   # die Knie geben nach, der Kopf sinkt
    d = dict(hip=(0, y, z), sp=(22, 0, 0), kopf=(20, 0, 0), lh=(.34, -.22, .72), rh=(-.36, -.16, .66), flachh=(.25, .25)); d.update(kw); return K(t, **d)
def sitz(t, **kw):   # aufs Gesäß
    d = dict(hip=(.02, .46, .24), rot=(-24, 0, 0), sp=(26, 0, 4), kopf=(14, 8, 0), lk=(.5, -.3, 1), rk=(-.5, -.3, 1), flach=(.6, .6), lh=(.55, .40, .16), rh=(-.52, .50, .12), le=(1, .5, .3), re=(-1, .5, .3), flachh=(.7, .7)); d.update(kw); return K(t, **d)
def kniend(t, **kw):   # auf beiden Knien, Unterschenkel am Boden
    d = dict(hip=(0, -.02, .50), rot=(10, 0, 0), sp=(18, 0, 0), kopf=(26, 0, 0), lf=(.20, .36, .09), rf=(-.17, .42, .09), lk=(.1, -1, -.2), rk=(-.1, -1, -.2), flach=(0, 0), lh=(.30, -.34, .40), rh=(-.34, -.26, .36), flachh=(.4, .4)); d.update(kw); return K(t, **d)
def zwei(kf, t1, t2, hops=.035, **end):   # Endlage: Aufschlag bei t1, kurzes Nachfedern, Ruhe ab t2
    a = dict(end); h = a['hip']; kf += [K(t1, **a), K((t1 + t2) / 2, **{**a, 'hip': (h[0], h[1], h[2] + hops), 'sp': tuple(np.add(a.get('sp', (0, 0, 0)), (4, 0, 0)))}), K(t2, **a), K(1., **a)]; return kf
def clips():
    C = {}
    C['sterben_hinten'] = zwei([K(.14, hip=(0, .07, .90), rot=(-6, 0, 4), sp=(-16, -8, 0), kopf=(-24, 0, 0), lh=(.46, -.14, 1.16), rh=(-.52, -.05, 1.10)), knick(.34, z=.62, y=.20, rot=(-10, 0, 0), sp=(2, -6, 0), kopf=(-8, 0, 0)), sitz(.56)], .80, .94,
        hip=(.04, .52, .13), rot=(-90, 14, 0), sp=(2, -6, 12), kopf=(6, 52, 4), lf=(.16, -.34, .07), rf=(-.20, .10, .09), lk=(.2, -.2, 1), rk=(-.8, -.3, 1), flach=(0, 0), lh=(.82, .80, .05), rh=(-.30, .56, .08), le=(.4, .6, 0), re=(-1, .1, .2), flachh=(1, 1), ly=60, ry=-95)
    C['sterben_vorn'] = zwei([K(.13, hip=(0, .03, .91), sp=(26, 4, 0), kopf=(18, 0, 0), lh=(.16, -.32, 1.02), rh=(-.14, -.30, 1.00)), knick(.30, sp=(34, 0, 0), y=-.02), kniend(.52, hip=(0, -.10, .48), rot=(20, 0, 0))], .76, .92,
        hip=(-.02, -.46, .13), rot=(90, -8, 0), sp=(-2, 6, -4), kopf=(-6, -74, 0), lf=(.20, .40, .08), rf=(-.52, .10, .09), lk=(.3, 0, -1), rk=(-1, -.3, -.2), flach=(0, 0), lh=(.52, -1.34, .05), rh=(-.60, -.62, .05), le=(.9, 0, .1), re=(-1, .1, .1), flachh=(1, 1), ly=-70, ry=-140)
    C['sterben_knie'] = zwei([K(.12, hip=(0, .02, .88), sp=(14, 0, -6), kopf=(10, 0, 0), lh=(.14, -.26, .98)), kniend(.34), kniend(.54, hip=(-.05, .02, .46), rot=(6, 0, 0), sp=(24, 6, -12), kopf=(34, -10, -14)), K(.70, hip=(-.20, .02, .30), rot=(14, 0, -34), sp=(20, 10, -16), kopf=(24, -16, -20), rh=(-.62, -.22, .14), lh=(.10, -.42, .30), flachh=(.8, .5))], .86, .95,
        hip=(-.30, -.06, .19), rot=(78, -36, -62), sp=(20, 8, -6), kopf=(10, 26, -18), lf=(.02, .50, .14), rf=(-.34, .46, .08), lk=(.4, -1, .3), rk=(-.6, -1, 0), flach=(0, 0), lh=(-.22, -.78, .08), rh=(-.92, -.46, .05), le=(.5, -.2, .8), re=(-.6, .6, 0), flachh=(1, 1), ly=-120, ry=-160)
    C['sterben_wurf'] = zwei([K(.12, hip=(0, .20, 1.02), rot=(-22, 0, 0), sp=(-20, 0, 0), kopf=(-28, 0, 0), lf=(.20, -.22, .28), rf=(-.18, -.06, .18), lh=(.62, -.10, 1.40), rh=(-.66, .0, 1.34), flach=(0, 0), luft=1, flachh=(0, 0)),
        K(.34, hip=(0, .62, 1.02), rot=(-58, 0, 6), sp=(14, 0, 0), kopf=(20, 0, 0), lf=(.28, -.20, .80), rf=(-.22, .02, .62), lk=(.3, -.4, 1), rk=(-.3, -.4, 1), lh=(.72, .60, 1.34), rh=(-.74, .54, 1.30), flach=(0, 0), luft=1, flachh=(.2, .2))], .58, .80, hops=.06,
        hip=(0, .86, .13), rot=(-90, -34, 0), sp=(0, 16, -14), kopf=(8, -48, -6), lf=(.58, .26, .08), rf=(.20, .06, .09), lk=(.9, 0, .3), rk=(.3, -.2, 1), flach=(0, 0), lh=(.10, 1.96, .05), rh=(-1.02, 1.16, .05), le=(1, .2, 0), re=(-.3, 1, 0), flachh=(1, 1), ly=100, ry=200)
    C['sterben_dreh'] = zwei([K(.14, hip=(0, .04, .90), rot=(0, 38, 0), sp=(-6, 30, 6), kopf=(-12, 24, 0), lh=(.50, -.30, 1.14), rh=(-.20, .30, 1.00)), knick(.34, z=.66, rot=(6, 112, 0), sp=(12, 26, 0), lf=(.02, -.24, .09), rf=(-.10, .18, .09), lh=(-.20, -.30, .80), rh=(.30, .34, .74)),
        K(.54, hip=(.0, .10, .42), rot=(28, 158, 16), sp=(22, 12, 6), kopf=(16, 0, 0), lf=(-.16, -.20, .10), rf=(.14, -.04, .10), lk=(-.3, 1, .2), rk=(.4, 1, .2), lh=(-.34, .40, .32), rh=(.44, .30, .30), le=(-.8, -.3, .2), re=(.8, -.3, .2), flach=(.4, .4), flachh=(.6, .6))], .76, .92,
        hip=(.06, .50, .14), rot=(90, 168, 14), sp=(4, -10, 8), kopf=(-4, 66, 0), lf=(.20, -.24, .08), rf=(.02, -.36, .16), lk=(-.6, .1, -.6), rk=(.3, 1, -.4), flach=(0, 0), lh=(-.64, .72, .05), rh=(.30, 1.36, .05), le=(-1, 0, .1), re=(1, 0, .1), flachh=(1, 1), ly=40, ry=100)
    C['sterben_langsam'] = zwei([K(.08, hip=(0, .02, .90), sp=(20, -6, 0), kopf=(16, 0, 0), lh=(.04, -.24, 1.08), rh=(-.20, -.26, .92)), knick(.22, z=.78, sp=(30, -6, 0), lh=(.04, -.26, .92), flachh=(0, .2)), kniend(.40, sp=(28, -4, 0), lh=(.02, -.28, .72), rh=(-.36, -.22, .30), flachh=(0, .7)),
        kniend(.56, hip=(.02, -.02, .50), sp=(6, 4, 4), kopf=(-10, 14, 0), lh=(.04, -.24, .74), rh=(-.38, -.20, .26), flachh=(0, .9)), kniend(.70, hip=(.02, -.10, .44), rot=(24, 0, 0), sp=(34, 0, 0), kopf=(30, 0, 0), lh=(.08, -.46, .30), rh=(-.36, -.36, .14), flachh=(.3, 1))], .86, .94, hops=.02,
        hip=(.02, -.34, .22), rot=(82, 14, 24), sp=(16, -10, 0), kopf=(0, -58, 10), lf=(.30, .38, .09), rf=(-.10, .44, .10), lk=(.6, -1, -.1), rk=(-.1, -.6, -1), flach=(0, 0), lh=(.02, -.74, .07), rh=(-.66, -.90, .05), le=(1, .2, .5), re=(-1, .2, .1), flachh=(1, 1), ly=-30, ry=-100)
    C['sterben_seite'] = zwei([K(.13, hip=(-.08, 0, .89), rot=(0, 0, 0), sp=(6, 0, -20), kopf=(0, 0, -20), lh=(.30, -.20, 1.12), rh=(-.55, -.14, .96)), knick(.32, z=.64, y=.02, sp=(14, 6, -14), hip=(-.20, .02, .64), kopf=(14, 0, -18), lf=(.05, -.16, .10), rf=(-.24, .14, .09)),
        K(.54, hip=(-.46, .08, .28), rot=(-8, 0, 18), sp=(14, 8, -22), kopf=(8, 0, -24), lf=(.0, -.22, .10), rf=(-.20, .06, .09), lk=(.1, -1, .7), rk=(-.3, -1, .6), flach=(.3, .3), rh=(-.90, .0, .14), lh=(-.20, -.44, .46), flachh=(.6, .4))], .78, .92,
        hip=(-.84, .10, .17), rot=(-4, 0, 84), sp=(0, 0, 0), kopf=(12, 0, 8), lf=(.0, -.34, .20), rf=(-.10, .24, .08), lk=(0, -1, .1), rk=(0, -1, 0), flach=(0, 0), lh=(-1.30, -.74, .06), rh=(-1.62, -.36, .05), le=(.1, -.3, 1), re=(0, 1, -.2), flachh=(1, 1), ly=-60, ry=-150)
    C['sterben_seite'] = [(t, {**k, 'rot': ((k.get('rot') or (0,) * 3)[0], (k.get('rot') or (0,) * 3)[1], 0), 'roll_welt': -(k.get('rot') or (0, 0, 0))[2]}) for t, k in C['sterben_seite']]
    C['sterben_bauch'] = zwei([K(.08, hip=(0, .02, .91), sp=(-10, 0, 0), kopf=(-14, 0, 0), lh=(.40, -.20, 1.14), rh=(-.44, -.16, 1.10)), K(.20, hip=(0, -.06, .86), rot=(12, 0, 0), sp=(22, -5, 0), kopf=(18, 0, 0), lf=(.18, -.46, .09), lh=(.30, -.40, .86), rh=(-.32, -.36, .82)),
        knick(.38, z=.56, y=-.30, rot=(28, 0, 0), sp=(20, 0, 0), lh=(.34, -.80, .50), rh=(-.36, -.74, .46), flachh=(.5, .5)), K(.55, hip=(0, -.55, .36), rot=(62, 0, 0), sp=(6, 0, 0), kopf=(-16, 0, 0), lf=(.20, .02, .10), rf=(-.18, .34, .09), lk=(.2, -.6, -1), rk=(-.2, -.6, -1), flach=(0, 0), lh=(.34, -1.28, .10), rh=(-.40, -1.22, .10), flachh=(.8, .8))], .68, .80,
        hip=(.02, -.74, .12), rot=(90, 4, 0), sp=(-3, 0, 3), kopf=(-8, 70, 0), lf=(.30, .12, .08), rf=(-.16, .18, .08), lk=(.2, 0, -1), rk=(-.2, 0, -1), flach=(0, 0), lh=(.56, -1.70, .05), rh=(-.30, -1.80, .05), le=(1, .2, 0), re=(-1, .2, 0), flachh=(1, 1), ly=-100, ry=-60)
    C['sterben_starr'] = zwei([K(.16, hip=(0, .05, .92), rot=(-6, 0, 0), sp=(-10, 0, 0), kopf=(-20, 0, 0), lh=(.30, -.18, .98), rh=(-.32, -.14, .94)), K(.38, hip=(0, .22, .82), rot=(-24, 0, 3), sp=(-4, 0, 0), lk=(.2, -1, 0), rk=(-.2, -1, 0), lh=(.40, .06, .86), rh=(-.42, .10, .82), flachh=(.2, .2)),
        sitz(.56, hip=(0, .60, .36), rot=(-52, 0, 4), sp=(10, 0, 0), lf=(.18, -.10, .09), rf=(-.16, .06, .09), flach=(.3, .3), lh=(.52, .80, .24), rh=(-.50, .86, .20))], .74, .92, hops=.05,
        hip=(0, .78, .13), rot=(-90, 0, 0), sp=(0, 0, 0), kopf=(4, -40, 0), lf=(.07, -.08, .09), rf=(-.07, -.06, .09), lk=(.02, -.1, 1), rk=(-.02, -.1, 1), flach=(0, 0), lh=(.36, .62, .05), rh=(-.30, .60, .05), le=(1, .3, 0), re=(-1, .3, 0), flachh=(1, 1), ly=-20, ry=-92)
    return C
FELD = [k for k in STAND] + ['roll_welt']
def bahnen(keys, n):
    """Schlüssel weich (ohne Überschwingen) auf n Bilder"""
    voll = [(0., dict(STAND, roll_welt=0))]
    for t, k in keys: voll.append((t, {**voll[-1][1], **k}))
    T = [t for t, _ in voll]; x = np.arange(n) / (n - 1)
    return {f: PchipInterpolator(T, np.array([np.atleast_1d(k[f]) for _, k in voll], 'f8'))(x) for f in FELD}
def pose(F, L, base, P, f, hebe):
    """eine Haltung lösen: base = Drehungen aus dem Stand (nach vorn ausgerichtet)"""
    nei, dreh, roll = P['rot'][f]; R = Ro.from_euler('y', P['roll_welt'][f][0], degrees=True).as_matrix() @ Ro.from_euler('z', dreh, degrees=True).as_matrix() @ Ro.from_euler('x', nei, degrees=True).as_matrix() @ Ro.from_euler('z', roll, degrees=True).as_matrix()
    G = R @ base; h = P['hip'][f] + [0, 0, hebe]; lokal = lambda M: R @ M @ R.T
    b, g_, s_ = P['sp'][f]
    for a, w in (('LowerBack', .4), ('Spine', .35), ('Spine1', .25)): F.dreh(G, a, lokal(eul(g_ * w, b * w, s_ * w)))
    kn, kg, ks = P['kopf'][f]
    for a in ('Neck', 'Head'): F.dreh(G, a, lokal(eul(kg * .5, kn * .5, ks * .5)))
    for i, S in enumerate(('Left', 'Right')):
        k = 'l' if S == 'Left' else 'r'; F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', P[k + 'f'][f] + [0, 0, hebe], P[k + 'k'][f]); w = P['flach'][f][i]
        if w > 0:
            fi = F.ix[S + 'Foot']; A = Ro.from_matrix(G[fi]); B = Ro.from_matrix(Ro.from_euler('z', dreh, degrees=True).as_matrix() @ base[fi]); F.dreh(G, S + 'Foot', (A * Ro.from_rotvec((A.inv() * B).as_rotvec() * w)).as_matrix() @ G[fi].T)
    for i, S in enumerate(('Left', 'Right')):
        k = 'l' if S == 'Left' else 'r'; w = float(np.clip(P['flachh'][f][i], 0, 1)); ziel = P[k + 'h'][f] + [0, 0, hebe]; A, idx = L.obj[S]; hi = F.ix[S + 'Hand']; y = np.radians(P[k + 'y'][f][0])
        for runde in range(3):
            F.ik(G, h, S + 'Arm', S + 'ForeArm', S + 'Hand', ziel, P[k + 'e'][f])
            if runde == 0: w *= float(sm((.62 - ziel[2]) / .45))   # erst nahe am Boden kippt die Waffe flach, vorher hängt sie in der Hand
            if A is not None and w > 0:
                jetzt = G[hi] @ A; nor = np.array([0, 0, 1. if jetzt[2, 2] >= 0 else -1.]); lang = np.array([np.cos(y), np.sin(y), 0]); soll = np.stack([lang, np.cross(nor, lang), nor], 1) @ A.T
                a0 = Ro.from_matrix(G[hi]); q = (a0 * Ro.from_rotvec((a0.inv() * Ro.from_matrix(soll)).as_rotvec() * w)).as_matrix(); F.dreh(G, S + 'Hand', q @ G[hi].T)
            X = F.welt(G, h); tief = L.ecken(G, X, idx)[:, 2].min()
            if runde < 2: ziel = ziel + [0, 0, (-tief + .004) * w if tief < 0 or w > .85 else 0]
    return G, h
def stirb(F, L, c, keys, base, h0, q0):
    n = c['len']; P = bahnen(keys, n); Q = np.zeros((n, F.n, 3, 3)); H = np.zeros((n, 3)); tief = np.zeros(n)
    w = sm(np.arange(n) / (n - 1) / .16); luft = sm(P['luft'][:, 0]); k = np.ones(3) / 3
    for f in range(n): G, h = pose(F, L, base, P, f, 0.); tief[f] = L.ecken(G, F.welt(G, h), L.leib)[:, 2].min()
    # nichts steckt im Boden, Liegende berühren ihn; im Flug (luft) bleibt die Höhe. Zweiter Durchgang: Hände suchen den Boden neu
    d = np.where(luft > .5, np.minimum(tief, 0), tief) + .012; d = np.maximum(np.convolve(np.pad(d, 1, 'edge'), k, 'valid'), d * (d < 0)); d[-1] = tief[-1] + .012
    for f in range(n): Q[f], H[f] = pose(F, L, base, P, f, -d[f] * w[f])
    for f in range(n):
        A = q0; B = Ro.from_matrix(Q[f]); F.q[c['row'] + f] = (A * Ro.from_rotvec((A.inv() * B).as_rotvec() * w[f])).as_quat(); F.hip[c['row'] + f] = h0 * (1 - w[f]) + H[f] * w[f]
def frei(F, L, c, start):
    """lose Teile (Muskete, Sehne, Pfeil): Sehne und Pfeil bleiben am Bogen, die Muskete gleitet aus der Hand und liegt flach"""
    fr = F.frei; ex = [i for i, b in enumerate(F.d['bones']) if b['p'] == -2]; n = c['len']
    G0, X0 = start
    for f in range(n):
        r = c['row'] + f; G = Ro.from_quat(F.q[r]).as_matrix()
        for a, i in enumerate(ex):
            name = F.d['bones'][i]['n']; S = 'Right' if name == 'Waffe' else 'Left'; hi = F.ix[S + 'Hand']; G[i] = np.eye(3); G[i] = Ro.from_quat(F.q[r, i]).as_matrix(); X = F.welt(G, F.hip[r])
            rel = G0[hi].T @ G0[i]; pos = G0[hi].T @ (X0[i] - X0[hi]); Gi = G[hi] @ rel; p = X[hi] + G[hi] @ pos
            if name == 'Waffe' and i in L.extra:
                t = f / (n - 1); w = float(sm((t - .15) / .55)); idx = L.extra[i]; v = L.v[idx] - F.J[i]; _, e = np.linalg.eigh(np.cov((v - v.mean(0)).T)); A = np.stack([e[:, 2], np.cross(e[:, 0], e[:, 2]), e[:, 0]], 1)
                jetzt = Gi @ A; nor = np.array([0, 0, 1. if jetzt[2, 2] >= 0 else -1.]); lang = N_(np.array([jetzt[0, 0], jetzt[1, 0], 0.])); soll = np.stack([lang, np.cross(nor, lang), nor], 1) @ A.T
                a0 = Ro.from_matrix(Gi); Gi = (a0 * Ro.from_rotvec((a0.inv() * Ro.from_matrix(soll)).as_rotvec() * w)).as_matrix(); tief = (v @ Gi.T)[:, 2].min(); ab = X[F.ix['Spine1']] - X[F.ix['Hips']]; seit = N_(np.array([-ab[1], ab[0], 0.]))
                p = p + seit * .10 * w * (1 if seit @ (X[hi] - X[F.ix['Hips']]) >= 0 else -1); p[2] = p[2] * (1 - w) + (-tief) * w; p[2] = max(p[2], -(v @ Gi.T)[:, 2].min())
            F.q[r, i] = Ro.from_matrix(Gi).as_quat(); fr[r, a] = p
def alles(ordner, arts=()):
    C = clips()
    for p in sorted(glob.glob(ordner + '/b2_*.json')):
        art = os.path.basename(p)[3:-5]
        if art in ('pferd', 'elefant', 'kamel') or arts and art not in arts: continue
        d = json.load(open(p))
        if not any(c['n'] in C for c in d['clips']): continue
        if netz(ordner, art) is None: print(art, 'keine Figur, übersprungen'); continue
        F = Fig(d); ex = [i for i, b in enumerate(d['bones']) if b['p'] == -2]
        if ex: F.frei = np.frombuffer(base64.b64decode(d['frei']), '<f4').reshape(d['h'], len(ex), 3).copy()
        L = Leib(F, ordner, art)
        st = F.cl.get('kampf_bereit') or F.cl['stehen']; r0 = st['row']; Gs = Ro.from_quat(F.q[r0]).as_matrix(); vo = -Gs[F.ix['Hips'], :, 1]; dreh = np.arctan2(vo[0], -vo[1]); base = Ro.from_euler('z', -dreh).as_matrix() @ Gs
        ss = F.cl['stehen']['row']; Gr = Ro.from_quat(F.q[ss]).as_matrix()
        for c in d['clips']:
            if c['n'] not in C: continue
            r = c['row']; G0 = Ro.from_quat(F.q[r0]).as_matrix(); h0 = F.hip[r0].copy()
            X0 = F.welt(G0, h0)
            if ex:
                for a, i in enumerate(ex): X0[i] = F.frei[r0, a]
            stirb(F, L, c, C[c['n']], base, h0, Ro.from_quat(F.q[r0].copy()))
            if ex: frei(F, L, c, (G0, X0))
        d['q'] = base64.b64encode(np.round(F.q.reshape(-1, F.n, 4) * 32767).astype('<i2').tobytes()).decode(); d['hip'] = base64.b64encode(F.hip.astype('<f4').tobytes()).decode()
        if ex: d['frei'] = base64.b64encode(F.frei.astype('<f4').tobytes()).decode()
        d['fall'] = 1; json.dump(d, open(p, 'w'), separators=(',', ':')); print(art, 'fertig', flush=True)
if __name__ == '__main__': alles(sys.argv[1], sys.argv[2:])
