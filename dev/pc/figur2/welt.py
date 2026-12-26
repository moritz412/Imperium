"""Truppen der Völker außerhalb Roms (26.12.2026): Spätrom, Südostasien, Korea, Qing, Moskau, Polen, Osmanen um 1800.
Wird am Ende von kits.py geladen (trägt sich in K ein); Looks in LOOK, aufgerufen aus looks.dazu."""
import numpy as np, teile as T, malen as L, kits as X
from netz import ss, norm, fbm
from kits import kit, tunika, haut, kaftan, rock, DUNK, BRAUN, BLOND, ROTB, GRAU, FB, AR, G, W, S, m_stern, m_wirbel, linie, muskete, bandelier, brustplatte, turban, schurz, wulst
A = L.A
# ---------- Spätrom ----------
def m_spaet(X_, Y, x, y): r = np.hypot(X_, Y); a = np.arctan2(Y, X_); yield G, linie(r - .90, .035); yield W, linie(r - .52, .03); yield G, ss(.02, -.02, np.abs(np.sin(a * 8)) - .30) * ss(.54, .58, r) * ss(.88, .84, r); yield W, ss(.02, -.02, r - .30) * .9
def spaetrom(f, tief=700): tunika(f, .58, 1.75, farbe=(.80, .77, .68), toenen=False, tief=tief, borte=(.50, .13, .12)); T.hose(f, (.36, .30, .23)); haut(f, .5, bart=.55, haar=BRAUN, bein=False, arm=.44)
def kammhelm(f, metall='eisen', busch=True):   # zweischaliger Kammhelm der Spätantike
    T.helm_haube(f, metall, spitz=.92, top=1.80, knauf=0, wangen=True, nasal=True, nackenschutz=.045, naht=2, spange=True, stirnband=True, off=.020)
    if busch: T.busch(f, T.bahn_kamm(f, 1.80, .018, .40, 2.75), .045, .014, (.42, .09, .07))
def anorak(f): T.umhang(f, toenen=1, lang=.62)
@kit('R1_comitat', 'lang')
def _(f): spaetrom(f, 560); T.kettenhemd(f, .68, .62, tief=820, schulter=False); T.guertel(f, ab=.028, breit=.06, platten=12); kammhelm(f); T.schuhe(f, 'bund', .13); T.scheide(f, lang=.74, breit=.056, gurt=False); T.schild(f, .82, 1.02, 'oval', woelb=.05, buckel='rund', rand='leder', mal=m_spaet, vor=.05, oben=.02); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .74, .052, 'spatha', knauf='bronze', parier=.045)
@kit('R1_speer', 'speer', 'speer')
def _(f): spaetrom(f); T.guertel(f, breit=.06, platten=10); anorak(f); kammhelm(f, busch=False); T.schuhe(f, 'bund', .13); T.scheide(f, lang=.70, breit=.054); T.schild(f, .82, 1.02, 'oval', woelb=.05, buckel='rund', rand='leder', mal=m_spaet, vor=.05, oben=.02); T.speer(f, 2.4, spitze=.22)
# ---------- Südostasien: Khmer, Cham, Siam, Java ----------
SO = dict(ton='braun', haar=DUNK)
def m_naga(X_, Y, x, y): yield G, linie(np.abs(X_) - .74, .05); yield G, linie(X_ - .34 * np.sin(Y * 5), .05) * ss(.86, .80, np.abs(Y)); yield W, linie(np.abs(Y) - .84, .04)
def sampot(f, kurz=.62, farbe=(.62, .60, .56)):   # gewickelter Hüftrock mit herabhängender Stoffbahn, nackter Oberkörper
    schurz(f, kurz, farbe, ton='braun', haar=DUNK); f.teile[-1]; T.guertel(f, breit=.055, farbe=(.66, .48, .18), schnalle=None); T.schuhe(f, 'caligae', .10, (.36, .22, .13))
    g = lambda nu, nv: (lambda P: T.blech(P, .006))(np.array([[[x * (.075 + .03 * v), -(np.nan_to_num(f.radius(np.zeros(1), np.array([1.0])), nan=.14)[0]) - .035 - .055 * v ** .7 + T.KY * 0, 1.03 - .47 * v] for v in np.linspace(0, 1, nv)] for x in np.linspace(-1, 1, nu)]))
    f.teil('sampot', g(18, 24), g(4, 6), lambda p, n: _saum(p), gew=f.rockgew, dichte=.8)
