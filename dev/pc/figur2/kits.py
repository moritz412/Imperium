"""Alle Figuren-Kits v2. baue(name) -> Figur mit Teilen; ART = Bewegungsdatei."""
import numpy as np, figur, teile as T, malen as L
from netz import ss, fbm, vn
A = L.A
W, G, S, R = T.WEISS, T.GOLD, T.SCHWARZ, T.ROT
def linie(d, b, w=.012): return ss(b + w, b - w, np.abs(d))
def kreis(X, Y, r, b, w=.012): return linie(np.hypot(X, Y) - r, b, w)
# ---------- Schildmuster (eigene Entwuerfe, angelehnt an antike Formensprache) ----------
def m_rom(X, Y, x, y):
    b = .50 * np.sqrt(np.clip(1 - (Y / .88) ** 2, 0, 1)); yield W, linie(np.abs(X) - b, .022) * (np.abs(Y) < .87)
    for s in (1, -1):
        yy = Y * s; f = (yy > .20) * (yy < .80); sp = .10 + .55 * (yy - .2) * (1 - yy) * 2; yield G, linie(np.abs(X) - sp * .8, .035) * f; yield G, ss(.05, .03, np.hypot(X, (yy - .80) * 1.6))
def m_legion(X, Y, x, y):
    a = np.abs(X); r = np.hypot(X * .62, Y); yield G, linie(np.maximum(a / .86, np.abs(Y) / .92) - 1, .018)
    for k in range(3): yy = np.abs(Y) - .30 - k * .10; yield W, linie(yy - .30 * a ** 1.5, .022) * (a > .10) * (a < .72 - .14 * k)
    yield G, linie(a - .07 - .04 * np.sin(np.abs(Y) * 26), .025) * (np.abs(Y) > .25) * (np.abs(Y) < .84)
def m_triarius(X, Y, x, y): yield W, linie(np.abs(X) - .60 * np.sqrt(np.clip(1 - (Y / .9) ** 2, 0, 1)), .03); yield S, linie(np.abs(Y) - .52, .035) * (np.abs(X) < .5); yield W, ss(.0, -.04, np.hypot(X * .7, np.abs(Y) - .66) - .10)
def m_punisch(X, Y, x, y):
    r = np.hypot(X, Y); yield W, linie(r - .80, .035); yield W, ss(.02, -.02, np.hypot(X, Y - .02) - .40) * (1 - ss(.02, -.02, np.hypot(X, Y - .20) - .34)); yield W, ss(.02, -.02, np.hypot(X, Y - .34) - .13)
def m_stern(n=8, f=G):
    def m(X, Y, x, y): r = np.hypot(X, Y); a = np.arctan2(X, Y); q = np.abs(((a * n / (2 * np.pi)) + .5) % 1 - .5) * 2; yield f, ss(.02, -.02, r - (.66 - .50 * q)); yield f, linie(r - .82, .03)
    return m
def m_lambda(X, Y, x, y): r = np.hypot(X, Y); yield R, linie(r - .88, .035); yield S, linie(np.abs(X) - .42 * (.55 - Y) * .9, .085) * (Y < .56) * (Y > -.60)
def m_eule(X, Y, x, y): r = np.hypot(X, Y); yield S, linie(r - .86, .03); yield S, ss(.02, -.02, np.hypot(np.abs(X) - .24, Y - .18) - .20); yield W, ss(.02, -.02, np.hypot(np.abs(X) - .24, Y - .18) - .12); yield S, ss(.02, -.02, np.hypot(np.abs(X) - .24, Y - .18) - .05); yield S, ss(.02, -.02, np.abs(X) * 1.6 - (Y + .30) * .5 - .02) * (Y < .02) * (Y > -.32); yield S, linie(np.hypot(X, Y + .1) - .56, .03) * (Y < .3)
def m_spirale(X, Y, x, y):
    for s in (1, -1): dx, dy = X, Y - s * .48; r = np.hypot(dx, dy * 1.4); a = np.arctan2(dy * 1.4, dx); yield W, linie(((r * 4.2 - a / (2 * np.pi)) % 1) - .5, .16, .05) * (r < .50) * (r > .05)
    yield G, linie(np.abs(X) - .78 * np.sqrt(np.clip(1 - (Y / .92) ** 2, 0, 1)), .03)
def m_wirbel(n=3, f=W, k=2.2):
    def m(X, Y, x, y): r = np.hypot(X, Y); a = np.arctan2(Y, X) + r * k; yield f, ss(.55, .40, np.abs(((a * n / (2 * np.pi)) % 1) - .5) * 2) * (r > .24) * ss(.92, .88, r)
    return m
def m_vier(f=W):
    def m(X, Y, x, y): r = np.hypot(X, Y); yield f, ((X > 0) ^ (Y > 0)) * ss(.90, .87, r) * 1.
    return m
def m_iber(X, Y, x, y): yield R, linie(np.abs(X) - .30 - .20 * np.cos(Y * 5), .05) * (np.abs(Y) < .86); yield S, linie(np.abs(Y) - .30, .03) * (np.abs(X) < .3); yield R, linie(np.maximum(np.abs(X), np.abs(Y)) - .9, .02)
def m_kreuz(f=W, b=.13): return lambda X, Y, x, y: iter([(f, np.maximum(linie(X, b), linie(Y - .12, b * .85)))])
def m_byz(X, Y, x, y): r = np.hypot(X, Y); yield G, linie(r - .86, .04); yield G, linie(X, .035) * (r < .62); yield G, linie(Y, .035) * (r < .62); yield G, linie(r - .62, .03); yield W, np.maximum(ss(.03, -.02, np.hypot(np.abs(X) - .28, np.abs(Y) - .28) - .09), 0)
def m_sparren(X, Y, x, y): yield G, linie(Y - .10 + .8 * np.abs(X) - .15, .12)
def m_loewe(X, Y, x, y): yield G, linie(X - .25 * np.sin(Y * 4), .16) * (np.abs(Y - .1) < .55); yield G, linie(np.hypot(X - .1, Y - .45) - .12, .1)
def m_tiger(X, Y, x, y): r = np.hypot(X * .8, Y); yield S, linie(np.abs(np.sin(Y * 9 + X * X * 4)) - .1, .22) * (np.abs(X) > .30) * (np.abs(X) < .8); yield W, ss(.02, -.02, np.hypot(np.abs(X) - .22, Y - .22) - .11); yield S, ss(.02, -.02, np.hypot(np.abs(X) - .22, Y - .22) - .05); yield S, ss(.0, -.04, np.hypot(X, (Y + .28) * 1.4) - .22)
def m_fell(X, Y, x, y): p = np.stack([X * 1.3, Y * 1.3, 0 * X], 1); yield (.86, .82, .74), ss(.50, .54, fbm(p, 1.6, 3, 7)); 
# ---------- Grundbausteine ----------
def haut(f, saum, ton='hell', bart=.35, haar=(.17, .11, .07), arm=.24, bein=True, kopf_oben=1.735, fuss=.09, armz=(950, 850), halsz=1.44, kopfz=1300, alter=.4):
    f.ton = ton; b = [('kopf', lambda P, W_: (P[:, 2] > halsz) & (np.abs(P[:, 0]) < .125) & (P[:, 2] < kopf_oben), kopfz, 1.7), ('armR', lambda P, W_: (P[:, 0] < -arm) & (P[:, 2] > .8), armz[0], 1.), ('armL', lambda P, W_: (P[:, 0] > arm) & (P[:, 2] > .8), armz[1], .9)]
    if bein: b.append(('bein', lambda P, W_: (P[:, 2] < saum + .045) & (P[:, 2] > fuss) & (np.abs(P[:, 0]) < .4), 500, .8))
    f.haut(b, ton=ton, bart=bart, haarf=haar, alter=alter)
