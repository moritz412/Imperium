"""Looks: mehrere Köpfe, Gesichter und Schilde in EINER Figur (24.12.2026).
Jedes Teil trägt eine Bitmaske; der Schlachtkern zeigt je Mann nur den Look seiner Nummer (0–3). Textur und Zeichenaufruf bleiben einer.
dazu(f, name) wird nach dem Grundbau aufgerufen: Kopfbedeckung der Grundfigur auf Look 0, Ersatz für 1, 2, 3."""
import contextlib, numpy as np, teile as T, malen as L
from netz import ss
import kits as X
BLOND, ROTB, BRAUN, DUNK, GRAU = X.BLOND, X.ROTB, X.BRAUN, X.DUNK, X.GRAU
A = L.A
@contextlib.contextmanager
def nur(f, m): a = f.marke; f.marke = m; yield; f.marke = a
def istkopf(t): P = t['l'][0]; return t['g'] == 'koerper' and not t['n'].startswith(('haut', 'auge', 'umhang')) and (P[:, 2].mean() > 1.585) and np.abs(P[:, 0]).max() < .32
def kopf(f, m):
    for t in f.teile:
        if istkopf(t) and t['var'] == 255: t['var'] = m
def nurname(f, namen, m):
    if 'schnauz' in namen: f.schnauz = [(m if a == 255 else a, b) for a, b in getattr(f, 'schnauz', [])]
    for t in f.teile:
        if t['n'].startswith(tuple(namen)) and t['var'] == 255: t['var'] = m
def gesicht(f, m, **kw):
    """zweites Gesicht (Bart, Haarfarbe, Alter) für die Looks m; Grundgesicht gilt für den Rest"""
    t = next(t for t in f.teile if t['n'] == 'haut_kopf' and t['var'] == 255); t['var'] = 255 & ~m; k = dict(ton=f.ton, bart=.5, haarf=BRAUN, alter=.4); k.update(kw); u = dict(t); u.update(mal=lambda p, n: L.haut(p, n, f.G, **k), var=m, d=t['d'] * .92); u.pop('hs', None)
    rg = np.random.default_rng(int(m) * 37 + int(f.form0.integers(1, 9999)))   # eigene Kopfform für diesen Look
    if f.kopf3:   # anderer Mann aus demselben Fotokopf: eigene Form, Bart, Haar, Alter
        import gesicht3d as G3; T0 = f.d['J'][G3.s_kopf(f)] - G3.kopf(f.kopf3).J[G3.s_kopf(f)]; alt, neu = f.feld3, G3.feld(f.kopf3, f.ordner, f.kit, int(m), augen=True, rasse=f.rasse); R0 = G3._Rueck(f.kopf3, T0, alt); ex = 1 - np.exp(-(np.linalg.norm(np.c_[np.abs(G3.kopf(f.kopf3).P[:, 0]), G3.kopf(f.kopf3).P[:, 1:]] - G3.kopf(f.kopf3).G[0], axis=1) / .024) ** 4)
        neu = alt + (neu - alt) * ex[:, None]; R1 = G3._Rueck(f.kopf3, T0, neu - alt); R1.t = R0.t; ko = lambda P: P + R1.feld(P - T0) * np.clip((P[:, 2] - 1.45) / .05, 0, 1)[:, None]
        u['mal'] = G3.maler(f.kopf3, f, L.HAUT[k['ton']], feld=neu, bart=k['bart'], haarf=k['haarf'], alter=k['alter'], info=(inf_ := {})); inf_['t'] = u; u['ges'] = G3.mimikgewicht(f.kopf3, f, neu); u['h'], u['l'] = (ko(u['h'][0]), u['h'][1]), (ko(u['l'][0]), u['l'][1]); u['d'] = t['d']; f.teile.append(u); return
    h, lo = (u['h'][0].copy(), u['h'][1]), (u['l'][0].copy(), u['l'][1]); f.gesichtsform(rg, h[0], lo[0], nase=.5); u['h'], u['l'] = h, lo; f.teile.append(u)
def haare(f, m, farbe, lang=.03, **k):
    with nur(f, m): T.haarschopf(f, farbe, lang, **k)
def band(f, m, farbe, leder=False, z=1.712):
    with nur(f, m): T.ring_rand(f, lambda t: z + 0 * t, .022, .008, (lambda p, n: L.leder(p, farbe, 3)) if leder else (lambda p, n: L.stoff(p, farbe, False)), 'stirnband')
