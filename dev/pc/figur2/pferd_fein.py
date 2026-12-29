"""Pferde, die teilnehmen (29.12.): Netz und Texturen von P_pferd nachbearbeiten und b2_pferd.json um Knochen ergänzen.
Neue Knochen am Ende (alte Indizes bleiben): Ohren einzeln, Unterkiefer, Mähne (weht), untere Schweifhälfte.
Netz: Gewichte dafür, Muskeln an Schulter/Kruppe/Hals über die Ecknormalen. Textur: Augen mit Lid und Glanz, Nüstern, dunkles Maul.
Einmal je Datei (Kennzeichen `p2`), danach pferd_kampf.py:  python3 pferd_fein.py ../../proto/figuren"""
import sys, json, base64, numpy as np, cv2, scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
from schau import Paket
from netz import ss

NEU = [('pf_ohr_l', 'pf_kopf', (.085, -1.09, 1.865)), ('pf_ohr_r', 'pf_kopf', (-.085, -1.09, 1.865)), ('pf_kiefer', 'pf_kopf', (0, -1.17, 1.66)),
       ('pf_maehne', 'pf_hals2', (.05, -.86, 1.72)), ('pf_schweif2', 'pf_schweif', (0, 1.0, 1.02))]

def _b(s, k, t): return np.frombuffer(base64.b64decode(s[k]), t)

def knochen(B):
    nm = [b['n'] for b in B['bones']]; h = B['h']; n = len(nm)
    Q = _b(B, 'q', '<i2').reshape(h, n, 4).copy()
    for name, eltern, j in NEU:
        p = nm.index(eltern); B['bones'].append(dict(n=name, p=p)); B['j'].append(list(j)); nm.append(name)
        Q = np.concatenate([Q, Q[:, p:p + 1]], 1)   # Drehungen sind global: neu = wie der Elternknochen
    B['q'] = base64.b64encode(Q.astype('<i2').tobytes()).decode()
    return nm

def teile(P, idx):
    """zusammenhängende Teile (Decke, Haut, Schweif, Zügel, Mähne, Schopf)"""
    _, w = np.unique(np.round(P * 500).astype(int), axis=0, return_inverse=True); w = w.ravel()
    E = np.concatenate([idx[:, [0, 1]], idx[:, [1, 2]], idx[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(E)), (w[E[:, 0]], w[E[:, 1]])), (w.max() + 1,) * 2)
    _, l = connected_components(A, directed=False); l = l[w]
    art = np.full(len(P), 'klein', 'U8')
    for c in np.unique(l):
        m = l == c; lo, hi = P[m].min(0), P[m].max(0)
        if m.sum() > 40 and lo[2] < .2 and lo[1] < -1.0: art[m] = 'haut'
        elif hi[1] > .95 and lo[2] < .8 and abs(hi[0]) < .2: art[m] = 'schweif'
        elif m.sum() > 40 and lo[1] < -.9 and hi[1] < -.3 and hi[2] - lo[2] > .45: art[m] = 'maehne'
    return art, w

def gib(si, sw, b, f):
    """jedem Punkt den Anteil f an Knochen b geben (kleinster alter Anteil weicht)"""
    for i in np.nonzero(f > .004)[0]:
        w = sw[i] * (1 - f[i]); k = int(w.argmin()); w[k] = f[i]; si[i, k] = b; sw[i] = w / w.sum()

def kamm(y, z, x):
    """Hals/Mähne: Höhe des Kamms je y"""
    return np.interp(y, [-1.08, -.93, -.70, -.50, -.30], [1.89, 1.80, 1.66, 1.52, 1.50])