def tunika(f, saum=.56, arm=.55, farbe=(.62, .60, .56), toenen=True, tief=1000, borte=None, **k):
    h, l = f.gewand(saum=saum, armlang=arm, tief=tief, **k)
    def mal(p, n):
        m = L.stoff(p, farbe, toenen, saum)
        if borte is not None: q = np.maximum(ss(.030, .026, p[:, 2] - saum), linie(p[:, 2] - saum - .045, .004, .002)); m['c'] = L.mix(m['c'], A(*borte) * (.8 + .3 * vn(p, 60))[:, None], q * .9); m['k'] = np.where(q > .5, 0, m['k'])
        return m
    f.teil('tunika', h, l, mal, gew=f.rockgew, dichte=.75)
GLAD = lambda f, **k: T.klinge(f, f.Gr[0], f.d['A_schwert'], np.array([.13, .46, -.88]), k.pop('lang', .52), k.pop('breit', .052), k.pop('form', 'gladius'), **k)
FB = np.array([.13, .46, -.88])
K = {}
def kit(name, art, rechts='schwert', links='schild', rasse='eu'):
    def d(fn): K[name] = (art, rechts, links, rasse, fn); return fn
    return d
BRAUN = (.17, .11, .07); BLOND = (.46, .33, .17); ROTB = (.36, .17, .08); DUNK = (.075, .055, .045); GRAU = (.42, .39, .36)
# ===== Rom =====
@kit('A1_hastatus', 'schwert')
def _(f): tunika(f); haut(f, .56, bart=.35); T.guertel(f); T.pectorale(f); T.helm_montefortino(f); T.schuhe(f); T.beinschiene(f); T.scheide(f); T.schild(f, .66, 1.14, 'oval', zyl=.10, spina=True, mal=m_rom, vor=.05, oben=.05); GLAD(f)
@kit('A1_triarius', 'speer', 'speer')
def _(f): tunika(f, .55, tief=760); haut(f, .55, bart=.75, haar=GRAU, alter=1.); T.kettenhemd(f, .74, .50, tief=760); T.guertel(f, ab=.026); T.helm_montefortino(f, schmuck='federn', farbe=(.50, .08, .06)); T.schuhe(f); T.beinschiene(f, ('Left', 'Right')); T.scheide(f, gurt=False); T.schild(f, .66, 1.14, 'oval', zyl=.10, spina=True, mal=m_triarius, vor=.05, oben=.05); T.speer(f, 2.4)
@kit('A1_legion', 'schwert')
def _(f): tunika(f, .54, tief=700); haut(f, .54, bart=.12); T.kettenhemd(f, .72, .52, tief=780); T.guertel(f, ab=.026, platten=14, cingulum=True); T.helm_haube(f, 'bronze', spitz=.86, top=1.795, knauf=.03, nackenschutz=.055, braue=True); T.schuhe(f); T.scheide(f, gurt=False); T.schild(f, .66, 1.08, 'eckig', zyl=.13, spina=False, buckel='rund', rand='bronze', mal=m_legion, vor=.055, oben=.04); GLAD(f, breit=.056)
@kit('A1_veles', 'wurf', 'speer')
def _(f): tunika(f, .60); haut(f, .60, bart=.15); T.guertel(f, schnalle=None); T.fell(f); T.schuhe(f); T.scheide(f); T.schild(f, .88, .88, 'rund', woelb=.05, buckel='rund', mal=m_wirbel(4), vor=.045); T.speer(f, 1.6, spitze=.20, breit=.026, r=.0095, schuh=False)
@kit('A1_eques', 'r_lanze', 'speer')
def _(f): tunika(f, .60, tief=620); haut(f, .60, bart=.15); T.kettenhemd(f, .74, .52, tief=760); T.guertel(f, ab=.026); T.helm_haube(f, 'bronze', spitz=.9, top=1.80, knauf=.03, nackenschutz=.035, braue=True); T.busch(f, T.bahn_kamm(f, 1.80, .022, .5, 2.6), .06, .014, (.42, .07, .05)); T.schuhe(f); T.scheide(f, gurt=False); T.schild(f, .78, .78, 'rund', woelb=.05, buckel='rund', rand='bronze', mal=m_stern(6, W), vor=.045); T.speer(f, 2.6)
# ===== Karthago und Verbuendete =====
@kit('A2_libysch', 'speer', 'speer')
def _(f): tunika(f, .54, tief=760, farbe=(.72, .67, .57), toenen=False, borte=(.42, .10, .12)); haut(f, .54, ton='oliv', bart=.85, haar=DUNK); T.linothorax(f, farbe=(.80, .76, .66), saum=.80); T.guertel(f, ab=.024); T.helm_haube(f, 'bronze', spitz=.78, top=1.84, knauf=0, nackenschutz=.02, braue=True); T.schuhe(f); T.beinschiene(f, ('Left', 'Right')); T.schild(f, .90, .90, 'rund', woelb=.07, buckel=None, rand='bronze', mal=m_punisch, vor=.05); T.speer(f, 2.4)
@kit('A3_iberisch', 'lang')
def _(f): tunika(f, .60, farbe=(.80, .77, .70), toenen=False, borte=(.46, .07, .08)); haut(f, .60, ton='oliv', bart=.65, haar=DUNK); T.guertel(f, breit=.085, platten=6); T.pectorale(f); T.helm_haube(f, 'dunkel', z0=1.672, top=1.785, knauf=0, wangen=False, nackenschutz=.03, mal2=lambda p, m: _sehnen(p, m)); T.busch(f, T.bahn_kamm(f, 1.785, .02, .4, 2.6), .05, .012, (.35, .06, .05)); T.schuhe(f, 'stiefel', .13); T.scheide(f, farbe=(.18, .10, .07), beschlag='eisen'); T.schild(f, .62, 1.10, 'oval', zyl=.02, spina=True, mal=m_iber, vor=.05, oben=.05); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .52, .062, 'falcata', parier=False, knauf='eisen')
def _sehnen(p, m): u = np.arctan2(p[:, 0], -p[:, 1] - .045); h = L.haar(p, np.stack([np.cos(u * 1) * 0 + .6, 0 * u + .3, .7 + 0 * u], 1), (.42, .33, .22), 4); h['h'] *= .8; return h
@kit('A4_balearisch', 'schleuder', 'speer', 'leer')
def _(f): tunika(f, .60, .30, farbe=(.68, .62, .50), toenen=True); haut(f, .60, ton='oliv', bart=.6, haar=DUNK, arm=.20); T.guertel(f, schnalle=None, breit=.035); T.haarschopf(f, DUNK, .02, strubbel=1.6); T.ring_rand(f, lambda t: 1.708 + 0 * t, .020, .006, lambda p, n: L.leder(p, (.40, .30, .18), 3), 'stirnband'); T.schuhe(f, 'caligae'); schleuder(f); beutel(f)
def schleuder(f):
    G_ = f.Gr[0]; ax = np.array([-.23, -.55, .80]) * -1; ax = np.array([-.10, .10, -1.]) / 1.01; a = G_ + ax * .02; l = .62; P = lambda s, n: np.stack([a + ax * l * q + np.array([s * .022 * np.sin(q * np.pi), 0, 0]) for q in np.linspace(0, 1, n)])
    m = lambda p, n: L.leder(p, (.42, .30, .18), 3)
    for i, s in enumerate((1, -1)): T._w(f, 'riemen%d' % i, T.schlauch(P(s, 16), .0045, 6), T.schlauch(P(s, 5), .0052, 3), m, .5)
    T._w(f, 'schlaufe', T.dreher([(.004, -.04), (.026, -.015), (.030, .01), (.012, .035)], 14, a + ax * (l - .01), ax), T.dreher([(.004, -.04), (.030, .0), (.012, .035)], 6, a + ax * (l - .01), ax), m, .7)
