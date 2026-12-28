"""Besondere europäische Einheiten (28.12.2026, Moritz): seltene Truppen mit eigener, auf Schlachtentfernung erkennbarer Silhouette.
Wird wie volk2.py am Ende von kits.py geladen; Looks (Gesichter) in look(). Pferd mit Rossharnisch: tiere.py <...> harnisch."""
import numpy as np, teile as T, malen as L, kits as X
from netz import ss, norm, fbm, vn, blech, gitter, schlauch, dreher
import netz as N
from kits import kit, tunika, haut, rock, muskete, brustplatte, linie, schnurrbart, saebel, beutel, DUNK, BRAUN, BLOND, ROTB, GRAU
A = L.A
NEU = ('A1_praetorianer', 'A7_silberschild', 'A2_heiligeschar', 'A6_gaesat', 'M2_plattenreiter', 'M2_gewalthaufe', 'M2_almogavar', 'N1_doppelsoeldner', 'N1_langerkerl', 'N2_graureiter', 'M3_naphtha')

def look(f, n):
    """vier Gesichter je Figur; Kopfbedeckung bleibt gleich (geschlossene Verbände)"""
    import looks as K
    if n == 'M2_plattenreiter': return
    if n == 'M3_naphtha':   # unter der Kapuze: dunkle Vollbärte, kein heller Typ
        K.gesicht(f, 2 | 8, bart=.85, haarf=DUNK, alter=.6); K.gesicht2(f, 8, bart=.95, haarf=DUNK, alter=.4); return
    h = {'A6_gaesat': (BLOND, ROTB), 'M2_almogavar': (DUNK, BRAUN), 'N2_graureiter': (BRAUN, ROTB), 'A2_heiligeschar': (DUNK, DUNK), 'A7_silberschild': (GRAU, DUNK)}.get(n, (BRAUN, DUNK))
    bart = {'N1_langerkerl': .2, 'N2_graureiter': .3, 'A1_praetorianer': .12}.get(n, .8)
    K.gesicht(f, 2 | 8, bart=bart, haarf=h[0], alter=.85 if n == 'A7_silberschild' else .6)
    K.gesicht2(f, 8, bart=min(1., bart + .2), haarf=h[1], alter=.35)

def metall(f, namen, farbe, rau=.32, glanz=.9, nur_vorn=False):
    """vorhandene Teile als blankes Metall bemalen (Muster und Relief bleiben darunter)"""
    for t in f.teile:
        if not t['n'].startswith(namen): continue
        def mal(p, n, alt=t['mal']):
            m = alt(p, n); q = np.ones(len(p)) * glanz
            if nur_vorn: q = q * ((n @ T.SN) > -.1)
            w = fbm(p, 11, 4, 3); c = A(*farbe) * (.78 + .34 * w)[:, None] * (.75 + .25 * np.clip(m['c'].mean(1) / .6, 0, 1.35))[:, None]
            m['c'] = L.mix(m['c'], np.clip(c, 0, 1), q); m['m'] = m['m'] * (1 - q) + q; m['r'] = m['r'] * (1 - q) + (rau + .18 * w) * q; m['k'] = np.where(q > .5, 0, m['k']); return m
        t['mal'] = mal

def stahl(p, n, fugen=()):
    m = L.eisen(p, 3, .08, .98)
    for z in fugen: k = np.exp(-((p[:, 2] - z) / .006) ** 2); m['h'] += .0035 * k; m['c'] = m['c'] * (1 - .35 * np.exp(-((p[:, 2] - z + .009) / .004) ** 2))[:, None]
    return m

# ================= Antike =================
def m_praet(X_, Y, x, y):
    """eigener Entwurf: Blitzbündel und Sterne"""
    a = np.abs(X_); yield X.G, linie(a - .72 * np.sqrt(np.clip(1 - (Y / .92) ** 2, 0, 1)), .045)
    for s in (1, -1):
        yield X.G, linie(a - .10 - .42 * (Y * s - .16), .040) * (Y * s > .16) * (Y * s < .74)
        yield X.G, linie(X_, .032) * (Y * s > .16) * (Y * s < .80)
    for cx, cy in ((.48, .36), (.48, -.36)):
        r = np.hypot(a - cx, (Y - cy) * 1.5); w = np.arctan2((Y - cy) * 1.5, a - cx); yield X.W, ss(.015, -.015, r - (.11 - .07 * np.abs(((w * 6 / (2 * np.pi)) % 1) - .5) * 2))

