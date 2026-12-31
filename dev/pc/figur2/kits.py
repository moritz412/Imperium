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
def m_wirbel(n=7, f=W, k=2.2):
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
def _(f): tunika(f, .60); haut(f, .60, bart=.15); T.guertel(f, schnalle=None); T.fell(f); T.schuhe(f); T.scheide(f); T.schild(f, .88, .88, 'rund', woelb=.05, buckel='rund', mal=m_wirbel(7), vor=.045); T.speer(f, 1.6, spitze=.20, breit=.026, r=.0095, schuh=False)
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
    if f.kopf3: f.schnauz = getattr(f, 'schnauz', []) + [(f.marke, farbe)]; return
    m = f.G['mund']
    for s in (1, -1):
        b = T.bez(m + [s * .004, -.004, .013], m + [s * .022, -.006, .013], m + [s * .036, .012, -.004], m + [s * .038, .016, -.028], n=14); r = np.interp(np.linspace(0, 1, 14), [0, .4, 1], [.006, .0062, .0015]); T._k(f, 'schnauz%d' % s, T.schlauch(b, r, 8), T.schlauch(b[[0, 4, 8, 13]], r[[0, 4, 8, 13]], 4), lambda p, n: L.haar(p, (s, .2, -.6), farbe, 3), .9)
def torques(f): t = np.linspace(.28, 2 * np.pi - .28, 40); b = np.stack([np.sin(t) * .074, -.012 - np.cos(t) * .078, 1.475 - .018 * np.cos(t)], 1); f.teil('torques', T.schlauch(b, .0065, 8), T.schlauch(T.lin(b, 12), .007, 4), lambda p, n: L.ueber(L.bronze(p, 2, .05, 1.1), L.bronze(p, 2, .05, 1.1), 0 * p[:, 0]), gew=lambda P: T._rumpf(f, P), dichte=.7)
@kit('A6_adlig', 'lang')
def _(f): tunika(f, .60, .85, tief=600, toenen=True); T.hose(f, (.38, .12, .08), (.55, .45, .22)); haut(f, .5, bart=.8, haar=ROTB, bein=False, arm=.27); T.kettenhemd(f, .70, .50, tief=780); T.guertel(f, breit=.05, platten=10, ab=.026); T.helm_haube(f, 'eisen', spitz=.85, top=1.80, knauf=.035, nackenschutz=.045, stirnband=True); T.busch(f, T.bahn_kamm(f, 1.80, .035, 1.2, 2.3), .10, .016, (.60, .55, .48)); schnurrbart(f, ROTB); torques(f); T.schuhe(f, 'bund', .12, (.28, .17, .10)); T.scheide(f, lang=.74, breit=.056, gurt=False); T.umhang(f, toenen=1, lang=.62); T.schild(f, .64, 1.18, 'oval', zyl=.01, spina=True, buckel='oval', rand='bronze', mal=m_spirale, vor=.05, oben=.05); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .74, .054, 'lang', knauf='bronze', griffarbe=(.62, .52, .34))
@kit('A6_falx', 'zweihand', 'schwert', 'leer')
def _(f): tunika(f, .64, 1.6, farbe=(.60, .52, .38), toenen=True); T.hose(f, (.36, .30, .21), None, wickel=True); haut(f, .5, bart=1., haar=BRAUN, bein=False, arm=.42); T.guertel(f, breit=.07, schnalle='eisen'); T.haarschopf(f, BRAUN, .05, voll=.018, strubbel=1.6); filz(f); T.schuhe(f, 'bund', .11); T.umhang(f, (.45, .36, .25), 0, .70, pelz=True); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .82, .052, 'falx', griff=.34, krumm=.34, parier=False, knauf=None, griffarbe=(.40, .27, .16))
def filz(f): 
    T._k(f, 'filz', T.kalotte(f, 1.700, .135, .8, .020, 48, 18), T.kalotte(f, 1.700, .135, .8, .020, 14, 6), lambda p, n: L.stoff(p, (.50, .42, .30), False, None, 2., 5), 1.)
@kit('A6_plaenkler', 'wurf', 'speer')
def _(f): tunika(f, .68, .45, toenen=True); T.hose(f, (.34, .30, .22), (.45, .20, .12)); haut(f, .5, bart=.6, haar=ROTB, bein=False); T.guertel(f, breit=.035); T.haarschopf(f, ROTB, .05, strubbel=2.); schnurrbart(f, ROTB); T.schuhe(f, 'bund', .10); T.schild(f, .60, .60, 'rund', buckel='rund', mal=m_wirbel(7), vor=.045); T.speer(f, 1.6, spitze=.22, breit=.036, r=.0095, schuh=False)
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
@kit('A7_toxotes', 'bogen', 'bogen', 'schild')
def _(f): tunika(f, .60, .30, toenen=True, borte=(.80, .74, .60)); haut(f, .60, ton='oliv', bart=.4, haar=DUNK, arm=.20); T.guertel(f, breit=.035); T.haarschopf(f, DUNK, .02, voll=.018, strubbel=2.2); T.ring_rand(f, lambda t: 1.712 + 0 * t, .022, .007, lambda p, n: L.stoff(p, (.70, .64, .50), False), 'stirnband'); T.schuhe(f, 'stiefel', .20, (.34, .22, .13)); T.armreif(f, 'Left'); T.koecher(f); T.bogen(f, 1.18, 'komposit')
# ===== Afrika =====
@kit('A8_nubisch', 'bogen', 'bogen', 'schild', rasse='af')
def _(f): schurz(f, .62, (.80, .76, .66)); T.guertel(f, breit=.05, farbe=(.42, .16, .10), schnalle=None); T.haarschopf(f, DUNK, .0, voll=.020, strubbel=.6); T.ring_rand(f, lambda t: 1.71 + 0 * t, .022, .006, lambda p, n: L.leder(p, (.62, .30, .12), 3), 'stirnband'); feder1(f); T.schuhe(f, 'caligae', .10, (.36, .24, .14)); T.armreif(f, 'Left', metall=True); T.koecher(f, farbe=(.45, .28, .15)); T.bogen(f, 1.4, 'einfach')
def feder1(f): T.feder(f, (.055, T.KY - .02, 1.735), .22, .016, .12, lambda p, n: T.federmal(p, (.82, .78, .70)), name='feder0')
def schurz(f, saum, farbe, ton='dunkel', haar=DUNK):
    """Oberkoerper frei, Wickelrock"""
    h, l = f.gewand(saum=saum, armlang=.5, tief=900, hals=1.055, guertel=1.03); f.SK = None; f.teil('rock', h, l, lambda p, n: L.stoff(p, farbe, True, saum), gew=f.rockgew, dichte=.75); f.ton = ton
    f.haut([('kopf', lambda P, W_: (P[:, 2] > 1.47) & (np.abs(P[:, 0]) < .125) & (P[:, 2] < 1.735), 1250, 1.6), ('rumpf', lambda P, W_: (P[:, 2] > 1.0) & (P[:, 2] < 1.50) & (np.abs(P[:, 0]) < .26), 900, .85), ('armR', lambda P, W_: (P[:, 0] < -.235) & (P[:, 2] > .8), 850, .95), ('armL', lambda P, W_: (P[:, 0] > .235) & (P[:, 2] > .8), 800, .9), ('bein', lambda P, W_: (P[:, 2] < saum + .045) & (P[:, 2] > .09) & (np.abs(P[:, 0]) < .4), 480, .8)], ton=ton, bart=.2, haarf=haar)