def _saum(p): m = L.stoff(p, (.62, .60, .56), True, None); q = np.maximum(linie(np.abs(p[:, 0]) - .080, .010, .004), linie(((p[:, 2] - .56) % .09) - .045, .008, .003)); m['c'] = L.mix(m['c'], A(.76, .58, .24), q * .85); m['k'] = np.where(q > .4, 0, m['k']); return m
def helmkrone(f):   # hoher, gestufter Bronzehelm der Khmer-Offiziere
    pr = [(.100, -.012), (.103, .020), (.090, .050), (.093, .058), (.072, .088), (.075, .096), (.050, .124), (.052, .131), (.024, .160), (.010, .190), (.001, .200)]; T._k(f, 'krone', T.dreher(T.lin(pr, 40), 40, (0, T.KY, 1.712)), T.dreher(pr[::2], 12, (0, T.KY, 1.712)), lambda p, n: L.bronze(p, 3, .12, 1.0), 1.1)
@kit('S2_so_schwert', 'schwert', rasse='as')
def _(f): sampot(f); T.haarschopf(f, DUNK, .0, voll=.016, strubbel=.5); dutt(f); T.ring_rand(f, lambda t: 1.712 + 0 * t, .020, .008, lambda p, n: L.bronze(p, 4, .1), 'stirnband'); T.armreif(f, 'Right', metall=True); T.scheide(f, seite=1, lang=.60, breit=.044, farbe=(.30, .17, .10)); T.schild(f, .56, .98, 'eckig', zyl=.05, buckel='bronze', rand='bronze', mal=m_naga, vor=.05, oben=.04); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .62, .052, 'dao', krumm=.07, knauf='bronze', parier=.03)
@kit('S2_so_speer', 'speer', 'speer', rasse='as')
def _(f): sampot(f); T.haarschopf(f, DUNK, .0, voll=.014, strubbel=.5); dutt(f); T.armreif(f, 'Right', metall=True); T.schild(f, .56, .98, 'eckig', zyl=.05, buckel='bronze', rand='bronze', mal=m_naga, vor=.05, oben=.04); T.speer(f, 2.4, spitze=.30, breit=.044)
@kit('S2_so_bogen', 'bogen', 'bogen', 'schild', rasse='as')
def _(f): sampot(f, .66); T.haarschopf(f, DUNK, .02, voll=.014, strubbel=.8); T.ring_rand(f, lambda t: 1.712 + 0 * t, .022, .008, lambda p, n: L.stoff(p, (.62, .58, .50), True), 'stirnband'); T.koecher(f, farbe=(.42, .26, .14)); T.armreif(f, 'Left', metall=True); T.bogen(f, 1.55, 'einfach')
@kit('S2_so_reiter', 'r_lanze', 'speer', rasse='as')
def _(f): sampot(f, .60); T.hose(f, (.46, .36, .24)); T.haarschopf(f, DUNK, .0, voll=.012, strubbel=.5); helmkrone(f); T.armreif(f, 'Right', metall=True); T.schild(f, .54, .54, 'rund', woelb=.05, buckel='bronze', rand='bronze', mal=m_stern(10, G), vor=.045); T.speer(f, 2.7, spitze=.26)
def dutt(f): pr = [(.012, 0), (.030, .012), (.034, .034), (.022, .056), (.001, .062)]; o = (0, T.KY + .030, 1.768); T._k(f, 'dutt', T.dreher(pr, 16, o), T.dreher(pr[::2], 6, o), lambda p, n: L.haar(p, (0, 0, 1), DUNK, 3), 1.)
# ---------- Korea ----------
KR = dict(ton='ost', bart=.45, haar=DUNK, bein=False, arm=.44)
def filzhut(f, farbe=(.075, .065, .06)):
    T.haarschopf(f, DUNK, .0, voll=.008, strubbel=.3)
    return _filzhut(f, farbe)
