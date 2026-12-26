"""Sondertruppen mit eigener Figur (26.12.2026, Moritz: „individuelle Truppen für alle Völker, historisch akkurat“).
Wird wie welt.py am Ende von kits.py geladen; Looks in look()."""
import numpy as np, teile as T, malen as L, kits as X, welt as Wt
from netz import ss, norm, fbm
from kits import kit, tunika, haut, kaftan, rock, schurz, turban, wulst, muskete, bandelier, brustplatte, linie, m_stern, m_wirbel, schnurrbart, saebel, beutel, DUNK, BRAUN, BLOND, ROTB, GRAU, AR, IND, AFR, STP, G, W, S, R, FB
A = L.A
def _tuchmal(farbe, toenen=False, streifen=None):
    def mal(p, n):
        m = L.stoff(p, farbe, toenen, None, 1.5, 5)
        if streifen: q = ss(.30, .20, np.abs(((p[:, 2] + .25 * np.abs(p[:, 0])) / .022) % 1 - .5) * 2 - .35); m['c'] = L.mix(m['c'], A(*streifen), q * .9); m['k'] = np.where(q > .5, 0, m['k'])
        return m
    return mal
def tuch(f, farbe, ring=(.10, .085, .08), toenen=False, streifen=None, weit=.075, off=.018):   # Kopftuch über Schultern (Kufiya, ägyptisches Leinentuch, Mönchshaube)
    a = len(f.teile); T.maschenhaube(f, weit=weit, off=off); mal = _tuchmal(farbe, toenen, streifen)
    for t in f.teile[a:]: t['mal'] = mal
    f.teile[-1]['n'] = 'tuch'; T._k(f, 'tuchkappe', T.kalotte(f, 1.690, .115, .82, off + .002, 44, 16), T.kalotte(f, 1.690, .115, .82, off + .002, 12, 5), mal, 1.)
    if ring: T.ring_rand(f, lambda t: 1.722 + 0 * t, off + .008, .010, lambda p, n: L.stoff(p, ring, False, None, 2., 4), 'tuchring')
def schleier(f, farbe, toenen=True):   # Gesichtsschleier der Tuareg: Tuch über Mund und Nase, Turban darüber
    wulst(f, 'schleier', _tuchmal(farbe, toenen), z=1.548, hoehe=.095, off=.016, bauch=1.02, zu=.86)
def drehhut(f, pr, z, mal, name='hut', d=1., form=None):
    P = lambda k, q: T.dreher(k, q, (0, T.KY, z)); T._k(f, name, P(T.lin(pr, 30), 52), P(pr, 14), mal, d)
def filzspitze(f, farbe=(.60, .56, .48)):   # hohe, spitze Filzkappe der Skythen mit Ohrenklappen
    drehhut(f, [(.112, -.035), (.114, .0), (.106, .050), (.080, .110), (.048, .170), (.022, .215), (.001, .232)], 1.700, lambda p, n: _saumgold(p, L.stoff(p, farbe, True, None, 1.8, 5), 1.700), 'spitzkappe')
    for s in (1, -1): T.wange(f, 'klappe', lambda p, n: L.stoff(p, farbe, True, None, 1.6, 5), vorn=.95, hinten=1.75, oben=1.70, unten=1.52) if s == 1 else None