def beutel(f): o = np.array([-.205, .015, .98]); pr = [(.012, .10), (.022, .085), (.046, .05), (.055, .0), (.043, -.045), (.012, -.062), (.001, -.064)]; f.teil('beutel', T.dreher(pr, 20, o), T.dreher([pr[0], pr[2], pr[3], pr[4], pr[6]], 8, o), lambda p, n: L.leder(p, (.36, .25, .15), 6), gew=f.starr('Hips'), dichte=.8, gruppe='scheide')
@kit('A2_numidisch', 'r_wurf', 'speer')
def _(f): tunika(f, .62, .25, farbe=(.78, .73, .62), toenen=True); haut(f, .62, ton='braun', bart=.55, haar=DUNK, arm=.19); T.guertel(f, schnalle=None, breit=.03, farbe=(.35, .24, .14)); T.haarschopf(f, DUNK, .055, voll=.020, strubbel=2.); T.schuhe(f); T.umhang(f, (.60, .44, .24), 0, .80, pelz=True, breit=.8); T.schild(f, .60, .60, 'rund', woelb=.03, buckel=None, grund=(.62, .46, .28), toenen=0, mal=m_fell, rand='leder', vor=.045); T.speer(f, 1.6, spitze=.18, breit=.028, r=.0095, schuh=False)
# ===== Kelten, Daker =====
@kit('A6_keltisch', 'lang')
def _(f): haut(f, .56, bart=.45, haar=BLOND, arm=.10, bein=False, halsz=.96 + .0, armz=(1000, 900), kopfz=1300) if False else None; tunika(f, .66, .85, toenen=True, borte=(.70, .58, .28)); T.hose(f, (.40, .30, .18), (.22, .30, .18)); haut(f, .5, bart=.8, haar=BLOND, bein=False, arm=.27); T.guertel(f, breit=.04); T.haarschopf(f, BLOND, .07, voll=.022, strubbel=1.8); schnurrbart(f, BLOND); torques(f); T.schuhe(f, 'bund', .11, (.33, .22, .13)); T.scheide(f, lang=.72, breit=.055, beschlag='eisen'); T.schild(f, .60, 1.14, 'oval', zyl=.01, spina=True, mal=m_spirale, vor=.05, oben=.05); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .72, .052, 'lang', knauf='bronze')
def schnurrbart(f, farbe):
    m = f.G['mund']
    for s in (1, -1):
        b = T.bez(m + [s * .004, -.004, .013], m + [s * .022, -.006, .013], m + [s * .036, .012, -.004], m + [s * .038, .016, -.028], n=14); r = np.interp(np.linspace(0, 1, 14), [0, .4, 1], [.006, .0062, .0015]); T._k(f, 'schnauz%d' % s, T.schlauch(b, r, 8), T.schlauch(b[[0, 4, 8, 13]], r[[0, 4, 8, 13]], 4), lambda p, n: L.haar(p, (s, .2, -.6), farbe, 3), .9)
def torques(f): t = np.linspace(.28, 2 * np.pi - .28, 40); b = np.stack([np.sin(t) * .074, -.012 - np.cos(t) * .078, 1.475 - .018 * np.cos(t)], 1); f.teil('torques', T.schlauch(b, .0065, 8), T.schlauch(T.lin(b, 12), .007, 4), lambda p, n: L.ueber(L.bronze(p, 2, .05, 1.1), L.bronze(p, 2, .05, 1.1), 0 * p[:, 0]), gew=lambda P: T._rumpf(f, P), dichte=.7)
@kit('A6_adlig', 'lang')
def _(f): tunika(f, .60, .85, tief=600, toenen=True); T.hose(f, (.38, .12, .08), (.55, .45, .22)); haut(f, .5, bart=.8, haar=ROTB, bein=False, arm=.27); T.kettenhemd(f, .70, .50, tief=780); T.guertel(f, breit=.05, platten=10, ab=.026); T.helm_haube(f, 'eisen', spitz=.85, top=1.80, knauf=.035, nackenschutz=.045, stirnband=True); T.busch(f, T.bahn_kamm(f, 1.80, .035, 1.2, 2.3), .10, .016, (.60, .55, .48)); schnurrbart(f, ROTB); torques(f); T.schuhe(f, 'bund', .12, (.28, .17, .10)); T.scheide(f, lang=.74, breit=.056, gurt=False); T.umhang(f, toenen=1, lang=.62); T.schild(f, .64, 1.18, 'oval', zyl=.01, spina=True, buckel='oval', rand='bronze', mal=m_spirale, vor=.05, oben=.05); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .74, .054, 'lang', knauf='bronze', griffarbe=(.62, .52, .34))
@kit('A6_falx', 'lang', 'schwert', 'leer')
def _(f): tunika(f, .64, 1.6, farbe=(.60, .52, .38), toenen=True); T.hose(f, (.36, .30, .21), None, wickel=True); haut(f, .5, bart=1., haar=BRAUN, bein=False, arm=.42); T.guertel(f, breit=.07, schnalle='eisen'); T.haarschopf(f, BRAUN, .05, voll=.018, strubbel=1.6); filz(f); T.schuhe(f, 'bund', .11); T.umhang(f, (.45, .36, .25), 0, .70, pelz=True); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .82, .052, 'falx', griff=.34, krumm=.34, parier=False, knauf=None, griffarbe=(.40, .27, .16))
def filz(f): 
    T._k(f, 'filz', T.kalotte(f, 1.700, .135, .8, .020, 48, 18), T.kalotte(f, 1.700, .135, .8, .020, 14, 6), lambda p, n: L.stoff(p, (.50, .42, .30), False, None, 2., 5), 1.)