def muskel(p):
    """Höhenfeld in Metern (Seitenansicht y/z): Wülste und Furchen an Schulter, Arm, Kruppe, Hinterbacke, Hals"""
    y, z = p[:, 1], p[:, 2]; h = np.zeros(len(p))
    def zug(a, b, breit, hoch):
        a, b = np.array(a), np.array(b); q = p[:, 1:] - a; ab = b - a; t = np.clip(q @ ab / (ab @ ab), 0, 1); d = np.linalg.norm(q - t[:, None] * ab, axis=1)
        return hoch * np.exp(-(d / breit) ** 2) * np.sin(np.pi * (.12 + .76 * t))
    h += zug((-.36, 1.46), (-.72, 1.14), .085, .030)      # Schulterblatt
    h += zug((-.27, 1.38), (-.60, 1.00), .040, -.022)     # Furche dahinter
    h += zug((-.70, 1.12), (-.56, .84), .075, .026)       # Arm
    h += zug((-.80, 1.30), (-1.02, 1.62), .035, -.016)    # Drosselrinne am Hals
    h += zug((-.74, 1.42), (-.98, 1.76), .075, .014)
    h += zug((.30, 1.46), (.66, 1.30), .15, .030)         # Kruppe
    h += zug((.42, 1.30), (.30, .98), .085, .026)         # Hose vorn
    h += zug((.62, 1.36), (.76, .92), .080, .028)         # Hinterbacke
    h += zug((.55, 1.38), (.64, .88), .026, -.022)        # Trennfurche
    h += zug((-.20, 1.00), (.25, 1.02), .10, .012)        # Bauchbogen
    return h * ss(.02, .09, np.abs(p[:, 0]))

def stufe(q, nm):
    n = q['n']; lo, spn = np.array(q['lo']), np.array(q['sp'])
    P = _b(q, 'pos', '<u2').reshape(n, 3) / 65535 * spn + lo; P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)
    N_ = _b(q, 'nrm', 'i1').reshape(n, 3) / 127.; N_ = np.stack([N_[:, 0], -N_[:, 2], N_[:, 1]], 1)
    si = _b(q, 'si', 'u1').reshape(n, 4).astype(int).copy(); sw = _b(q, 'sw', 'u1').reshape(n, 4) / 255.
    idx = _b(q, 'idx', '<u2').reshape(-1, 3).astype(int); art, w = teile(P, idx)
    x, y, z = P[:, 0], P[:, 1], P[:, 2]; haut = art == 'haut'; kopf = (si[:, 0] == nm.index('pf_kopf')) | (y < -1.03) & (z > 1.35)
    # Ohren
    ohr = ss(1.858, 1.905, z) * ss(.035, .055, np.abs(x)) * ((y > -1.20) & (y < -1.03)) * (haut | (art == 'klein'))
    gib(si, sw, nm.index('pf_ohr_l'), ohr * (x > 0)); gib(si, sw, nm.index('pf_ohr_r'), ohr * (x < 0))
    # Unterkiefer: unterhalb der Linie Maulspalte -> Ganasche, zum Gelenk hin auslaufend
    lz = np.interp(y, [-1.47, -1.385, -1.28, -1.17], [1.437, 1.452, 1.53, 1.63])
    kief = ss(.012, -.010, z - lz) * ss(-1.19, -1.34, y) * (y > -1.55) * (z > 1.30) * haut
    gib(si, sw, nm.index('pf_kiefer'), kief)
    # Mähne: was unter dem Kamm hängt, gehört umso mehr dem Mähnenknochen; Ansatz bleibt am Hals
    ma = ss(.02, .17, kamm(y, z, x) - z) * (art == 'maehne')
    gib(si, sw, nm.index('pf_maehne'), ma * .85)
    s2 = nm.index('pf_schweif'); anteil = (sw * (si == s2)).sum(1); f2 = ss(1.20, .86, z) * (art == 'schweif')
    for i in np.nonzero(f2 > .004)[0]: gib(si[i:i + 1], sw[i:i + 1], nm.index('pf_schweif2'), np.array([f2[i] * max(anteil[i], .8)]))
    # Muskeln über die Ecknormalen: Neigung des Höhenfelds abziehen
    e = .012; G = np.stack([(muskel(P + d) - muskel(P - d)) / (2 * e) for d in np.eye(3) * e], 1)
    G -= (G * N_).sum(1)[:, None] * N_
    nn = N_ - 1.5 * G * haut[:, None]; nn /= np.maximum(np.linalg.norm(nn, axis=1), 1e-6)[:, None]
    nn = np.stack([nn[:, 0], nn[:, 2], -nn[:, 1]], 1)
    b = lambda a: base64.b64encode(a.tobytes()).decode()
    swi = np.round(sw / sw.sum(1, keepdims=True) * 255).astype(int); swi[np.arange(n), swi.argmax(1)] += 255 - swi.sum(1)
    q['si'] = b(si.astype('u1')); q['sw'] = b(swi.astype('u1')); q['nrm'] = b(np.clip(np.round(nn * 127), -127, 127).astype('i1'))
    return dict(ohr=int((ohr > .5).sum()), kiefer=int((kief > .5).sum()), maehne=int((ma > .2).sum()), schweif=int((f2 > .2).sum()))