def _filzhut(f, farbe):   # Jeonrip: schwarzer Filzhut, breite Krempe, roter Schweif
    pr = [(.205, .000), (.150, -.004), (.104, .004), (.100, .030), (.088, .070), (.050, .092), (.001, .098)]; T._k(f, 'hut', T.dreher(T.lin(pr, 26), 52, (0, T.KY, 1.728)), T.dreher(pr[::1], 14, (0, T.KY, 1.728)), lambda p, n: L.ueber(L.stoff(p, farbe, False, None, 1.4, 5), L.stoff(p, (.60, .14, .10), False), linie(p[:, 2] - 1.742, .008, .003) * (np.hypot(p[:, 0], p[:, 1] - T.KY) < .115)), 1.)
    T.quaste(f, 1.835, (.62, .10, .07), .13)
def joseon(f, tief=700): kaftan(f, .40, tief=tief); T.hose(f, (.80, .77, .70), unten=.10); haut(f, .5, **KR); weste(f); T.guertel(f, breit=.05, farbe=(.44, .15, .10), schnalle=None); T.schuhe(f, 'bund', .12, (.16, .13, .11))
def weste(f, farbe=(.10, .095, .10), saum=.60, nieten=False):   # ärmellose Überweste
    h, l = f.gewand(saum=saum, armlang=.16, weit=.026, falten=.7, tief=700, rockw=(.235, .20))
    def mal(p, n):
        m = L.stoff(p, farbe, False, saum); q = np.maximum(linie(p[:, 2] - saum - .014, .008, .003), linie(p[:, 0], .006, .002) * (p[:, 1] < T.KY)); m['c'] = L.mix(m['c'], A(.56, .14, .10), q * .9)
        if nieten: u, v = T.panzerkoord(f, p); d = np.hypot(((u / .055) % 1 - .5) * .055, ((v / .060) % 1 - .5) * .060); k = ss(.0075, .0055, d); m = L.ueber(m, L.bronze(p, 3, .1), k); m['h'] += .002 * k
        return m
    f.teil('gambeson', h, l, mal, gew=f.rockgew, dichte=.75)
@kit('O1_kr_speer', 'speer', 'speer', rasse='as')
def _(f): joseon(f); filzhut(f); T.schild(f, .62, .62, 'rund', woelb=.05, buckel='rund', rand='leder', mal=m_wirbel(3, G, 2.4), vor=.045); T.speer(f, 2.6, spitze=.26)
@kit('O1_kr_schwert', 'schwert', 'schwert', rasse='as')
def _(f): joseon(f); filzhut(f); T.scheide(f, seite=1, lang=.68, breit=.040, farbe=(.12, .09, .08), gurt=False); T.schild(f, .62, .62, 'rund', woelb=.05, buckel='rund', rand='leder', mal=m_wirbel(3, G, 2.4), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .70, .040, 'dao', krumm=.07, knauf='bronze', parier=.035)
@kit('O1_kr_bogen', 'bogen', 'bogen', 'schild', 'as')
def _(f): joseon(f); filzhut(f); T.koecher(f, 'huefte', (.13, .09, .08)); T.armreif(f, 'Left'); T.bogen(f, 1.15, 'komposit', (.40, .20, .11))
# ---------- Qing: Bannertruppen ----------
def sommerhut(f):   # kegelförmiger Hut mit roten Fransen und Knopf
    pr = [(.150, -.030), (.140, -.022), (.085, .035), (.030, .080), (.012, .090), (.014, .104), (.001, .112)]
    def mal(p, n):
        r = np.hypot(p[:, 0], p[:, 1] - T.KY); a = np.arctan2(p[:, 0], p[:, 1]); m = L.haar(p, (0, 0, -1), (.60, .12, .08), 4); m['c'] = m['c'] * (.7 + .5 * np.abs(np.sin(a * 22)))[:, None]; m = L.ueber(m, L.stoff(p, (.13, .10, .12), False), ss(.118, .124, r)); return L.ueber(m, L.bronze(p, 3, .05), ss(.022, .018, r))
    T._k(f, 'hut', T.dreher(T.lin(pr, 30), 52, (0, T.KY, 1.752)), T.dreher(pr, 14, (0, T.KY, 1.752)), mal, 1.)