@kit('A6_plaenkler', 'wurf', 'speer')
def _(f): tunika(f, .68, .45, toenen=True); T.hose(f, (.34, .30, .22), (.45, .20, .12)); haut(f, .5, bart=.6, haar=ROTB, bein=False); T.guertel(f, breit=.035); T.haarschopf(f, ROTB, .05, strubbel=2.); schnurrbart(f, ROTB); T.schuhe(f, 'bund', .10); T.schild(f, .60, .60, 'rund', buckel='rund', mal=m_wirbel(3), vor=.045); T.speer(f, 1.6, spitze=.22, breit=.036, r=.0095, schuh=False)
# ===== Hellenen =====
@kit('A7_hellenistisch', 'speer', 'speer')
def _(f): tunika(f, .58, borte=(.80, .74, .60)); haut(f, .58, ton='oliv', bart=.3, haar=DUNK); T.guertel(f); T.helm_haube(f, 'bronze', spitz=.72, top=1.83, knauf=0, nackenschutz=.03, braue=True); T.busch(f, T.bahn_kamm(f, 1.83, .025, .6, 2.7), .055, .013, (.62, .58, .52)); T.schuhe(f, 'stiefel', .20, (.32, .21, .13)); T.umhang(f, (.70, .64, .50), 0, .85); T.scheide(f); T.schild(f, .64, 1.06, 'oval', zyl=.02, spina=True, mal=m_stern(8, W), vor=.05, oben=.04); T.speer(f, 2.4)
@kit('A7_hoplit', 'speer', 'speer')
def _(f): tunika(f, .60, .25, tief=620, farbe=(.72, .66, .55), toenen=True); haut(f, .60, ton='oliv', bart=.7, haar=DUNK, arm=.19); T.linothorax(f, farbe=(.82, .78, .68), saum=.82, schuppen=True); T.guertel(f, ab=.024, breit=.03); korinth(f); T.schuhe(f); T.beinschiene(f, ('Left', 'Right')); T.scheide(f); T.schild(f, .92, .92, 'rund', woelb=.10, buckel=None, rand='bronze', grund=(.72, .54, .26), toenen=0, mal=m_lambda, vor=.045); T.speer(f, 2.4)
def korinth(f):
    """geschlossener Bronzehelm mit T-Oeffnung und Querbusch laengs"""
    br = lambda p, s=3: L.bronze(p, s, .30); z0 = 1.690
    T._k(f, 'helm', T.kalotte(f, z0, .125, .82, .017, 72, 26), T.kalotte(f, z0, .125, .82, .017, 20, 7), lambda p, n: T.gravur(p, br(p), [(z0 + .012, .003, .0014, 0)]), 1.3)
    def offen(z): return np.where(z > 1.655, 0.0, .20 + .06 * ss(1.65, 1.60, z))
    for s in (1, -1):
        def g(nu, nv): return T.schale(f, lambda u, v: s * (np.where(v < .16, .035, np.where(v < .42, .62 - .0 * v, .17)) * (1 - u) + 3.16 * u), lambda u, v: z0 + .012 - (.165 - .045 * ss(.30, .55, u)) * v - .014 * np.sin(np.clip(u * 1.2, 0, 1) * np.pi) * v, lambda u, v: .017 + .012 * ss(.7, 1, v) * ss(.4, .8, u) + .010 * ss(.5, 1, v) * ss(.3, .0, u), .004, nu, nv)
        T._k(f, 'wange%d' % s, g(48, 26), g(12, 8), lambda p, n: br(p, 5), 1.25)
    y0 = f.G['nase'][1]; g = lambda n: T.blech(np.stack([np.stack([np.array([-w, 0, w]), np.array([.004, 0, .004]) + y, np.full(3, z)], -1) for w, y, z in zip(np.interp(np.linspace(0, 1, n), [0, .5, 1], [.014, .009, .012]), np.linspace(y0 + .018, y0 - .008, n), np.linspace(z0 + .010, 1.60, n))]), .004); T._k(f, 'nasal', g(12), g(3), lambda p, n: br(p, 7), 1.1)
    T.busch(f, T.bahn_kamm(f, z0 + .125, .030, .25, 3.0, r=.112, z0=1.68), .085, .014, (.55, .08, .06))
@kit('A7_phalangit', 'sarissa', 'speer')
def _(f): tunika(f, .58, tief=620); haut(f, .58, ton='oliv', bart=.25, haar=DUNK); T.linothorax(f, farbe=(.82, .79, .72), saum=.80, rand=(.20, .22, .42)); T.guertel(f, ab=.024, breit=.03); T.helm_haube(f, 'bronze', spitz=.70, top=1.845, knauf=0, nackenschutz=.03, braue=True); T.schuhe(f, 'stiefel', .15, (.32, .21, .13)); T.beinschiene(f, ('Left', 'Right')); T.schild(f, .62, .62, 'rund', woelb=.07, buckel=None, rand='bronze', grund=(.74, .56, .28), toenen=0, mal=m_stern(16, (.86, .78, .55)), vor=.045); T.speer(f, 5.5, .30, spitze=.30, breit=.05, r=.0165)
@kit('A7_toxotes', 'bogen', 'bogen', 'leer')
def _(f): tunika(f, .60, .30, toenen=True, borte=(.80, .74, .60)); haut(f, .60, ton='oliv', bart=.4, haar=DUNK, arm=.20); T.guertel(f, breit=.035); T.haarschopf(f, DUNK, .02, voll=.018, strubbel=2.2); T.ring_rand(f, lambda t: 1.712 + 0 * t, .022, .007, lambda p, n: L.stoff(p, (.70, .64, .50), False), 'stirnband'); T.schuhe(f, 'stiefel', .20, (.34, .22, .13)); T.armreif(f, 'Left'); T.koecher(f); T.bogen(f, 1.18, 'komposit')
# ===== Afrika =====
@kit('A8_nubisch', 'bogen', 'bogen', 'leer')
def _(f): schurz(f, .62, (.80, .76, .66)); T.guertel(f, breit=.05, farbe=(.42, .16, .10), schnalle=None); T.haarschopf(f, DUNK, .0, voll=.020, strubbel=.6); T.ring_rand(f, lambda t: 1.71 + 0 * t, .022, .006, lambda p, n: L.leder(p, (.62, .30, .12), 3), 'stirnband'); feder1(f); T.schuhe(f, 'caligae', .10, (.36, .24, .14)); T.armreif(f, 'Left', metall=True); T.koecher(f, farbe=(.45, .28, .15)); T.bogen(f, 1.4, 'einfach')
def feder1(f): T.feder(f, (.055, T.KY - .02, 1.735), .22, .016, .12, lambda p, n: T.federmal(p, (.82, .78, .70)), name='feder0')
def schurz(f, saum, farbe, ton='dunkel', haar=DUNK):
    """Oberkoerper frei, Wickelrock"""
    h, l = f.gewand(saum=saum, armlang=.5, tief=900, hals=1.055, guertel=1.03); f.SK = None; f.teil('rock', h, l, lambda p, n: L.stoff(p, farbe, True, saum), gew=f.rockgew, dichte=.75); f.ton = ton
    f.haut([('kopf', lambda P, W_: (P[:, 2] > 1.47) & (np.abs(P[:, 0]) < .125) & (P[:, 2] < 1.735), 1250, 1.6), ('rumpf', lambda P, W_: (P[:, 2] > 1.0) & (P[:, 2] < 1.50) & (np.abs(P[:, 0]) < .26), 900, .85), ('armR', lambda P, W_: (P[:, 0] < -.235) & (P[:, 2] > .8), 850, .95), ('armL', lambda P, W_: (P[:, 0] > .235) & (P[:, 2] > .8), 800, .9), ('bein', lambda P, W_: (P[:, 2] < saum + .045) & (P[:, 2] > .09) & (np.abs(P[:, 0]) < .4), 480, .8)], ton=ton, bart=.2, haarf=haar)