@kit('A8_aksum', 'speer', 'speer', rasse='af')
def _(f): tunika(f, .52, .40, farbe=(.84, .81, .73), toenen=False, borte=(.62, .16, .10)); haut(f, .52, ton='dunkel', bart=.45, haar=DUNK, arm=.21); T.guertel(f, breit=.06, farbe=(.50, .14, .09), schnalle=None); T.haarschopf(f, DUNK, .0, voll=.016, strubbel=.6); T.umhang(f, toenen=1, lang=.70); T.schuhe(f, 'caligae', .10); T.schild(f, .72, .72, 'rund', woelb=.07, buckel='bronze', grund=(.40, .25, .14), toenen=0, mal=m_stern(4, G), vor=.045); T.speer(f, 2.2, spitze=.32, breit=.05)
# ===== Fruehmittelalter =====
@kit('M1_heerbann', 'speer', 'speer')
def _(f): tunika(f, .62, 1.75, toenen=True, borte=(.68, .58, .36)); T.hose(f, (.40, .34, .24), None, wickel=True); haut(f, .5, bart=.9, haar=BLOND, bein=False, arm=.44); T.guertel(f, breit=.035); T.helm_haube(f, 'eisen', spitz=.80, top=1.815, knauf=0, wangen=False, nasal=True, nackenschutz=0, naht=4); T.schuhe(f, 'bund', .10); T.schild(f, .86, .86, 'rund', buckel='rund', mal=m_vier(W), vor=.045); T.speer(f, 2.4)
@kit('M1_huskarl', 'lang')
def _(f): tunika(f, .58, 1.75, tief=560, toenen=True); T.hose(f, (.30, .25, .18), None, wickel=True); haut(f, .5, bart=1., haar=ROTB, bein=False, arm=.44); T.kettenhemd(f, .62, 1.05, tief=900, schulter=False); T.guertel(f, ab=.026, breit=.04); T.maschenhaube(f); T.helm_haube(f, 'eisen', spitz=.80, top=1.82, knauf=0, wangen=False, nasal=True, nackenschutz=0, naht=4, spange=True, off=.024); T.schuhe(f, 'bund', .11); T.scheide(f, lang=.74, breit=.058, beschlag='eisen', gurt=False); T.schild(f, .88, .88, 'rund', buckel='rund', mal=m_wirbel(7, W, 1.6), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .76, .056, 'spatha', knauf='eisen', parier=.05)
@kit('M1_bogen', 'bogen', 'bogen', 'schild')
def _(f): tunika(f, .62, 1.6, farbe=(.58, .52, .40), toenen=True); T.hose(f, (.36, .30, .20), None, wickel=True); haut(f, .5, bart=.6, haar=BRAUN, bein=False, arm=.42); T.guertel(f, breit=.035); T.haarschopf(f, BRAUN, .035); filz(f); T.schuhe(f, 'bund', .10); T.koecher(f, 'huefte'); T.bogen(f, 1.65, 'einfach')
@kit('M1_panzerreiter', 'r_lanze', 'speer')
def _(f): tunika(f, .60, 1.75, tief=560, toenen=True); T.hose(f, (.42, .16, .10), None, wickel=True); haut(f, .5, bart=.8, haar=BRAUN, bein=False, arm=.44); T.schuppenpanzer(f, .70, .60, 'eisen'); T.guertel(f, ab=.028, breit=.045); T.helm_haube(f, 'eisen', spitz=.75, top=1.83, knauf=.02, wangen=True, nackenschutz=0, naht=4, spange=True, stirnband=True); T.schuhe(f, 'bund', .12); T.umhang(f, toenen=1, lang=.60); T.scheide(f, lang=.74, breit=.058, gurt=False); T.schild(f, .82, .82, 'rund', woelb=.04, buckel='rund', rand='eisen', mal=m_stern(6, G), vor=.045); T.speer(f, 2.8)
@kit('M3_skutatos', 'speer', 'speer')
def _(f): tunika(f, .58, 1.70, toenen=True, tief=800, borte=(.72, .56, .24)); T.hose(f, (.40, .34, .26)); haut(f, .5, ton='oliv', bart=.95, haar=DUNK, bein=False, arm=.43); T.linothorax(f, farbe=(.50, .42, .30), saum=.80, rand=(.45, .10, .07)); T.guertel(f, ab=.024); T.helm_haube(f, 'eisen', spitz=.72, top=1.84, knauf=.02, wangen=True, nackenschutz=.02, naht=6, stirnband=True); T.schuhe(f, 'stiefel', .30, (.22, .15, .10)); T.schild(f, .92, .92, 'rund', woelb=.04, buckel='rund', rand='eisen', mal=m_byz, vor=.045); T.speer(f, 2.6)
@kit('M3_thematen', 'lang')
def _(f): tunika(f, .58, 1.70, toenen=True, tief=560); T.hose(f, (.34, .28, .22)); haut(f, .5, ton='oliv', bart=.95, haar=DUNK, bein=False, arm=.43); T.schuppenpanzer(f, .74, .55, 'eisen', b=.030, h=.032); T.guertel(f, ab=.028, breit=.04); T.maschenhaube(f, weit=.04); T.helm_haube(f, 'eisen', spitz=.70, top=1.85, knauf=.02, wangen=False, nackenschutz=0, naht=6, spange=True, off=.024); T.schuhe(f, 'stiefel', .34, (.22, .15, .10)); T.scheide(f, lang=.74, breit=.056, gurt=False); T.schild(f, .86, .86, 'rund', woelb=.04, buckel='rund', rand='eisen', mal=m_byz, vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .76, .054, 'spatha', knauf='bronze', parier=.05)
@kit('M3_toxotes', 'bogen', 'bogen', 'schild')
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
@kit('M2_langbogen', 'bogen', 'bogen', 'schild')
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
@kit('O1_jp_speer', 'stange', 'speer', 'leer', 'as')
def _(f): japan(f); T.speer(f, 2.6, spitze=.30, breit=.032)
@kit('O1_jp_tachi', 'zweihand', 'schwert', 'leer', 'as')
def _(f): japan(f); T.scheide(f, seite=1, lang=.74, breit=.040, farbe=(.10, .08, .08), gurt=False, neig=.35); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .72, .034, 'tachi', griff=.20, krumm=.09, knauf='bronze', parier=.036, griffarbe=(.72, .66, .55))
@kit('O1_jp_bogen', 'bogen', 'bogen', 'schild', 'as')
def _(f): japan(f); T.koecher(f); T.bogen(f, 2.1, 'einfach', (.16, .10, .08))
@kit('O1_jp_reiter', 'r_bogen', 'bogen', 'schild', 'as')
def _(f): japan(f); T.koecher(f); T.bogen(f, 2.1, 'einfach', (.16, .10, .08))
# ===== Orient, Steppe, Westafrika, Indien, spaetes Mittelalter (22.12.) =====
def wulst(f, name, mal, z=1.692, hoehe=.095, off=.030, bauch=1.10, zu=.0, d=1.):
    """geschlossener Wulst um den Kopf (Turban, Pelzrand): unten eng, in der Mitte bauchig, oben flach geschlossen"""
    q_ = [0, .12, .35, .60, .80, .92, 1.]; r_ = [.90, 1.03, bauch, 1.04, .80, .48, zu]; h_ = [0, .06, .34, .70, .93, 1., 1.]
    form = lambda q: (np.interp(q, q_, r_), np.interp(q, q_, h_)); hz = lambda t: .012 * np.cos(t)
    T._k(f, name, T.kalotte(f, z, hoehe, off=off, seg=72, ringe=30, form=form, zf=hz), T.kalotte(f, z, hoehe, off=off, seg=18, ringe=8, form=form, zf=hz), mal, d)
def turban(f, farbe=(.80, .76, .66), toenen=0, spitz=None):
    """gewickelter Turban; spitz: Helmkegel darin"""
    def mal(p, n):
        m = L.stoff(p, farbe, toenen, None, 1.6, 5); th = np.arctan2(p[:, 0], -(p[:, 1] - T.KY)); w = (p[:, 2] - 1.69) / .024 - 1.5 * np.abs(np.sin(th * .5 + .25)) + .35 * np.sin(th * 2 + 1) + .3 * L.fbm(p, 14, 2, 4); u = w % 1
        falte = np.sqrt(np.clip(1 - (2 * u - 1) ** 2, 0, 1)); m['h'] = m['h'] + .0065 * falte; m['c'] = m['c'] * (.52 + .52 * falte ** .6)[:, None]; return m
    wulst(f, 'turban', mal)
    if spitz: T._k(f, 'spitze', T.dreher([(.060, .0), (.050, .030), (.028, .062), (.008, .085), (.004, .112), (.001, .114)], 32, (0, T.KY, 1.772)), T.dreher([(.060, 0), (.046, .036), (.008, .085), (.001, .114)], 10, (0, T.KY, 1.772)), lambda p, n: (L.bronze if spitz == 'bronze' else L.eisen)(p, 3), 1.)
def kaftan(f, saum=.42, **k): tunika(f, saum, 1.75, toenen=True, **k)
AR = dict(ton='oliv', haar=DUNK, bein=False, arm=.44)
@kit('M3_ar_speer', 'speer', 'speer')
def _(f): kaftan(f, .46, borte=(.76, .62, .30)); T.hose(f, (.66, .60, .48)); haut(f, .5, bart=.95, **AR); T.guertel(f, breit=.055, farbe=(.45, .12, .09), schnalle=None); turban(f); T.schuhe(f, 'stiefel', .22, (.36, .20, .11)); T.scheide(f, seite=1, lang=.66, breit=.045); T.schild(f, .72, .72, 'rund', woelb=.06, buckel='bronze', rand='leder', mal=m_stern(8, G), vor=.045); T.speer(f, 2.6, spitze=.26)
@kit('M3_ar_schwert', 'lang')
def _(f): kaftan(f, .48, tief=560); T.hose(f, (.60, .54, .42)); haut(f, .5, bart=.95, **AR); T.kettenhemd(f, .68, .95, tief=780, schulter=False); T.guertel(f, ab=.028, breit=.045, platten=10); turban(f, spitz='eisen'); T.schuhe(f, 'stiefel', .26, (.30, .17, .10)); T.scheide(f, seite=1, lang=.70, breit=.046, gurt=False); T.schild(f, .66, .66, 'rund', woelb=.07, buckel='bronze', rand='bronze', mal=m_halbmond, vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .74, .046, 'saebel', krumm=.12, knauf='bronze', parier=.045)
def m_halbmond(X, Y, x, y): r = np.hypot(X, Y); yield G, linie(r - .82, .03); yield G, ss(.02, -.02, np.hypot(X, Y + .02) - .56) * (1 - ss(.02, -.02, np.hypot(X, Y - .18) - .46))
@kit('M3_ar_bogen', 'bogen', 'bogen', 'schild')
def _(f): kaftan(f, .50, borte=(.76, .62, .30)); T.hose(f, (.60, .54, .42)); haut(f, .5, bart=.8, **AR); T.guertel(f, breit=.05, farbe=(.24, .14, .09)); turban(f, (.74, .66, .50)); T.schuhe(f, 'stiefel', .22, (.36, .20, .11)); T.koecher(f, 'huefte', (.46, .16, .10)); T.armreif(f, 'Left'); T.bogen(f, 1.2, 'komposit', (.44, .20, .11))
@kit('M3_ar_reiter', 'r_lanze', 'speer')
def _(f): kaftan(f, .50, tief=560); T.hose(f, (.60, .54, .42)); haut(f, .5, bart=.9, **AR); T.schuppenpanzer(f, .74, .62, 'eisen', b=.026, h=.030, streifen=(.60, .45, .18)); T.guertel(f, ab=.028, breit=.045, platten=10); T.maschenhaube(f, weit=.03); T.helm_haube(f, 'eisen', spitz=.62, top=1.88, knauf=.03, wangen=False, nasal=True, nackenschutz=0, naht=0, stirnband=True, off=.024); T.schuhe(f, 'stiefel', .30, (.30, .17, .10)); T.scheide(f, seite=1, lang=.70, breit=.046, gurt=False); T.umhang(f, toenen=1, lang=.70); T.schild(f, .60, .60, 'rund', woelb=.06, buckel='bronze', rand='bronze', mal=m_halbmond, vor=.045); T.speer(f, 3.0, spitze=.22)
STP = dict(ton='ost', haar=DUNK, bein=False, arm=.44)
def fellmuetze(f, farbe=(.24, .17, .11), spitze=(.42, .10, .08)):
    T._k(f, 'muetze', T.kalotte(f, 1.715, .150, 1.15, .012, 40, 14), T.kalotte(f, 1.715, .150, 1.15, .012, 12, 5), lambda p, n: L.stoff(p, spitze, True, None, 1.5, 5), 1.)
    def fell(p, n): m = L.haar(p, (.2, 0, 1), farbe, 4); m['h'] = m['h'] * 1.8 + .004 * L.fbm(p, 45, 3, 2); return m
    wulst(f, 'pelzrand', fell, z=1.672, hoehe=.082, off=.017, bauch=1.03, zu=.70); wulst(f, 'pelzohr', fell, z=1.640, hoehe=.060, off=.010, bauch=1.02, zu=.80)
