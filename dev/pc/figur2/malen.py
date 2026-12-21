"""Farb-, Hoehen- und Materialfunktionen. Jede liefert dict(c=sRGB (n,3), h=Hoehe in m, r=Rauheit, m=Metall, k=Toenungsmaske 0|1 Stoff|2 Schild)."""
import numpy as np
from netz import vn, fbm, ss, mix, norm
A = lambda *c: np.array(c, 'f8')
def M(n, c, h=0., r=.9, m=0., k=0.):
    f = lambda x: np.broadcast_to(np.asarray(x, 'f8'), (n,)).copy()
    return dict(c=np.broadcast_to(np.asarray(c, 'f8'), (n, 3)).copy(), h=f(h), r=f(r), m=f(m), k=f(k))
def ueber(a, b, t):
    """b mit Deckung t ueber a"""
    t = np.clip(t, 0, 1); hart = t > .5
    return dict(c=mix(a['c'], b['c'], t), h=mix(a['h'], b['h'], t), r=mix(a['r'], b['r'], t), m=mix(a['m'], b['m'], t), k=np.where(hart, b['k'], a['k']))
def stoff(p, farbe=(.62, .60, .56), toenen=True, saum=None, grob=1., s=0.):
    n = len(p); g = fbm(p, 9, 4, s); f = fbm(p * [1, 1, .22], 260, 2, s + 3); q = fbm(p * [.25, .25, 1], 300, 2, s + 5)
    v = .86 + .22 * g + .10 * (f - .5) + .08 * (q - .5); c = np.clip(A(*farbe) * v[:, None], 0, 1)
    h = (f + q - 1) * .0006 * grob; d = np.zeros(n)
    if saum is not None: d = np.clip(1 - (p[:, 2] - saum) / .22, 0, 1) ** 1.6 * (.35 + .9 * fbm(p, 24, 3, s + 9)); c = mix(c, c * A(.62, .52, .42), np.clip(d, 0, .8))
    return M(n, c, h, .93, 0, 1. if toenen else 0.)
def leder(p, farbe=(.30, .19, .115), s=0.):
    g = fbm(p, 60, 4, s); w = fbm(p, 14, 3, s + 2); k = np.abs(fbm(p, 120, 2, s + 4) - .5) * 2
    c = A(*farbe) * (.7 + .55 * w + .25 * (g - .5))[:, None]; return M(len(p), c, -.0007 * ss(.25, 0, k) + .0004 * g, .62 + .2 * w)
def bronze(p, s=0., patina=.45, hell=1.):
    w = fbm(p, 16, 4, s); f = fbm(p, 75, 3, s + 2); kr = ss(.82, .9, fbm(p * [1, 1, .12], 330, 2, s + 6))
    c = mix(A(.80, .60, .30) * hell, A(.55, .37, .17) * hell, ss(.35, .7, w)); t = patina * ss(.52, .75, f * .6 + w * .45); c = mix(c, A(.30, .33, .24), t); c = c + kr[:, None] * .08
    hm = np.sin(fbm(p, 42, 2, s + 8) * 22) * .00025
    return M(len(p), np.clip(c, 0, 1), hm - kr * .0002, .34 + .28 * w + .35 * t, 1 - .55 * t)
def eisen(p, s=0., rost=.35, hell=1.):
    w = fbm(p, 15, 4, s); f = fbm(p, 80, 3, s + 2); c = A(.60, .60, .61) * hell * (.72 + .4 * w)[:, None]; t = rost * ss(.55, .78, f * .6 + w * .45); c = mix(c, A(.33, .19, .11), t)
    kr = ss(.83, .9, fbm(p * [1, .15, 1], 330, 2, s + 6)); return M(len(p), np.clip(c + kr[:, None] * .08, 0, 1), np.sin(fbm(p, 45, 2, s + 8) * 20) * .0002, .36 + .25 * w + .3 * t, 1 - .6 * t)
def holz(p, achse, farbe=(.42, .29, .17), s=0.):
    a = norm(np.asarray(achse, 'f8')); L = p @ a; q = p - L[:, None] * a * .94; g = fbm(q, 190, 3, s); w = fbm(q, 40, 2, s + 3); c = A(*farbe) * (.62 + .5 * w + .32 * g)[:, None]
    return M(len(p), np.clip(c, 0, 1), (g - .5) * .0008, .78)
def haar(p, richt, farbe=(.17, .11, .07), s=0.):
    a = norm(np.asarray(richt, 'f8')); a = np.broadcast_to(a, p.shape); L = (p * a).sum(1); q = p - L[:, None] * a * .92; g = fbm(q, 230, 3, s); w = fbm(q, 55, 2, s + 1)
    return M(len(p), A(*farbe) * (.35 + 1.0 * g + .5 * (w - .3))[:, None], (g - .5) * .003 + (w - .5) * .003, .72)