@kit('A8_aksum', 'speer', 'speer')
def _(f): tunika(f, .52, .40, farbe=(.84, .81, .73), toenen=False, borte=(.62, .16, .10)); haut(f, .52, ton='dunkel', bart=.45, haar=DUNK, arm=.21); T.guertel(f, breit=.06, farbe=(.50, .14, .09), schnalle=None); T.haarschopf(f, DUNK, .0, voll=.016, strubbel=.6); T.umhang(f, toenen=1, lang=.70); T.schuhe(f, 'caligae', .10); T.schild(f, .72, .72, 'rund', woelb=.07, buckel='bronze', grund=(.40, .25, .14), toenen=0, mal=m_stern(4, G), vor=.045); T.speer(f, 2.2, spitze=.32, breit=.05)
# ===== Fruehmittelalter =====
@kit('M1_heerbann', 'speer', 'speer')
def _(f): tunika(f, .62, 1.75, toenen=True, borte=(.68, .58, .36)); T.hose(f, (.40, .34, .24), None, wickel=True); haut(f, .5, bart=.9, haar=BLOND, bein=False, arm=.44); T.guertel(f, breit=.035); T.helm_haube(f, 'eisen', spitz=.80, top=1.815, knauf=0, wangen=False, nasal=True, nackenschutz=0, naht=4); T.schuhe(f, 'bund', .10); T.schild(f, .86, .86, 'rund', buckel='rund', mal=m_vier(W), vor=.045); T.speer(f, 2.4)
@kit('M1_huskarl', 'lang')
def _(f): tunika(f, .58, 1.75, tief=560, toenen=True); T.hose(f, (.30, .25, .18), None, wickel=True); haut(f, .5, bart=1., haar=ROTB, bein=False, arm=.44); T.kettenhemd(f, .62, 1.05, tief=900, schulter=False); T.guertel(f, ab=.026, breit=.04); T.maschenhaube(f); T.helm_haube(f, 'eisen', spitz=.80, top=1.82, knauf=0, wangen=False, nasal=True, nackenschutz=0, naht=4, spange=True, off=.024); T.schuhe(f, 'bund', .11); T.scheide(f, lang=.74, breit=.058, beschlag='eisen', gurt=False); T.schild(f, .88, .88, 'rund', buckel='rund', mal=m_wirbel(5, W, 1.6), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .76, .056, 'spatha', knauf='eisen', parier=.05)
@kit('M1_bogen', 'bogen', 'bogen', 'leer')
def _(f): tunika(f, .62, 1.6, farbe=(.58, .52, .40), toenen=True); T.hose(f, (.36, .30, .20), None, wickel=True); haut(f, .5, bart=.6, haar=BRAUN, bein=False, arm=.42); T.guertel(f, breit=.035); T.haarschopf(f, BRAUN, .035); filz(f); T.schuhe(f, 'bund', .10); T.koecher(f, 'huefte'); T.bogen(f, 1.65, 'einfach')
@kit('M1_panzerreiter', 'r_lanze', 'speer')
def _(f): tunika(f, .60, 1.75, tief=560, toenen=True); T.hose(f, (.42, .16, .10), None, wickel=True); haut(f, .5, bart=.8, haar=BRAUN, bein=False, arm=.44); T.schuppenpanzer(f, .70, .60, 'eisen'); T.guertel(f, ab=.028, breit=.045); T.helm_haube(f, 'eisen', spitz=.75, top=1.83, knauf=.02, wangen=True, nackenschutz=0, naht=4, spange=True, stirnband=True); T.schuhe(f, 'bund', .12); T.umhang(f, toenen=1, lang=.60); T.scheide(f, lang=.74, breit=.058, gurt=False); T.schild(f, .82, .82, 'rund', woelb=.04, buckel='rund', rand='eisen', mal=m_stern(6, G), vor=.045); T.speer(f, 2.8)
@kit('M3_skutatos', 'speer', 'speer')
def _(f): tunika(f, .58, 1.70, toenen=True, tief=800, borte=(.72, .56, .24)); T.hose(f, (.40, .34, .26)); haut(f, .5, ton='oliv', bart=.95, haar=DUNK, bein=False, arm=.43); T.linothorax(f, farbe=(.50, .42, .30), saum=.80, rand=(.45, .10, .07)); T.guertel(f, ab=.024); T.helm_haube(f, 'eisen', spitz=.72, top=1.84, knauf=.02, wangen=True, nackenschutz=.02, naht=6, stirnband=True); T.schuhe(f, 'stiefel', .30, (.22, .15, .10)); T.schild(f, .92, .92, 'rund', woelb=.04, buckel='rund', rand='eisen', mal=m_byz, vor=.045); T.speer(f, 2.6)
@kit('M3_thematen', 'lang')
def _(f): tunika(f, .58, 1.70, toenen=True, tief=560); T.hose(f, (.34, .28, .22)); haut(f, .5, ton='oliv', bart=.95, haar=DUNK, bein=False, arm=.43); T.schuppenpanzer(f, .74, .55, 'eisen', b=.030, h=.032); T.guertel(f, ab=.028, breit=.04); T.maschenhaube(f, weit=.04); T.helm_haube(f, 'eisen', spitz=.70, top=1.85, knauf=.02, wangen=False, nackenschutz=0, naht=6, spange=True, off=.024); T.schuhe(f, 'stiefel', .34, (.22, .15, .10)); T.scheide(f, lang=.74, breit=.056, gurt=False); T.schild(f, .86, .86, 'rund', woelb=.04, buckel='rund', rand='eisen', mal=m_byz, vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .76, .054, 'spatha', knauf='bronze', parier=.05)
@kit('M3_toxotes', 'bogen', 'bogen', 'leer')
def _(f): tunika(f, .60, 1.70, toenen=True, borte=(.72, .56, .24)); T.hose(f, (.40, .34, .26)); haut(f, .5, ton='oliv', bart=.8, haar=DUNK, bein=False, arm=.43); T.guertel(f, breit=.04); T.helm_haube(f, 'eisen', spitz=.75, top=1.82, knauf=0, wangen=False, nackenschutz=0, naht=6); T.schuhe(f, 'stiefel', .30, (.24, .16, .10)); T.koecher(f, 'huefte'); T.bogen(f, 1.22, 'komposit')
@kit('M3_kataphrakt', 'r_lanze', 'speer')
def _(f): tunika(f, .58, 1.70, toenen=True, tief=560); T.hose(f, (.34, .28, .22)); haut(f, .5, ton='oliv', bart=.7, haar=DUNK, bein=False, arm=.43); T.schuppenpanzer(f, .60, 1.0, 'eisen', b=.030, h=.034, streifen=(.55, .40, .16)); T.guertel(f, ab=.028); T.maschenhaube(f, weit=.045); T.helm_haube(f, 'eisen', spitz=.68, top=1.86, knauf=.03, wangen=False, nasal=True, nackenschutz=0, naht=6, spange=True, off=.024); T.quaste(f, 1.885); T.schuhe(f, 'stiefel', .34, (.22, .15, .10)); T.beinschiene(f, ('Left', 'Right'), 'eisen'); T.umhang(f, toenen=1, lang=.60); T.schild(f, .62, .62, 'rund', woelb=.04, buckel='rund', rand='eisen', mal=m_byz, vor=.045); T.speer(f, 3.2)
# ===== Hochmittelalter =====
@kit('M2_ritter', 'r_lanze', 'speer')
def _(f): T.hose(f, (.4, .4, .4), None, weit=.010); f.teile[-1]['mal'] = lambda p, n: L.kette(np.arctan2(np.abs(p[:, 0]) - .15, -p[:, 1]) * .07, p[:, 2], p, 4); T.kettenhemd(f, .60, 1.85, tief=900, schulter=False, d=.7); haut(f, .5, bart=.5, bein=False, arm=.46, kopfz=400); waffenrock(f, .48); T.guertel(f, ab=.034, breit=.035); T.maschenhaube(f, weit=.055); topfhelm(f); T.schuhe(f, 'stiefel', .12, (.20, .15, .12)); T.beinschiene(f, ('Left', 'Right'), 'eisen'); T.scheide(f, lang=.80, breit=.058, gurt=False, beschlag='eisen'); T.schild(f, .62, .84, 'dreieck', zyl=.05, buckel=None, mal=m_loewe, vor=.05); T.speer(f, 3.4, spitze=.20)
def waffenrock(f, saum, tief=900, arm=.12):
    h, l = f.gewand(saum=saum, armlang=arm, weit=.034, tief=tief, falten=1.2, rockw=(.262, .225)); f.teil('rock', h, l, lambda p, n: _kreuzrock(L.stoff(p, saum=saum), p), gew=f.rockgew, dichte=.7)
