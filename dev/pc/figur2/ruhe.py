"""Ruhehaltungen für Wartende (28.12.): je Kampfart bis zu vier kurze Clips `ruhe_bein` (Gewicht auf einem Bein), `ruhe_ab` (Schild abgesenkt bzw. Waffe gesenkt),
`ruhe_stuetz` (auf Speer/Pike/Muskete gestützt, Klinge oder Armbrust an der Schulter, Hand in der Hüfte), `ruhe_blick` (Blick zum Nachbarn). 14 Bilder, einmalig:
der Mann geht aus dem Stand in die Haltung und bleibt darin (der Schlachtkern hält das letzte Bild). Reiter: drei Sitzhaltungen.
Nach fallen.py:  python3 ruhe.py ../../proto/figuren [art …]   (mehrfach unschädlich, alte ruhe_-Clips werden ersetzt)"""
import sys, json, base64, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig, eul, nach, rahmen
from figur import SN, SL
N_ = lambda v: np.asarray(v, 'f8') / (np.linalg.norm(v) + 1e-12)
sm = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
HIER = os.path.dirname(os.path.abspath(__file__))
FUSS = ('schwert', 'lang', 'speer', 'wurf', 'schleuder', 'zweihand', 'stange', 'pike', 'sarissa', 'bogen', 'armbrust', 'muskete')
REITER = ('r_lanze', 'r_wurf', 'r_bogen')
SCHILD = ('schwert', 'lang', 'speer', 'wurf')
SCHAFT = ('speer', 'wurf', 'stange', 'pike', 'sarissa')   # Schaft senkrecht, Fuß auf dem Boden
NAMEN = ('ruhe_bein', 'ruhe_ab', 'ruhe_stuetz', 'ruhe_blick')
L = 14
def teile(ordner, art):
    """je Figur der Kampfart: Ecken (Blender) der Dinge an der linken bzw. rechten Hand, relativ zum Handgelenk der Ruhelage"""
    r = {'Left': [], 'Right': []}
    J = np.array(json.load(open(f'{ordner}/b2_{art}.json'))['j']); nm = [b['n'] for b in json.load(open(f'{ordner}/b2_{art}.json'))['bones']]
    for p in glob.glob(ordner + '/f2_*.json'):
        pk = json.load(open(p))
        if pk.get('clips') != art: continue
        s = pk['stufen'][0]; n = s['n']; b = lambda k, t: np.frombuffer(base64.b64decode(s[k]), t)
        v = b('pos', '<u2').reshape(n, 3) / 65535 * np.array(s['sp']) + np.array(s['lo']); v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)
        dom = b('si', 'u1').reshape(n, 4)[np.arange(n), b('sw', 'u1').reshape(n, 4).argmax(1)]
        for S in r:
            i = nm.index(S + 'Hand'); q = v[(dom == i)] - J[i]; r[S].append(q[np.linalg.norm(q, axis=1) > .15][::2])
    return {S: np.concatenate(a) if a else np.zeros((0, 3)) for S, a in r.items()}