@kit('A1_praetorianer', 'schwert')
def _(f):
    tunika(f, .54, tief=700, borte=(.80, .76, .66)); haut(f, .54, bart=.12)
    T.linothorax(f, metall=True, muskel=True, saum=.74, farbe=(.62, .46, .24), rand=(.30, .06, .08)); T.guertel(f, ab=.028, cingulum=True, platten=12)
    T.helm_haube(f, 'bronze', spitz=.80, top=1.815, knauf=0, wangen=True, nackenschutz=.055, braue=True, stirnband=True)
    T.busch(f, T.bahn_kamm(f, 1.815, .045, .25, 3.0), .135, .028, (1.35, 1.28, 1.12), seg=16)   # hoher heller Kamm: schon von weitem zu sehen
    T.umhang(f, (.17, .055, .15), 0, .42, breit=1.08)
    T.schuhe(f); T.beinschiene(f, ('Left', 'Right')); T.scheide(f, gurt=False)
    T.schild(f, .70, 1.12, 'oval', zyl=.11, buckel='rund', rand='bronze', grund=(.20, .07, .17), toenen=0, mal=m_praet, vor=.055, oben=.04)
    X.GLAD(f)

def m_stern16(X_, Y, x, y):
    r = np.hypot(X_, Y); a = np.arctan2(X_, Y); q = np.abs(((a * 8 / (2 * np.pi)) + .5) % 1 - .5) * 2
    yield (.42, .43, .45), ss(.02, -.02, r - (.62 - .46 * q ** .7)); yield (.45, .46, .48), linie(r - .76, .025); yield (.40, .41, .43), linie(r - .90, .02)

@kit('A7_silberschild', 'sarissa', 'speer')
def _(f):
    tunika(f, .56, tief=620, borte=(.82, .80, .74)); haut(f, .56, ton='oliv', bart=.7, haar=GRAU)
    T.linothorax(f, metall=True, saum=.78, farbe=(.70, .70, .72), rand=(.22, .12, .30)); metall(f, ('panzer', 'klappe'), (.62, .63, .66), .34)
    T.guertel(f, ab=.028, breit=.03)
    T.helm_haube(f, 'eisen', spitz=.62, top=1.865, knauf=0, wangen=True, nackenschutz=.035, braue=True, stirnband=True)
    T.busch(f, T.bahn_kamm(f, 1.855, .026, .45, 2.75), .095, .022, (1.3, 1.27, 1.2))
    T.umhang(f, toenen=1, lang=.72, breit=.9)
    T.schuhe(f, 'stiefel', .24); T.beinschiene(f, ('Left', 'Right')); metall(f, ('schiene',), (.60, .61, .64), .36); T.scheide(f)
    T.schild(f, .70, .70, 'rund', woelb=.08, buckel=None, rand='eisen', grund=(.80, .81, .83), toenen=0, mal=m_stern16, vor=.05, d=1.3)
    metall(f, ('schild',), (.82, .83, .86), .28, .95, True)
    T.speer(f, 5.4, .30, spitze=.22, breit=.030, r=.0165, art='pike')

def m_heilig(X_, Y, x, y):
    """weisser Schild (Plutarch) mit purpurnem Randband und Palme, wie auf punischen Muenzen"""
    P = (.30, .07, .22); r = np.hypot(X_, Y); yield P, linie(r - .86, .045); a = np.abs(X_)
    yield P, linie(a, .048 + .030 * np.clip(-Y, 0, 1), .012) * (Y > -.58) * (Y < .22); yield P, linie(Y + .58, .028) * (a < .22)
    for hoehe, weit, ab in ((.60, .02, 0.), (.40, .34, 1.), (.16, .52, 1.), (-.06, .50, 1.)):
        t = np.clip(a / (weit + 1e-6), 0, 1)
        bahn = .20 + (hoehe - .20) * np.sin(t * np.pi * .62) / np.sin(np.pi * .62)
        if ab: yield P, linie(Y - bahn, .085 * (1 - .75 * t), .012) * (a < weit)
        else: yield P, ss(.012, -.012, np.hypot(X_ / .5, (Y - .40) / 1.6) - .14)
    for s in (1, -1): yield X.G, ss(.015, -.015, np.hypot(X_ - s * .12, Y - .08) - .065)

def federbusch(f, z, farbe=(.90, .88, .80), hoch=.34, n=3):
    for i, (x, neig) in enumerate(((0, .15), (-.045, .30), (.045, .30))[:n]):
        T.feder(f, (x, T.KY + .01, z - .02), hoch * (1. if i == 0 else .82), .052, neig + x * 2, lambda p, m, c=farbe: T.federmal(p, c), name='feder%d' % i)

@kit('A2_heiligeschar', 'speer', 'speer')
def _(f):
    tunika(f, .54, tief=760, farbe=(.80, .76, .68), toenen=False, borte=(.30, .07, .22)); haut(f, .54, ton='oliv', bart=.95, haar=DUNK)
    brustplatte(f); T.pteryges(f, 1.035, .76, (.80, .76, .66), (.30, .07, .22)); T.guertel(f, ab=.024)
    T.helm_haube(f, 'bronze', spitz=.82, top=1.83, knauf=.02, wangen=True, nackenschutz=.04, braue=True, stirnband=True)
    federbusch(f, 1.84)
    T.umhang(f, (.28, .065, .20), 0, .55)
    T.schuhe(f); T.beinschiene(f, ('Left', 'Right')); T.scheide(f, gurt=False)
    T.schild(f, 1.00, 1.00, 'rund', woelb=.11, buckel=None, rand='bronze', grund=(.90, .88, .80), toenen=0, mal=m_heilig, vor=.045, d=1.2)
    T.speer(f, 2.8, spitze=.30, breit=.045)

