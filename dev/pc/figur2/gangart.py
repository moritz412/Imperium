"""Gangarten des Pferdes neu (26.12.2026, Hinweis Moritz: „Galopp-Pferdebeine können nie so nach vorne abknicken“).
Vorher war das Vorzeichen der Gelenke vertauscht: Vorderfußwurzel nach vorn, Sprunggelenk nach hinten gebeugt. Jetzt nach dem Bewegungsbild echter Pferde:
Schritt (Viertakt, seitlich), Trab (Zweitakt, diagonal), Galopp und Ansturm (Viertakt mit Schwebephase, Handgalopp links/rechts als galopp/galopp2).
Winkel in Grad gegen die Ruhelage, + = Hufe nach vorn. Vorderfußwurzel nur nach hinten (−), Sprunggelenk beugt nach vorn (+).
Aufruf: python3 gangart.py <ordner mit b2_pferd.json> [aus.json]   danach kamel.py (leitet b2_kamel ab)"""
import sys, json, numpy as np
from scipy.interpolate import CubicSpline
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig
def kurve(p):   # periodische weiche Kurve durch (phase, wert)
    p = sorted(p); x = np.array([q[0] for q in p] + [p[0][0] + 1.]); y = np.array([q[1] for q in p] + [p[0][1]], 'f8')
    from scipy.interpolate import PchipInterpolator as PC
    X = np.concatenate([x[:-1] - 1, x[:-1], x + 1 - 0]); Y = np.concatenate([y[:-1], y[:-1], y]); return lambda t: PC(X, Y)(np.mod(t, 1.))