def _kreuzrock(m, p): return m
def topfhelm(f):
    e = lambda p, s=3: L.eisen(p, s, .15, 1.05); pr = [(.098, -.165), (.100, -.10), (.102, -.02), (.100, .05), (.088, .082), (.050, .096), (.001, .100)]
    def g(n, r): P, F = T.dreher(T.lin(pr, r) if r > 7 else pr, n, (0, 0, 0)); P = P * [1, 1.14, 1] + [0, T.KY - .004, 1.70]; P[:, 1] -= .016 * (P[:, 1] < T.KY) * ss(1.76, 1.66, P[:, 2]); return P, F
    def mal(p, n):
        m = e(p); x, z = p[:, 0], p[:, 2]; v = p[:, 1] < T.KY - .02; sl = linie(z - 1.652, .0045, .001) * (np.abs(x) < .078) * (np.abs(x) > .010) * v; kr = np.maximum(linie(x, .010, .002) * (z > 1.54), linie(z - 1.652, .017, .002) * (np.abs(x) < .095)) * v; m['h'] += .003 * kr; m['c'] = L.mix(m['c'], A(.72, .56, .28), kr * .8); lo = v * (z < 1.635) * (z > 1.56) * (np.abs(x) > .02) * ((np.abs(((x / .016) % 1) - .5) < .16) & (np.abs(((z / .016) % 1) - .5) < .16)); d = np.clip(sl + lo, 0, 1); m['c'] = m['c'] * (1 - .97 * d)[:, None]; m['h'] -= .004 * d; m['m'] *= 1 - d; m['r'] = np.maximum(m['r'], d); return m
    T._k(f, 'topf', g(48, 40), g(14, 7), mal, 1.3)
@kit('M2_sergeant', 'speer', 'speer')
def _(f): gambeson(f); T.hose(f, (.38, .32, .24)); haut(f, .5, bart=.6, bein=False, arm=.45); T.guertel(f, ab=.024); T.maschenhaube(f, weit=.04); eisenhut(f); T.schuhe(f, 'bund', .12); T.schild(f, .62, .84, 'dreieck', zyl=.04, buckel=None, mal=m_sparren, vor=.05); T.speer(f, 2.6)
def gambeson(f, saum=.62, toenen=True, farbe=(.62, .57, .47)):
    h, l = f.gewand(saum=saum, armlang=1.85, weit=.020, falten=.4, tief=950, rockw=(.225, .19))
    def mal(p, n): m = L.stoff(p, farbe, toenen, saum); u, v = T.panzerkoord(f, p); q = np.abs(((u / .034) % 1) - .5) * 2; m['h'] += .005 * np.sqrt(np.clip(1 - q ** 2, 0, 1)); m['c'] = m['c'] * (1 - .35 * ss(.85, 1, q))[:, None]; return m
    f.teil('gambeson', h, l, mal, gew=f.rockgew, dichte=.75)
def eisenhut(f): 
    e = lambda p, s=3: L.eisen(p, s, .35); T.helm_haube(f, 'eisen', spitz=.85, top=1.81, knauf=0, wangen=False, nackenschutz=0, naht=2, off=.026, rand=False)
    g = lambda nu, nv: T.schale(f, lambda u, v: u * 2 * np.pi * .9999, lambda u, v: 1.674 - .030 * v, lambda u, v: .024 + .062 * v, .003, nu, nv); T._k(f, 'krempe', g(60, 6), g(18, 2), lambda p, n: e(p, 5), 1.)