def qing(f, tief=640): kaftan(f, .34, tief=tief); T.hose(f, (.24, .24, .30), unten=.10); haut(f, .5, ton='ost', bart=.15, haar=DUNK, bein=False, arm=.44); weste(f, (.115, .115, .17), .66, True); T.guertel(f, breit=.035, farbe=(.60, .50, .30), schnalle=None); T.schuhe(f, 'stiefel', .30, (.085, .075, .075)); zopf(f)
def zopf(f): b = T.bez((0, T.KY + .115, 1.66), (0, T.KY + .15, 1.50), (.01, T.KY + .165, 1.30), (.0, T.KY + .150, 1.10), n=22); f.teil('zopf', T.schlauch(b, np.linspace(.014, .006, 22), 8), T.schlauch(b[::7], np.linspace(.015, .007, 4), 4), lambda p, n: L.haar(p, (0, 0, -1), DUNK, 3), gew=lambda P: f.gew(P, 8), dichte=.7)
@kit('O1_qing_speer', 'speer', 'speer', rasse='as')
def _(f): qing(f); sommerhut(f); T.schild(f, .66, .66, 'rund', woelb=.07, buckel='rund', rand='leder', mal=X.m_tiger, vor=.045, grund=(.66, .46, .20), toenen=0); T.speer(f, 2.7, spitze=.26)
@kit('O1_qing_schwert', 'schwert', 'schwert', rasse='as')
def _(f): qing(f); sommerhut(f); T.scheide(f, seite=1, lang=.66, breit=.048, farbe=(.12, .16, .15), gurt=False); T.schild(f, .66, .66, 'rund', woelb=.07, buckel='rund', rand='leder', mal=X.m_tiger, vor=.045, grund=(.66, .46, .20), toenen=0); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .68, .056, 'dao', krumm=.09, knauf='bronze', parier=.035)
@kit('O1_qing_reiter', 'r_bogen', 'bogen', 'schild', 'as')
def _(f): qing(f, 560); sommerhut(f); T.koecher(f, 'huefte', (.40, .17, .11)); T.armreif(f, 'Left'); T.bogen(f, 1.45, 'komposit', (.50, .28, .13))
# ---------- Moskau: Strelitzen ----------
def pelzkappe(f, stoff=(.62, .60, .56), toenen=True, rand=(.30, .20, .12)):
    T._k(f, 'muetze', T.kalotte(f, 1.715, .125, 1.0, .014, 40, 14), T.kalotte(f, 1.715, .125, 1.0, .014, 12, 5), lambda p, n: L.stoff(p, stoff, toenen, None, 1.5, 5), 1.)
    def fell(p, n): m = L.haar(p, (.2, 0, 1), rand, 4); m['h'] = m['h'] * 1.8 + .004 * fbm(p, 45, 3, 2); return m
    wulst(f, 'pelzrand', fell, z=1.678, hoehe=.070, off=.018, bauch=1.03, zu=.72)
def riegel(f, namen=('tunika',), farbe=(.80, .64, .28), von=.80, bis=1.40, schritt=.078, breit=.085):   # Querriegel auf der Brust des Kaftans
    for t in f.teile:
        if t['n'].startswith(namen):
            alt = t['mal']; t['mal'] = lambda p, n, alt=alt: _riegel(alt(p, n), p, farbe, von, bis, schritt, breit)