def haube(f, m, metall='eisen', kamm=None, **k):
    with nur(f, m):
        T.helm_haube(f, metall, **k)
        if kamm: h, b, fa = kamm; T.busch(f, T.bahn_kamm(f, k.get('top', 1.8), .022, .45, 2.7), h, b, fa)
def schild2(f, m, *a, **k):
    nurname(f, ('schild',), 255 & ~m)
    with nur(f, m): T.schild(f, *a, **k)
def mantel(f, m, farbe=(.62, .60, .56), **k):
    with nur(f, m): T.umhang(f, farbe, **k)
def kapuze(f, m, farbe, toenen=False):   # Gugel: enge Stoffhaube
    with nur(f, m):
        a = len(f.teile); T.maschenhaube(f, weit=.055, off=.014)
        if f.kopf3: T._k(f, 'filz', T.kalotte(f, 1.668, .110, .95, .021, 48, 18), T.kalotte(f, 1.668, .110, .95, .021, 16, 7), None, 1.)   # Kapuze oben geschlossen (vorher schaute das Haar heraus)
        for t in f.teile[a:]: t['mal'] = lambda p, n: L.stoff(p, farbe, toenen, None, 1.4, 4)
# ---------- Familien ----------
def rom(f, n):
    kopf(f, 1); gesicht(f, 2 | 8, bart=.2, haarf=GRAU if n == 'A1_triarius' else BRAUN, alter=.85)   # Römer überwiegend rasiert (29.12.)
    haube(f, 2, 'bronze', kamm=(.075, .015, (.10, .08, .08)), spitz=.86, top=1.80, knauf=0, nackenschutz=.03, braue=True)
    with nur(f, 4): T.helm_montefortino(f, schmuck='schweif', farbe=(.42, .09, .06))
    haube(f, 8, 'eisen' if n == 'A1_legion' else 'bronze', spitz=.95, top=1.79, knauf=.035, nackenschutz=.05, stirnband=True)
def veles(f, n):
    kopf(f, 1 | 4); gesicht(f, 2 | 4, bart=.5, haarf=DUNK); haare(f, 2, DUNK, .02, strubbel=1.8); band(f, 2, (.55, .14, .09)); haube(f, 8, 'bronze', spitz=.95, top=1.785, knauf=.0, wangen=False, nackenschutz=0)
    schild2(f, 2 | 8, .88, .88, 'rund', woelb=.05, buckel='rund', mal=X.m_vier(X.W), vor=.045)
def hellas(f, n):
    ol = dict(haarf=DUNK); kopf(f, 1); gesicht(f, 2 | 8, bart=.95, alter=.8, **ol)
    haube(f, 2, 'bronze', spitz=.56, top=1.885, knauf=0, wangen=False, nackenschutz=0)   # Pilos
    haube(f, 4, 'bronze', kamm=(.085, .015, (.60, .56, .48)), spitz=.80, top=1.80, knauf=0, nackenschutz=.035, braue=True)
    haube(f, 8, 'bronze', kamm=(.07, .014, (.12, .10, .10)), spitz=.92, top=1.79, knauf=0, nackenschutz=.03, braue=True, stirnband=True)
    if n == 'A7_hoplit': schild2(f, 2, .92, .92, 'rund', woelb=.10, buckel=None, rand='bronze', grund=(.72, .54, .26), toenen=0, mal=X.m_eule, vor=.045)
    if n == 'A7_hellenistisch': schild2(f, 2 | 4, .64, 1.06, 'oval', zyl=.02, spina=True, mal=X.m_wirbel(9, X.G, .0), vor=.05, oben=.04)
def leicht_med(f, n):   # Schützen des Mittelmeerraums
    kopf(f, 1); ton = f.ton; hf = DUNK; gesicht(f, 2 | 4, bart=.85, haarf=hf, alter=.8)
    haare(f, 2, hf, .05, voll=.018, strubbel=1.6); X_ = f; 
    with nur(f, 4): X.filz(f)
    haare(f, 8, (.12, .085, .06), .0, voll=.014, strubbel=2.4); band(f, 8, (.52, .15, .10))