def _saumgold(p, m, z): q = linie(p[:, 2] - z, .010, .003); m['c'] = L.mix(m['c'], A(.74, .58, .26), q); m['k'] = np.where(q > .4, 0, m['k']); m['h'] += .002 * q; return m
def dreispitz(f, farbe=(.075, .068, .065), borte=(.80, .72, .48)):   # Dreispitz: Krempe an drei Seiten hochgeschlagen
    pr = [(.205, .000), (.160, -.004), (.108, .000), (.104, .030), (.098, .080), (.070, .108), (.001, .114)]
    def g(P, F):
        P = P.copy(); a = np.arctan2(P[:, 0], -(P[:, 1])); r = np.hypot(P[:, 0], P[:, 1]); w = ss(.112, .175, r); k = .5 + .5 * np.cos(3 * a); hoch = w * (1 - k ** 1.4); nr = r * (1 - hoch * .36); P[:, 0] *= nr / np.maximum(r, 1e-6); P[:, 1] *= nr / np.maximum(r, 1e-6); P[:, 2] += hoch * .098 + w * k * .012; return P * [1, 1.08, 1] + [0, T.KY - .002, 1.708], F
    def mal(p, n):
        m = L.stoff(p, farbe, False, None, 1.5, 5); r = np.hypot(p[:, 0], (p[:, 1] - T.KY) / 1.08); q = ss(1.792, 1.800, p[:, 2]) * (r > .100) * ss(.0, 1., 1.) if False else ss(1.790, 1.798, p[:, 2]) * (r > .112); m['c'] = L.mix(m['c'], A(*borte), q * .9); return m
    T._k(f, 'hut', g(*T.dreher(T.lin(pr, 34), 72, (0, 0, 0))), g(*T.dreher(pr, 24, (0, 0, 0))), mal, 1.2)
def kegelhut(f, farbe=(.30, .13, .08)):   # Nón: lackierter Kegelhut
    drehhut(f, [(.215, -.045), (.205, -.040), (.120, .035), (.050, .088), (.012, .112), (.010, .126), (.001, .130)], 1.752, lambda p, n: _ringe(L.stoff(p, farbe, False, None, .8, 4), p), 'hut')
def _ringe(m, p): r = np.hypot(p[:, 0], p[:, 1] - T.KY); q = linie((r % .030) - .015, .0025, .002); m['h'] += .002 * q; m['c'] = m['c'] * (1 - .25 * q)[:, None]; g = ss(.026, .020, r); b = L.bronze(p, 3, .1); return L.ueber(m, b, g)
def anders(f, namen, fn):
    for t in f.teile:
        if t['n'].startswith(namen): alt = t['mal']; t['mal'] = lambda p, n, alt=alt: fn(alt(p, n), p)
def flecken(m, p, grund=(.66, .47, .24), dunkel=(.10, .075, .06), k=26.):   # Jaguarfell
    q = np.stack([np.arctan2(p[:, 0], -(p[:, 1] + .02)) * .16, p[:, 2]], 1); z = np.floor(q * k); r1 = np.modf(np.sin(z @ A(12.98, 78.2)) * 43758.5)[0]; r2 = np.modf(np.sin(z @ A(39.3, 11.1)) * 24634.6)[0]; o = (z + .5 + .28 * np.stack([r1, r2], 1)) / k; d = np.linalg.norm(q - o, axis=1) * k; w = .02 * np.sin(np.arctan2(*(q - o).T) * 3 + r1 * 9); e = linie(d - .27 - w * 2, .085, .04); inn = ss(.24, .16, d) * .35
    m['c'] = L.mix(L.mix(np.broadcast_to(A(*grund), m['c'].shape) * (.80 + .3 * fbm(p, 9, 2, 3))[:, None], A(.50, .31, .13), inn), A(*dunkel), np.clip(e, 0, 1)); m['k'] = np.zeros(len(p)); return m
def federn(m, p, farben, h=.034, b=.030):   # Federkleid: überlappende Reihen
    u, v = np.arctan2(p[:, 0], -(p[:, 1] + .02)) * .16, p[:, 2]; r = np.floor(v / h); x = u / b + .5 * (r % 2); fx = np.abs((x % 1) - .5) * 2; fy = (v / h) % 1; k = (fy < .30 * (1 - fx ** 2) + .0).astype(float); c = np.stack([A(*q) for q in farben])[(r.astype(int)) % len(farben)]; m['c'] = c * (.55 + .55 * fy)[:, None] * (1 - .25 * (fx > .9))[:, None]; m['h'] += .004 * (1 - fy) + .002 * (fx < .08); m['k'] = np.zeros(len(p)); return m