@kit('M3_st_bogen', 'r_bogen', 'bogen', 'schild', 'as')
def _(f): kaftan(f, .46, borte=(.70, .56, .28)); T.hose(f, (.34, .28, .21)); haut(f, .5, bart=.35, **STP); T.guertel(f, breit=.045, platten=8); fellmuetze(f); T.schuhe(f, 'stiefel', .32, (.27, .18, .12)); T.koecher(f, 'huefte', (.42, .26, .14)); T.scheide(f, seite=1, lang=.68, breit=.042, gurt=False); T.armreif(f, 'Left'); T.bogen(f, 1.25, 'komposit', (.44, .26, .14))
@kit('M3_st_lanze', 'r_lanze', 'speer', rasse='as')
def _(f): kaftan(f, .50, tief=560); T.hose(f, (.34, .28, .21)); haut(f, .5, bart=.4, **STP); T.schuppenpanzer(f, .62, .60, 'eisen', farbe=(.30, .17, .10), b=.034, h=.042); T.guertel(f, ab=.028, breit=.045, platten=8); T.helm_haube(f, 'eisen', spitz=.68, top=1.86, knauf=.03, wangen=False, nackenschutz=0, naht=6, stirnband=True, off=.022); T.quaste(f, 1.885, (.16, .11, .08), .14); g = lambda nu, nv: T.schale(f, lambda u, v: .8 + u * (2 * np.pi - 1.6), lambda u, v: 1.685 - .150 * v, lambda u, v: .022 + .040 * v, .005, nu, nv); T._k(f, 'nackentuch', g(60, 16), g(16, 5), lambda p, n: T.schupp(np.arctan2(p[:, 0], -p[:, 1] - .045) * .11, p[:, 2], p, .030, .036, 'eisen', (.30, .17, .10), 5), 1.); T.schuhe(f, 'stiefel', .32, (.27, .18, .12)); T.scheide(f, seite=1, lang=.70, breit=.044, gurt=False); T.schild(f, .58, .58, 'rund', woelb=.04, buckel='rund', rand='leder', mal=m_stern(4, G), vor=.045); T.speer(f, 3.0, spitze=.22)
@kit('M3_st_speer', 'speer', 'speer', rasse='as')
def _(f): kaftan(f, .50, borte=(.70, .56, .28)); T.hose(f, (.34, .28, .21)); haut(f, .5, bart=.35, **STP); T.guertel(f, breit=.045, platten=8); fellmuetze(f); T.schuhe(f, 'stiefel', .30, (.27, .18, .12)); T.schild(f, .64, .64, 'rund', woelb=.04, buckel='rund', mal=m_wirbel(7, G), vor=.045); T.speer(f, 2.5)
AFR = dict(ton='dunkel', haar=DUNK)
@kit('M4_af_speer', 'speer', 'speer', rasse='af')
def _(f): tunika(f, .42, .80, toenen=True, borte=(.82, .74, .54)); haut(f, .42, bart=.2, arm=.26, **AFR); T.guertel(f, breit=.05, farbe=(.62, .40, .14), schnalle=None); T.haarschopf(f, DUNK, strubbel=.5, voll=.014); T.ring_rand(f, lambda t: 1.712 + 0 * t, .020, .010, lambda p, n: L.stoff(p, (.80, .70, .46), False), 'stirnband'); T.schuhe(f, 'caligae', .10, (.42, .27, .15)); T.schild(f, .62, 1.05, 'sechseck', zyl=.02, buckel=None, grund=(.52, .34, .19), toenen=0, mal=m_afrika, vor=.045, oben=.03); T.speer(f, 2.2, spitze=.34, breit=.055)
def m_afrika(X, Y, x, y): yield (.84, .76, .58), linie(X, .05); yield (.84, .76, .58), linie(np.abs(((np.abs(X) + Y * 1.4) * 2) % 1 - .5) - .25, .10) * (np.abs(X) > .3) * (np.abs(Y) < .7); yield S, linie(np.abs(Y) - .78, .03)
@kit('M4_af_schwert', 'lang', rasse='af')
def _(f): tunika(f, .48, .80, tief=600, toenen=True); haut(f, .48, bart=.3, arm=.26, **AFR); T.kettenhemd(f, .74, .50, tief=760); T.guertel(f, ab=.028, breit=.06, farbe=(.62, .40, .14), schnalle='bronze'); turban(f, (.82, .78, .68)); T.schuhe(f, 'caligae', .11, (.42, .27, .15)); T.scheide(f, seite=1, lang=.68, breit=.05, farbe=(.50, .20, .12), gurt=False); T.schild(f, .74, .74, 'rund', woelb=.05, buckel='bronze', grund=(.70, .56, .36), toenen=0, mal=m_stern(6, (.42, .20, .10)), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .72, .050, 'spatha', knauf='bronze', parier=.05)
@kit('M4_af_bogen', 'bogen', 'bogen', 'schild', rasse='af')
def _(f): schurz(f, .56, (.66, .62, .54)); T.guertel(f, breit=.05, farbe=(.62, .40, .14), schnalle=None); T.haarschopf(f, DUNK, strubbel=.5, voll=.014); T.schuhe(f, 'caligae', .10, (.42, .27, .15)); T.koecher(f, farbe=(.55, .34, .17)); T.armreif(f, 'Left', metall=True); T.bogen(f, 1.45, 'einfach')
@kit('M4_af_reiter', 'r_lanze', 'speer', rasse='af')
def _(f): gambeson(f, .50, True, (.62, .57, .47)); T.hose(f, (.70, .64, .52)); haut(f, .5, bart=.3, bein=False, arm=.45, **AFR); T.guertel(f, ab=.024, breit=.06, farbe=(.62, .40, .14)); turban(f, (.82, .78, .68), spitz='bronze'); T.schuhe(f, 'stiefel', .22, (.42, .24, .13)); T.schild(f, .66, .66, 'rund', woelb=.05, buckel='bronze', grund=(.70, .56, .36), toenen=0, mal=m_stern(6, (.42, .20, .10)), vor=.045); T.speer(f, 2.8, spitze=.30, breit=.05)
IND = dict(ton='braun', haar=DUNK)
@kit('S1_in_speer', 'speer', 'speer')
def _(f): schurz(f, .50, (.68, .64, .56), 'braun'); T.guertel(f, breit=.06, farbe=(.60, .30, .10), schnalle=None); turban(f, (.62, .60, .56), 1); T.schuhe(f, 'caligae', .10, (.42, .27, .15)); T.armreif(f, 'Right', metall=True); T.schild(f, .62, .96, 'oval', zyl=.02, buckel='bronze', mal=m_stern(8, G), vor=.045, oben=.03); T.speer(f, 2.5, spitze=.30, breit=.05)
@kit('S1_in_schwert', 'lang')
def _(f): tunika(f, .50, .60, tief=700, toenen=True); haut(f, .50, bart=.7, arm=.25, **IND); T.schuppenpanzer(f, .76, .35, 'bronze', b=.030, h=.032, tief=780); T.guertel(f, ab=.028, breit=.06, farbe=(.60, .30, .10)); T.helm_haube(f, 'bronze', spitz=.78, top=1.84, knauf=.03, wangen=False, nackenschutz=.03, stirnband=True); T.schuhe(f, 'caligae', .11, (.42, .27, .15)); T.scheide(f, seite=1, lang=.66, breit=.054, gurt=False); T.schild(f, .68, .68, 'rund', woelb=.07, buckel='bronze', rand='bronze', mal=m_stern(12, G), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .70, .058, 'dao', krumm=.0, knauf='bronze', parier=.045)
@kit('S1_in_bogen', 'bogen', 'bogen', 'schild')
def _(f): schurz(f, .52, (.68, .64, .56), 'braun'); T.guertel(f, breit=.06, farbe=(.60, .30, .10), schnalle=None); turban(f, (.62, .60, .56), 1); T.schuhe(f, 'caligae', .10, (.42, .27, .15)); T.armreif(f, 'Left'); T.koecher(f, farbe=(.52, .20, .10)); T.bogen(f, 1.7, 'einfach', (.50, .34, .17))
@kit('S1_in_reiter', 'r_lanze', 'speer')
def _(f): kaftan(f, .50, tief=600); T.hose(f, (.72, .68, .58)); haut(f, .5, bart=.8, bein=False, arm=.44, **IND); T.schuppenpanzer(f, .74, .50, 'bronze', b=.028, h=.030); T.guertel(f, ab=.028, breit=.05, farbe=(.60, .30, .10)); turban(f, (.62, .60, .56), 1, spitz='bronze'); T.schuhe(f, 'stiefel', .22, (.40, .22, .12)); T.schild(f, .58, .58, 'rund', woelb=.06, buckel='bronze', rand='bronze', mal=m_stern(12, G), vor=.045); T.speer(f, 2.9, spitze=.26)
def brustplatte(f, tief=420):
    """Plattenbrust des 15. Jh."""
    P, F = f.hP + T.N.normalen(f.hP, f.hF) * .030, T.N.tri(f.hF); V, G_ = T.N.voxel(P, F, .011); V = T.N.glatt(V, G_, 30); V = V + np.stack([0 * V[:, 0], -.028 * np.exp(-((V[:, 2] - 1.20) / .13) ** 2 - (V[:, 0] / .13) ** 2) * (V[:, 1] < 0), 0 * V[:, 0]], 1); fz = np.minimum(np.minimum(V[:, 2] - 1.035, .182 - np.abs(V[:, 0]) - .040 * ss(1.42, 1.30, V[:, 2]) * ss(1.20, 1.30, V[:, 2])), 1.445 + .28 * np.abs(V[:, 0]) - V[:, 2]); a, b = T.N.groesstes(*T.N.schneide(V, G_, fz)); lo = T.N.dezimiere(a, b, tief)
    def mal(p, n): m = L.eisen(p, 3, .08, 1.12); e = np.abs(p[:, 2] - 1.05); m['h'] += .003 * np.exp(-(e / .006) ** 2) + .0025 * np.exp(-((np.abs(p[:, 0]) - .02 - .5 * np.clip(1.40 - p[:, 2], 0, .4)) / .005) ** 2) * (p[:, 1] < 0); return m
    f.SK = T.N.Strahl(a, b); f.teil('panzer', f.kante((a, b), .005, .015), f.kante(lo, .005, .015), mal, gew=lambda P: T._rumpf(f, P), dichte=1.)
@kit('M2_pike', 'pike', 'speer', 'leer')
def _(f): tunika(f, .60, 1.75, toenen=True, tief=800); T.hose(f, (.34, .28, .22)); haut(f, .5, bart=.5, haar=BRAUN, bein=False, arm=.44); brustplatte(f); T.guertel(f, ab=.020); T.haarschopf(f, BRAUN, .03); eisenhut(f); T.schuhe(f, 'bund', .11); T.scheide(f, seite=1, lang=.50, breit=.046, gurt=False); T.speer(f, 5.2, .30, spitze=.24, breit=.036, r=.0165)
@kit('M2_hellebarde', 'stange', 'speer', 'leer')
def _(f): tunika(f, .60, 1.75, toenen=True, tief=800); T.hose(f, (.50, .44, .34)); haut(f, .5, bart=.7, haar=ROTB, bein=False, arm=.44); brustplatte(f); T.guertel(f, ab=.020); T.haarschopf(f, ROTB, .04); T.helm_haube(f, 'eisen', spitz=.95, top=1.80, knauf=0, wangen=False, nackenschutz=.05, off=.020); T.schuhe(f, 'bund', .11); T.speer(f, 2.2, .42, spitze=.34, breit=.030); hellebarde(f, 2.2)
def hellebarde(f, lang):
    ax = T.WAFFE; b = f.Gr[0] + ax * (lang * .58 - .34); t, q, _ = T.N.rahmen(ax); t = T.norm(np.array([0, 0, -1.]) - ax * (np.array([0, 0, -1.]) @ ax)); no = np.cross(ax, t)
    def bl(pts, d): P = np.array([b + ax * u + t * v for u, v in pts]); m = len(P); i = np.arange(m); c = P.mean(0); A_ = np.r_[P + no * .001, [c + no * d]]; B_ = np.r_[P - no * .001, [c - no * d]]; F = np.r_[np.stack([i, np.roll(i, -1), i * 0 + m, i * 0 + m], 1), np.stack([np.roll(i, -1), i, i * 0 + m, i * 0 + m], 1) + m + 1, np.stack([np.roll(i, -1), i, i + m + 1, np.roll(i, -1) + m + 1], 1)]; return np.r_[A_, B_], F
    blatt = [(.02, .015), (-.05, .09), (-.07, .20), (.05, .215), (.17, .20), (.15, .09), (.09, .015)]; haken = [(.03, -.015), (.02, -.08), (-.05, -.15), (.06, -.10), (.09, -.015)]
    for n, pts in (('blatt', blatt), ('haken', haken)): h = bl(pts, .008); v = h[0][T.N.tri(h[1])]; h = h if np.einsum('ij,ij->', v[:, 0], np.cross(v[:, 1], v[:, 2])) > np.einsum('ij,ij->', np.broadcast_to(b, v[:, 0].shape), np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0])) else (h[0], h[1][:, ::-1]); T._w(f, 'hb_' + n, h, h, lambda p, n: L.eisen(p, 3, .15, 1.1), 1.)