def _riegel(m, p, farbe, von, bis, schritt, breit): v = (p[:, 1] < T.KY + .02) & (p[:, 2] > von) & (p[:, 2] < bis); q = linie(((p[:, 2] - von) % schritt) - schritt / 2, .0065, .002) * (np.abs(p[:, 0]) < breit) * v; q = np.maximum(q, linie(p[:, 0], .004, .0015) * v * .7); m['c'] = L.mix(m['c'], A(*farbe), q * .95); m['k'] = np.where(q > .4, 0, m['k']); m['h'] += .002 * q; return m
@kit('N1_strelitze', 'muskete', 'schwert', 'leer')
def _(f): kaftan(f, .32); riegel(f); T.hose(f, (.30, .26, .22), weit=.010); haut(f, .5, bart=1., haar=BRAUN, bein=False, arm=.44); T.guertel(f, breit=.045, farbe=(.34, .20, .12)); T.haarschopf(f, BRAUN, .02, voll=.012, strubbel=.6); pelzkappe(f); T.schuhe(f, 'stiefel', .34, (.40, .14, .09)); T.scheide(f, seite=1, lang=.70, breit=.044, gurt=False, neig=.3); bandelier(f); muskete(f, lang=1.10)
# ---------- Polen: Flügelhusaren ----------
def fluegel(f):   # zwei Holzbügel mit Adlerfedern am Rücken
    for s in (1, -1):
        b = T.bez((s * .085, T.KY + .15, 1.06), (s * .115, T.KY + .24, 1.52), (s * .125, T.KY + .24, 1.96), (s * .150, T.KY - .02, 2.12), n=30); T._k(f, 'fluegel%d' % s, T.schlauch(b, np.full(30, .011), 8), T.schlauch(b[::7], np.full(5, .012), 4), lambda p, n: L.stoff(p, (.56, .14, .10), False), .8, 'Spine1')
        H, Lo = [], []
        for i in range(17):
            k = 7 + i * 1.3; o = np.array([np.interp(k, range(30), b[:, a]) for a in range(3)]); d = b[min(29, int(k) + 1)] - b[int(k)]; d = norm(d); r = norm(np.cross([s * 1., 0, 0], d) * s); r = r if r[1] > -.2 else -r; r = norm(r + [s * .12, 0, -.12]); q = d; l = .20 - .003 * i
            g = lambda n: np.stack([np.stack([o + r * l * t - q * w * np.sin(np.pi * min(1, t * .86 + .10)) ** .35, o + r * l * t + q * w * np.sin(np.pi * min(1, t * .86 + .10)) ** .35]) for t in np.linspace(0, 1, n) for w in [.030]], 1)
            H.append(T.blech(g(8), .003)); Lo.append(T.blech(g(3), .004))
        T._k(f, 'federn%d' % s, T.fuege(*H), T.fuege(*Lo), lambda p, n: L.haar(p, (0, 1, .2), (.70, .66, .58), 3), .7, 'Spine1')
@kit('N1_fluegelhusar', 'r_lanze', 'speer', 'leer')
def _(f): kaftan(f, .52, tief=600); T.hose(f, (.60, .16, .11), weit=.010); haut(f, .5, bart=.0, haar=BRAUN, bein=False, arm=.44); X.schnurrbart(f, BRAUN); brustplatte(f); T.guertel(f, ab=.034, breit=.05, farbe=(.50, .34, .16)); T.helm_haube(f, 'eisen', spitz=.82, top=1.83, knauf=.025, wangen=True, nasal=True, nackenschutz=.085, naht=8, stirnband=True, off=.022); fluegel(f); T.schuhe(f, 'stiefel', .34, (.66, .46, .14)); T.armreif(f, 'Right', metall=True); T.scheide(f, lang=.80, breit=.044, gurt=False); T.speer(f, 4.2, spitze=.16, breit=.026, schuh=False, fahne=(.62, .60, .56))
# ---------- Osmanen und Orient um 1800: Nizam-i Cedid ----------
def fes(f):   # rote, weiche Filzkappe mit blauer Quaste
    pr = [(.113, -.006), (.113, .014), (.105, .060), (.094, .098), (.076, .112), (.001, .114)]; T._k(f, 'fes', T.dreher(T.lin(pr, 24), 44, (0, T.KY + .002, 1.699)), T.dreher(pr, 12, (0, T.KY + .002, 1.699)), lambda p, n: L.stoff(p, (.52, .09, .07), False, None, 1.4, 5), 1.); T.quaste(f, 1.830, (.10, .12, .24), .11)