def kilt(f, grund=(.12, .20, .17), saum=.60):
    h, l = f.gewand(saum=saum, armlang=.5, tief=800, hals=1.055, guertel=1.03, weit=.026, falten=1.5)
    def mal(p, n):
        m = L.stoff(p, grund, False, saum); u = np.arctan2(p[:, 0], -p[:, 1]) * .20; v = p[:, 2]
        for w, fa, b in ((.074, (.07, .09, .20), .018), (.074, (.42, .10, .08), .0035), (.037, (.55, .48, .20), .0018)): q = np.maximum(linie((u % w) - w / 2, b, .002), linie((v % w) - w / 2, b, .002)) * .6; m['c'] = L.mix(m['c'], A(*fa), q)
        return m
    f.teil('kilt', h, l, mal, gew=f.rockgew, dichte=.9)
def m_sonne(X_, Y, x, y):   # geflügelte Sonnenscheibe
    r = np.hypot(X_, Y - .18); yield G, ss(.02, -.02, r - .15); yield R, linie(r - .20, .02); t = np.abs(X_); k = ss(.22, .26, t) * ss(.86, .80, t); yield G, k * linie(Y - .20 - .10 * t, .085 - .05 * t) * (np.abs(np.sin(t * 34)) > .22); yield W, linie(np.maximum(np.abs(X_) / .92, np.abs(Y) / .92) - .94, .03); yield R, linie(Y + .46, .03) * (t < .55); yield G, linie(Y + .56, .02) * (t < .48)