def punisch(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.4, haarf=DUNK, alter=.2)
    haube(f, 2, 'bronze', kamm=(.07, .015, (.50, .08, .06)), spitz=.80, top=1.81, knauf=0, nackenschutz=.035, braue=True); haube(f, 4, 'eisen', spitz=.66, top=1.87, knauf=.02, wangen=True, nackenschutz=.02); haare(f, 8, DUNK, .03, strubbel=1.8); band(f, 8, (.74, .68, .54))
    if n == 'A2_libysch': schild2(f, 2, .90, .90, 'rund', woelb=.07, buckel=None, rand='bronze', mal=X.m_stern(8, X.W), vor=.05)
    if n == 'A3_iberisch': schild2(f, 4, .62, 1.10, 'oval', zyl=.02, spina=True, mal=X.m_wirbel(5, X.R), vor=.05, oben=.05)
def numid(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.8, haarf=DUNK, alter=.8); haare(f, 2, DUNK, .08, voll=.024, strubbel=2.6); band(f, 2, (.74, .70, .60)); haare(f, 4, DUNK, .02, voll=.016, strubbel=1.6); haare(f, 8, (.10, .075, .06), .06, voll=.018, strubbel=1.4); band(f, 8, (.50, .30, .16), True)
def kelten(f, n):
    kopf(f, 1); hf = next((v for k, v in (('A6_keltisch', BLOND), ('A6_adlig', ROTB), ('A6_reiter', ROTB), ('A6_speer', BRAUN), ('A6_falx', BRAUN)) if k == n), BLOND); a, b = (ROTB, BRAUN) if hf == BLOND else (BLOND, ROTB if hf == BRAUN else BRAUN)
    nurname(f, ('schnauz',), 1 | 8)
    gesicht(f, 2, bart=.25, haarf=a, alter=.3); gesicht2(f, 4, bart=1., haarf=b, alter=.8)
    if n in ('A6_adlig', 'A6_reiter'): haube(f, 2, 'bronze', spitz=.9, top=1.81, knauf=.05, nackenschutz=.05, stirnband=True); haare(f, 4, b, .06, voll=.02, strubbel=1.8); haube(f, 8, 'eisen', kamm=(.05, .02, (.38, .10, .06)), spitz=.8, top=1.81, knauf=.0, nackenschutz=.05, naht=2)
    else:
        haube(f, 2, 'eisen', spitz=.88, top=1.80, knauf=.04, nackenschutz=.05, stirnband=True); haare(f, 4, b, .05, voll=.020, strubbel=1.4); haare(f, 8, (.66, .54, .34), .02, voll=.030, strubbel=3.4)   # gekalktes Haar
    with nur(f, 2 | 4): X.schnurrbart(f, a)
    if n in ('A6_keltisch', 'A6_adlig', 'A6_speer', 'A6_nackt'): schild2(f, 2 | 8, .60, 1.12, 'oval', zyl=.01, spina=True, mal=X.m_wirbel(3, X.G, 3.4), vor=.05, oben=.05)
    if not any(t['n'] == 'umhang' for t in f.teile): mantel(f, 4, (.42, .33, .22), toenen=0, lang=.72, pelz=n == 'A6_falx')
def gesicht2(f, m, **kw):   # drittes Gesicht
    t = next(t for t in f.teile if t['n'] == 'haut_kopf' and t['var'] & m == m); t['var'] &= ~m; k = dict(ton=f.ton, bart=.5, haarf=BRAUN, alter=.4); k.update(kw); u = dict(t); u.update(mal=lambda p, n: L.haut(p, n, f.G, **k), var=m); u.pop('hs', None)
    rg = np.random.default_rng(int(m) * 37 + int(f.form0.integers(1, 9999)))   # eigene Kopfform für diesen Look
    if f.kopf3:   # anderer Mann aus demselben Fotokopf: eigene Form, Bart, Haar, Alter
        import gesicht3d as G3; T0 = f.d['J'][G3.s_kopf(f)] - G3.kopf(f.kopf3).J[G3.s_kopf(f)]; alt, neu = f.feld3, G3.feld(f.kopf3, f.ordner, f.kit, int(m), augen=True, rasse=f.rasse); R0 = G3._Rueck(f.kopf3, T0, alt); ex = 1 - np.exp(-(np.linalg.norm(np.c_[np.abs(G3.kopf(f.kopf3).P[:, 0]), G3.kopf(f.kopf3).P[:, 1:]] - G3.kopf(f.kopf3).G[0], axis=1) / .024) ** 4)
        neu = alt + (neu - alt) * ex[:, None]; R1 = G3._Rueck(f.kopf3, T0, neu - alt); R1.t = R0.t; ko = lambda P: P + R1.feld(P - T0) * np.clip((P[:, 2] - 1.45) / .05, 0, 1)[:, None]
        u['mal'] = G3.maler(f.kopf3, f, L.HAUT[k['ton']], feld=neu, bart=k['bart'], haarf=k['haarf'], alter=k['alter'], info=(inf_ := {})); inf_['t'] = u; u['ges'] = G3.mimikgewicht(f.kopf3, f, neu); u['h'], u['l'] = (ko(u['h'][0]), u['h'][1]), (ko(u['l'][0]), u['l'][1]); u['d'] = t['d']; f.teile.append(u); return
    h, lo = (u['h'][0].copy(), u['h'][1]), (u['l'][0].copy(), u['l'][1]); f.gesichtsform(rg, h[0], lo[0], nase=.5); u['h'], u['l'] = h, lo; f.teile.append(u)