class Ruhe:
    def __init__(s, F, ordner, art):
        s.F, s.art = F, art; s.T = teile(ordner, art); ix = s.ix = F.ix; r0 = F.cl['reiten' if art in REITER else 'stehen']['row']
        s.G0, s.h0 = F.mats(r0); s.X0 = F.welt(s.G0, s.h0); s.r0 = r0
        D = json.load(open(os.path.join(HIER, 'griff.json'))); e = D.get(art) or {}; s.hand = e.get('hand', 'Right'); s.an = np.array(e['an']) if 'an' in e else None
        # Figur nach vorn (-y) ausrichten: Haltungen werden in ihrem eigenen Bezug beschrieben
        q = s.X0[ix['LeftArm']] - s.X0[ix['RightArm']]; s.dr = np.arctan2(q[1], q[0]); s.R = Ro.from_euler('z', s.dr).as_matrix()
    def w(s, v): return s.R @ np.asarray(v, 'f8')   # Figurenbezug -> Welt
    def rumpf(s, G, gier, neig, seit, teil=('LowerBack', 'Spine', 'Spine1'), k=(.35, .35, .30)):
        for a, f in zip(teil, k): s.F.dreh(G, a, s.R @ eul(gier * f, neig * f, seit * f) @ s.R.T)
    def kopf(s, G, gier, neig, seit=0):
        for a in ('Neck', 'Head'): s.F.dreh(G, a, s.R @ eul(gier * .5, neig * .5, seit * .5) @ s.R.T)
    def arm(s, G, h, S, ziel, pol, Rh=None):
        F = s.F; alt = [G[j].copy() for j in F.nk[S + 'Hand']]; F.ik(G, h, S + 'Arm', S + 'ForeArm', S + 'Hand', ziel, pol)
        for j, m in zip(F.nk[S + 'Hand'], alt): G[j] = m
        if Rh is not None: F.dreh(G, S + 'Hand', Rh @ G[s.ix[S + 'Hand']].T)
    def beine(s, G, h, links=(0, 0, 0), drehl=0., knie=0.):
        F, ix = s.F, s.ix
        for S in ('Left', 'Right'):
            f = ix[S + 'Foot']; ziel = s.X0[f] + (s.w(links) if S == 'Left' else 0); q = 1 if S == 'Left' else -1
            F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', ziel, s.w((q * (.12 + (knie if S == 'Left' else 0)), -1, .1)))
            Rf = s.G0[f] if S == 'Right' else s.R @ eul(drehl, 0) @ s.R.T @ s.G0[f]; F.dreh(G, S + 'Foot', Rf @ G[f].T)
            t = ix[S + 'ToeBase']; F.dreh(G, S + 'ToeBase', Rf @ s.G0[f].T @ s.G0[t] @ G[t].T)
    def tief(s, G, X, S):
        v = s.T[S]
        return 9. if not len(v) else (v @ G[s.ix[S + 'Hand']].T)[:, 2].min() + X[s.ix[S + 'Hand'], 2]
    def richtung(s, G, S, dahin):   # Waffe in der Hand in Richtung `dahin` (Figurenbezug) drehen
        hi = s.ix[S + 'Hand']; return nach(G[hi] @ s.an, s.w(N_(dahin))) @ G[hi]
    def schildlage(s, G, gier, kipp=0.):
        a = np.radians(gier); n = s.w((np.sin(a), -np.cos(a), np.sin(np.radians(kipp))))
        return rahmen(n, (0, 0, 1)) @ rahmen(SN, SL).T
    def schaft(s, G, h, hoch, zur_mitte, vorn=0.):
        """rechte Hand am Schaft nach oben, Schaftfuß bleibt stehen, Schaft neigt sich zum Körper"""
        ix = s.ix; hi = ix['RightHand']; p0 = s.X0[hi]; a = s.G0[hi] @ s.an
        if a[2] < 0: a = -a
        fuss = p0 - a * (p0[2] / max(a[2], .3)); ziel = p0 + a * hoch + s.w((zur_mitte, -vorn, 0)); b = N_(ziel - fuss); Rh = nach(a, b) @ s.G0[hi]; ziel = fuss + b * np.linalg.norm(ziel - fuss)
        s.arm(G, h, 'Right', ziel, s.w((-.7, .5, -.6)), Rh); return ziel, b
    def haltung(s, name, w):
        """w 0..1.x: Anteil der Haltung"""
        F, ix, art = s.F, s.ix, s.art; reit = art in REITER
        G, h = s.G0.copy(), s.h0.copy(); w1 = min(w, 1.)
        def mix(S, ziel): return s.X0[ix[S + 'Hand']] + (ziel - s.X0[ix[S + 'Hand']]) * w1
        def dreh_zu(S, R1): a = Ro.from_matrix(s.G0[ix[S + 'Hand']]); return (Ro.from_rotvec((Ro.from_matrix(R1) * a.inv()).as_rotvec() * w1) * a).as_matrix()
        if reit:
            if name == 'ruhe_bein':      # locker im Sattel: Rücken rund, Kopf gesenkt
                s.rumpf(G, 4 * w, 13 * w, 3 * w); s.kopf(G, -8 * w, 7 * w)
            elif name == 'ruhe_blick':
                s.rumpf(G, -24 * w, 2 * w, 0); s.kopf(G, -48 * w, -2 * w, 5 * w)
            else:                        # zurückgelehnt, Hand mit Lanze/Waffe am Oberschenkel
                s.rumpf(G, 6 * w, -9 * w, -4 * w); s.kopf(G, 20 * w, 3 * w)
                X = F.welt(G, h); hi = ix['RightHand']
                if s.an is not None and s.hand == 'Right':
                    a = s.G0[hi] @ s.an; a = a if a[2] > 0 else -a
                    s.arm(G, h, 'Right', mix('Right', X[ix['RightArm']] + s.w((-.08, -.16, -.40))), s.w((-.8, .6, -.3)), dreh_zu('Right', nach(a, s.w(N_((-.10, .34, .93)))) @ s.G0[hi]))
            return G, h
        hueft = {'ruhe_bein': (-.075, 0, -.022), 'ruhe_ab': (.035, 0, -.035), 'ruhe_stuetz': (-.06, -.01, -.025), 'ruhe_blick': (.045, 0, -.012)}[name]
        if name == 'ruhe_ab' and art in SCHILD: hueft = (.06, -.02, -.085)   # tiefer in die Knie und zur Schildseite, damit der Schild wirklich sinkt
        h = h + s.w(hueft) * w
        if name == 'ruhe_bein':
            F.dreh(G, 'Hips', s.R @ eul(5 * w, 0, -6 * w) @ s.R.T); s.rumpf(G, -3 * w, 3 * w, 10 * w); s.kopf(G, 12 * w, 2 * w, -5 * w); s.beine(G, h, np.array((.07, -.17, 0)) * w, 24 * w, .2 * w)
        elif name == 'ruhe_ab':
            s.rumpf(G, 4 * w, 10 * w, (-10 if art in SCHILD else -6) * w); s.kopf(G, -10 * w, 9 * w); s.beine(G, h, np.array((.05, -.04, 0)) * w, 10 * w)
        elif name == 'ruhe_stuetz':
            F.dreh(G, 'Hips', s.R @ eul(-4 * w, 0, -3 * w) @ s.R.T); s.rumpf(G, -6 * w, 6 * w, 6 * w); s.kopf(G, -6 * w, 5 * w, 4 * w); s.beine(G, h, np.array((.09, -.08, 0)) * w, 18 * w, .12 * w)
        else:
            F.dreh(G, 'Hips', s.R @ eul(-9 * w, 0, 3 * w) @ s.R.T); s.rumpf(G, -20 * w, 1 * w, -5 * w); s.kopf(G, -46 * w, -3 * w, 6 * w); s.beine(G, h, np.array((.03, .05, 0)) * w, 6 * w)
        X = F.welt(G, h); hr, hl = ix['RightHand'], ix['LeftHand']
        if art in SCHAFT:   # Schaftfuß bleibt, wo er steht
            if name == 'ruhe_stuetz':
                ziel, b = s.schaft(G, h, .22 * w1, .09 * w1, .03 * w1)
                if art in ('stange', 'pike'):   # beide Hände am Schaft
                    X = F.welt(G, h); s.arm(G, h, 'Left', mix('Left', ziel - b * .17 + s.w((.04, -.02, 0))), s.w((.6, .3, -.7)), dreh_zu('Left', nach(G[hl] @ (F.J[ix['LeftFingerBase']] - F.J[hl]), s.w((-.9, -.3, .1))) @ G[hl]))
            else: s.arm(G, h, 'Right', s.X0[hr], s.w((-.7, .6, -.5)), s.G0[hr])
        elif art == 'muskete':
            s.arm(G, h, 'Right', s.X0[hr], s.w((-.7, .6, -.5)), s.G0[hr])
            if name == 'ruhe_stuetz':   # linke Hand auf die rechte an der Mündung
                s.arm(G, h, 'Left', mix('Left', s.X0[hr] + s.w((.07, -.04, .05))), s.w((.8, -.1, -.6)))
        if art in SCHILD and name == 'ruhe_ab':   # Schild abgesenkt: langer Arm, Unterkante knapp über dem Boden
            ziel = X[ix['LeftArm']] + s.w((.17, -.07, -.56)); Rh = s.schildlage(G, 32, .10)
            for _ in range(3):
                s.arm(G, h, 'Left', mix('Left', ziel), s.w((.9, .4, -.2)), dreh_zu('Left', Rh)); t = s.tief(G, F.welt(G, h), 'Left')
                if t < .02 and w1 > .5: ziel = ziel + [0, 0, (.02 - t) / w1]
        elif art in SCHILD and name == 'ruhe_stuetz' and art in ('speer', 'wurf'):
            s.arm(G, h, 'Left', mix('Left', X[ix['LeftArm']] + s.w((.13, -.19, -.45))), s.w((.9, .3, -.4)), dreh_zu('Left', s.schildlage(G, 45)))
        elif art in SCHILD and name == 'ruhe_blick':
            s.arm(G, h, 'Left', mix('Left', X[ix['LeftArm']] + s.w((.12, -.14, -.48))), s.w((.9, .3, -.4)), dreh_zu('Left', s.schildlage(G, 38)))
        if art in ('schwert', 'lang', 'zweihand') and s.an is not None:
            if name == 'ruhe_stuetz':   # Klinge an die rechte Schulter gelehnt
                p = X[ix['RightArm']] + s.w((-.05, -.20, -.25)); s.arm(G, h, 'Right', mix('Right', p), s.w((-.8, .5, -.6))); s.arm(G, h, 'Right', mix('Right', p), s.w((-.8, .5, -.6)), dreh_zu('Right', s.richtung(G, 'Right', (.06, .72, .69) if art == 'zweihand' else (.06, .42, .90))))
                if art == 'zweihand': s.arm(G, h, 'Left', mix('Left', X[ix['LeftArm']] + s.w((.10, -.02, -.55))), s.w((.8, .5, -.3)))
            elif name in ('ruhe_ab', 'ruhe_bein'):   # Arm hängt, Klinge schräg nach unten, Spitze nicht im Boden
                p = X[ix['RightArm']] + s.w((-.13, -.05, -.54))
                richt = (-.12, -.55, -.83) if name == 'ruhe_ab' else (-.30, -.20, -.93)
                for _ in range(3):
                    s.arm(G, h, 'Right', mix('Right', p), s.w((-.6, .8, -.2))); s.arm(G, h, 'Right', mix('Right', p), s.w((-.6, .8, -.2)), dreh_zu('Right', s.richtung(G, 'Right', richt)))
                    if s.tief(G, F.welt(G, h), 'Right') < .03: richt = (richt[0], richt[1] - .35, richt[2] * .7)
                if art == 'zweihand': s.arm(G, h, 'Left', mix('Left', X[ix['LeftArm']] + s.w((.11, -.03, -.55))), s.w((.8, .5, -.3)))
        if art == 'schleuder' and name in ('ruhe_ab', 'ruhe_stuetz'):
            s.arm(G, h, 'Right', mix('Right', X[ix['RightArm']] + s.w((-.12, -.04, -.55) if name == 'ruhe_ab' else (-.04, -.24, -.30))), s.w((-.8, .5, -.4)))
        if art in ('bogen', 'armbrust'):
            frei = 'Right'
            if name == 'ruhe_ab':
                s.arm(G, h, 'Left', mix('Left', X[ix['LeftArm']] + s.w((.14, -.10, -.53))), s.w((.8, .6, -.2)))
                s.arm(G, h, 'Right', mix('Right', X[ix['RightArm']] + s.w((-.11, -.02, -.56))), s.w((-.8, .6, -.2)))
            elif name == 'ruhe_stuetz':
                if art == 'bogen':   # freie Hand in die Hüfte
                    s.arm(G, h, frei, mix(frei, X[ix['RightUpLeg']] + s.w((-.10, .02, .13))), s.w((-1, .35, -.1)))
                else:                # Armbrust an die Schulter
                    p = X[ix['RightArm']] + s.w((-.02, -.22, -.22)); s.arm(G, h, 'Right', mix('Right', p), s.w((-.8, .4, -.6)), dreh_zu('Right', s.richtung(G, 'Right', (.05, .45, .89))))
                    s.arm(G, h, 'Left', mix('Left', X[ix['LeftArm']] + s.w((.11, -.03, -.55))), s.w((.8, .5, -.3)))
        return G, h
    def lose(s, G, X):
        """lose Knochen: Muskete bleibt stehen, Sehne und Pfeil hängen am Bogen"""
        F = s.F; aus = []
        for i, b in enumerate(F.d['bones']):
            if b['p'] != -2: continue
            a = [j for j, c in enumerate(F.d['bones']) if c['p'] == -2].index(i)
            if b['n'] == 'Waffe': G[i] = s.G0[i]; aus.append(F.frei[s.r0, a]); continue
            hi = s.ix['LeftHand']; rel = s.G0[hi].T @ s.G0[i]; pos = s.G0[hi].T @ (F.frei[s.r0, a] - s.X0[hi]); G[i] = G[hi] @ rel; aus.append(X[hi] + G[hi] @ pos)
        return aus