def m_leder(X_, Y, x, y): yield S, np.maximum(linie(np.abs(X_) - .12, .015), linie(np.abs(Y) - .55, .015)) * (np.abs(X_) < .8); yield (.62, .16, .10), linie(np.hypot(X_, Y) - .22, .03)
# ---------- Ägypten: Machimoi ----------
@kit('A7_machimoi', 'speer', 'speer')
def _(f): tunika(f, .62, .30, farbe=(.84, .80, .70), toenen=False, borte=(.24, .34, .46)); haut(f, .62, ton='braun', bart=.0, haar=DUNK, arm=.20); T.guertel(f, breit=.075, farbe=(.62, .58, .52), schnalle=None); tuch(f, (.86, .82, .72), (.55, .16, .10), streifen=(.22, .32, .46), weit=.05); T.schuhe(f, 'caligae', .09, (.56, .42, .25)); T.armreif(f, 'Right', metall=True); T.scheide(f, lang=.54, breit=.056, farbe=(.42, .22, .12)); T.schild(f, .62, 1.02, 'oval', zyl=.03, buckel=None, rand='leder', mal=m_sonne, vor=.05, oben=.04); T.speer(f, 2.2, spitze=.24)
# ---------- Kamelreiter Arabiens und der Wüste ----------
@kit('A2_beduine', 'r_lanze', 'speer')
def _(f): kaftan(f, .38, tief=640, farbe=(.80, .76, .66)); haut(f, .5, bart=.85, **AR); T.guertel(f, breit=.06, farbe=(.38, .20, .12), schnalle=None); T.umhang(f, (.36, .26, .18), 1, .95); tuch(f, (.84, .80, .70)); T.schuhe(f, 'caligae', .09, (.46, .30, .18)); T.scheide(f, seite=1, lang=.72, breit=.046, gurt=True); T.schild(f, .48, .48, 'rund', woelb=.06, buckel='bronze', rand='leder', grund=(.50, .35, .20), toenen=0, mal=m_wirbel(6, (.30, .18, .10), .0), vor=.045); T.speer(f, 3.2, spitze=.24, breit=.036)
@kit('M4_tuareg', 'r_lanze', 'speer', rasse='af')
def _(f): kaftan(f, .32, tief=640, farbe=(.16, .20, .34)); T.hose(f, (.13, .13, .20), weit=.014); haut(f, .5, ton='dunkel', bart=.0, haar=DUNK, bein=False, arm=.44); T.guertel(f, breit=.05, farbe=(.46, .20, .12), schnalle=None); schleier(f, (.12, .15, .28), False); turban(f, (.12, .15, .28)); T.schuhe(f, 'caligae', .09, (.46, .28, .16)); T.scheide(f, seite=1, lang=.84, breit=.058, farbe=(.46, .16, .10), gurt=True); T.schild(f, .70, 1.10, 'eckig', zyl=.03, buckel=None, rand='leder', grund=(.82, .77, .66), toenen=0, mal=m_leder, vor=.05); T.speer(f, 2.5, spitze=.30, breit=.032, schuh=True, art='blatt')
# ---------- Skythen ----------
@kit('A9_skythe', 'r_bogen', 'bogen', 'schild')
def _(f): kaftan(f, .60, borte=(.76, .60, .28)); T.hose(f, (.50, .20, .13), (.76, .62, .32)); haut(f, .5, bart=.95, haar=BLOND, bein=False, arm=.44); T.guertel(f, breit=.055, farbe=(.42, .26, .14), platten=12); filzspitze(f); T.schuhe(f, 'bund', .14, (.40, .25, .15)); T.koecher(f, 'huefte', (.60, .40, .20)); T.armreif(f, 'Left', metall=True); T.scheide(f, seite=1, lang=.42, breit=.054, farbe=(.50, .20, .12), gurt=False); T.bogen(f, .95, 'komposit', (.42, .25, .13))
# ---------- Mamluken, Sipahi, Kızılbaş, Beys ----------
@kit('M3_mamluk', 'r_lanze', 'speer')
def _(f): kaftan(f, .46, tief=560, borte=(.80, .64, .26)); T.hose(f, (.64, .20, .13)); haut(f, .5, bart=.75, **AR); T.kettenhemd(f, .66, .74, tief=860); T.schuppenpanzer(f, .90, .20, 'eisen', b=.046, h=.056, streifen=(.72, .54, .20), tief=700, weit=.030); T.guertel(f, ab=.036, breit=.045, platten=14); T.maschenhaube(f, weit=.04); T.helm_haube(f, 'bronze', spitz=.56, top=1.92, knauf=.03, wangen=False, nasal=True, nackenschutz=0, naht=16, stirnband=True, off=.024); T.schuhe(f, 'stiefel', .34, (.74, .55, .18)); T.scheide(f, seite=1, lang=.78, breit=.044, gurt=False, neig=.25); T.schild(f, .58, .58, 'rund', woelb=.07, buckel='bronze', rand='bronze', mal=X.m_halbmond, vor=.045); T.speer(f, 3.1, spitze=.22, fahne=(.74, .58, .20))
@kit('N1_sipahi', 'r_lanze', 'speer')
def _(f): kaftan(f, .40, tief=600, borte=(.80, .64, .26)); T.hose(f, (.24, .28, .44)); haut(f, .5, bart=.0, **AR); schnurrbart(f, DUNK); T.kettenhemd(f, .74, .52, tief=820); brustplatte(f); T.guertel(f, ab=.034, breit=.09, farbe=(.62, .16, .10), schnalle=None); turban(f, (.84, .80, .72), 0, spitz='bronze'); T.schuhe(f, 'stiefel', .32, (.72, .52, .16)); T.scheide(f, seite=1, lang=.76, breit=.042, gurt=False, neig=.3); T.schild(f, .60, .60, 'rund', woelb=.08, buckel='bronze', rand='leder', mal=m_wirbel(12, G, 1.2), vor=.045); T.speer(f, 3.2, spitze=.20, fahne=(.62, .14, .10))
def taj(f):   # rote Mütze mit hohem Zapfen, zwölf Falten, weiß umwickelt
    drehhut(f, [(.034, .0), (.031, .08), (.027, .16), (.019, .215), (.001, .222)], 1.765, lambda p, n: L.stoff(p, (.64, .10, .07), False, None, 1.5, 5), 'taj'); turban(f, (.84, .81, .74))