def nubien(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.6, haarf=DUNK, alter=.7); haare(f, 2, DUNK, .02, voll=.026, strubbel=1.2); band(f, 2, (.78, .72, .60)); haare(f, 4, DUNK, .0, voll=.008, strubbel=.3)
    with nur(f, 8): X.turban(f, (.78, .73, .62))
    if n == 'A8_aksum': schild2(f, 2 | 8, .72, .72, 'rund', woelb=.07, buckel='bronze', grund=(.56, .40, .24), toenen=0, mal=X.m_fell, vor=.045)
def frueh(f, n):   # Franken, Sachsen, Wikinger
    kopf(f, 1); gesicht(f, 2, bart=.6, haarf=BRAUN, alter=.3); gesicht2(f, 4, bart=1., haarf=ROTB if n != 'M1_huskarl' else GRAU, alter=.9)
    haube(f, 2, 'eisen', spitz=.72, top=1.84, knauf=0, wangen=False, nasal=True, nackenschutz=0, naht=6, stirnband=True)
    haare(f, 4, ROTB if n != 'M1_huskarl' else GRAU, .07, voll=.022, strubbel=1.6)
    if n == 'M1_huskarl' or n == 'M1_panzerreiter': haube(f, 8, 'eisen', spitz=.95, top=1.80, knauf=.012, wangen=True, nasal=True, nackenschutz=.03, naht=4, spange=True, braue=True)
    else: kapuze(f, 8, (.36, .30, .20))
    if n in ('M1_heerbann', 'M1_huskarl'): schild2(f, 2 | 4, .88, .88, 'rund', buckel='rund', mal=X.m_wirbel(5, (.86, .74, .40), 2.8) if n == 'M1_heerbann' else X.m_vier(X.S), vor=.045)
def byzanz(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.5, haarf=BRAUN, alter=.3); haube(f, 2, 'eisen', spitz=.62, top=1.88, knauf=.03, wangen=False, nackenschutz=.03, naht=4, stirnband=True); 
    haube(f, 4, 'eisen', kamm=(.04, .018, (.50, .09, .07)), spitz=.82, top=1.82, knauf=0, wangen=True, nackenschutz=.05, naht=8, off=.024)
    if n in ('M3_toxotes', 'M3_skutatos'): haare(f, 8, DUNK, .04, strubbel=1.4); band(f, 8, (.62, .16, .10))
    else: haube(f, 8, 'eisen', spitz=.75, top=1.85, knauf=.02, wangen=False, nasal=True, nackenschutz=0, naht=6, off=.024)
    if n in ('M3_skutatos', 'M3_thematen'): schild2(f, 2 | 8, .90, .90, 'rund', woelb=.04, buckel='rund', rand='eisen', mal=X.m_stern(8, X.G), vor=.045)