@kit('M2_knecht', 'lang')
def _(f): T.hose(f, (.38, .32, .24)); T.kettenhemd(f, .58, 1.05, tief=700, schulter=False, d=.7); haut(f, .5, bart=.7, bein=False, arm=.28); waffenrock(f, .56, 850); T.guertel(f, ab=.034, breit=.035); T.maschenhaube(f); T.helm_haube(f, 'eisen', spitz=.66, top=1.86, knauf=0, wangen=False, nackenschutz=0, off=.026); T.schuhe(f, 'bund', .12); T.armreif(f, 'Right', metall=False); T.scheide(f, lang=.76, breit=.056, gurt=False, beschlag='eisen'); T.schild(f, .62, .84, 'dreieck', zyl=.04, buckel=None, mal=m_kreuz(), vor=.05); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .78, .054, 'ritter', knauf='eisen', parier=.09)
@kit('M2_armbrust', 'armbrust', 'schwert', 'leer')
def _(f): gambeson(f); T.hose(f, (.34, .28, .22)); haut(f, .5, bart=.5, bein=False, arm=.45); T.guertel(f, ab=.024); T.maschenhaube(f, weit=.03); eisenhut(f); T.schuhe(f, 'bund', .12); T.koecher(f, 'huefte'); armbrust(f)
def armbrust(f):
    """Schaft in der alten Lage der Pakete (Mitte -.604,-.385,.953; Schaftachse ca. (-.49,-.72,-.48))"""
    q = np.array([-.86, .48, .16]); ax = T.norm(np.cross(np.array([-.12, -.49, .86]), q)); ax = ax if ax @ T.WAFFE > 0 else -ax; up = T.norm(np.array([-.12, -.49, .86])); q = np.cross(up, ax); m = f.Gr[0] + ax * .10; h = lambda p, n: L.holz(p, ax, (.36, .23, .13), 3)
    s = np.array([m - ax * .36, m - ax * .1, m + ax * .30]); T._w(f, 'schaft', T.schlauch(T.lin(s, 20), .021, 8, flach=1.), T.schlauch(s, .023, 4), h, .8)
    b = lambda n: np.stack([m + ax * (.27 - .16 * t * t) + q * t * .34 + up * .012 for t in np.linspace(-1, 1, n)]); r = lambda n: np.interp(np.abs(np.linspace(-1, 1, n)), [0, 1], [.017, .008]); T._w(f, 'buegel', T.schlauch(b(30), r(30), 8), T.schlauch(b(9), r(9), 4), lambda p, n: L.eisen(p, 4, .3, .7), .8)
    e = b(3); T._w(f, 'sehne', T.schlauch(T.lin(np.array([e[0], m - ax * .02 + up * .025, e[2]]), 9), .003, 4), T.schlauch(np.array([e[0], m - ax * .02 + up * .025, e[2]]), .0035, 3), lambda p, n: L.M(len(p), (.70, .64, .5)), .4)
    T._w(f, 'stegreif', T.schlauch(np.array([m + ax * .29 - q * .035, m + ax * .37 - q * .035, m + ax * .37 + q * .035, m + ax * .29 + q * .035]), .006, 6), T.schlauch(np.array([m + ax * .29 - q * .035, m + ax * .37, m + ax * .29 + q * .035]), .007, 3), lambda p, n: L.eisen(p, 5), .5)
@kit('M2_langbogen', 'bogen', 'bogen', 'leer')
def _(f): gambeson(f, .70); T.hose(f, (.26, .30, .20)); haut(f, .5, bart=.6, haar=BRAUN, bein=False, arm=.45); T.guertel(f, ab=.024); T.haarschopf(f, BRAUN, .03); eisenhut(f); T.schuhe(f, 'bund', .12); T.koecher(f, 'huefte'); T.armreif(f, 'Left'); T.scheide(f, seite=1, lang=.34, breit=.036, gurt=False); T.bogen(f, 1.85, 'einfach')
# ===== Ostasien =====
def china(f, tief=560, arm=1.0): tunika(f, .56, 1.75, toenen=True, tief=tief); T.hose(f, (.30, .26, .24), wickel=False); haut(f, .5, ton='ost', bart=.25, haar=DUNK, bein=False, arm=.44); T.schuppenpanzer(f, .66, .62, 'eisen', farbe=None, b=.034, h=.038, streifen=(.50, .10, .07)); T.guertel(f, ab=.028, breit=.055, farbe=(.42, .10, .07)); chinahelm(f); T.schuhe(f, 'stiefel', .28, (.13, .10, .09))
def chinahelm(f):
    T.helm_haube(f, 'eisen', spitz=.80, top=1.82, knauf=.02, wangen=False, nackenschutz=0, naht=8, stirnband=True, off=.020)
    g = lambda nu, nv: T.schale(f, lambda u, v: .75 + u * (2 * np.pi - 1.5), lambda u, v: 1.685 - .165 * v, lambda u, v: .022 + .045 * v, .005, nu, nv); T._k(f, 'nackentuch', g(60, 16), g(16, 5), lambda p, n: T.schupp(np.arctan2(p[:, 0], -p[:, 1] - .045) * .11, p[:, 2], p, .026, .030, 'eisen', None, 5), 1.); T.quaste(f, 1.835, (.62, .10, .07), .12)
@kit('O1_cn_speer', 'speer', 'speer', rasse='as')
def _(f): china(f); T.schild(f, .56, .88, 'eckig', zyl=.03, buckel=None, mal=m_tiger, vor=.05, grund=(.70, .52, .24), toenen=0); T.speer(f, 2.8)
@kit('O1_cn_dao', 'schwert', 'schwert', rasse='as')
def _(f): china(f); T.schild(f, .56, .80, 'eckig', zyl=.03, buckel=None, mal=m_tiger, vor=.05); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .72, .056, 'dao', krumm=.05, knauf='bronze', parier=.035)
@kit('O1_cn_armbrust', 'armbrust', 'schwert', 'leer', 'as')
def _(f): tunika(f, .56, 1.75, toenen=True); T.hose(f, (.30, .26, .24)); haut(f, .5, ton='ost', bart=.2, haar=DUNK, bein=False, arm=.44); T.guertel(f, breit=.05, farbe=(.20, .16, .14), schnalle=None); T.haarschopf(f, DUNK, .02, strubbel=.4); strohhut(f); T.schuhe(f, 'bund', .12, (.16, .13, .11)); T.koecher(f, 'huefte'); armbrust(f)
def strohhut(f):
    pr = [(.235, -.055), (.16, -.010), (.09, .035), (.03, .070), (.001, .078)]; m = lambda p, n: _stroh(p); g = lambda n, r: T.dreher(T.lin(pr, r), n, (0, T.KY, 1.775)); T._k(f, 'hut', g(56, 20), g(16, 4), m, 1.)