@kit('N1_kizil', 'r_lanze', 'speer')
def _(f): kaftan(f, .38, tief=640, borte=(.80, .64, .26)); T.hose(f, (.62, .54, .36)); haut(f, .5, bart=.0, **AR); schnurrbart(f, DUNK); T.kettenhemd(f, .80, .60, tief=820); T.guertel(f, ab=.028, breit=.07, farbe=(.60, .44, .16), schnalle=None); taj(f); T.schuhe(f, 'stiefel', .30, (.50, .15, .10)); T.koecher(f, 'huefte', (.46, .18, .11)); T.scheide(f, seite=1, lang=.76, breit=.040, gurt=False, neig=.3); T.schild(f, .54, .54, 'rund', woelb=.07, buckel='bronze', rand='bronze', mal=m_stern(12, G), vor=.045); T.speer(f, 3.0, spitze=.22)
@kit('N2_bey', 'r_lanze', 'speer', 'leer')
def _(f): kaftan(f, .34, tief=640, borte=(.82, .66, .26)); T.hose(f, (.66, .14, .10), weit=.034); haut(f, .5, bart=.8, **AR); Wt.weste(f, (.13, .20, .34), .86); T.guertel(f, breit=.12, farbe=(.80, .60, .20), schnalle=None); turban(f, (.72, .20, .13)); T.quaste(f, 1.80, (.82, .78, .70), .10); T.schuhe(f, 'stiefel', .30, (.76, .56, .18)); T.scheide(f, seite=1, lang=.80, breit=.044, gurt=False, neig=.3); T.scheide(f, lang=.34, breit=.050, farbe=(.62, .44, .16), gurt=False); T.speer(f, 3.0, spitze=.20, fahne=(.70, .16, .10))
# ---------- Kosaken ----------
@kit('N1_kosak', 'r_lanze', 'speer', 'leer')
def _(f): kaftan(f, .40, tief=640); T.hose(f, (.20, .24, .36), weit=.030); haut(f, .5, bart=.0, haar=BRAUN, bein=False, arm=.44); schnurrbart(f, BRAUN); T.guertel(f, breit=.07, farbe=(.60, .16, .10), schnalle=None); T.haarschopf(f, BRAUN, .0, voll=.008, strubbel=.3); Wt.pelzkappe(f, (.62, .15, .10), False, (.12, .095, .08)); T.schuhe(f, 'stiefel', .34, (.12, .09, .075)); bandelier(f); T.scheide(f, seite=1, lang=.78, breit=.040, gurt=True, neig=.3); T.speer(f, 3.6, spitze=.14, breit=.024, schuh=False)
# ---------- Indien ----------
@kit('S1_mansab', 'r_lanze', 'speer')
def _(f): kaftan(f, .46, tief=600, borte=(.80, .64, .26)); T.hose(f, (.74, .68, .56)); haut(f, .5, bart=.8, bein=False, arm=.44, **IND); T.kettenhemd(f, .68, .70, tief=860); brustplatte(f); T.guertel(f, ab=.036, breit=.08, farbe=(.72, .50, .16), schnalle=None); T.maschenhaube(f, weit=.04); T.helm_haube(f, 'eisen', spitz=.60, top=1.87, knauf=.035, wangen=False, nasal=True, nackenschutz=0, naht=12, stirnband=True, off=.024); T.feder(f, (.045, T.KY - .11, 1.77), .20, .022, .10, lambda p, n: T.federmal(p, (.10, .10, .11)), name='reiher'); T.schuhe(f, 'stiefel', .26, (.52, .20, .12)); T.armreif(f, 'Right', metall=True); T.scheide(f, seite=1, lang=.78, breit=.044, gurt=False, neig=.3); T.schild(f, .54, .54, 'rund', woelb=.08, buckel='bronze', rand='bronze', grund=(.10, .08, .07), toenen=0, mal=X.m_vier(G) if False else m_stern(4, G), vor=.045); T.speer(f, 3.0, spitze=.24)
@kit('N2_sepoy', 'muskete', 'schwert', 'leer')
def _(f): rock(f, .86, (.78, .64, .22), kreuz=True); T.hose(f, (.82, .78, .70), weit=.026, unten=.42); haut(f, .5, ton='braun', bart=.0, haar=DUNK, arm=.45); schnurrbart(f, DUNK); T.guertel(f, ab=.024, breit=.07, farbe=(.18, .22, .36), schnalle=None); T.haarschopf(f, DUNK, .0, voll=.010); turban(f, (.13, .16, .30)); T.schuhe(f, 'caligae', .09, (.40, .24, .14)); muskete(f, True)
# ---------- Korea, Japan, Vietnam, Malaien ----------
@kit('O1_kr_hwarang', 'schwert', 'schwert', rasse='as')
def _(f): kaftan(f, .52, borte=(.62, .16, .11)); T.hose(f, (.80, .76, .68), unten=.10); haut(f, .5, ton='ost', bart=.0, haar=DUNK, bein=False, arm=.44); T.schuppenpanzer(f, .78, .30, 'eisen', b=.032, h=.050, streifen=(.55, .14, .10), tief=800); T.guertel(f, ab=.028, breit=.05, platten=10); T.haarschopf(f, DUNK, .02, voll=.010, strubbel=.3); X.STP; pr = [(.106, -.004), (.107, .030), (.092, .070), (.040, .092), (.001, .094)]; drehhut(f, pr, 1.706, lambda p, n: _saumgold(p, L.stoff(p, (.12, .10, .12), False, None, 1.2, 4), 1.712), 'kappe')
def _hw(f):
    for s in (1, -1): T.feder(f, (s * .098, T.KY + .01, 1.735), .34, .020, .20, lambda p, n: T.federmal(p, (.52, .30, .15)), name='fasan%d' % s)
    T.schuhe(f, 'stiefel', .22, (.16, .12, .10)); T.scheide(f, seite=1, lang=.72, breit=.044, farbe=(.42, .13, .10), gurt=False); T.schild(f, .60, .60, 'rund', woelb=.05, buckel='rund', rand='leder', mal=m_wirbel(3, G, 2.4), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .76, .042, 'dao', krumm=.0, knauf='bronze', parier=.035)