# ===== Frühe Neuzeit und Napoleon (22.12.) =====
def rock(f, saum=.58, aufschlag=(.70, .16, .12), kreuz=False, knopf=True, tief=900, weit=.018, borte=None):
    """Uniformrock in Volksfarbe: Aufschläge, Knopfreihe, auf Wunsch weißes Kreuzbandelier (gemalt mit Relief)"""
    h, l = f.gewand(saum=saum, armlang=1.80, weit=weit, falten=.55, tief=tief, rockw=(.225, .19))
    def mal(p, n):
        m = L.stoff(p, (.62, .60, .56), True, saum); x, y, z = p[:, 0], p[:, 1], p[:, 2]; v = y < T.KY; rumpf = np.abs(x) < .23; arm = np.abs(x) > .235
        a = np.zeros(len(p)); a = np.maximum(a, ss(1.462, 1.470, z) * rumpf); a = np.maximum(a, arm * ss(.035, .025, np.minimum(np.linalg.norm(p - f.Gr[0], axis=1), np.linalg.norm(p - f.Gl[0], axis=1) if hasattr(f, 'Gl') else 9) - .13))
        a = np.maximum(a, linie(np.abs(x) - .0, .034, .003) * v * (z > 1.06) * (z < 1.46) * (1 if knopf else 0) * .0)
        m['c'] = L.mix(m['c'], A(*aufschlag) * (.8 + .3 * vn(p, 50))[:, None], a); m['k'] = np.where(a > .5, 0, m['k'])
        if knopf:
            q = np.hypot(np.abs(x) - .012, ((z + .02) % .048) - .024) * 1.; b = ss(.0085, .0065, q) * v * (z > 1.05) * (z < 1.45); mm = L.bronze(p, 4)
            m['c'] = L.mix(m['c'], mm['c'], b); m['m'] = m['m'] * (1 - b) + b; m['r'] = m['r'] * (1 - b) + .4 * b; m['h'] += .004 * b; m['k'] = np.where(b > .5, 0, m['k']); m['h'] -= .003 * linie(x - .024, .002, .002) * v * (z < 1.45)
        if kreuz:
            d = np.minimum(np.abs(x * .82 - (z - 1.24) * .57), np.abs(x * .82 + (z - 1.24) * .57)); b = ss(.027, .023, d) * rumpf * (z > .99) * (z < 1.475); m['c'] = L.mix(m['c'], A(.84, .82, .75) * (.88 + .16 * vn(p, 40))[:, None], b); m['h'] += .005 * b; m['k'] = np.where(b > .5, 0, m['k']); m['r'] = m['r'] * (1 - b) + .7 * b
        return m
    f.teil('rock', h, l, mal, gew=f.rockgew, dichte=.8)
def drehteil(f, name, pr, mal, oval=1.10, z=0., d=1.2, seg=(48, 14), y=.004):
    def g(n, r): P, F = T.dreher(T.lin(pr, r) if r > 8 else pr, n, (0, 0, 0)); return P * [1, oval, 1] + [0, T.KY - y, z], F
    T._k(f, name, g(seg[0], 30), g(seg[1], 0), mal, d)
def filzhut(f, farbe=(.13, .105, .085), feder=(.62, .12, .09)):
    pr = [(.196, 1.706), (.150, 1.700), (.104, 1.706), (.101, 1.735), (.096, 1.790), (.084, 1.822), (.046, 1.834), (.001, 1.836)]
    def mal(p, n):
        m = L.stoff(p, farbe, False); b = linie(p[:, 2] - 1.722, .012, .002) * (np.hypot(p[:, 0], p[:, 1] - T.KY) < .125); m['c'] = L.mix(m['c'], A(.40, .30, .16), b * .9); return m
    pr2 = lambda P: P
    def g(n, r): P, F = T.dreher(T.lin(pr, r) if r > 8 else pr, n, (0, 0, 0)); a = np.arctan2(P[:, 0], P[:, 1] + 1e-6); w = ss(.11, .19, np.hypot(P[:, 0], P[:, 1])); P[:, 2] += w * (.040 * np.sin(a - .7) ** 2 * (P[:, 0] > 0) - .012 * np.cos(a * 2)); return P * [1, 1.08, 1] + [0, T.KY - .002, 0], F
    T._k(f, 'hut', g(56, 30), g(16, 0), mal, 1.2)
    if feder: T.feder(f, (.085, T.KY + .03, 1.745), .16, .045, .9, lambda p, n: T.federmal(p, feder), name='hutfeder')
def tschako(f, busch=(.72, .10, .08)):
    pr = [(.101, 1.672), (.1035, 1.700), (.104, 1.765), (.110, 1.822), (.111, 1.834), (.100, 1.836), (.001, 1.832)]
    def mal(p, n):
        m = L.leder(p, (.055, .050, .048), 3); z = p[:, 2]; b = np.maximum(ss(1.814, 1.818, z) * ss(1.838, 1.834, z), linie(z - 1.684, .007, .002)); m['c'] = L.mix(m['c'], A(.80, .76, .66), b); r = np.hypot(p[:, 0], (z - 1.755) * 1.) * (p[:, 1] < T.KY); s = ss(.036, .032, np.where(p[:, 1] < T.KY, np.hypot(p[:, 0], z - 1.755), 9)); mm = L.bronze(p, 3, .2, 1.1); m['c'] = L.mix(m['c'], mm['c'], s); m['m'] = m['m'] * (1 - s) + s; m['h'] += .004 * s; m['r'] = m['r'] * (1 - s) + .38 * s; return m
    drehteil(f, 'tschako', pr, mal)
    g = lambda nu, nv: T.schale(f, lambda u, v: (u - .5) * 2.0, lambda u, v: 1.682 - .026 * v, lambda u, v: .016 + .048 * v * np.sin(np.pi * np.clip(u, .02, .98)) ** .6, .003, nu, nv); T._k(f, 'schirm', g(30, 6), g(8, 2), lambda p, n: L.leder(p, (.045, .040, .038), 5), 1.)
    if busch: T.busch(f, np.stack([np.zeros(8), np.full(8, T.KY - .115), np.linspace(1.82, 1.925, 8)], 1), .030, .024, busch, 'pompon', .7, seg=8)
def baermuetze(f):
    pr = [(.104, 1.668), (.118, 1.72), (.132, 1.82), (.130, 1.92), (.104, 1.985), (.050, 2.008), (.001, 2.012)]
    def mal(p, n): m = L.haar(p, np.stack([0 * p[:, 0], 0 * p[:, 0] - .2, 0 * p[:, 0] - 1], 1), (.060, .048, .040), 5); m['h'] += .010 * fbm(p, 60, 3, 4); s = ss(.050, .044, np.where(p[:, 1] < T.KY, np.hypot(p[:, 0], (p[:, 2] - 1.735) * .9), 9)); b = L.bronze(p, 3, .2, 1.1); m['c'] = L.mix(m['c'], b['c'], s); m['m'] = m['m'] * (1 - s) + s; m['h'] = m['h'] * (1 - s); return m
    drehteil(f, 'baer', pr, mal, 1.08)
def tornister(f):
    o = np.array([0, .175, 1.27]); a = A(.155, .055, .125)
    def g(n):
        u = np.linspace(-1, 1, n); X, Y, Z = np.meshgrid(u, u, u, indexing='ij'); q = np.stack([X, Y, Z], -1).reshape(-1, 3); m = np.abs(q).max(1) > .999; q = q[m]; import scipy.spatial as sp; r = np.linalg.norm(q, axis=1, keepdims=True); P = np.sign(q) * np.abs(q) ** 1. * a; P = P * (1 - .08 * (np.abs(q).min(1, keepdims=True)) - .05 * (np.sort(np.abs(q), 1)[:, 1:2])); H = sp.ConvexHull(P); F = H.simplices; v = P[F]; nn = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); F = np.where((np.einsum('ij,ij->i', nn, v.mean(1)) < 0)[:, None], F[:, ::-1], F); return P + o, F
    def mal(p, n): m = L.leder(p, (.40, .27, .16), 4); m['h'] += .004 * fbm(p, 50, 3, 2); b = linie(np.abs(p[:, 0]) - .085, .011, .002); m['c'] = L.mix(m['c'], A(.80, .77, .70), b); m['h'] += .004 * b; return m
    f.teil('tornister', g(7), g(2), mal, gew=f.starr('Spine1') if 'Spine1' in f.bones else None, dichte=.8)
    f.teil('mantel', T.schlauch(np.stack([np.linspace(-.175, .175, 12), np.full(12, .172), np.full(12, 1.425)], 1), .047, 12), T.schlauch(np.stack([np.linspace(-.175, .175, 3), np.full(3, .172), np.full(3, 1.425)], 1), .05, 5), lambda p, n: L.stoff(p, (.42, .40, .36), False), gew=f.starr('Spine1'), dichte=.7)