def m_gaes(X_, Y, x, y):
    """Knotenwirbel, Volksfarbe auf Holzweiß"""
    r = np.hypot(X_, Y * .55); a = np.arctan2(Y * .55, X_) + r * 5.
    yield (.86, .80, .64), linie(np.abs(((a * 2 / (2 * np.pi)) % 1) - .5) - .25, .09, .03) * (r < .46) * (r > .10)

@kit('A6_gaesat', 'speer', 'speer')
def _(f):
    T.hose(f, (.30, .32, .24), (.55, .30, .14)); X.kurzrock(f, .90, (.30, .16, .10), False); X.bloss(f, bart=.7, haar=BLOND)
    T.guertel(f, breit=.07, platten=8)
    T.haarschopf(f, (.72, .60, .38), .10, voll=.034, strubbel=3.8)   # gekalktes Haar, in Stacheln
    for i, (x, y, ne) in enumerate(((0, .02, .55), (-.05, .05, .7), (.05, .05, .7), (0, -.05, .25))):
        T.feder(f, (x, T.KY + y, 1.765), .17, .034, ne, lambda p, m: L.haar(p, (0, .3, 1), (.74, .63, .42), 4), name='schopf%d' % i)
    schnurrbart(f, BLOND); X.torques(f)
    for s in ('Right', 'Left'): T.armreif(f, s, metall=True)
    T.umhang(f, (.62, .60, .56), 1, .36, breit=1.22)   # weiter Mantel in Volksfarbe, Schultern bedeckt, Brust frei
    alt = f.teile[-1]['mal']
    def karo(p, n, alt=alt):
        m = alt(p, n); a = ((p[:, 0] / .085) % 1 < .34); b = ((p[:, 2] / .095) % 1 < .30); m['c'] = m['c'] * (1 - .28 * a - .26 * b)[:, None]; return m
    f.teile[-1]['mal'] = karo
    T.schuhe(f, 'bund', .10)
    T.schild(f, .48, 1.20, 'sechseck', zyl=.05, spina=True, rand='bronze', mal=m_gaes, grund=(.50, .34, .19), toenen=0, vor=.05, oben=.02)   # schmaler und in Holzton: der nackte Oberkoerper bleibt sichtbar
    T.speer(f, 2.5, spitze=.52, breit=.050)

# ================= Mittelalter =================
def armet(f):
    """geschlossener Helm des 15. Jh.: runde Glocke, spitzes Visier, Sehschlitz, Kinnreff"""
    pr = [(.096, -.150), (.104, -.11), (.108, -.06), (.112, -.015), (.111, .035), (.098, .078), (.066, .108), (.030, .122), (.001, .126)]
    def g(n, r):
        P, F = T.dreher(T.lin(pr, r) if r > 9 else pr, n, (0, 0, 0)); P = P * [1, 1.12, 1]; vorn = np.clip(-P[:, 1] / (np.hypot(P[:, 0], P[:, 1]) + 1e-6), 0, 1)
        P[:, 1] -= .070 * vorn ** 5 * np.exp(-((P[:, 2] + .048) / .048) ** 2); return P + [0, T.KY - .004, 1.70], F
    def mal(p, n):
        m = L.eisen(p, 3, .05, 1.14); x, z = np.abs(p[:, 0]), p[:, 2]; v = p[:, 1] < T.KY - .03
        sl = linie(z - 1.678, .0055, .0015) * (x < .085) * v; loch = (np.hypot((p[:, 0] % .018) - .009, (z % .018) - .009) < .004) * (z < 1.645) * (z > 1.605) * (x < .06) * v
        rand = linie(z - 1.695, .007, .002) * v + linie(z - 1.592, .005, .002); m['h'] += .003 * rand + .004 * np.exp(-(p[:, 0] / .006) ** 2) * (z > 1.74)
        m['c'] = m['c'] * (1 - .92 * np.clip(sl + loch, 0, 1))[:, None]; m['m'] *= 1 - sl; return m
    T._k(f, 'armet', g(52, 40), g(16, 8), mal, 1.5)