def malen(o):
    """Augen (Lid, dunkler Glanzkörper, Glanzpunkt), Nüstern, Maul und Muskelschatten in die Farbtextur"""
    pk = Paket(o, 'P_pferd'); T = cv2.imread(f'{o}/f2_P_pferd_a.webp').astype('f4'); S = T.shape[0]; P = pk.P
    art, _ = teile(P, pk.idx); F = pk.idx[(art[pk.idx] == 'haut').all(1)]
    pos = np.zeros((S, S, 3), 'f4'); wer = np.zeros((S, S), bool)
    for f in F:
        U = pk.uv[f] * S - .5; lo = np.maximum(np.floor(U.min(0)).astype(int) - 1, 0); hi = np.minimum(np.ceil(U.max(0)).astype(int) + 1, S - 1)
        if (hi < lo).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); a, b, c = U
        dn = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(dn) < 1e-9: continue
        w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / dn; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / dn; w0 = 1 - w1 - w2; m = (w0 > -.08) & (w1 > -.08) & (w2 > -.08)
        Y, X = Y[m], X[m]; W = np.clip(np.stack([w0[m], w1[m], w2[m]], 1), 0, 1); pos[Y, X] = (W / W.sum(1, keepdims=True)) @ P[f]; wer[Y, X] = True
    y_, x_ = np.nonzero(wer); p = pos[y_, x_].astype('f8'); px = T[y_, x_]; ax, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]
    misch = lambda a, farbe, k: a * (1 - k[:, None]) + np.array(farbe[::-1], 'f4') * k[:, None]
    # Muskelschatten (dezent, damit er auch aus mittlerer Entfernung liest)
    px = px * (1 + np.clip(muskel(p) * 4.2, -.14, .09))[:, None]
    # Auge bei (y -1.279, z 1.714)
    dy, dz = y + 1.279, z - 1.714; seite = ax > .045
    e = np.hypot(dy / 1.45, (dz - .12 * dy) / 1.0)
    hof = ss(.040, .024, e) * seite; px *= (1 - .28 * hof)[:, None]
    lid = ss(.030, .022, e) * ss(.014, .020, e) * seite
    px = misch(px, (62, 42, 32), lid * np.clip(.75 + .25 * np.sign(dz), 0, 1))
    oben = np.exp(-(((np.hypot(dy / 1.45, dz) - .026) / .005) ** 2)) * ss(.004, .014, dz) * seite; px = misch(px, (150, 118, 92), oben * .55)
    auge = ss(.0175, .0140, e) * seite; px = misch(px, (14, 9, 7), auge)
    glanz = ss(.0064, .0030, np.hypot(dy + .007, dz - .0065)) * seite; px = misch(px, (235, 238, 245), glanz * .95)
    unten = ss(.006, .002, np.hypot((dy - .004) / 2.2, dz + .009)) * seite; px = misch(px, (120, 80, 52), unten * .55)
    # Nüster: dunkle Höhlung mit hellem Wulst darüber
    nd = np.hypot((y + 1.442) / 1.2, z - 1.468)
    px = misch(px, (16, 8, 8), ss(.019, .010, nd) * (ax > .012))
    px = misch(px, (148, 104, 84), np.exp(-(((nd - .026) / .007) ** 2)) * (z > 1.468) * (ax > .012) * .45)
    T[y_, x_] = np.clip(px, 0, 255)
    cv2.imwrite(f'{o}/f2_P_pferd_a.webp', np.clip(T + .5, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 88])

if __name__ == '__main__':
    o = sys.argv[1]
    bp = o + '/b2_pferd.json'; B = json.load(open(bp))
    if B.get('p2'): print('schon fertig'); sys.exit()
    malen(o)
    B['p2'] = 1; nm = knochen(B); json.dump(B, open(bp, 'w'), separators=(',', ':'))
    pf = o + '/f2_P_pferd.json'; D = json.load(open(pf))
    for q in D['stufen']: print(stufe(q, nm))
    json.dump(D, open(pf, 'w'), separators=(',', ':'))