@kit('N2_nizam', 'muskete', 'schwert', 'leer')
def _(f): rock(f, .84, (.56, .14, .10), kreuz=True, knopf=False); T.hose(f, (.72, .68, .58), weit=.030); haut(f, .5, bart=.75, **AR); T.guertel(f, ab=.024, breit=.09, farbe=(.60, .15, .10), schnalle=None); T.haarschopf(f, DUNK, .0, voll=.004, strubbel=.2); fes(f); T.schuhe(f, 'stiefel', .20, (.36, .19, .10)); muskete(f, True)
# ---------- Looks ----------
def look(f, n):
    import looks as K; kopf, gesicht, haare, band, haube, nur = K.kopf, K.gesicht, K.haare, K.band, K.haube, K.nur
    if n.startswith('R1'):
        kopf(f, 1 | 8); gesicht(f, 2 | 4, bart=.2, haarf=BLOND, alter=.3); haube(f, 2, 'eisen', spitz=.78, top=1.83, knauf=.015, wangen=True, nackenschutz=.03, naht=6, spange=True)
        with nur(f, 4): pannon(f)
        K.schild2(f, 2 | 8, .82, 1.02, 'oval', woelb=.05, buckel='rund', rand='leder', mal=X.m_wirbel(8, W, 1.4), vor=.05, oben=.02)
    elif n.startswith('S2'):
        kopf(f, 1 | 4) if n != 'S2_so_reiter' else kopf(f, 1 | 2 | 4 | 8); gesicht(f, 2 | 4, bart=.35, haarf=DUNK, alter=.7)
        if n != 'S2_so_reiter':
            with nur(f, 2): X.turban(f, (.56, .20, .12))
            haare(f, 8, DUNK, .03, voll=.016, strubbel=1.); band(f, 8, (.74, .56, .22))
    elif n.startswith('O1_kr'): kopf(f, 1 | 2 | 8); gesicht(f, 2 | 4, bart=.8, haarf=DUNK, alter=.85); haare(f, 4, DUNK, .0, voll=.012, strubbel=.4); band(f, 4, (.80, .77, .70)); K.X_dutt(f, 4)
    elif n.startswith('O1_qing'):
        kopf(f, 1 | 2 | 8); gesicht(f, 2 | 4, bart=.5, haarf=DUNK, alter=.8)
        with nur(f, 4): X.turban(f, (.13, .13, .18))
    elif n == 'N1_strelitze':
        kopf(f, 1 | 8); gesicht(f, 2 | 4, bart=.9, haarf=BLOND, alter=.4)
        with nur(f, 2 | 4): pelzkappe(f, (.24, .30, .42), False, (.46, .36, .24))
    elif n == 'N1_fluegelhusar': gesicht(f, 2 | 4, bart=.25, haarf=GRAU, alter=.8)
    elif n == 'N2_nizam':
        kopf(f, 1 | 4); gesicht(f, 2 | 4, bart=.35, haarf=DUNK, alter=.2)
        with nur(f, 2 | 8): X.turban(f, (.80, .77, .68))
def pannon(f):   # runde pannonische Filzkappe
    pr = [(.106, -.020), (.108, .020), (.104, .060), (.096, .072), (.001, .076)]; T._k(f, 'kappe', T.dreher(T.lin(pr, 20), 44, (0, T.KY + .006, 1.712)), T.dreher(pr, 12, (0, T.KY + .006, 1.712)), lambda p, n: L.haar(p, (0, 0, 1), (.26, .17, .11), 3), 1.)