@kit('M2_plattenreiter', 'r_lanze', 'speer')
def _(f):
    T.hose(f, (.5, .5, .5), None, weit=.014); f.teile[-1]['mal'] = lambda p, n: stahl(p, n, (.86, .72, .56, .50, .44, .30, .14))
    h, l = f.gewand(saum=.90, armlang=1.82, weit=.016, falten=0., tief=900, rockw=(.20, .17)); f.teil('arme', h, l, lambda p, n: stahl(p, n, (1.36, 1.22, 1.12, 1.03, .96)), gew=f.rockgew, dichte=.8)
    haut(f, .5, bart=.3, bein=False, arm=.47, kopfz=350)
    brustplatte(f); f.teile[-1]['mal'] = lambda p, n: stahl(p, n, (1.06, 1.10))
    for s, b in ((1, 'LeftArm'), (-1, 'RightArm')):   # große Schulterstücke
        o = f.J[b]; pr = [(.085, -.052), (.093, -.012), (.078, .030), (.046, .056), (.001, .066)]; m = o + np.array([s * .012, 0, -.004]); ax = norm(np.array([s * .55, 0, 1.]))
        f.teil('schulter%d' % s, dreher(T.lin(pr, 14), 24, m, ax), dreher(pr, 9, m, ax), lambda p, n: stahl(p, n, (float(m[2]) - .022, float(m[2]) + .012)), gew=f.starr(b), dichte=.9)
    T.guertel(f, ab=.040, breit=.035, farbe=(.13, .08, .05), schnalle='bronze')
    armet(f)
    T.busch(f, T.bahn_kamm(f, 1.825, .035, 1.35, 3.3), .17, .040, (.62, .60, .56), toenen=1, seg=18)   # hoher Federbusch in Volksfarbe
    T.schuhe(f, 'stiefel', .30, (.35, .35, .37)); metall(f, ('schuh',), (.56, .57, .60), .42)
    T.scheide(f, lang=.90, breit=.036, gurt=False, beschlag='eisen')
    T.speer(f, 3.5, spitze=.22, breit=.036, r=.018, fahne=(.70, .14, .10))

def kreuz_wams(f, saum=.70):
    """Wams in Volksfarbe mit weißem durchgehendem Kreuz vorn und hinten (Feldzeichen der Eidgenossen)"""
    h, l = f.gewand(saum=saum, armlang=.62, weit=.030, falten=.8, tief=900, rockw=(.235, .20))
    def mal(p, n):
        m = L.stoff(p, (.62, .60, .56), True, saum); x, z = p[:, 0], p[:, 2]; rumpf = np.abs(x) < .215
        k = np.maximum(ss(.048, .042, np.abs(x)) * (z > 1.085) * (z < 1.425), ss(.048, .042, np.abs(z - 1.285)) * (np.abs(x) < .150)) * rumpf
        m['c'] = L.mix(m['c'], A(.86, .84, .78) * (.86 + .22 * vn(p, 40))[:, None], k); m['k'] = np.where(k > .5, 0, m['k']); m['h'] += .003 * k; return m
    f.teil('wams', h, l, mal, gew=f.rockgew, dichte=1.05)

@kit('M2_gewalthaufe', 'pike', 'speer', 'leer')
def _(f):
    tunika(f, .66, 1.80, farbe=(.78, .74, .66), toenen=False, tief=600); T.hose(f, (.70, .66, .56), (.40, .10, .08), weit=.016)
    haut(f, .5, bart=.85, haar=BRAUN, bein=False, arm=.45); kreuz_wams(f); T.guertel(f, ab=.040, breit=.05)
    T.haarschopf(f, BRAUN, .04); X.barett(f, (.10, .085, .08), (.86, .83, .75))
    T.schuhe(f, 'bund', .11, (.16, .12, .10)); T.scheide(f, seite=1, lang=.66, breit=.044, gurt=False, beschlag='eisen'); T.speer(f, 5.4, .30, spitze=.20, breit=.032, r=.0165, art='pike')

def wurfspeere(f):   # zwei Wurfspeere (Azcona) griffbereit auf dem Rücken
    for i, (x0, x1) in enumerate(((.13, -.15), (.17, -.07))):
        a, b = np.array([x0, .165 + .012 * i, .78]), np.array([x1, .20 + .012 * i, 2.02]); ax = norm(b - a)
        T.speer(f, float(np.linalg.norm(b - a)) + .20, .5, spitze=.26, breit=.040, r=.0095, schuh=False, ax=ax, G=(a + b) / 2, name='azcona%d' % i, knochen='Spine1')
    for t in f.teile:
        if t['n'].startswith('azcona'): t['g'] = 'koerper'

def teil_look(f, m, name, netz, mal, **k):
    """dasselbe Netz mit anderer Bemalung nur in den Looks m (Bit 1, 2, 4, 8)"""
    alt = f.marke; f.marke = m; f.teil(name, *netz, mal, **k); f.marke = alt