def muskete(f, bajonett=False, lang=1.):
    """Lage wie die Armbrust (gleiche Bewegungen: anlegen, laden, tragen); Schaft, Lauf, Schloss, auf Wunsch Tüllenbajonett"""
    q = np.array([-.86, .48, .16]); ax = T.norm(np.cross(np.array([-.12, -.49, .86]), q)); ax = ax if ax @ T.WAFFE > 0 else -ax; up = T.norm(np.array([-.12, -.49, .86])); m = f.Gr[0] + ax * .10; h = lambda p, n: L.holz(p, ax, (.34, .20, .11), 3); e = lambda p, n: L.eisen(p, 4, .12, 1.05)
    s = np.array([m - ax * .46 - up * .055, m - ax * .26 - up * .035, m - ax * .06, m + ax * .30, m + ax * .74 * lang]); r = lambda n: np.interp(np.linspace(0, 1, n), [0, .16, .36, .6, 1], [.036, .030, .020, .018, .015])
    T._w(f, 'schaft', T.schlauch(T.lin(s, 26), r(26), 8), T.schlauch(s, np.array([.036, .030, .021, .018, .015]), 4), h, .8)
    l = lambda n: T.lin(np.array([m - ax * .02 + up * .020, m + ax * .92 * lang + up * .020]), n); T._w(f, 'lauf', T.schlauch(l(8), .0105, 8), T.schlauch(l(2), .012, 4), e, .8)
    T._w(f, 'schloss', T.schlauch(np.array([m - ax * .05 + up * .012, m + ax * .0 + up * .034, m + ax * .045 + up * .030]), .012, 6), T.schlauch(np.array([m - ax * .05 + up * .012, m + ax * .045 + up * .034]), .013, 3), e, .5)
    if bajonett: b = lambda n: T.lin(np.array([m + ax * .86 * lang + up * .032, m + ax * .96 * lang + up * .040, m + ax * 1.36 * lang + up * .040]), n); R = lambda n: np.interp(np.linspace(0, 1, n), [0, .2, .3, 1], [.008, .008, .011, .002]); T._w(f, 'bajonett', T.schlauch(b(10), R(10), 6), T.schlauch(b(3), R(3), 3), lambda p, n: L.eisen(p, 5, .05, 1.2), .7)
def bandelier(f): 
    def mal(p, n): m = L.leder(p, (.30, .19, .11), 5); return m
    for k in range(9):
        t = k / 8; x = .135 - .27 * t; z = 1.40 - .30 * t; o = np.array([x, 0, z]); y = -(.150 + .035 * np.sin(np.pi * t)); pr = [(.001, .0), (.011, -.004), (.013, -.03), (.012, -.062), (.001, -.068)]; f.teil('pulver%d' % k, T.dreher(pr, 10, np.array([x, y, z])), T.dreher(pr[1:4], 4, np.array([x, y, z])), lambda p, n: L.holz(p, np.array([0, 0, 1.]), (.42, .28, .15), 2), gew=lambda P: T._rumpf(f, P), dichte=.6)
@kit('N1_musketier', 'muskete', 'schwert', 'leer')
def _(f): rock(f, .74, (.74, .68, .54), knopf=True, weit=.022); T.hose(f, (.40, .34, .25), weit=.010); haut(f, .5, bart=.9, haar=BRAUN, bein=False, arm=.45); T.guertel(f, ab=.024, breit=.05); T.haarschopf(f, BRAUN, .06); filzhut(f); T.schuhe(f, 'stiefel', .22, (.20, .13, .08)); bandelier(f); T.scheide(f, lang=.72, breit=.030, gurt=False, beschlag='eisen'); muskete(f, lang=1.12)
@kit('N1_reiter', 'r_lanze', 'speer', 'leer')
def _(f): rock(f, .56, (.74, .68, .54), knopf=False, weit=.018); T.hose(f, (.46, .38, .26), weit=.008); haut(f, .5, bart=.85, haar=BRAUN, bein=False, arm=.45); brustplatte(f); T.guertel(f, ab=.034, breit=.075, farbe=(.62, .14, .10), schnalle=None); T.helm_haube(f, 'eisen', spitz=.95, top=1.82, knauf=.012, wangen=True, nackenschutz=.075, naht=4, off=.022); T.schuhe(f, 'stiefel', .42, (.13, .095, .07)); T.scheide(f, lang=.84, breit=.036, gurt=False, beschlag='eisen'); T.speer(f, 2.9, spitze=.17, breit=.030)
@kit('N1_ar_musket', 'muskete', 'schwert', 'leer')
def _(f): kaftan(f, .52, borte=(.76, .62, .30)); T.hose(f, (.60, .54, .42), weit=.010); haut(f, .5, bart=.9, **AR); T.guertel(f, breit=.07, farbe=(.62, .16, .10), schnalle=None); turban(f, (.80, .77, .68)); T.schuhe(f, 'stiefel', .24, (.42, .16, .10)); bandelier(f); muskete(f, lang=1.10)
@kit('N1_as_musket', 'muskete', 'schwert', 'leer', rasse='as')
def _(f): tunika(f, .60, 1.70, toenen=True); T.hose(f, (.30, .26, .24), weit=.010); haut(f, .5, ton='ost', bart=.2, haar=DUNK, bein=False, arm=.44); brustplatte(f); f.teile[-1]['mal'] = lambda p, n: L.leder(p, (.09, .07, .06), 4); T.guertel(f, breit=.05, farbe=(.20, .16, .14), schnalle=None); strohhut(f); T.schuhe(f, 'bund', .11); bandelier(f); muskete(f, lang=1.02)
def napoleon(f, hut): rock(f, .80, (.80, .77, .70), kreuz=True); T.hose(f, (.80, .77, .69), weit=.010); haut(f, .5, bart=.3, haar=BRAUN, bein=False, arm=.45); T.haarschopf(f, BRAUN, .0, voll=.012); hut(f); T.schuhe(f, 'stiefel', .40, (.085, .080, .078)); tornister(f)
@kit('N2_linie', 'muskete', 'schwert', 'leer')
def _(f): napoleon(f, tschako); muskete(f, True)
@kit('N2_grenadier', 'muskete', 'schwert', 'leer')
def _(f): napoleon(f, baermuetze); schnurrbart(f, BRAUN); T.scheide(f, lang=.56, breit=.034, gurt=False, beschlag='bronze'); muskete(f, True)
@kit('N2_reiter', 'r_lanze', 'speer', 'leer')
def _(f): rock(f, .74, (.80, .20, .14), kreuz=False, weit=.014); T.hose(f, (.66, .63, .57), weit=.012); haut(f, .5, bart=.5, haar=BRAUN, bein=False, arm=.45); T.guertel(f, ab=.024, breit=.055, farbe=(.80, .74, .60)); T.haarschopf(f, BRAUN, .0, voll=.012); tschako(f, (.84, .82, .76)); T.schuhe(f, 'stiefel', .44, (.075, .070, .068)); T.scheide(f, lang=.84, breit=.036, gurt=False, beschlag='bronze'); T.speer(f, 2.9, spitze=.20, breit=.030, fahne=(.74, .14, .12))
# ===== Voelker Amerikas (22.12.2026) =====
def m_az(X, Y, x, y): r = np.hypot(X, Y); yield (.78, .60, .20), linie(r - .80, .05); yield (.12, .34, .32), linie(np.abs(np.abs(X) - .30 - .22 * (np.floor(Y * 4) % 2)) , .08) * (r < .74)
def m_ink(X, Y, x, y): yield (.80, .74, .58), ((np.floor(X * 3.2) + np.floor(Y * 3.2)) % 2) * (np.abs(X) < .82) * (np.abs(Y) < .82)
def m_haut(X, Y, x, y): r = np.hypot(X, Y); yield (.52, .16, .10), linie(r - .34, .045); yield (.16, .13, .11), linie(X, .04) * (r < .30); yield (.16, .13, .11), linie(Y, .04) * (r < .30)
AMH = dict(ton='braun', bart=.0, haar=(.045, .038, .034))
def federkranz(f, farben, n=9, hoch=.24, weit=1.25, z=1.735):
    for k in range(n):
        t = (k / (n - 1) - .5) * weit * 2; c = farben[k % len(farben)]
        T.feder(f, (.108 * np.sin(t), T.KY - .118 * np.cos(t) + .06, z), hoch * (1 - .22 * abs(t) / weit), .020, .16 + .10 * abs(t), lambda p, n_, c=c: T.federmal(p, c), name='feder%d' % k)
def baumwolle(f, saum, farbe): gambeson(f, saum, True, farbe); haut(f, saum, arm=.24, **AMH)
def holzwaffe(f, lang=.62, breit=.085):
    """Macuahuitl: Holzblatt mit Klingen aus Obsidian an den Kanten"""
    ax = T.norm(f.d['A_schwert']); q = T.norm(np.cross(ax, FB)); G = f.Gr[0]; a = len(f.teile); T.klinge(f, G, f.d['A_schwert'], FB, lang, breit, 'gladius', griff=.14, knauf='kugel', parier=False)
    def mal(p, n):
        m = L.holz(p, ax, (.36, .23, .12), 3); r = p - G; w = np.minimum(np.abs(r @ q), 1); u = np.abs(r - (r @ ax)[:, None] * ax); d = np.linalg.norm(r - (r @ ax)[:, None] * ax, axis=1); k = ss(breit * .30, breit * .40, d) * ((r @ ax) > .12); z = ss(.2, .5, np.abs(((r @ ax) * 22) % 1 - .5) * 2)
        m['c'] = m['c'] * (1 - k * .93)[:, None] + A(.030, .034, .038) * k[:, None] * (.6 + .5 * z)[:, None]; return m
    for t in f.teile[a:]: t['mal'] = mal
def keule(f, kopf='stern', lang=.58):
    ax = T.norm(f.d['A_schwert']); G = f.Gr[0]; h = lambda p, n: L.holz(p, ax, (.38, .25, .14), 3); P = lambda n: T.lin(np.array([G - ax * .13, G + ax * lang]), n); T._w(f, 'stiel', T.schlauch(P(10), .0135, 8), T.schlauch(P(2), .014, 4), h, .8)
    o = G + ax * (lang - .03); pr = [(.012, -.045), (.040, -.030), (.052, -.004), (.040, .026), (.012, .042), (.001, .046)]; st = lambda p, n: L.bronze(p, 4) if kopf == 'stern' else L.holz(p, ax, (.30, .19, .11), 4)
    T._w(f, 'kopf', T.dreher(pr, 16, o, ax), T.dreher([pr[0], pr[2], pr[5]], 7, o, ax), st, 1.)