def hochma(f, n):
    if n == 'M2_ritter':
        kopf(f, 1 | 4); haube(f, 2, 'eisen', spitz=.62, top=1.87, knauf=0, wangen=False, nasal=True, nackenschutz=0, off=.024)
        with nur(f, 2 | 8): T.maschenhaube(f)
        haube(f, 8, 'eisen', spitz=.90, top=1.81, knauf=0, wangen=False, nackenschutz=0, off=.024); schild2(f, 2, .62, .84, 'dreieck', zyl=.05, buckel=None, mal=X.m_kreuz(X.G, .10), vor=.05); schild2b(f, 4, .62, .84, 'dreieck', zyl=.05, buckel=None, mal=X.m_sparren, vor=.05); return
    behalten = [t for t in f.teile if t['n'] == 'haube']
    for t in behalten: t['var'] = 1 | 2 | 8
    kopf(f, 1); gesicht(f, 2 | 4, bart=.95, haarf=ROTB, alter=.8)
    if n == 'M2_langbogen' or n in ('M2_pike', 'M2_hellebarde'): kapuze(f, 2, (.24, .30, .18) if n == 'M2_langbogen' else (.40, .16, .11)); 
    else: haube(f, 2, 'eisen', spitz=.95, top=1.80, knauf=0, wangen=False, nackenschutz=.03, off=.026)
    haare(f, 4, ROTB, .05, voll=.018, strubbel=1.4)
    if n in ('M2_knecht', 'M2_armbrust', 'M2_sergeant'): band(f, 4, (.60, .56, .46))
    if n == 'M2_knecht': 
        with nur(f, 8): X.eisenhut(f)
    else: haube(f, 8, 'eisen', spitz=.66, top=1.86, knauf=0, wangen=False, nasal=True, nackenschutz=0, off=.026)
    if n in ('M2_sergeant', 'M2_knecht'): schild2(f, 2 | 8, .62, .84, 'dreieck', zyl=.04, buckel=None, mal=X.m_vier(X.G) if n == 'M2_sergeant' else X.m_loewe, vor=.05)
def schild2b(f, m, *a, **k):   # weiterer Schild neben schild2
    for t in f.teile:
        if t['n'].startswith('schild') and t['var'] & m: t['var'] &= ~m
    with nur(f, m): T.schild(f, *a, **k)
def china(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.55, haarf=DUNK, alter=.8); arm = n == 'O1_cn_armbrust'
    if arm: haare(f, 2, DUNK, .0, voll=.014, strubbel=.4); band(f, 2, (.56, .14, .10)); X_dutt(f, 2)
    else: haube(f, 2, 'eisen', spitz=.68, top=1.86, knauf=.03, wangen=False, nackenschutz=.03, naht=6, stirnband=True); 
    if not arm:
        with nur(f, 2): T.quaste(f, 1.875, (.60, .12, .08))
    haare(f, 4, DUNK, .0, voll=.014, strubbel=.4); band(f, 4, (.20, .17, .15)); X_dutt(f, 4)
    haube(f, 8, 'eisen', spitz=.90, top=1.81, knauf=0, wangen=False, nackenschutz=.06, naht=4, off=.022)
    if n in ('O1_cn_speer', 'O1_cn_dao'): schild2(f, 2 | 8, .56, .84, 'eckig', zyl=.03, buckel=None, mal=X.m_stern(5, X.S), vor=.05)
def X_dutt(f, m):
    with nur(f, m): pr = [(.026, 0), (.031, .014), (.035, .034), (.024, .053), (.001, .060)]; o = (0, T.KY + .034, 1.742); T._k(f, 'dutt', T.dreher(pr, 16, o), T.dreher(pr[::2], 6, o), lambda p, n: L.haar(p, (0, 0, 1), DUNK, 3), 1.)
def japan(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.6, haarf=DUNK, alter=.8)
    with nur(f, 2): T.helm_haube(f, 'dunkel', spitz=1., top=1.795, knauf=.02, wangen=False, nackenschutz=.075, naht=12, off=.020, stirnband=True)
    with nur(f, 4):   # Jingasa
        pr = [(.215, -.030), (.15, .005), (.08, .040), (.02, .062), (.001, .064)]; T._k(f, 'hut', T.dreher(T.lin(pr, 18), 48, (0, T.KY, 1.738)), T.dreher(pr, 14, (0, T.KY, 1.738)), lambda p, n: L.leder(p, (.085, .065, .055), 4), 1.)
    haare(f, 8, DUNK, .0, voll=.012, strubbel=.4); band(f, 8, (.80, .77, .70)); X_dutt(f, 8)
def orient(f, n):
    kopf(f, 1); gesicht(f, 2 | 8, bart=.6, haarf=BRAUN, alter=.2); m = n in ('M3_ar_schwert', 'M3_ar_reiter')
    with nur(f, 2): X.turban(f, (.46, .16, .11) if not m else (.70, .64, .50))
    if m: haube(f, 4, 'eisen', spitz=.60, top=1.89, knauf=.03, wangen=False, nasal=True, nackenschutz=.03, naht=8, off=.022)
    else:
        with nur(f, 4): X.turban(f, (.62, .56, .42), spitz='eisen')
    haube(f, 8, 'eisen', spitz=.80, top=1.82, knauf=.02, wangen=False, nackenschutz=.05, stirnband=True) if m else kapuze(f, 8, (.76, .70, .58))
    if n in ('M3_ar_speer', 'M3_ar_schwert'): schild2(f, 2 | 4, .70, .70, 'rund', woelb=.06, buckel='bronze', rand='leder', mal=X.m_wirbel(8, X.G, 1.2), vor=.045)