# phase 0 = Auffußen; st = Anteil der Stützphase
G = {
 'schritt': dict(st=.62, reihe=dict(hl=0, vl=.25, hr=.5, vr=.75), vo=[(0, 20), (.31, 0), (.62, -21), (.74, -8), (.88, 20), (.95, 23)], vk=[(0, 0), (.5, 0), (.62, -8), (.73, -48), (.84, -34), (.95, -2)], vh=[(0, 2), (.35, 18), (.58, 2), (.72, -34), (.88, -10)],
   ho=[(0, 23), (.31, 2), (.62, -19), (.76, 4), (.90, 27)], hk=[(0, -4), (.3, 6), (.6, -8), (.74, 27), (.88, 11)], hh=[(0, 0), (.35, 16), (.60, -4), (.75, -32), (.9, -6)], hub=.018, takt=2, nick=1.0, hals=4, htakt=2, hph=.10),
 'trab': dict(st=.42, reihe=dict(vl=0, hr=0, vr=.5, hl=.5), vo=[(0, 22), (.21, 0), (.42, -22), (.56, -4), (.76, 30), (.92, 28)], vk=[(0, 0), (.32, 0), (.42, -8), (.58, -68), (.74, -52), (.90, -3)], vh=[(0, 4), (.21, 26), (.40, -4), (.58, -38), (.82, -8)],
   ho=[(0, 27), (.21, 3), (.42, -21), (.58, 4), (.78, 33), (.92, 32)], hk=[(0, -4), (.2, 10), (.42, -12), (.60, 41), (.78, 22), (.92, 0)], hh=[(0, 2), (.21, 22), (.42, -8), (.60, -36), (.85, -6)], hub=.035, takt=2, nick=.6, hals=1.5, htakt=2, hph=.0),
 'galopp': dict(st=.27, reihe=dict(hr=0, hl=.13, vr=.31, vl=.45), vo=[(0, 27), (.13, 0), (.27, -30), (.40, -16), (.56, 18), (.74, 42), (.90, 38)], vk=[(0, 0), (.18, 0), (.27, -10), (.42, -84), (.56, -98), (.74, -44), (.90, -3)], vh=[(0, 6), (.13, 32), (.26, -6), (.44, -40), (.70, -26), (.92, 0)],
   ho=[(0, 40), (.13, 8), (.27, -25), (.40, -20), (.58, 14), (.78, 46), (.92, 47)], hk=[(0, -4), (.12, 12), (.27, -16), (.42, 30), (.58, 56), (.78, 25), (.92, 0)], hh=[(0, 4), (.13, 28), (.27, -10), (.44, -38), (.70, -22), (.92, 0)], hub=.055, takt=1, nick=5.0, hals=7, htakt=1, hph=.38),
}
def nachbau(F, name, art, stark=1., rechts=False, neig=0.):
    c = F.cl[name]; g = G[art]; n = c['len']; J = F.J; ix = F.ix; K = {k: kurve([(p, w * (stark if k in ('vo', 'ho', 'vk', 'hk') else 1)) for p, w in g[k]]) for k in ('vo', 'vk', 'vh', 'ho', 'hk', 'hh')}; R = lambda w: Ro.from_euler('x', -w, degrees=True).as_matrix()
    kipp = np.zeros(n); H = np.zeros(n); GG = []
    for f in range(n):
        t = f / n; G_ = np.tile(np.eye(3), (F.n, 1, 1)); kn = g['nick'] * stark * np.sin(2 * np.pi * (t + .16)) - neig; kipp[f] = kn   # + = Vorhand hoch
        for b in ('pf_becken', 'pf_ruecken', 'pf_brust'): G_[ix[b]] = R({'pf_becken': kn * .8 - (3 * np.sin(2 * np.pi * (t + .02)) if art == 'galopp' else 0), 'pf_ruecken': kn, 'pf_brust': kn}[b])
        ha = g['hals'] * np.sin(2 * np.pi * (g['htakt'] * t + g['hph'])); st = 0 if art != 'galopp' else -9 * stark; G_[ix['pf_hals1']] = R(st + ha * .8 + kn * .4); G_[ix['pf_hals2']] = R(st + ha + kn * .2); G_[ix['pf_kopf']] = R(st * -.5 + ha * .5)
        sw = {'schritt': 4, 'trab': -14, 'galopp': -34}[art]; G_[ix['pf_schweif']] = R(sw * stark * -1 * -1 + 4 * np.sin(2 * np.pi * (t + .3))) @ Ro.from_euler('z', 5 * np.sin(2 * np.pi * t), degrees=True).as_matrix()
        for l, p0 in g['reihe'].items():
            if rechts: l = l[0] + ('r' if l[1] == 'l' else 'l')
            ph = (t - p0) % 1; v = l[0]; o = K[v + 'o'](ph); k = K[v + 'k'](ph); h = K[v + 'h'](ph); seit = (1.5 if v == 'v' else 2.) * (1 if l[1] == 'l' else -1) * (1 if art != 'schritt' else .3); S = Ro.from_euler('y', seit, degrees=True).as_matrix()
            G_[ix[f'pf_{l}_ober']] = S @ R(float(o)); G_[ix[f'pf_{l}_unter']] = S @ R(float(o + k)); G_[ix[f'pf_{l}_huf']] = S @ R(float(o + k + h) if ph > g['st'] else 0.)
        GG.append(G_)
    GG = np.array(GG); huf = {l: ix[f'pf_{l}_huf'] for l in ('vl', 'vr', 'hl', 'hr')}
    X = np.array([F.welt(GG[f], J[0]) for f in range(n)])   # Höhe: stützende Hufe am Boden, Schwebephase im Bogen
    stz = np.array([[((f / n - g['reihe'][(l[0] + ('r' if l[1] == 'l' else 'l')) if rechts else l]) % 1) < g['st'] for l in huf] for f in range(n)]); zz = np.stack([X[:, i, 2] for i in huf.values()], 1); boden = .11
    # tiefster stützender Huf bestimmt die Höhe; ohne Stütze interpoliert mit Schwebebogen
    h = np.full(n, np.nan)
    for f in range(n):
        if stz[f].any(): h[f] = boden - np.where(stz[f], zz[f], 9).min()
    if np.isnan(h).any(): i = np.arange(3 * n); hh = np.tile(h, 3); ok = ~np.isnan(hh); hh = np.interp(i, i[ok], hh[ok]); h = hh[n:2 * n]; fl = ~stz.any(1); e = np.convolve(np.tile(fl.astype(float), 3), [.25, .5, .25], 'same')[n:2 * n]; h = h + g['hub'] * e
    ker = np.array([1, 2, 3, 2, 1.]); ker /= ker.sum(); hs = np.convolve(np.tile(h, 3), ker, 'same')[n:2 * n]; mitte = hs.mean(); hs = mitte + (hs - mitte) * .75 - .012
    for f in range(n):
        G_ = GG[f]; hp = J[0] + np.array([0, 0, hs[f]]); X_ = F.welt(G_, hp)
        for l, i in huf.items():   # Stützbeine auf den Boden, Schwungbeine nie darunter
            z = X_[i, 2]; ziel = boden if stz[f][list(huf).index(l)] else max(z, boden + .015)
            if abs(ziel - z) > 1e-3:
                a, b = f'pf_{l}_ober', f'pf_{l}_unter'; oj, uj = ix[a], ix[b]; v = l[0] == 'v'; q = X_[uj] - (X_[oj] + X_[i]) / 2; hg = G_[i].copy(); F.ik(G_, hp, a, b, f'pf_{l}_huf', np.array([X_[i, 0], X_[i, 1], ziel]), q + np.array([0, -.004 if v else .05, 0])); G_[i] = hg; X_ = F.welt(G_, hp)
        F.q[c['row'] + f] = Ro.from_matrix(G_).as_quat(); F.hip[c['row'] + f] = hp