@kit('U1_az_schwert', 'schwert', 'schwert', rasse='as')
def _(f): baumwolle(f, .70, (.80, .76, .64)); T.guertel(f, breit=.07, farbe=(.55, .14, .10), schnalle=None); T.haarschopf(f, AMH['haar'], .05, voll=.014); T.ring_rand(f, lambda t: 1.715 + 0 * t, .022, .010, lambda p, n: L.stoff(p, (.60, .17, .10), False), 'stirnband'); federkranz(f, [(.13, .25, .17), (.36, .12, .09), (.13, .25, .17), (.55, .46, .26)], 9, .25); T.schuhe(f, 'caligae', .10, (.40, .28, .16)); T.schild(f, .60, .60, 'rund', woelb=.03, buckel=None, grund=(.42, .14, .09), toenen=0, mal=m_az, rand='leder', vor=.045); holzwaffe(f)
@kit('U1_az_speer', 'speer', 'speer', rasse='as')
def _(f): baumwolle(f, .66, (.76, .71, .58)); T.guertel(f, breit=.06, farbe=(.16, .32, .30), schnalle=None); T.haarschopf(f, AMH['haar'], .05, voll=.014); T.ring_rand(f, lambda t: 1.715 + 0 * t, .022, .009, lambda p, n: L.stoff(p, (.72, .62, .40), False), 'stirnband'); federkranz(f, [(.74, .70, .58), (.16, .32, .30)], 5, .19, .7); T.schuhe(f, 'caligae', .10, (.40, .28, .16)); T.schild(f, .56, .56, 'rund', woelb=.03, buckel=None, grund=(.70, .60, .38), toenen=2, mal=m_stern(6, R), rand='leder', vor=.045); T.speer(f, 2.0, spitze=.34, breit=.058, schuh=False, metall='eisen')
@kit('U1_az_wurf', 'wurf', 'speer', rasse='as')
def _(f): schurz(f, .66, (.80, .74, .60), ton='braun', haar=AMH['haar']); T.guertel(f, breit=.06, farbe=(.55, .15, .10), schnalle=None); T.haarschopf(f, AMH['haar'], .08, voll=.014); T.ring_rand(f, lambda t: 1.712 + 0 * t, .021, .007, lambda p, n: L.leder(p, (.58, .24, .12), 3), 'stirnband'); federkranz(f, [(.74, .70, .60)], 2, .20, .25); T.armreif(f, 'Left', metall=True); T.schuhe(f, 'caligae', .10, (.40, .28, .16)); T.schild(f, .46, .46, 'rund', woelb=.03, buckel=None, grund=(.62, .46, .28), toenen=0, mal=m_haut, rand='leder', vor=.045); T.speer(f, 1.5, spitze=.14, breit=.024, r=.0085, schuh=False)
def inka(f, saum=.62, helm=True): tunika(f, saum, .62, farbe=(.70, .62, .48), toenen=True, borte=(.55, .15, .10)); haut(f, saum, arm=.26, **AMH); T.guertel(f, breit=.09, farbe=(.50, .19, .12), schnalle=None); T.haarschopf(f, AMH['haar'], .04, voll=.006 if helm else .013); T.schuhe(f, 'caligae', .10, (.42, .30, .18))
def lederhelm(f):   # gewickelte, gepolsterte Kappe mit Bronzestreif an der Stirn
    a = len(f.teile); T.helm_haube(f, 'eisen', spitz=.9, top=1.815, knauf=.0, wangen=False, nackenschutz=.03, off=.024)
    def mal(p, n): m = L.stoff(p, (.52, .40, .25), False); q = np.abs(((p[:, 2] / .017) % 1) - .5) * 2; m['h'] += .004 * (1 - q ** 3); m['c'] = m['c'] * (1 - .45 * q ** 4)[:, None]; return m
    for t in f.teile[a:]: t['mal'] = mal
@kit('U1_in_keule', 'schwert', 'schwert', rasse='as')
def _(f): inka(f); lederhelm(f); federkranz(f, [(.42, .14, .09), (.60, .52, .32)], 3, .16, .22, 1.80); T.schild(f, .50, .56, 'eckig', zyl=.02, buckel=None, grund=(.52, .15, .10), toenen=2, mal=m_ink, rand='leder', vor=.045); keule(f)
@kit('U1_in_speer', 'speer', 'speer', rasse='as')
def _(f): inka(f, .58); lederhelm(f); T.schild(f, .50, .60, 'eckig', zyl=.02, buckel=None, grund=(.30, .26, .22), toenen=2, mal=m_ink, rand='leder', vor=.045); T.speer(f, 2.2, spitze=.20, breit=.036, metall='bronze', schuh=False)
@kit('U1_in_schleuder', 'schleuder', 'speer', 'leer', rasse='as')
def _(f): inka(f, .60, False); T.ring_rand(f, lambda t: 1.712 + 0 * t, .021, .009, lambda p, n: L.stoff(p, (.60, .20, .12), False), 'stirnband'); schleuder(f); beutel(f)
def wald(f): schurz(f, .70, (.56, .43, .28), ton='braun', haar=AMH['haar']); T.hose(f, (.50, .37, .23), None, unten=.09); T.guertel(f, breit=.05, farbe=(.38, .20, .12), schnalle=None); T.schuhe(f, 'bund', .10, (.44, .31, .18)); T.haarschopf(f, AMH['haar'], .16, voll=.012); T.ring_rand(f, lambda t: 1.712 + 0 * t, .020, .007, lambda p, n: L.leder(p, (.46, .20, .12), 3), 'stirnband')
@kit('U1_pl_bogen', 'bogen', 'bogen', 'schild', rasse='as')
def _(f): wald(f); federkranz(f, [(.80, .77, .70)], 2, .22, .2); T.armreif(f, 'Left'); T.koecher(f, farbe=(.48, .33, .19)); T.bogen(f, 1.3, 'einfach')
@kit('U1_pl_keule', 'schwert', 'schwert', rasse='as')
def _(f): wald(f); federkranz(f, [(.80, .77, .70), (.20, .17, .15)], 4, .22, .45); T.schild(f, .54, .54, 'rund', woelb=.03, buckel=None, grund=(.66, .54, .38), toenen=0, mal=m_haut, rand='leder', vor=.045); keule(f, 'holz', .52)
@kit('U1_pl_speer', 'speer', 'speer', rasse='as')
def _(f): wald(f); federkranz(f, [(.80, .77, .70)], 3, .22, .3); T.schild(f, .54, .54, 'rund', woelb=.03, buckel=None, grund=(.60, .46, .30), toenen=2, mal=m_haut, rand='leder', vor=.045); T.speer(f, 2.1, spitze=.18, breit=.034, schuh=False)
@kit('U1_pl_reiter', 'r_lanze', 'speer', 'leer', rasse='as')
def _(f): wald(f); federkranz(f, [(.80, .77, .70), (.20, .17, .15)], 7, .25, 1.); T.speer(f, 2.7, spitze=.18, breit=.030, schuh=False, fahne=(.55, .16, .10))
@kit('U1_pl_muskete', 'muskete', 'schwert', 'leer', rasse='as')
def _(f): wald(f); federkranz(f, [(.80, .77, .70)], 2, .22, .2); beutel(f); muskete(f, lang=1.08)
def morion(f):   # Morion: Kammhelm mit geschwungener Krempe
    e = lambda p, s=3: L.eisen(p, s, .15, 1.05); T.helm_haube(f, 'eisen', spitz=.80, top=1.83, knauf=0, wangen=False, nackenschutz=0, naht=2, off=.022, rand=False)
    g = lambda nu, nv: T.schale(f, lambda u, v: u * 2 * np.pi * .9999, lambda u, v: 1.690 + (.060 * np.cos(u * 4 * np.pi) - .012) * v, lambda u, v: .020 + .070 * v, .003, nu, nv); T._k(f, 'krempe', g(64, 6), g(20, 2), lambda p, n: e(p, 5), 1.)
    def kamm(n): t = np.linspace(.35, 2.8, n); return np.stack([0 * t, T.KY - .112 * np.cos(t), 1.700 + .150 * np.sin(t)], 1)
    T._k(f, 'kamm', T.schlauch(kamm(30), .019, 8, flach=.35), T.schlauch(kamm(8), .02, 4, flach=.4), lambda p, n: e(p, 7), .9)
def boerk(f):   # Börk der Janitscharen: hohe weiße Filzmütze, hinten herabfallend
    m = lambda p, n: L.ueber(L.stoff(p, (.82, .79, .71), False, None, 1.4, 5), L.bronze(p, 3), ss(.030, .024, np.abs(p[:, 2] - 1.705)) * (p[:, 1] < T.KY + .06) * .9)
    P = lambda n: T.bez((0, T.KY - .006, 1.690), (0, T.KY - .01, 1.86), (0, T.KY + .05, 1.98), (0, T.KY + .17, 1.93), (0, T.KY + .185, 1.70), n=n); r = lambda n: np.interp(np.linspace(0, 1, n), [0, .3, .5, .8, 1], [.103, .100, .085, .062, .055]); T._k(f, 'muetze', T.schlauch(P(30), r(30), 28), T.schlauch(P(8), r(8), 9), m, 1.)
def lagermuetze(f):   # Feldmütze mit Zipfel
    pr = [(.104, 1.690), (.110, 1.725), (.104, 1.765), (.070, 1.790), (.001, 1.796)]; drehteil(f, 'muetze', pr, lambda p, n: L.ueber(L.stoff(p, (.62, .60, .56), True, None, 1.4, 5), L.stoff(p, (.74, .18, .12), False), ss(.012, .009, np.abs(p[:, 2] - 1.712)) * 1.))
# ===== Geschützmannschaften (24.12.): Look 0 Richtschütze mit Lunte bzw. Abzugstab, 1 Wischer/Hebebaum, 2 Kugelträger, 3 Helfer =====
def werkzeug(f, neu):
    import looks as K_
    ax = T.WAFFE; g = f.Gr[0]; h = lambda p, n: L.holz(p, ax, (.44, .31, .18), 3); e = lambda p, n: L.eisen(p, 4)
    st = lambda a, b, r, m, name, n=4: T._w(f, name, T.schlauch(T.lin(np.array([g + ax * a, g + ax * b]), n * 2), r, 9), T.schlauch(np.array([g + ax * a, g + ax * b]), r * 1.05, 4), m, .7)
    with K_.nur(f, 1):
        st(-.30, .55, .012, h, 'lunte'); 
        if neu: st(.52, .60, .016, e, 'zwinge'); st(.58, .66, .007, lambda p, n: L.M(len(p), (.55, .10, .03), 0, .9), 'glut', 2)
        else: st(.52, .60, .020, e, 'haken')
    with K_.nur(f, 2):
        st(-.55, 1.35, .016, h, 'stange')
        if neu: st(1.28, 1.52, .047, lambda p, n: L.haar(p, (.3, .3, 1), (.62, .55, .42), 4), 'wischer')
        else: st(1.30, 1.42, .024, e, 'spitze')