def kette(u, v, p, s=0., teil=.0105):
    """Kettengeflecht auf Abwicklung u (quer), v (hoch) in m"""
    h = np.zeros(len(u)); px, pz = teil, teil * .92; rr, ww = teil * .47, teil * .17
    for o in (0, 1):
        x = u / px + .5 * o; y = v / (pz) + .5 * o; dx = (x - np.round(x)) * px; dy = (y - np.round(y)) * pz; d = np.abs(np.hypot(dx, dy) - rr); neig = .5 + .5 * np.sign(o - .5) * np.clip(dx / rr, -1, 1)
        h = np.maximum(h, np.sqrt(np.clip(1 - (d / ww) ** 2, 0, 1)) * (.65 + .35 * neig))
    w = fbm(p, 11, 4, s); c = A(.53, .53, .54) * (.22 + .85 * h * (.75 + .5 * w))[:, None]; c = mix(c, c * A(1.0, .74, .52), ss(.55, .8, fbm(p, 30, 3, s + 3)) * .6)
    return M(len(u), np.clip(c, 0, 1), h * .0022, .42 + .25 * w + .25 * (1 - h), .35 + .6 * h)
HAUT = {'hell': (.80, .575, .455), 'oliv': (.70, .485, .355), 'braun': (.50, .325, .225), 'dunkel': (.315, .20, .145), 'ost': (.77, .575, .42)}
def haut(p, n, G, ton='hell', bart=.5, haarf=(.17, .11, .07), alter=.4, s=0.):
    """G: dict mit Gesichtspunkten (auge, mund, ohr, nase); bemalt den ganzen Koerper"""
    b = A(*HAUT[ton]); w = fbm(p, 22, 4, s); f = fbm(p, 170, 2, s + 4); c = b * (.88 + .2 * w + .1 * (f - .5))[:, None]; h = (f - .5) * .0005; r = .58 + .16 * w
    rot = lambda t: np.clip(t, 0, 1)[:, None] * (b * A(.92, .60, .52) - b) * 1.
    kopf = p[:, 2] > 1.50; x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; e, mu, ns = G['auge'], G['mund'], G['nase']
    def fl(cx, cy, cz, rx, ry, rz): return np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2))
    c = c + rot(.75 * fl(0, ns[1], ns[2], .016, .03, .016) + .55 * fl(.045, e[1], ns[2] + .004, .022, .06, .02) + .9 * fl(.085, .0, e[2] - .02, .02, .04, .035))
    c = c * (1 - .32 * fl(e[0], e[1], e[2] - .001, .021, .03, .011) - .14 * fl(e[0], e[1], e[2] - .016, .02, .03, .007) * (1 + alter))[:, None]
    vorn = y < mu[1] + .035; lip = np.exp(-((x / .025) ** 4 + ((z - mu[2]) / .0085) ** 4)) * vorn; c = mix(c, b * A(.80, .50, .46), lip * .75); c = c * (1 - .5 * np.exp(-((x / .024) ** 4 + ((z - mu[2]) / .0022) ** 2)) * vorn)[:, None]
    # Brauen
    bz = e[2] + .0195 + .004 * np.sin(np.clip((x - .012) / .042, 0, 1) * np.pi); br = np.exp(-((z - bz) / .0052) ** 2) * ss(.008, .016, x) * ss(.057, .044, x) * (y < e[1] + .05); bst = fbm(p * [1, 1, .4], 420, 2, s + 7); hf = A(*haarf)
    c = mix(c, hf * .8, np.clip(br * (.5 + bst), 0, 1) * .9); h = h + br * .0012 * bst
    # Bart
    bg = ss(mu[2] + .021, mu[2] + .006, z) * ss(-.02, -.055, y) * kopf * ss(1.505, 1.53, z); ob = np.exp(-((x / .028) ** 4 + ((z - mu[2] - .0125) / .006) ** 2)) * vorn; koteletten = ss(-.012, -.03, y) * ss(-.075, -.06, y) * ss(e[2] + .01, e[2] - .02, z) * ss(1.51, 1.54, z) * (x > .045)
    bg = np.clip(np.maximum(np.maximum(bg, ob), koteletten) * (1 - lip * .9), 0, 1); st = fbm(p * [1, 1, .35], 380, 2, s + 11)
    bd = bg * (np.clip(bart * 1.5 * (.45 + st), 0, .97) if bart > .3 else bart * 1.1); c = mix(c, hf * (.65 + .6 * st)[:, None], bd); h = h + bg * bart * st * .0022; r = r + bg * .2
    # Knie, Ellbogen, Knoechel, Staub
    c = c * (1 - .22 * ss(.16, .02, z) - .10 * fbm(p, 7, 2, s + 13))[:, None]
    return M(len(p), np.clip(c, 0, 1), h, np.clip(r, .3, 1))
def auge(p, G, iris=(.24, .17, .10)):
    e = G['auge']; x = np.abs(p[:, 0]); d = np.hypot(x - e[0] + .0005, p[:, 2] - e[2]); v = p[:, 1] < e[1] + .004
    c = mix(A(.56, .52, .47), A(*iris), ss(.0068, .0056, d) * v); c = mix(c, A(.03, .025, .02), ss(.0032, .0024, d) * v); c = mix(c, c * .45, ss(.0056, .0068, d) * ss(.008, .0068, d) * v)
    return M(len(p), c * (1 - .45 * np.clip(ss(e[2] + .001, e[2] + .008, p[:, 2]) + .7 * ss(e[2] - .004, e[2] - .009, p[:, 2]), 0, 1))[:, None], 0, .16)