_alt = X.K['O1_kr_hwarang']; X.K['O1_kr_hwarang'] = (*_alt[:4], lambda f, g=_alt[4]: (g(f), _hw(f)))
@kit('O1_jp_sohei', 'stange', 'speer', 'leer', 'as')
def _(f): kaftan(f, .40, tief=700, farbe=(.70, .60, .38)); T.hose(f, (.78, .75, .68), unten=.14); haut(f, .5, ton='ost', bart=.25, haar=DUNK, bein=False, arm=.44); T.schuppenpanzer(f, .92, .10, 'eisen', b=.030, h=.050, farbe=(.13, .10, .09), tief=640); Wt.weste(f, (.105, .10, .105), .56); T.guertel(f, ab=.030, breit=.05, farbe=(.74, .70, .62), schnalle=None); tuch(f, (.84, .82, .76), None, weit=.085, off=.022); T.schuhe(f, 'caligae', .06, (.42, .30, .18)); T.speer(f, 2.35, spitze=.52, breit=.046, schuh=True)
@kit('S2_viet', 'speer', 'speer', rasse='as')
def _(f): kaftan(f, .52, borte=(.80, .62, .24)); T.hose(f, (.16, .13, .13), unten=.12); haut(f, .5, ton='ost', bart=.15, haar=DUNK, bein=False, arm=.44); T.guertel(f, breit=.075, farbe=(.62, .16, .10), schnalle=None); T.haarschopf(f, DUNK, .02, voll=.010, strubbel=.3); kegelhut(f); T.schuhe(f, 'bund', .10, (.30, .20, .13)); T.schild(f, .60, .60, 'rund', woelb=.06, buckel='bronze', rand='leder', grund=(.56, .38, .18), toenen=0, mal=m_wirbel(8, (.58, .14, .10), .0), vor=.045); T.speer(f, 2.5, spitze=.28, breit=.038)
@kit('S2_kris', 'schwert', 'schwert', rasse='as')
def _(f): schurz(f, .50, (.40, .19, .12), ton='braun', haar=DUNK); Wt.weste(f, (.15, .13, .17), .98) if False else None; T.guertel(f, breit=.10, farbe=(.74, .54, .18), schnalle=None); T.haarschopf(f, DUNK, .04, voll=.012, strubbel=.5); wulst(f, 'turban', _tuchmal((.36, .13, .11), True, (.74, .56, .22)), z=1.700, hoehe=.070, off=.020, bauch=1.05, zu=.72); T.armreif(f, 'Right', metall=True); T.schuhe(f, 'caligae', .05, (.42, .28, .16)); T.scheide(f, lang=.40, breit=.062, farbe=(.46, .26, .12), gurt=False); T.schild(f, .52, .52, 'rund', woelb=.05, buckel='bronze', rand='leder', grund=(.62, .46, .24), toenen=0, mal=m_wirbel(6, (.40, .13, .09), 1.6), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .46, .046, 'gladius', knauf='bronze', parier=.05)
# ---------- Mexiko: Jaguar und Adler ----------
@kit('U1_az_jaguar', 'schwert', 'schwert', rasse='as')
def _(f): X.baumwolle(f, .58, (.80, .76, .64)); anders(f, 'gambeson', flecken); T.guertel(f, breit=.07, farbe=(.55, .14, .10), schnalle=None); T.hose(f, (.66, .47, .24), weit=.010, unten=.12); anders(f, 'hose', flecken); tuch(f, (.66, .47, .24), None, weit=.05, off=.028); anders(f, 'tuch', flecken)
def _jag(f):
    for s in (1, -1): o = (s * .078, T.KY - .01, 1.812); pr = [(.030, .0), (.028, .016), (.016, .030), (.001, .034)]; T._k(f, 'ohr%d' % s, T.dreher(T.lin(pr, 12), 18, o), T.dreher(pr, 8, o), lambda p, n: L.haar(p, (0, 0, 1), (.50, .34, .17), 3), 1.)
    X.federkranz(f, [(.13, .25, .17), (.42, .12, .09)], 5, .20, .7, 1.80); T.schuhe(f, 'caligae', .10, (.40, .28, .16)); T.schild(f, .58, .58, 'rund', woelb=.03, buckel=None, grund=(.13, .24, .20), toenen=0, mal=X.m_az, rand='leder', vor=.045); X.holzwaffe(f)