def wolle(farbe, s):
    """Schaffell und Ziegenfell: helle Locken, fleckig"""
    def mal(p, n):
        g = fbm(p, 55, 4, s); w = fbm(p, 13, 3, s + 2); c = A(*farbe) * (.66 + .44 * w + .50 * (g - .5))[:, None]
        rand = np.maximum(linie(np.abs(p[:, 0]) - .030, .007, .002) * (p[:, 1] < -.02) * (p[:, 2] < 1.42), ss(.835, .815, p[:, 2]))   # Ledersaum vorn und unten
        c = L.mix(c, A(.27, .16, .08) * (.8 + .4 * g)[:, None], rand)
        return L.M(len(p), np.clip(c, 0, 1), (g - .5) * .012 + (w - .5) * .006, .95)
    return mal

@kit('M2_almogavar', 'schwert')
def _(f):
    kittel = f.gewand(saum=.58, armlang=.55, weit=.014, falten=.9, tief=600)
    for m, farbe, sd in ((1 | 8, (.42, .23, .11), 0), (2 | 4, (.55, .42, .24), 4)):   # rotbraun und ockerbraun
        teil_look(f, m, 'tunika%d' % m, kittel, lambda p, n, c=farbe, sd=sd: L.stoff(p, c, False, .58, 1.6, sd), gew=f.rockgew, dichte=.6)
    haut(f, .58, ton='oliv', bart=1., haar=DUNK, arm=.20)
    weste = f.gewand(saum=.80, armlang=.13, weit=.034, falten=.25, tief=600, rockw=(.215, .185))
    for m, mal in ((1 | 2, wolle((.86, .78, .60), 11)), (4, wolle((.60, .47, .32), 23)),
                   (8, lambda p, n: L.leder(p, (.58, .39, .20), 6))):   # Schaffell, Ziegenfell, Lederwams
        teil_look(f, m, 'wams%d' % m, weste, mal, gew=f.rockgew, dichte=.65)
    T.guertel(f, ab=.046, breit=.075, farbe=(.22, .12, .06), schnalle='eisen')
    T.haarschopf(f, DUNK, .07, voll=.020, strubbel=2.0)
    for m, farbe in ((1 | 4, (.50, .31, .15)), (2 | 8, (.36, .21, .11))):   # Lederkappe in zwei Braun
        f.marke = m; T.helm_haube(f, 'dunkel', spitz=.80, top=1.812, knauf=.012, wangen=False, nackenschutz=0, naht=4, off=.028)
        for t in f.teile:
            if t['var'] == m and t['n'].startswith(('helm', 'haube')): t['mal'] = lambda p, n, c=farbe: L.leder(p, c, 8)
        f.marke = 255
    T.schuhe(f, 'bund', .09, (.46, .31, .17)); T.armreif(f, 'Right'); T.armreif(f, 'Left')
    for s in ('Left', 'Right'): T.beinschiene(f, (s,), 'eisen', .44, .12); f.teile[-1]['mal'] = lambda p, n: L.leder(p, (.55, .39, .22), 4)   # helle Ledergamaschen
    wurfspeere(f); beutel(f)
    T.klinge(f, f.Gr[0], f.d['A_schwert'], X.FB, .50, .092, 'falcata', griff=.11, knauf=None, parier=False)   # Colltell

# ================= Neuzeit =================
@kit('N1_doppelsoeldner', 'zweihand', 'schwert', 'leer')
def _(f):
    X.geschlitzt(f, .70, (.84, .80, .70), None); T.hose(f, (.60, .14, .10), (.80, .66, .26), weit=.026)
    haut(f, .5, bart=1., haar=ROTB, bein=False, arm=.44); brustplatte(f); metall(f, ('panzer', 'brust'), (.36, .37, .40), .34); T.guertel(f, ab=.034, breit=.05)
    T.haarschopf(f, ROTB, .04); X.barett(f, (.16, .11, .09), (.62, .10, .08))
    T.feder(f, (-.08, T.KY + .02, 1.765), .34, .060, 1.4, lambda p, m: T.federmal(p, (.86, .82, .72)), name='hutfeder3')
    T.schuhe(f, 'bund', .09, (.16, .12, .10)); T.scheide(f, seite=1, lang=.36, breit=.05, gurt=False)
    ax = f.d['A_schwert']; T.klinge(f, f.Gr[0], ax, X.FB, 1.18, .064, 'lang', griff=.44, knauf='eisen', parier=.19, griffarbe=(.36, .16, .09))
    a_, fl = norm(np.array(ax, 'f8')), np.array(X.FB, 'f8'); fl = norm(fl - a_ * (fl @ a_)); g0 = f.Gr[0] + a_ * (.44 / 2 + .22)
    for s in (1, -1):   # Parierhaken über der Fehlschärfe
        pts = np.stack([g0 + fl * s * .02, g0 + fl * s * .085 + a_ * .02, g0 + fl * s * .10 + a_ * .075])
        T._w(f, 'haken%d' % s, schlauch(T.lin(pts, 10), .010, 6), schlauch(pts, .011, 3), lambda p, n: L.eisen(p, 5, .15, 1.1), .6)