def steppe(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.6, haarf=DUNK, alter=.8)
    if n == 'M3_st_lanze':
        with nur(f, 2): X.fellmuetze(f)
        haube(f, 4, 'eisen', spitz=.60, top=1.89, knauf=.04, wangen=True, nackenschutz=.03, naht=8, off=.022); haube(f, 8, 'eisen', kamm=(.05, .016, (.12, .10, .09)), spitz=.85, top=1.82, knauf=0, wangen=False, nackenschutz=.05, naht=4)
    else:
        with nur(f, 2): X.fellmuetze(f, (.52, .44, .33), (.22, .27, .36))
        haube(f, 4, 'eisen', spitz=.66, top=1.87, knauf=.03, wangen=False, nackenschutz=.03, naht=6, stirnband=True); haare(f, 8, DUNK, .10, voll=.012, strubbel=.8); band(f, 8, (.50, .30, .16), True)
def afrika(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.6, haarf=DUNK, alter=.7)
    with nur(f, 2): X.turban(f, (.30, .34, .46) if n != 'M4_af_reiter' else (.60, .52, .36))
    haare(f, 4, DUNK, .0, voll=.024, strubbel=1.); band(f, 4, (.60, .20, .10)); haare(f, 8, DUNK, .0, voll=.008, strubbel=.3)
    with nur(f, 8): X.feder1(f)
    if n == 'M4_af_speer': schild2(f, 2 | 8, .62, 1.05, 'sechseck', zyl=.02, buckel=None, grund=(.70, .60, .44), toenen=0, mal=X.m_fell, vor=.045, oben=.03)
def indien(f, n):
    kopf(f, 1); gesicht(f, 2 | 4, bart=.9 if n != 'S1_in_schwert' else .3, haarf=DUNK, alter=.7); hoch = n in ('S1_in_schwert', 'S1_in_reiter')
    with nur(f, 2): X.turban(f, (.72, .42, .16) if not hoch else (.60, .18, .12), 0)
    haare(f, 4, DUNK, .02, voll=.016, strubbel=.8); band(f, 4, (.74, .60, .26)); X_dutt(f, 4)
    if hoch: haube(f, 8, 'eisen', spitz=.66, top=1.87, knauf=.03, wangen=False, nasal=True, nackenschutz=.03, naht=4)
    else:
        with nur(f, 8): X.turban(f, (.80, .76, .66), 0, spitz='bronze')
    if n in ('S1_in_speer', 'S1_in_schwert'): schild2(f, 2 | 8, .66, .66, 'rund', woelb=.07, buckel='bronze', rand='bronze', mal=X.m_wirbel(12, X.G, .8), vor=.045)
def pulver(f, n):   # 16./17. Jahrhundert
    kopf(f, 1); 
    if n in ('N1_ar_musket',):
        gesicht(f, 2 | 4, bart=.5, haarf=BRAUN, alter=.2)
        with nur(f, 2): X.boerk(f)
        with nur(f, 4): X.turban(f, (.46, .16, .11))
        with nur(f, 8): X.turban(f, (.62, .56, .42), spitz='eisen')
        return
    if n == 'N1_as_musket': gesicht(f, 2 | 4, bart=.5, haarf=DUNK, alter=.8); haare(f, 2, DUNK, .0, voll=.014, strubbel=.4); band(f, 2, (.56, .14, .10)); X_dutt(f, 2); haube(f, 4, 'dunkel', spitz=.9, top=1.80, knauf=.02, wangen=False, nackenschutz=.05, naht=8); haube(f, 8, 'eisen', spitz=.70, top=1.85, knauf=.03, wangen=False, nackenschutz=.03, naht=6); return
    gesicht(f, 2, bart=.4, haarf=BLOND, alter=.2); gesicht2(f, 4, bart=1., haarf=GRAU, alter=.9)
    if n == 'N1_reiter':
        with nur(f, 2 | 8): X.filzhut(f, (.10, .085, .075), (.76, .72, .62)); T.haarschopf(f, BLOND, .07)
        haube(f, 4, 'eisen', spitz=.92, top=1.82, knauf=0, wangen=True, nackenschutz=.09, naht=6, braue=True, off=.022); return
    with nur(f, 2): X.filzhut(f, (.36, .28, .19), (.80, .76, .66)); T.haarschopf(f, BLOND, .07)
    with nur(f, 4): X.morion(f); T.haarschopf(f, GRAU, .03)
    with nur(f, 8): X.filzhut(f, (.20, .15, .11), None); T.haarschopf(f, DUNK, .06)