@kit('U1_az_adler', 'schwert', 'schwert', rasse='as')
def _(f): X.baumwolle(f, .60, (.80, .76, .64)); anders(f, 'gambeson', lambda m, p: federn(m, p, [(.30, .20, .12), (.42, .29, .17), (.70, .62, .48)])); T.guertel(f, breit=.07, farbe=(.55, .14, .10), schnalle=None); tuch(f, (.42, .29, .17), None, weit=.06, off=.026); anders(f, 'tuch', lambda m, p: federn(m, p, [(.74, .68, .56), (.62, .52, .38)], .026, .024))
def _adl(f):
    b = T.bez((0, T.KY - .10, 1.80), (0, T.KY - .19, 1.815), (0, T.KY - .215, 1.77), (0, T.KY - .205, 1.725), n=14); T._k(f, 'schnabel', T.schlauch(b, np.linspace(.036, .003, 14), 12), T.schlauch(b[::4], np.linspace(.036, .004, 4), 5), lambda p, n: L.leder(p, (.74, .52, .16), 3), 1.)
    X.federkranz(f, [(.34, .22, .13), (.72, .64, .50)], 9, .24, 1.35, 1.79); T.schuhe(f, 'caligae', .10, (.40, .28, .16)); T.schild(f, .58, .58, 'rund', woelb=.03, buckel=None, grund=(.44, .14, .09), toenen=0, mal=X.m_az, rand='leder', vor=.045); X.holzwaffe(f)