def uniform(f, farbe):
    """Tuch des Rocks in fester Regimentsfarbe statt Volksfarbe; Aufschlaege, Knoepfe und Riemen bleiben"""
    t = f.teile[-1]; assert t['n'] == 'rock'
    def mal(p, n, alt=t['mal']):
        m = alt(p, n); q = m['k'] > .5; c = np.array(m['c']); c[q] = np.clip(c[q] / .62 * A(*farbe), 0, 1); m['c'] = c; m['k'] = np.where(q, 0, m['k']); return m
    t['mal'] = mal

def grenadiermuetze(f):
    """Preußische Grenadiermütze: hohes, spitzes Messingblech vorn, Stoffbeutel dahinter, Puschel"""
    b0, H = 1.712, .34
    def schild_(nu, nv, d=0.):
        u, v = np.meshgrid(np.linspace(-1, 1, nu), np.linspace(0, 1, nv), indexing='ij'); w = .098 * np.clip(1 - v ** 1.7, 0.03, 1) * (1 + .12 * np.sin(v * np.pi)); z = b0 + v * H
        x = u * w; y = T.KY - .118 + .045 * np.abs(u) ** 2 + .030 * v + d; Xa = np.stack([x, y, z], -1); P, F = blech(Xa, .006); return (P, F) if N.normalen(*gitter(Xa))[:, 1].mean() < 0 else blech(Xa[::-1], .006)
    def mm(p, n):
        m = L.bronze(p, 2, .1, 1.18); x, z = p[:, 0], p[:, 2]; v = p[:, 1] < T.KY - .06
        r = np.hypot(x, (z - 1.82) * 1.1); a = np.arctan2(x, z - 1.82); strahl = (np.abs(((a * 12 / (2 * np.pi)) % 1) - .5) < .18) * (r > .030) * (r < .065)
        rand = np.exp(-((z - b0 - .012) / .006) ** 2); m['h'] += v * (.004 * ss(.030, .022, r) + .0025 * strahl) + .003 * rand
        u = ss(b0 + .058, b0 + .050, z) * v; q = L.stoff(p, (.80, .76, .66), False); q['h'] += .002 * np.sin(x * 260) * np.sin(z * 260); return L.ueber(m, q, u)
    T._k(f, 'muetzenschild', schild_(20, 26), schild_(7, 8), mm, 1.4)
    pr = [(.104, 1.700), (.106, 1.745), (.094, 1.81), (.070, 1.88), (.044, 1.945), (.020, 1.995), (.001, 2.01)]
    def g(n, r):
        P, F = T.dreher(T.lin(pr, r) if r > 7 else pr, n, (0, 0, 0)); return P + [0, T.KY - .004, 0], F
    def stoffm(p, n):
        m = L.stoff(p, (.62, .60, .56), True, None, 1.4, 5); q = linie(p[:, 2] - 1.735, .024, .003); c = L.stoff(p, (.82, .79, .70), False); return L.ueber(m, c, q)
    T._k(f, 'muetzenbeutel', g(40, 22), g(12, 0), stoffm, 1.)
    T.busch(f, np.stack([np.zeros(6), np.full(6, T.KY - .045), np.linspace(2.015, 2.07, 6)], 1), .026, .024, (.62, .60, .56), 'pompon', .7, toenen=1, seg=8)

@kit('N1_langerkerl', 'muskete', 'schwert', 'leer')
def _(f):
    rock(f, .66, (.66, .09, .07), kreuz=False, weit=.016); uniform(f, (.085, .125, .34))   # dunkelblau mit roten Aufschlaegen
    def weste(p, n, alt=f.teile[-1]['mal']):   # rote Weste unter dem offenen Rock
        m = alt(p, n); z = p[:, 2]; q = ss(.008, .0, np.abs(p[:, 0]) - (.018 + .040 * ss(1.40, 1.08, z))) * (p[:, 1] < -.03) * (z > 1.03) * (z < 1.40)
        m['c'] = L.mix(m['c'], A(.66, .09, .07) * (.8 + .3 * vn(p, 50))[:, None], q); return m
    f.teile[-1]['mal'] = weste; T.hose(f, (.64, .09, .07), weit=.008)
    haut(f, .5, bart=.15, haar=DUNK, bein=False, arm=.45); schnurrbart(f, DUNK); T.haarschopf(f, DUNK, .0, voll=.012)
    T.guertel(f, ab=.024, breit=.06, farbe=(.80, .72, .50))
    grenadiermuetze(f); T.schuhe(f, 'stiefel', .48, (.86, .84, .78)); bandelier_weiss(f)
    T.scheide(f, lang=.62, breit=.032, gurt=False, beschlag='bronze'); muskete(f, True, lang=1.12)