@kit('G0_mann', 'geschuetz', 'speer', 'leer')
def _(f): tunika(f, .58, .55, toenen=True); haut(f, .58, ton='oliv', bart=.5, haar=DUNK); T.guertel(f, breit=.045); T.haarschopf(f, DUNK, .02, strubbel=1.6); T.schuhe(f); T.armreif(f, 'Right'); werkzeug(f, False)
@kit('G2_mann', 'geschuetz', 'speer', 'leer')
def _(f): tunika(f, .64, 1.6, toenen=True); T.hose(f, (.36, .30, .20), None, wickel=True); haut(f, .5, bart=.7, haar=BRAUN, bein=False, arm=.42); T.guertel(f, breit=.045); T.haarschopf(f, BRAUN, .04); T.schuhe(f, 'bund', .12); beutel(f); werkzeug(f, True)
@kit('G3_mann', 'geschuetz', 'speer', 'leer')
def _(f): rock(f, .70, (.74, .68, .54), knopf=True, weit=.020); T.hose(f, (.40, .34, .25), weit=.010); haut(f, .5, bart=.8, haar=BRAUN, bein=False, arm=.45); T.guertel(f, ab=.024, breit=.05); T.haarschopf(f, BRAUN, .05); filzhut(f); T.schuhe(f, 'stiefel', .24, (.20, .13, .08)); werkzeug(f, True)
@kit('G4_mann', 'geschuetz', 'speer', 'leer')
def _(f): rock(f, .80, (.70, .16, .12), kreuz=True); T.hose(f, (.80, .77, .69), weit=.010); haut(f, .5, bart=.3, haar=BRAUN, bein=False, arm=.45); T.haarschopf(f, BRAUN, .0, voll=.012); tschako(f, (.70, .10, .08)); T.schuhe(f, 'stiefel', .40, (.085, .080, .078)); werkzeug(f, True)
@kit('G5_mann', 'geschuetz', 'speer', 'leer')
def _(f): kaftan(f, .56, borte=(.76, .62, .30)); T.hose(f, (.60, .54, .42), weit=.010); haut(f, .5, bart=.9, **AR); T.guertel(f, breit=.07, farbe=(.62, .16, .10), schnalle=None); turban(f, (.80, .77, .68)); T.schuhe(f, 'stiefel', .24, (.42, .16, .10)); werkzeug(f, True)
@kit('G6_mann', 'geschuetz', 'speer', 'leer', rasse='as')
def _(f): tunika(f, .58, 1.70, toenen=True); T.hose(f, (.30, .26, .24), weit=.010); haut(f, .5, ton='ost', bart=.2, haar=DUNK, bein=False, arm=.44); T.guertel(f, breit=.05, farbe=(.20, .16, .14), schnalle=None); strohhut(f); T.schuhe(f, 'bund', .11); werkzeug(f, True)
# ===== Neue Einheitenfiguren (24.12.): vorher trugen diese Truppen das Modell einer anderen Einheit =====
def bloss(f, ton='hell', bart=.5, haar=BRAUN, saum=.60):   # nackter Oberkörper über Hose
    f.ton = ton; f.haut([('kopf', lambda P, W_: (P[:, 2] > 1.47) & (np.abs(P[:, 0]) < .125) & (P[:, 2] < 1.735), 1250, 1.6), ('rumpf', lambda P, W_: (P[:, 2] > .98) & (P[:, 2] < 1.50) & (np.abs(P[:, 0]) < .26), 950, .95), ('armR', lambda P, W_: (P[:, 0] < -.235) & (P[:, 2] > .8), 850, .95), ('armL', lambda P, W_: (P[:, 0] > .235) & (P[:, 2] > .8), 800, .9)], ton=ton, bart=bart, haarf=haar)
def kurzrock(f, saum, farbe, toenen=True):
    h, l = f.gewand(saum=saum, armlang=.5, tief=700, hals=1.055, guertel=1.03); f.SK = None; f.teil('rock', h, l, lambda p, n: L.stoff(p, farbe, toenen, saum), gew=f.rockgew, dichte=.7)
@kit('A6_speer', 'speer', 'speer')
def _(f): tunika(f, .66, .85, toenen=True, borte=(.62, .30, .16)); T.hose(f, (.34, .32, .22), (.50, .34, .16)); haut(f, .5, bart=.7, haar=BRAUN, bein=False, arm=.27); T.guertel(f, breit=.04); T.haarschopf(f, BRAUN, .06, voll=.020, strubbel=1.8); schnurrbart(f, BRAUN); T.schuhe(f, 'bund', .10); T.schild(f, .62, 1.10, 'sechseck', zyl=.01, spina=True, mal=m_wirbel(3, W, 3.4), vor=.05, oben=.05); T.speer(f, 2.4, spitze=.36, breit=.055)
@kit('A6_nackt', 'lang')
def _(f): T.hose(f, (.30, .34, .40), (.62, .50, .26)); kurzrock(f, .86, (.52, .40, .26)); bloss(f, bart=.25, haar=BLOND); T.guertel(f, breit=.06, platten=8); T.haarschopf(f, (.66, .54, .34), .02, voll=.030, strubbel=3.4); schnurrbart(f, BLOND); torques(f); T.armreif(f, 'Right', metall=True); T.armreif(f, 'Left', metall=True); T.schuhe(f, 'bund', .10); T.schild(f, .58, 1.14, 'oval', zyl=.01, spina=True, mal=m_spirale, vor=.05, oben=.05); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .76, .052, 'spatha', knauf='bronze')
@kit('A6_reiter', 'r_lanze', 'speer')
def _(f): tunika(f, .62, .85, tief=600, toenen=True); T.hose(f, (.38, .14, .09), (.55, .45, .22)); haut(f, .5, bart=.6, haar=ROTB, bein=False, arm=.27); T.kettenhemd(f, .74, .50, tief=760); T.guertel(f, ab=.026, platten=8); T.helm_haube(f, 'eisen', spitz=.85, top=1.80, knauf=.04, nackenschutz=.05, stirnband=True); T.busch(f, T.bahn_kamm(f, 1.80, .035, 1.2, 2.3), .09, .016, (.12, .10, .09)); schnurrbart(f, ROTB); T.umhang(f, (.50, .40, .26), 1, .80); T.schuhe(f, 'bund', .12); T.schild(f, .74, .74, 'rund', woelb=.03, buckel='rund', rand='bronze', mal=m_wirbel(5, G, 2.8), vor=.045); T.speer(f, 2.7, spitze=.30, breit=.048)
@kit('A7_hetairos', 'r_lanze', 'speer', 'leer')
def _(f): tunika(f, .60, .30, tief=620, toenen=True, borte=(.80, .70, .40)); haut(f, .60, ton='oliv', bart=.15, haar=DUNK, arm=.20); T.linothorax(f, farbe=(.82, .78, .68), saum=.80, rand=(.50, .12, .10)); T.guertel(f, ab=.024, breit=.03); boeot(f); T.umhang(f, (.70, .60, .40), 1, .85); T.schuhe(f, 'stiefel', .28, (.30, .19, .11)); T.scheide(f); T.speer(f, 3.4, spitze=.28, breit=.040)
def boeot(f):   # boiotischer Helm: tief gezogene, geschwungene Krempe
    T.helm_haube(f, 'bronze', spitz=.92, top=1.79, knauf=0, wangen=False, nackenschutz=0, off=.018, rand=False)
    g = lambda nu, nv: T.schale(f, lambda u, v: u * 2 * np.pi * .9999, lambda u, v: 1.688 - (.040 + .022 * np.cos(u * 6 * np.pi)) * v, lambda u, v: .016 + .062 * v, .003, nu, nv); T._k(f, 'krempe', g(72, 8), g(22, 2), lambda p, n: L.bronze(p, 5, .25), 1.)
@kit('M1_berserker', 'lang')
def _(f): T.hose(f, (.36, .28, .19), None, wickel=True); kurzrock(f, .88, (.34, .25, .16), False); bloss(f, bart=1., haar=ROTB); T.guertel(f, breit=.09, schnalle='eisen'); T.haarschopf(f, ROTB, .08, voll=.026, strubbel=2.6); T.fell(f, (.20, .135, .085)); T.armreif(f, 'Right'); T.armreif(f, 'Left'); T.schuhe(f, 'bund', .14); T.schild(f, .86, .86, 'rund', buckel='rund', mal=m_wirbel(4, S, 2.), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .74, .054, 'spatha', knauf='eisen')
@kit('M2_templer', 'r_lanze', 'speer')
def _(f):
    T.hose(f, (.4, .4, .4), None, weit=.010); f.teile[-1]['mal'] = lambda p, n: L.kette(np.arctan2(np.abs(p[:, 0]) - .15, -p[:, 1]) * .07, p[:, 2], p, 4); T.kettenhemd(f, .60, 1.85, tief=900, schulter=False, d=.7); haut(f, .5, bart=.9, bein=False, arm=.46, kopfz=700)
    h, l = f.gewand(saum=.46, armlang=.12, weit=.034, tief=900, falten=1.2, rockw=(.262, .225))
    def mal(p, n): m = L.stoff(p, (.84, .82, .76), False, .46); v = p[:, 1] < T.KY; k = np.maximum(linie(p[:, 0], .022, .003) * (np.abs(p[:, 2] - 1.28) < .115), linie(p[:, 2] - 1.31, .022, .003) * (np.abs(p[:, 0]) < .085)) * v; m['c'] = L.mix(m['c'], A(.52, .06, .05), k); return m
    f.teil('rock', h, l, mal, gew=f.rockgew, dichte=.8); T.guertel(f, ab=.034, breit=.035); T.maschenhaube(f); topfhelm(f); T.umhang(f, (.84, .82, .76), 0, .60); T.schuhe(f, 'bund', .11); T.schild(f, .62, .84, 'dreieck', zyl=.05, buckel=None, grund=(.86, .84, .78), toenen=0, mal=m_kreuz(R), vor=.05); T.speer(f, 3.2, spitze=.22, breit=.038, fahne=(.84, .82, .76))
def geschlitzt(f, saum, a, b, tief=950):   # geschlitzte Landsknechtstracht: Pluderärmel, Streifen
    h, l = f.gewand(saum=saum, armlang=1.75, weit=.030, falten=1.5, tief=tief, rockw=(.235, .20))
    def mal(p, n):
        m = L.stoff(p, (.62, .60, .56), True, saum); th = np.arctan2(p[:, 0], -p[:, 1]); arm = np.abs(p[:, 0]) > .225; q = np.where(arm, np.abs((np.arctan2(p[:, 1], np.abs(p[:, 0]) - .40) * 1.6) % 1 - .5), np.abs((th * 2.55) % 1 - .5)); s = ss(.24, .21, q); r = np.abs((p[:, 2] / .115) % 1 - .5) < .43; s = s * r
        m['c'] = L.mix(m['c'], A(*a) * (.75 + .35 * vn(p, 40))[:, None], s); m['k'] = np.where(s > .5, 0, m['k']); m['h'] += .006 * s; return m
    f.teil('tunika', h, l, mal, gew=f.rockgew, dichte=.85)
@kit('N1_landsknecht', 'stange', 'speer', 'leer')
def _(f): geschlitzt(f, .66, (.80, .66, .26), None); T.hose(f, (.72, .60, .28), (.30, .10, .08), weit=.018); haut(f, .5, bart=.95, haar=ROTB, bein=False, arm=.44); brustplatte(f); T.guertel(f, ab=.034, breit=.05); T.haarschopf(f, ROTB, .04); barett(f); T.schuhe(f, 'bund', .09, (.16, .12, .10)); T.scheide(f, seite=1, lang=.52, breit=.05, gurt=False); T.speer(f, 2.3, .42, spitze=.34, breit=.030); hellebarde(f, 2.3)
def barett(f, farbe=(.42, .08, .07), feder=(.86, .82, .72)):   # breites Barett mit Straußenfedern
    pr = [(.100, 1.712), (.168, 1.712), (.188, 1.728), (.180, 1.750), (.120, 1.778), (.040, 1.790), (.001, 1.791)]
    def g(n, r): P, F = T.dreher(T.lin(pr, r) if r > 8 else pr, n, (0, 0, 0)); a = np.arctan2(P[:, 0], P[:, 1] + 1e-6); w = ss(.10, .18, np.hypot(P[:, 0], P[:, 1])); P[:, 2] += w * (.045 * np.sin(a - .5) + .008 * np.sin(a * 7)); return P + [0, T.KY, 0], F
    T._k(f, 'hut', g(60, 30), g(16, 0), lambda p, n: L.stoff(p, farbe, True, None, 1.4, 5), 1.2)
    for i, c in enumerate((feder, (.80, .62, .22), feder)): T.feder(f, (.06 + .03 * i, T.KY + .02 + .03 * i, 1.765), .24, .040, .9 + .25 * i, lambda p, n, c=c: T.federmal(p, c), name='hutfeder%d' % i)