for _n, _z in (('U1_az_jaguar', _jag), ('U1_az_adler', _adl)): _a = X.K[_n]; X.K[_n] = (*_a[:4], lambda f, g=_a[4], z=_z: (g(f), z(f)))
# ---------- Europa im 18. Jahrhundert ----------
@kit('N2_hochland', 'muskete', 'schwert', 'leer')
def _(f): rock(f, .96, (.78, .66, .28), kreuz=True); kilt(f); haut(f, .60, bart=.35, haar=ROTB, arm=.45); T.guertel(f, ab=.030, breit=.05, farbe=(.09, .08, .075)); T.haarschopf(f, ROTB, .0, voll=.012); X.baermuetze(f); T.feder(f, (.125, T.KY - .02, 1.78), .20, .030, .10, lambda p, n: T.federmal(p, (.80, .77, .70)), name='hackle'); T.schuhe(f, 'stiefel', .30, (.62, .22, .18)); T.quaste(f, .93, (.78, .74, .66), .14) if False else None; muskete(f, True)
def linie18(f, aufschlag, hose, haar=BRAUN): rock(f, .60, aufschlag, kreuz=True); T.hose(f, hose, weit=.010); haut(f, .5, bart=.0, haar=haar, bein=False, arm=.45); T.haarschopf(f, haar, .05, voll=.012); dreispitz(f)
@kit('N1_karolin', 'muskete', 'schwert', 'leer')
def _(f): linie18(f, (.78, .62, .16), (.74, .60, .24), BLOND); T.guertel(f, ab=.026, breit=.06, farbe=(.70, .56, .26)); T.schuhe(f, 'stiefel', .44, (.10, .085, .075)); T.scheide(f, lang=.78, breit=.034, gurt=False, beschlag='bronze'); muskete(f, True)
@kit('N2_kontin', 'muskete', 'schwert', 'leer')
def _(f): linie18(f, (.80, .74, .58), (.78, .73, .62)); T.schuhe(f, 'stiefel', .30, (.12, .10, .09)); X.tornister(f); muskete(f, True)
@kit('N2_guerilla', 'muskete', 'schwert', 'leer')
def _(f): tunika(f, .84, 1.75, farbe=(.78, .74, .65), toenen=False); T.hose(f, (.32, .24, .17), weit=.020, unten=.36); haut(f, .5, ton='oliv', bart=.7, haar=DUNK, arm=.44); Wt.weste(f, (.24, .15, .10), .94); T.guertel(f, ab=.030, breit=.13, farbe=(.62, .15, .10), schnalle=None); T.haarschopf(f, DUNK, .03, voll=.012); T.ring_rand(f, lambda t: 1.715 + 0 * t, .024, .014, lambda p, n: L.stoff(p, (.62, .16, .11), False), 'stirnband'); X.filzhut(f, (.14, .11, .09), None); T.schuhe(f, 'stiefel', .30, (.50, .36, .22)); bandelier(f); T.scheide(f, lang=.32, breit=.040, gurt=False); muskete(f, lang=1.05)
NEU = ['A7_machimoi', 'A2_beduine', 'M4_tuareg', 'A9_skythe', 'M3_mamluk', 'N1_sipahi', 'N1_kizil', 'N2_bey', 'N1_kosak', 'S1_mansab', 'N2_sepoy', 'O1_kr_hwarang', 'O1_jp_sohei', 'S2_viet', 'S2_kris', 'U1_az_jaguar', 'U1_az_adler', 'N2_hochland', 'N1_karolin', 'N2_kontin', 'N2_guerilla']
# ---------- Looks: andere Gesichter, wo es passt eine andere Kopfbedeckung ----------
def look(f, n):
    import looks as K; ges = {'A9': (BLOND, .9), 'N1_kosak': (BRAUN, .0), 'N2_hochland': (BRAUN, .2), 'N1_karolin': (BRAUN, .1), 'N2_kontin': (GRAU, .2)}; h, b = next((v for k, v in ges.items() if n.startswith(k)), (DUNK, .55)); 
    if n not in ('M4_tuareg',): K.gesicht(f, 2 | 8, bart=b if n not in ('A7_machimoi', 'N2_sepoy', 'O1_kr_hwarang') else .12, haarf=h, alter=.75)
    if n in ('A7_machimoi', 'N2_guerilla', 'S2_kris', 'N2_bey'):
        K.kopf(f, 1 | 2)
        if n == 'A7_machimoi': K.haare(f, 4 | 8, DUNK, .015, voll=.016, strubbel=.4); K.band(f, 4 | 8, (.84, .80, .70))
        elif n == 'N2_guerilla': K.haare(f, 4 | 8, DUNK, .04, voll=.014, strubbel=1.2); K.band(f, 4 | 8, (.60, .16, .11))
        elif n == 'S2_kris': K.haare(f, 4 | 8, DUNK, .05, voll=.014, strubbel=1.); K.band(f, 4 | 8, (.74, .56, .22))
        else:
            with K.nur(f, 4 | 8): turban(f, (.82, .79, .70))