def napoleon(f, n):   # gleiche Uniform, verschiedene Gesichter, Gepäck
    gesicht(f, 2, bart=.15, haarf=BLOND, alter=.1); gesicht2(f, 4, bart=.85, haarf=DUNK, alter=.9)
    if n == 'N2_linie': 
        nurname(f, ('mantel',), 1 | 4); kopf(f, 1 | 2 | 4)
        with nur(f, 8): X.lagermuetze(f); T.haarschopf(f, BRAUN, .0, voll=.012)
    if n == 'N2_grenadier': nurname(f, ('schnauz',), 1 | 4 | 8)
def amerika(f, n):
    ha = X.AMH['haar']; kopf(f, 1); gesicht(f, 2 | 4, bart=0., haarf=ha, alter=.9)
    if n.startswith('U1_in'):
        haare(f, 2 | 8, ha, .05, voll=.012); band(f, 2, (.66, .22, .12)); band(f, 8, (.72, .62, .34))
        with nur(f, 4): X.lederhelm(f)
        with nur(f, 8): X.federkranz(f, [(.74, .56, .20), (.50, .14, .09)], 5, .15, .5, 1.76)
    elif n.startswith('U1_az'):
        haare(f, 2 | 4 | 8, ha, .05, voll=.014); band(f, 2, (.72, .62, .34)); band(f, 4 | 8, (.16, .32, .30))
        with nur(f, 2): X.federkranz(f, [(.74, .70, .58), (.50, .14, .09)], 7, .20, .9)
        with nur(f, 4): X.federkranz(f, [(.13, .25, .17)], 3, .30, .3)
    else:
        haare(f, 2 | 8, ha, .20, voll=.012); haare(f, 4, ha, .0, voll=.020, strubbel=1.6); band(f, 2, (.66, .58, .42)); band(f, 8, (.20, .16, .13), True)
        with nur(f, 2): X.federkranz(f, [(.80, .77, .70)], 1, .26, .0001 or 1)  if False else X.feder1(f)
        with nur(f, 8): X.federkranz(f, [(.20, .17, .15), (.62, .20, .12)], 3, .20, .3)
def mannschaft(f, n):
    kopf(f, 1); a, b = (DUNK, DUNK) if n in ('G0_mann', 'G5_mann', 'G6_mann') else (BLOND, GRAU); gesicht(f, 2, bart=.2, haarf=a, alter=.2); gesicht2(f, 4, bart=.95, haarf=b, alter=.9)
    if n == 'G5_mann':
        with nur(f, 2): X.turban(f, (.46, .16, .11))
        with nur(f, 4): X.turban(f, (.62, .56, .42))
        with nur(f, 8): X.boerk(f)
        return
    haare(f, 2, a, .02, voll=.014, strubbel=1.6 if n != 'G6_mann' else .4); band(f, 2, (.60, .54, .42))
    if n == 'G4_mann':
        with nur(f, 4 | 8): X.lagermuetze(f); T.haarschopf(f, b, .0, voll=.012)
    elif n == 'G6_mann': haare(f, 4 | 8, DUNK, .0, voll=.014, strubbel=.4); X_dutt(f, 4 | 8)
    elif n == 'G3_mann':
        with nur(f, 4 | 8): X.lagermuetze(f); T.haarschopf(f, b, .05)
    else:
        with nur(f, 4 | 8): X.filz(f)