@kit('N1_rodela', 'schwert')
def _(f): rock(f, .62, (.74, .68, .54), knopf=False, weit=.020); T.hose(f, (.50, .14, .10), (.72, .58, .26), weit=.020); haut(f, .5, ton='oliv', bart=.9, haar=DUNK, bein=False, arm=.45); brustplatte(f); T.guertel(f, ab=.034, breit=.045); T.haarschopf(f, DUNK, .02); morion(f); T.schuhe(f, 'stiefel', .34, (.24, .15, .09)); T.scheide(f, seite=1, lang=.78, breit=.034, gurt=False, beschlag='eisen'); T.schild(f, .62, .62, 'rund', woelb=.06, buckel='rund', rand='eisen', grund=(.46, .46, .47), toenen=0, mal=m_stern(12, (.62, .50, .26)), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .82, .034, 'spatha', knauf='eisen')
@kit('N1_janitschar', 'muskete', 'schwert', 'leer')
def _(f): kaftan(f, .40, borte=(.80, .66, .30)); T.hose(f, (.66, .20, .13), weit=.014); haut(f, .5, bart=.0, **AR); schnurrbart(f, DUNK); T.guertel(f, breit=.09, farbe=(.80, .66, .30), schnalle=None); boerk(f); T.schuhe(f, 'stiefel', .30, (.62, .36, .12)); T.scheide(f, seite=1, lang=.60, breit=.040, gurt=False, neig=.3); bandelier(f); muskete(f, lang=1.10)
def saebel(f, lang=.86, breit=.034, krumm=.10, form='dao'): T.klinge(f, f.Gr[0], T.WAFFE, T.norm(np.cross(T.WAFFE, [1., 0, 0])), lang, breit, form, krumm=krumm, knauf='bronze', parier=.05)
def schnuere(m, p, farbe=(.84, .78, .58)):   # Husaren-Verschnürung auf der Brust
    v = p[:, 1] < T.KY; q = ss(.0075, .0050, np.abs(((p[:, 2] + .06 * np.abs(p[:, 0])) % .030) - .015)) * (np.abs(p[:, 0]) < .125) * (p[:, 2] > 1.06) * (p[:, 2] < 1.45) * v; m['c'] = L.mix(m['c'], A(*farbe), q); m['h'] += .004 * q; m['k'] = np.where(q > .5, 0, m['k']); return m
@kit('N2_husar', 'r_lanze', 'speer', 'leer')
def _(f):
    rock(f, .92, (.80, .70, .40), kreuz=False, knopf=False, weit=.014); alt = f.teile[-1]['mal']; f.teile[-1]['mal'] = lambda p, n: schnuere(alt(p, n), p); T.hose(f, (.60, .16, .12), weit=.010); haut(f, .5, bart=.2, haar=BRAUN, bein=False, arm=.45); schnurrbart(f, BRAUN); T.guertel(f, ab=.024, breit=.075, farbe=(.76, .22, .14), schnalle=None); T.haarschopf(f, BRAUN, .03, voll=.012); kolpak(f); dolman(f); T.schuhe(f, 'stiefel', .42, (.075, .070, .068)); T.scheide(f, lang=.80, breit=.036, gurt=False, beschlag='bronze', neig=.3); saebel(f)
def kolpak(f):   # Pelzmütze mit Beutel und Stutz
    pr = [(.104, 1.668), (.118, 1.70), (.126, 1.78), (.122, 1.855), (.090, 1.872), (.001, 1.874)]; drehteil(f, 'baer', pr, lambda p, n: L.haar(p, np.stack([0 * p[:, 0], 0 * p[:, 0] - .2, 0 * p[:, 0] - 1], 1), (.10, .075, .058), 5), 1.08)
    P = lambda n: T.bez((0, T.KY, 1.87), (.10, T.KY, 1.90), (.17, T.KY + .02, 1.80), (.150, T.KY + .02, 1.70), n=n); r = lambda n: np.interp(np.linspace(0, 1, n), [0, .4, 1], [.07, .045, .010]); T._k(f, 'beutelm', T.schlauch(P(20), r(20), 12), T.schlauch(P(5), r(5), 5), lambda p, n: L.stoff(p, (.66, .14, .10), False), .9)
    T.busch(f, np.stack([np.zeros(8), np.full(8, T.KY - .125), np.linspace(1.83, 2.02, 8)], 1), .026, .020, (.84, .80, .72), 'pompon', .7, seg=8)
def dolman(f):   # Pelzjacke über der linken Schulter
    o = f.J['LeftArm']; P = lambda n: T.bez(o + [-.12, .09, .06], o + [.02, .13, .02], o + [.06, .13, -.20], o + [.04, .10, -.46], n=n); r = lambda n: np.interp(np.linspace(0, 1, n), [0, .3, 1], [.06, .095, .085]); m = lambda p, n: schnuere(L.stoff(p, (.62, .60, .56), True), p)
    f.teil('umhang', T.schlauch(P(24), r(24), 16, flach=.55), T.schlauch(P(6), r(6), 7, flach=.55), m, gew=f.starr('Spine1'), dichte=.8)
@kit('N2_kuerass', 'r_lanze', 'speer', 'leer')
def _(f):
    rock(f, .80, (.78, .72, .56), kreuz=False, knopf=False, weit=.014); T.hose(f, (.82, .80, .72), weit=.010); haut(f, .5, bart=.3, haar=BRAUN, bein=False, arm=.45); brustplatte(f); T.guertel(f, ab=.034, breit=.05, farbe=(.80, .76, .64)); T.haarschopf(f, BRAUN, .0, voll=.012)
    T.helm_haube(f, 'eisen', spitz=.88, top=1.80, knauf=0, wangen=True, nackenschutz=.05, stirnband=True, off=.020); g = lambda nu: T.schale(f, lambda u, v: (u - .5) * 2.0, lambda u, v: 1.690 - .024 * v, lambda u, v: .018 + .046 * v * np.sin(np.pi * np.clip(u, .02, .98)) ** .6, .003, nu, 3); T._k(f, 'schirm', g(30), g(8), lambda p, n: L.eisen(p, 5, .1, .9), 1.)
    T.busch(f, T.bahn_kamm(f, 1.80, .030, .30, 2.9), .075, .020, (.10, .085, .08)); T.schuhe(f, 'stiefel', .52, (.060, .056, .054)); T.scheide(f, lang=.92, breit=.036, gurt=False, beschlag='eisen'); saebel(f, .96, .034, .0, 'spatha')
@kit('N2_jaeger', 'muskete', 'schwert', 'leer')
def _(f): rock(f, .84, (.62, .14, .10), kreuz=False, weit=.018); T.hose(f, (.34, .36, .30), weit=.012); haut(f, .5, bart=.4, haar=BRAUN, bein=False, arm=.45); T.guertel(f, ab=.024, breit=.05, farbe=(.10, .085, .075)); T.haarschopf(f, BRAUN, .0, voll=.012); jaegerhut(f); T.schuhe(f, 'stiefel', .20, (.085, .080, .078)); bandelier(f); beutel(f); T.scheide(f, lang=.46, breit=.036, gurt=False, beschlag='bronze'); muskete(f, lang=.88)
def jaegerhut(f):   # runder Filzhut, eine Krempe hochgeschlagen, Federstutz
    filzhut(f, (.085, .080, .075), None); T.feder(f, (.115, T.KY - .01, 1.735), .20, .030, .25, lambda p, n: T.federmal(p, (.20, .34, .16)), name='hutfeder')
@kit('O1_ashigaru', 'stange', 'speer', 'leer', 'as')
def _(f):
    tunika(f, .60, 1.70, toenen=True); T.hose(f, (.24, .23, .26), None, wickel=True, weit=.012); haut(f, .5, ton='ost', bart=.15, haar=DUNK, bein=False, arm=.43); brustplatte(f); f.teile[-1]['mal'] = lambda p, n: _lack(p, *T.panzerkoord(f, p)); T.guertel(f, ab=.034, breit=.04, farbe=(.75, .70, .60), schnalle=None)
    pr = [(.215, -.030), (.15, .005), (.08, .040), (.02, .062), (.001, .064)]; T._k(f, 'hut', T.dreher(T.lin(pr, 18), 48, (0, T.KY, 1.738)), T.dreher(pr, 14, (0, T.KY, 1.738)), lambda p, n: L.ueber(L.leder(p, (.085, .065, .055), 4), L.stoff(p, (.80, .66, .28), False), ss(.030, .026, np.abs(np.hypot(p[:, 0], p[:, 1] - T.KY + .11) - .03)) * 1.), 1.); T.schuhe(f, 'bund', .10, (.45, .36, .22)); T.scheide(f, seite=1, lang=.60, breit=.036, farbe=(.10, .08, .08), gurt=False, neig=.35); T.speer(f, 3.4, spitze=.22, breit=.028)
import welt   # Völker außerhalb Roms (26.12.)
import volk2   # Sondertruppen mit eigener Figur (26.12.)
import besondere   # seltene europäische Einheiten (28.12.)
import spaetzeit   # Krieger der Völkerwanderung (31.12.)
# ===== Fahnenträger (26.12.): Kleidung der jeweiligen Truppe, beide Hände am Feldzeichen; Stange und Tuch zeichnet der Schlachtkern (griff.py 'fahne') =====
TRAEGER = {'F_rom': 'A1_hastatus', 'F_kelt': 'A6_keltisch', 'F_hell': 'A7_hellenistisch', 'F_frueh': 'M1_heerbann', 'F_hoch': 'M2_sergeant', 'F_orient': 'M3_ar_speer', 'F_ost': 'O1_cn_speer', 'F_afr': 'M4_af_speer', 'F_ind': 'S1_in_speer', 'F_nz': 'N1_musketier', 'F_nap': 'N2_linie', 'F_spaet': 'R1_speer', 'F_so': 'S2_so_speer', 'F_kr': 'O1_kr_speer', 'F_qing': 'O1_qing_speer'}
def _traeger(q):
    def fn(f):
        import looks; K[q][4](f); looks.dazu(f, q); f.teile = [t for t in f.teile if t['g'] not in ('waffe', 'schild', 'koecher')]
    return fn
for n_, q_ in TRAEGER.items(): K[n_] = ('fahne', K[q_][1], 'leer', K[q_][3], _traeger(q_))
def baue(name, ordner):
    import looks; art, r, l, ra, fn = K[name]; f = figur.Figur(ordner, r, l, ra, art=art, kit=name); fn(f); looks.dazu(f, name); f.art = art; return f