def bandelier_weiss(f):   # Patronentasche an der Hüfte
    o = np.array([-.20, .09, .98])
    def g(n):
        u = np.linspace(-1, 1, n); Q = np.stack(np.meshgrid(u, u, u, indexing='ij'), -1).reshape(-1, 3); Q = Q[np.abs(Q).max(1) > .999]; import scipy.spatial as sp
        P = Q * A(.040, .085, .075); H = sp.ConvexHull(P); F = H.simplices; v = P[F]; nn = np.cross(v[:, 1] - v[:, 0], v[:, 2] - v[:, 0]); F = np.where((np.einsum('ij,ij->i', nn, v.mean(1)) < 0)[:, None], F[:, ::-1], F); return P + o, F
    f.teil('tasche', g(6), g(2), lambda p, n: L.leder(p, (.075, .062, .055), 4), gew=f.starr('Hips') if 'Hips' in f.bones else None, dichte=.7)

@kit('N2_graureiter', 'r_lanze', 'speer', 'leer')
def _(f):
    rock(f, .76, (.09, .11, .32), kreuz=True, weit=.016); uniform(f, (.68, .075, .055))   # Scharlach mit dunkelblauen Aufschlaegen (Royal Scots Greys)
    T.hose(f, (.82, .80, .72), weit=.010)
    haut(f, .5, bart=.3, haar=BRAUN, bein=False, arm=.45); schnurrbart(f, BRAUN); T.guertel(f, ab=.024, breit=.055, farbe=(.80, .76, .64))
    T.haarschopf(f, BRAUN, .0, voll=.012); X.baermuetze(f)
    T.busch(f, np.stack([np.full(8, .112), np.full(8, T.KY - .035), np.linspace(1.80, 2.08, 8)], 1), .026, .022, (.86, .84, .78), 'stutz', .7, seg=8)
    T.schuhe(f, 'stiefel', .50, (.060, .056, .054)); T.scheide(f, lang=.92, breit=.036, gurt=False, beschlag='bronze')
    saebel(f, 1.00, .040, .0, 'spatha')

# ================= Naphthawerfer (naffat) =================
def tontopf(f, name, o, ax, r, gew, gruppe='koerper', hals=.040):
    """spitzkugeliges Tongefaess (Naphthatopf, islamische Funde 9.-13. Jh.): Hals mit Wulst, bauchig, spitzer Boden; ax zeigt vom Hals zum Boden"""
    pr = [(.001, -r - hals), (.021, -r - hals), (.023, -r - hals + .010), (.015, -r - hals + .016), (.017, -r), (.62 * r, -.80 * r), (.94 * r, -.34 * r), (r, .04 * r), (.86 * r, .48 * r), (.52 * r, .90 * r), (.24 * r, 1.22 * r), (.001, 1.42 * r)]
    def mal(p, n):
        w = fbm(p, 22, 4, 2); g = fbm(p, 90, 3, 5); c = A(.40, .20, .10) * (.62 + .55 * w + .25 * (g - .5))[:, None]; t = (p - o) @ ax
        band = linie(t + .10 * r, .10 * r, .004) + linie(t - .46 * r, .045 * r, .003); c = L.mix(c, A(.10, .07, .05) * (.8 + .4 * g)[:, None], np.clip(band, 0, 1) * .85)
        return L.M(len(p), np.clip(c, 0, 1), (g - .5) * .0010 - .0012 * band, .70 + .2 * w)
    f.teil(name, T.dreher(T.lin(pr, 28), 28, o, ax), T.dreher(pr, 10, o, ax), mal, gew=gew, dichte=1.5, gruppe=gruppe)

def brandtopf(f):
    """Topf in der Wurffaust, am Hals gefasst, mit glimmender Lunte; Koordinaten im fertigen Stand, teil() rechnet in die alte Lage zurueck"""
    C, g, a = (np.array(f.griff[k]) for k in ('C', 'g', 'galt')); alt = lambda q: a + (np.asarray(q, 'f8') - g) @ C.T
    ax = norm(np.array([-.53, -.72, -.46])) @ C; r = .082; o = g + ax * (r + .050); oa, axa = alt(o), ax @ C.T
    tontopf(f, 'topf_hand', oa, axa, r, f.starr('RightHand'), 'waffe', .052)
    hoch = norm(np.array([0, 0, 1.]) - ax * ax[2]); hals = o - ax * (r + .050)
    pts = np.stack([hals + ax * .040, hals + ax * .030 + hoch * .040, hals + ax * .012 + hoch * .068, hals + ax * .008 + hoch * .100])   # ueber dem Faustruecken, nicht in den Arm
    f.teil('lunte', schlauch(alt(T.lin(pts, 16)), .0085, 8), schlauch(alt(pts), .009, 4), lambda p, n: L.stoff(p, (.30, .23, .14), False, None, 2.), gew=f.starr('RightHand'), dichte=.7, gruppe='waffe')
    ende = pts[-1]; fl = [(.001, -.016), (.028, .0), (.034, .022), (.022, .060), (.010, .090), (.001, .115)]
    def glut(p, n):
        z = np.clip((((p - a) @ C + g - ende)[:, 2] + .016) / .131, 0, 1); c = L.mix(np.broadcast_to(A(1., .86, .38), (len(p), 3)), A(.90, .27, .03), ss(.15, .75, z)); return L.M(len(p), c * (.9 + .2 * vn(p, 90))[:, None], 0., 0.)   # Rauheit 0 = leuchtet (Schlachtshader)
    f.teil('flamme', T.dreher(T.lin(fl, 14), 14, alt(ende), np.array([0, 0, 1.]) @ C.T), T.dreher(fl, 7, alt(ende), np.array([0, 0, 1.]) @ C.T), glut, gew=f.starr('RightHand'), dichte=.8, gruppe='waffe')