def neue(f, n):
    if n == 'M1_berserker':
        kopf(f, 1 | 4); nurname(f, ('fell',), 1 | 4); gesicht(f, 2, bart=.9, haarf=BLOND, alter=.3); gesicht2(f, 4, bart=1., haarf=DUNK, alter=.9); haare(f, 2, BLOND, .10, voll=.028, strubbel=2.8); haare(f, 8, ROTB, .06, voll=.030, strubbel=3.2); schild2(f, 2 | 8, .86, .86, 'rund', buckel='rund', mal=X.m_vier(X.R), vor=.045)
    elif n == 'M2_templer':
        kopf(f, 1 | 4)
        with nur(f, 2 | 8): T.maschenhaube(f)
        haube(f, 2, 'eisen', spitz=.62, top=1.87, knauf=0, wangen=False, nasal=True, nackenschutz=0, off=.024)
        with nur(f, 8): X.eisenhut(f)
    elif n == 'N1_landsknecht':
        kopf(f, 1); gesicht(f, 2, bart=.4, haarf=BLOND, alter=.2); gesicht2(f, 4, bart=1., haarf=GRAU, alter=.9); 
        with nur(f, 2): X.barett(f, (.16, .15, .15), (.80, .62, .22)); T.haarschopf(f, BLOND, .05)
        with nur(f, 4): X.eisenhut(f); T.haarschopf(f, GRAU, .03)
        haare(f, 8, ROTB, .05, voll=.020, strubbel=1.8)
    elif n == 'N1_rodela':
        kopf(f, 1 | 8); gesicht(f, 2 | 4, bart=.5, haarf=BRAUN, alter=.3); haube(f, 2, 'eisen', spitz=.95, top=1.80, knauf=0, wangen=False, nackenschutz=.06, off=.022); haare(f, 4, BRAUN, .04, strubbel=1.4); band(f, 4, (.62, .14, .10)); schild2(f, 2 | 8, .62, .62, 'rund', woelb=.06, buckel='rund', rand='eisen', grund=(.30, .20, .13), toenen=2, mal=X.m_kreuz(X.G, .10), vor=.045)
    elif n == 'N1_janitschar':
        kopf(f, 1 | 4 | 8); gesicht(f, 4, bart=.85, haarf=DUNK, alter=.8); 
        with nur(f, 2): X.turban(f, (.80, .77, .68))
    elif n in ('N2_husar', 'N2_kuerass', 'N2_jaeger'):
        nurname(f, ('schnauz',), 1 | 8); gesicht(f, 2, bart=.12, haarf=BLOND, alter=.1); gesicht2(f, 4, bart=.8, haarf=DUNK, alter=.9)
        if n == 'N2_husar':
            nurname(f, ('umhang',), 1 | 4); kopf(f, 1 | 4)
            with nur(f, 2 | 8): X.tschako(f, (.84, .82, .76)); T.haarschopf(f, BRAUN, .03, voll=.012)
        if n == 'N2_jaeger':
            kopf(f, 1 | 4)
            with nur(f, 2 | 8): X.tschako(f, (.16, .30, .14)); T.haarschopf(f, BRAUN, .0, voll=.012)
    elif n == 'O1_ashigaru': kopf(f, 1 | 4); gesicht(f, 2 | 4, bart=.5, haarf=DUNK, alter=.8); haare(f, 2 | 8, DUNK, .0, voll=.012, strubbel=.4); band(f, 2, (.80, .77, .70)); band(f, 8, (.60, .15, .12)); X_dutt(f, 2 | 8)
FAM = {**{k: neue for k in ('M1_berserker', 'M2_templer', 'N1_landsknecht', 'N1_rodela', 'N1_janitschar', 'N2_husar', 'N2_kuerass', 'N2_jaeger', 'O1_ashigaru')}, 'G': mannschaft, 'A1_veles': veles, 'A2_libysch': punisch, 'A3_iberisch': punisch, 'A2_numidisch': numid, 'A4_balearisch': leicht_med, 'A7_toxotes': leicht_med, 'A1_': rom, 'A7_': hellas, 'A6_': kelten, 'A8_': nubien, 'M1_bogen': frueh, 'M1_': frueh, 'M2_': hochma, 'O1_cn': china, 'O1_jp': japan,
       'M3_ar': orient, 'M3_st_': steppe, 'M3_': byzanz, 'M4_': afrika, 'S1_': indien, 'N1_': pulver, 'N2_': napoleon, 'U1_': amerika}
def dazu(f, name):
    import volk2, besondere
    if name in besondere.NEU: besondere.look(f, name); return
    if name in volk2.NEU: volk2.look(f, name); return
    if name.startswith(('R1_', 'S2_', 'O1_kr_', 'O1_qing_')) or name in ('N1_strelitze', 'N1_fluegelhusar', 'N2_nizam'): import welt; welt.look(f, name); return
    for k in sorted(FAM, key=len, reverse=True):
        if name.startswith(k): FAM[k](f, name); return