def _stroh(p): r = np.hypot(p[:, 0], p[:, 1] - T.KY); a = np.arctan2(p[:, 0], p[:, 1]); m = L.M(len(p), A(.70, .56, .32) * (.7 + .4 * vn(np.stack([a * 20, r * 60, 0 * r], 1), 1.))[:, None], .0012 * np.sin(r * 700) + .0008 * np.sin(a * 90), .85); return m
@kit('O1_cn_reiter', 'r_lanze', 'speer', rasse='as')
def _(f): china(f); T.umhang(f, toenen=1, lang=.70); T.schild(f, .56, .56, 'rund', woelb=.03, buckel='bronze', mal=m_stern(5, G), vor=.045); T.speer(f, 3.0)
def japan(f): 
    tunika(f, .60, 1.70, farbe=(.55, .53, .50), toenen=False, tief=520); T.hose(f, (.32, .30, .30), weit=.022); haut(f, .5, ton='ost', bart=.3, haar=DUNK, bein=False, arm=.43)
    m0 = lambda p, u, v, s=3: _lack(p, u, v, s); h, l = f.gewand(saum=.99, armlang=.18, weit=.026, falten=.1, tief=420); f.teil('do', h, l, lambda p, n: m0(p, *T.panzerkoord(f, p)), gew=lambda P: T._rumpf(f, P), dichte=.9)
    H, Lo = [], []
    for i in range(7):   # Kusazuri: haengende Lamellenplatten
        t0 = (i + .5) / 7 * 2 * np.pi
        for lst, nu, nv in ((H, 10, 14), (Lo, 3, 3)): u, v = np.meshgrid(np.linspace(-.40, .40, nu), np.linspace(0, 1, nv), indexing='ij'); t = t0 + u; r0 = np.nan_to_num(f.radius(t, np.full(t.shape, 1.03)), nan=.14) + .040 + .075 * v; X = np.stack([np.sin(t) * r0, -np.cos(t) * r0, 1.02 - .30 * v], -1); lst.append(T.blech(X, .006) if (T.N.normalen(*T.gitter(X))[nv + 1] @ X[1, 1]) > -9 and (T.N.normalen(*T.gitter(X)) * T.norm(X.reshape(-1, 3) * [1, 1, 0])).sum(1).mean() > 0 else T.blech(X[::-1], .006))
    f.guert, f.saum = 1.03, .72; f.teil('kusazuri', T.fuege(*H), T.fuege(*Lo), lambda p, n: m0(p, np.arctan2(p[:, 0], -p[:, 1]) * .19, p[:, 2], 6), gew=f.rockgew, dichte=.85)
    for s, b in ((1, 'LeftArm'), (-1, 'RightArm')):   # Sode: Schulterplatten
        o, e = f.J[b], f.J[b.replace('Arm', 'ForeArm')]; a = T.norm(e - o); q = T.norm(np.cross(a, [0, 1., 0])) * 1.; q = q if q[2] > 0 else -q; w = np.cross(a, q)
        g = lambda nu, nv: (lambda X: T.blech(X, .006) if (T.N.normalen(*T.gitter(X)) @ q).mean() > 0 else T.blech(X[::-1], .006))(np.array([[o + q * (.078 - .05 * x * x + .01 * v) + w * x * .115 + a * (-.05 + .24 * v) for v in np.linspace(0, 1, nv)] for x in np.linspace(-1, 1, nu)])); f.teil('sode%d' % s, g(16, 14), g(5, 4), lambda p, n, a=a, w=w, o=o: m0(p, (p - o) @ w, -(p - o) @ a, 7), gew=f.starr(b), dichte=.9)
    T.guertel(f, ab=.050, breit=.045, farbe=(.75, .70, .60), schnalle=None); kabuto(f); T.schuhe(f, 'bund', .10, (.45, .36, .22)); T.beinschiene(f, ('Left', 'Right'), 'eisen'); T.armreif(f, 'Left', metall=False, farbe=(.13, .12, .13)); T.armreif(f, 'Right', metall=False, farbe=(.13, .12, .13))
def _lack(p, u, v, s=3):
    """geschnuerte Lackreihen: dunkle Platten, Schnuere in Volksfarbe"""
    h = .040; fy = (v / h) % 1; m = L.M(len(p), A(.11, .095, .09) * (.8 + .5 * vn(p, 30, s))[:, None], .003 * (1 - fy), .32, .15); sc = (np.abs(((u / .011) % 1) - .5) < .34) & (fy > .22); q = L.stoff(p, (.64, .62, .60), True, None, 1., s); q['h'] = .0015 + .003 * (1 - fy) + .0008 * np.cos(v * 1200); m = L.ueber(m, q, sc * 1.); m['c'] = m['c'] * (1 - .5 * ss(.86, 1., fy))[:, None]; return m
def kabuto(f):
    T.helm_haube(f, 'dunkel', spitz=1., top=1.800, knauf=.012, wangen=False, nackenschutz=0, naht=16, off=.020, rand=False); g = lambda nu, nv: T.schale(f, lambda u, v: .85 + u * (2 * np.pi - 1.7), lambda u, v: 1.690 - .125 * v, lambda u, v: .022 + .085 * v, .006, nu, nv); T._k(f, 'shikoro', g(60, 18), g(17, 5), lambda p, n: _lack(p, np.arctan2(p[:, 0], -p[:, 1] - .045) * .14, p[:, 2], 5), 1.)
    g = lambda nu: T.schale(f, lambda u, v: (u - .5) * 2., lambda u, v: 1.688 - .012 * v, lambda u, v: .020 + .045 * v * np.cos((u - .5) * 2.), .004, nu, 3); T._k(f, 'schirm', g(30), g(8), lambda p, n: L.eisen(p, 3, .1, .4), 1.)
    for s in (1, -1): b = T.bez((s * .008, T.KY - .125, 1.715), (s * .06, T.KY - .16, 1.74), (s * .10, T.KY - .13, 1.86), (s * .085, T.KY - .11, 1.95), n=20); T._k(f, 'horn%d' % s, T.schlauch(b, np.linspace(.013, .003, 20), 8, flach=.35), T.schlauch(b[::4], np.linspace(.014, .003, 5), 4, flach=.4), lambda p, n: L.bronze(p, 3, .05, 1.15), 1.)
@kit('O1_jp_speer', 'speer', 'speer', 'leer', 'as')
def _(f): japan(f); T.speer(f, 2.6, spitze=.30, breit=.032)
@kit('O1_jp_tachi', 'lang', 'schwert', 'leer', 'as')
def _(f): japan(f); T.scheide(f, seite=1, lang=.74, breit=.040, farbe=(.10, .08, .08), gurt=False, neig=.35); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .72, .034, 'tachi', griff=.20, krumm=.09, knauf='bronze', parier=.036, griffarbe=(.72, .66, .55))
@kit('O1_jp_bogen', 'bogen', 'bogen', 'leer', 'as')
def _(f): japan(f); T.koecher(f); T.bogen(f, 2.1, 'einfach', (.16, .10, .08))
@kit('O1_jp_reiter', 'r_bogen', 'bogen', 'leer', 'as')
def _(f): japan(f); T.koecher(f); T.bogen(f, 2.1, 'einfach', (.16, .10, .08))
def baue(name, ordner): art, r, l, ra, fn = K[name]; f = figur.Figur(ordner, r, l, ra); fn(f); f.art = art; return f