def spiegeln(F, name):   # Haltungen (Steigen, Sterben, Treffer): falsch gebeugte Gelenke umdrehen, Ober- und Zielwinkel bleiben
    c = F.cl[name]; J = F.J; ix = F.ix; w = lambda M: np.degrees(np.arctan2(M[2, 1], M[1, 1])); R = lambda x: Ro.from_euler('x', x, degrees=True).as_matrix()
    for f in range(c['len']):
        M, h = F.mats(c['row'] + f)
        for l in ('vl', 'vr', 'hl', 'hr'):
            o, u, k = (ix[f'pf_{l}_{t}'] for t in ('ober', 'unter', 'huf')); d = -w(M[o].T @ M[u])   # + = nach vorn
            falsch = d > 1 if l[0] == 'v' else d < -1
            if falsch: hr = M[u].T @ M[k]; M[u] = M[o] @ R(d * (1 if l[0] == 'v' else 1)); M[k] = M[u] @ hr
        F.q[c['row'] + f] = Ro.from_matrix(M).as_quat()
def elefant(F):   # Vorderfuß beugt sich nach hinten, nicht nach vorn (Hinterknie stimmt)
    ix = F.ix; w = lambda M: np.degrees(np.arctan2(M[2, 1], M[1, 1])); R = lambda x: Ro.from_euler('x', x, degrees=True).as_matrix()
    for f in range(len(F.q)):
        M, h = F.mats(f)
        for l in ('vl', 'vr'):
            o, u, k = (ix[f'el_{l}_{t}'] for t in ('ober', 'unter', 'fuss')); d = -w(M[o].T @ M[u])
            if d > 1: hr = M[u].T @ M[k]; M[u] = M[o] @ R(d); M[k] = M[u] @ hr
        F.q[f] = Ro.from_matrix(M).as_quat()
if __name__ == '__main__':
    pe = sys.argv[1] + '/b2_elefant.json'
    import os
    if os.path.exists(pe):
        de = json.load(open(pe))
        if not de.get('gang'): FE = Fig(de); elefant(FE); de['gang'] = 1; FE.sichere(pe); print('Elefant: Vorderfüße richtig gebeugt')
    p = sys.argv[1] + '/b2_pferd.json'; d = json.load(open(p)); F = Fig(d)
    for a in [(n, 'schritt') for n in ('schritt',)]: nachbau(F, *a)
    nachbau(F, 'trab', 'trab'); nachbau(F, 'galopp', 'galopp'); nachbau(F, 'galopp2', 'galopp', .96, True); nachbau(F, 'ansturm', 'galopp', 1.08, False, 1.5); nachbau(F, 'ansturm2', 'galopp', 1.05, True, 1.5)
    if not d.get('gang'):
        for n in ('steigen', 'steigen2', 'sterben', 'sterben2'): spiegeln(F, n)
    d['gang'] = 1; F.sichere(sys.argv[2] if len(sys.argv) > 2 else p); print('Gangarten fertig')