def kapuze(f):
    """schwere Filzkapuze mit Schulterkragen, Gesicht frei"""
    farbe = (.115, .095, .078)
    def mal(p, n):
        m = L.stoff(p, farbe, False, None, 2.2, 7); m['h'] += .0016 * (fbm(p, 55, 3, 4) - .5); q = linie(p[:, 2] - 1.470, .007, .002); m['c'] = L.mix(m['c'], A(.24, .17, .10), q * .8); return m
    T._k(f, 'kapuze_oben', T.kalotte(f, 1.722, .118, .80, .030, 56, 18), T.kalotte(f, 1.722, .118, .80, .030, 16, 6), mal, 1.2)
    def vorh(nu, nv): return T.schale(f, lambda u, v: .78 + .20 * np.sin(v * np.pi) * 0 + u * (2 * np.pi - 1.56), lambda u, v: 1.735 - .195 * v, lambda u, v: .030 + .018 * v + .006 * np.sin(u * 37) * v, .007, nu, nv)
    T._k(f, 'kapuze_fall', vorh(64, 20), vorh(18, 6), mal, 1.1)
    def kr(nu, nv):
        th = np.linspace(0, 2 * np.pi, nu, endpoint=False); X = []
        for v in np.linspace(0, 1, nv):
            falte = 1 + .045 * np.sin(th * 11) * v; rx = (.092 + .130 * v ** .7) * falte; ry = (.100 + .062 * v ** .7) * falte; z = 1.560 - .150 * v - .028 * v * np.cos(th) ** 2
            X.append(np.stack([np.sin(th) * rx, .004 - np.cos(th) * ry, z], -1))
        P, F = N.gitter(np.array(X), zu_v=True); q = P - [0, 0, 1.3]
        return (P, F) if (N.normalen(P, F) * q).sum() > 0 else (P, F[:, ::-1])
    f.teil('kragen', kr(72, 14), kr(20, 5), mal, gew=lambda P: f.gew(P, 10), dichte=.9)

@kit('M3_naphtha', 'schleuder', 'speer', 'leer')
def _(f):
    X.kaftan(f, .38, tief=760); T.hose(f, (.16, .13, .10))
    f.teile[0]['mal'] = lambda p, n, alt=f.teile[0]['mal']: dict(alt(p, n), c=alt(p, n)['c'] * .45)   # Rock darunter in gedeckter Volksfarbe (Aermel, Saum)
    haut(f, .5, ton='oliv', bart=.9, haar=DUNK, bein=False, arm=.44)
    # schwerer Lederrock darueber (mit Talk und Essig getraenkt, gegen die eigene Flamme)
    h, l = f.gewand(saum=.60, armlang=.50, weit=.032, falten=.9, tief=1100, rockw=(.250, .215))
    def leder_(p, n):
        m = L.leder(p, (.125, .080, .048), 9); x, z = p[:, 0], p[:, 2]; naht = linie(np.abs(x) - .030, .004, .0015) * (p[:, 1] < -.02) * (z < 1.40) + linie(z - .625, .006, .002)
        m['c'] = L.mix(m['c'], A(.30, .21, .12), np.clip(naht, 0, 1) * .8); russ = ss(.52, .74, fbm(p, 8, 3, 21)); m['c'] = m['c'] * (1 - .45 * russ)[:, None]; m['h'] -= .0014 * np.clip(naht, 0, 1); return m
    f.teil('wams', h, l, leder_, gew=f.rockgew, dichte=1.05)
    T.guertel(f, ab=.042, breit=.085, farbe=(.22, .13, .07), schnalle='eisen')
    kapuze(f); T.schuhe(f, 'stiefel', .34, (.13, .085, .055))
    for s in ('Right', 'Left'): T.armreif(f, s, .95, (.085, .058, .038))   # lange Stulpen
    for i, (x, y, z) in enumerate(((.225, -.045, .915), (.235, .065, .905))):   # Vorrat: zwei Toepfe am Guertel
        tontopf(f, 'topf%d' % i, np.array([x, y, z]), np.array([0, 0, -1.]), .060, f.starr('Hips'), 'scheide', .030)
    brandtopf(f)