def alles(ordner, arts=()):
    for p in sorted(glob.glob(ordner + '/b2_*.json')):
        art = os.path.basename(p)[3:-5]
        if art not in FUSS + REITER or arts and art not in arts: continue
        d = json.load(open(p)); alt = [c for c in d['clips'] if c['n'].startswith('ruhe_')]
        ex = sum(b['p'] == -2 for b in d['bones']); n = len(d['bones'])
        q = np.frombuffer(base64.b64decode(d['q']), '<i2').reshape(d['h'], n, 4); H = np.frombuffer(base64.b64decode(d['hip']), '<f4').reshape(d['h'], 3); fr = np.frombuffer(base64.b64decode(d['frei']), '<f4').reshape(d['h'], ex, 3) if ex else None
        if alt:   # alte Fassung abschneiden (liegt immer am Ende)
            d['h'] = min(c['row'] for c in alt); d['clips'] = [c for c in d['clips'] if not c['n'].startswith('ruhe_')]; q, H = q[:d['h']], H[:d['h']]; fr = fr[:d['h']] if ex else None
            d['q'] = base64.b64encode(q.tobytes()).decode(); d['hip'] = base64.b64encode(H.tobytes()).decode()
        F = Fig(d)
        if ex: F.frei = fr
        R = Ruhe(F, ordner, art); namen = ('ruhe_bein', 'ruhe_stuetz', 'ruhe_blick') if art in REITER else NAMEN
        Q, HH, FR = [q], [H], [fr] if ex else []
        for name in namen:
            d['clips'].append(dict(n=name, row=d['h'], len=L, loop=False)); d['h'] += L
            for f in range(L):
                w = float(sm(f / (L - 3))) * (1 + .05 * np.sin(np.pi * np.clip((f - 6) / (L - 7), 0, 1)))   # leichtes Nachsetzen am Ende
                G, h = R.haltung(name, w)
                if ex: FR.append(np.array(R.lose(G, F.welt(G, h)), '<f4')[None])
                Q.append(np.round(Ro.from_matrix(G).as_quat() * 32767).astype('<i2')[None]); HH.append(h.astype('<f4')[None])
        d['q'] = base64.b64encode(np.concatenate(Q).astype('<i2').tobytes()).decode(); d['hip'] = base64.b64encode(np.concatenate(HH).astype('<f4').tobytes()).decode()
        if ex: d['frei'] = base64.b64encode(np.concatenate(FR).astype('<f4').tobytes()).decode()
        json.dump(d, open(p, 'w'), separators=(',', ':')); print(art, 'fertig', d['h'], flush=True)
if __name__ == '__main__': alles(sys.argv[1], sys.argv[2:])
