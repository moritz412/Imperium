"""PROBE „Bewegung“ (28.12.): Baukasten-Figuren gegen den Klon-Look. Eine Figur enthält mehrere Köpfe, Haare, Bärte, Helme, Rümpfe, Mäntel, Schilde und Waffen
als getrennte Netze mit EINER Textur; die Probe-Seite wählt je Mann einen Baustein je Fach. Aufruf (im Ordner dev/pc/figur2):
  python3 probe_teile.py <koerperordner> ../../proto/figuren [kelt aufgebot legion]
Ergebnis: probe_f2_<name>.json + _a/_n/_r.webp. Haar und Bart sind neutral gemalt und werden je Mann eingefärbt."""
import sys, os, json, time, numpy as np
O, AUS = sys.argv[1:3]; W = sys.argv[3:] or ['kelt', 'aufgebot', 'legion']; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import figur, kits as X, teile as T, malen as L, netz as N, backen2 as B
from netz import ss, vn
NEUTRAL = (.46, .40, .33)   # Haar/Bart: wird im Browser je Mann gefärbt

class Bau:
    def __init__(s, f): s.f = f; s.mod = []   # (fach, name)
    def modul(s, fach, name, fn):
        f = s.f; a = len(f.teile); bit = 1 << len(s.mod); f.marke = bit; fn(); f.marke = 255
        for t in f.teile[a:]: t['var'] = bit
        s.mod.append((fach, name))
    def basis(s, fn):
        a = len(s.f.teile); fn()
        for t in s.f.teile[a:]: t['var'] = -1   # in jedem Look sichtbar (alle Bits)

def kopf(f, nr, ton, bart, alter):   # eigene Kopfform, eigenes Alter, eigene Stoppeln
    vorher = len(f.teile); f.haut([('kopf', lambda P, W_: (P[:, 2] > 1.44) & (np.abs(P[:, 0]) < .125) & (P[:, 2] < 1.735), 900, 1.7)], ton=ton, bart=bart, haarf=(.17, .12, .08), alter=alter)
    for t in f.teile[vorher:]:
        if t['n'] == 'auge': continue
        rg = np.random.default_rng(1009 * nr + 17); h, lo = (t['h'][0].copy(), t['h'][1]), (t['l'][0].copy(), t['l'][1]); f.gesichtsform(rg, h[0], lo[0], nase=1.1); t['h'], t['l'] = h, lo
    f.teile = f.teile[:vorher] + [t for t in f.teile[vorher:] if t['n'] != 'auge']

def vollbart(f, dick, lang, name='vollbart'):
    m = f.G['mund']; P0, F0 = f.hP, N.tri(f.hF); nn = N.normalen(P0, F0); x, y, z = P0[:, 0], P0[:, 1], P0[:, 2]
    k = (z < m[2] + .012) & (z > m[2] - .062) & (y < -.035) & (np.abs(x) < .072) & ~((np.abs(x) < .028) & (np.abs(z - m[2]) < .012))
    Fk = F0[k[F0].all(1)]; P, F = N.aufraeumen(P0, Fk); n = N.normalen(P, F); tief = ss(m[2] - .005, m[2] - .055, P[:, 2])
    rau = vn(P, 160, 3) - .5; V = P + n * (.004 + dick * (.35 + tief) + .006 * rau)[:, None]; V[:, 2] -= lang * tief ** 1.5 * (1 + rau)
    hi = (V, F); lo = N.dezimiere(V, F, 220)
    f.teil(name, hi, lo, lambda p, nn_: L.haar(p, (0, -.25, -1), NEUTRAL, 3), gew=f.starr('Head'), dichte=1.1)

def axt(f):
    g = f.Gr[0]; ax = X.FB / np.linalg.norm(X.FB); a = g - ax * .09; b = g + ax * .56; q = N.norm(np.cross(ax, np.array([1., 0, 0])))
    T._w(f, 'axtschaft', T.schlauch(T.lin(np.array([a, g, b]), 16), .017, 8), T.schlauch(np.array([a, b]), .019, 4), lambda p, n: L.holz(p, ax, (.36, .24, .13), 3), .8)
    def blatt(nu, nv):
        V = np.zeros((nu, nv, 3))
        for i, u in enumerate(np.linspace(0, 1, nu)):
            for j, v in enumerate(np.linspace(-1, 1, nv)): V[i, j] = b - ax * (.07 - v * (.028 + .055 * u * u)) + q * (.012 + .125 * u)
        return T.blech(V, .012)
    T._w(f, 'axtblatt', blatt(10, 9), blatt(3, 3), lambda p, n: L.eisen(p, 4, .45), 1.2)

def messer(f, lang, breit, form, **k): T.klinge(f, f.Gr[0], f.d['A_schwert'], X.FB, lang, breit, form, **k)

def baue_kelt(f, b):
    def bas():
        f.ton = 'hell'; f.haut([('armR', lambda P, W_: (P[:, 0] < -.235) & (P[:, 2] > .8), 750, 1.), ('armL', lambda P, W_: (P[:, 0] > .235) & (P[:, 2] > .8), 700, .9)], ton='hell', bart=.3, haarf=X.BRAUN, alter=.4)
        P, F = f.augen; v = F[(P[F][:, :, 1] < f.G['auge'][1] + .013).all(1)]; P, F = N.aufraeumen(P, v); f.teil('auge', (P, F), N.dezimiere(P, F, 40), lambda p, n: L.auge(p, f.G), gew=f.starr('Head'), dichte=1.6)
        T.hose(f, (.40, .32, .20), (.24, .28, .19)); T.schuhe(f, 'bund', .11, (.33, .22, .13))
    b.basis(bas)
    for i, (ton, bart, alter) in enumerate((('hell', .25, .15), ('hell', .7, .5), ('hell', .55, 1.), ('oliv', .9, .8))): b.modul('kopf', 'k%d' % i, lambda: kopf(f, i + 1, ton, bart, alter))
    b.modul('haar', 'lang', lambda: T.haarschopf(f, NEUTRAL, .09, voll=.024, strubbel=1.8))
    b.modul('haar', 'kurz', lambda: T.haarschopf(f, NEUTRAL, .0, voll=.014, strubbel=1.2))
    b.modul('haar', 'kalk', lambda: T.haarschopf(f, NEUTRAL, .03, voll=.034, strubbel=3.2))
    b.modul('bart', 'schnauz', lambda: X.schnurrbart(f, NEUTRAL))
    b.modul('bart', 'voll', lambda: (vollbart(f, .008, .018), X.schnurrbart(f, NEUTRAL)))
    b.modul('helm', 'eisen', lambda: T.helm_haube(f, 'eisen', spitz=.88, top=1.80, knauf=.04, nackenschutz=.05, stirnband=True))
    b.modul('helm', 'bronze', lambda: T.helm_haube(f, 'bronze', spitz=.72, top=1.83, knauf=.02, nackenschutz=.03))
    b.modul('helm', 'filz', lambda: X.filz(f))
    b.modul('rumpf', 'tunika', lambda: (X.tunika(f, .66, .85, toenen=True, borte=(.70, .58, .28), tief=700), T.guertel(f, breit=.04)))
    b.modul('rumpf', 'bloss', lambda: (f.haut([('rumpf', lambda P, W_: (P[:, 2] > .98) & (P[:, 2] < 1.50) & (np.abs(P[:, 0]) < .26), 900, .9)], ton='hell', bart=.3, haarf=X.BRAUN, alter=.5) or True, X.kurzrock(f, .86, (.52, .40, .26)), X.torques(f), T.guertel(f, breit=.06, platten=8)))
    b.modul('rumpf', 'kette', lambda: (X.tunika(f, .60, .85, toenen=True, tief=500), T.kettenhemd(f, .70, .50, tief=700), T.guertel(f, breit=.05, platten=10, ab=.026)))
    b.modul('mantel', 'wolle', lambda: T.umhang(f, toenen=1, lang=.55))
    b.modul('mantel', 'pelz', lambda: T.umhang(f, (.40, .31, .21), 0, .72, pelz=True))
    b.modul('schild', 'oval', lambda: T.schild(f, .60, 1.14, 'oval', zyl=.01, spina=True, mal=X.m_spirale, vor=.05, oben=.05))
    b.modul('schild', 'sechseck', lambda: T.schild(f, .62, 1.08, 'sechseck', zyl=.01, spina=True, mal=X.m_wirbel(3, X.W, 3.4), vor=.05, oben=.05))
    b.modul('schild', 'rund', lambda: T.schild(f, .72, .72, 'rund', woelb=.05, buckel='rund', mal=X.m_vier(X.W), vor=.045))
    b.modul('waffe', 'lang', lambda: messer(f, .76, .052, 'lang', knauf='bronze'))
    b.modul('waffe', 'kurz', lambda: messer(f, .54, .050, 'gladius'))
    b.modul('waffe', 'axt', lambda: axt(f))

def baue_aufgebot(f, b):
    def bas():
        f.ton = 'hell'; f.haut([('armR', lambda P, W_: (P[:, 0] < -.44) & (P[:, 2] > .8), 500, 1.), ('armL', lambda P, W_: (P[:, 0] > .44) & (P[:, 2] > .8), 450, .9)], ton='hell', bart=.3, haarf=X.BRAUN, alter=.4)
        P, F = f.augen; v = F[(P[F][:, :, 1] < f.G['auge'][1] + .013).all(1)]; P, F = N.aufraeumen(P, v); f.teil('auge', (P, F), N.dezimiere(P, F, 40), lambda p, n: L.auge(p, f.G), gew=f.starr('Head'), dichte=1.6)
        T.hose(f, (.40, .34, .24), None, wickel=True); T.schuhe(f, 'bund', .11)
    b.basis(bas)
    for i, (ton, bart, alter) in enumerate((('hell', .22, .1), ('hell', .6, .5), ('hell', .9, 1.), ('oliv', .5, .7))): b.modul('kopf', 'k%d' % i, lambda: kopf(f, i + 11, ton, bart, alter))
    b.modul('haar', 'lang', lambda: T.haarschopf(f, NEUTRAL, .05, voll=.018, strubbel=1.5))
    b.modul('haar', 'kurz', lambda: T.haarschopf(f, NEUTRAL, .0, voll=.013, strubbel=1.0))
    b.modul('bart', 'voll', lambda: (vollbart(f, .008, .022), X.schnurrbart(f, NEUTRAL)))
    b.modul('helm', 'eisenhut', lambda: X.eisenhut(f))
    b.modul('helm', 'nasal', lambda: T.helm_haube(f, 'eisen', spitz=.66, top=1.86, knauf=0, wangen=False, nasal=True, nackenschutz=0, off=.026))
    b.modul('helm', 'filz', lambda: X.filz(f))
    def gugel():
        a = len(f.teile); T.maschenhaube(f, weit=.055, off=.014)
        for t in f.teile[a:]: t['mal'] = lambda p, n: L.stoff(p, (.34, .27, .18), False, None, 1.4, 4)
    b.modul('helm', 'gugel', gugel)
    b.modul('rumpf', 'kittel', lambda: (X.tunika(f, .58, 1.75, toenen=True, tief=700), T.guertel(f, breit=.035, schnalle=None)))
    b.modul('rumpf', 'wams', lambda: (X.gambeson(f), T.guertel(f, ab=.024)))
    b.modul('rumpf', 'leder', lambda: (X.tunika(f, .56, 1.75, toenen=False, farbe=(.36, .28, .18), tief=700, weit=.022), T.pectorale(f), T.guertel(f, breit=.07)))
    b.modul('mantel', 'umhang', lambda: T.umhang(f, (.36, .28, .19), 0, .80))
    b.modul('schild', 'holz', lambda: T.schild(f, .72, .72, 'rund', woelb=.03, buckel='rund', rand='leder', mal=None, grund=(.34, .23, .13), toenen=0, vor=.045))
    b.modul('schild', 'gross', lambda: T.schild(f, .86, .86, 'rund', buckel='rund', mal=X.m_vier(X.W), vor=.045))
    b.modul('schild', 'spitz', lambda: T.schild(f, .60, .84, 'dreieck', zyl=.04, buckel=None, mal=X.m_sparren, vor=.05))
    b.modul('waffe', 'axt', lambda: axt(f))
    b.modul('waffe', 'messer', lambda: messer(f, .42, .045, 'gladius', knauf=None, parier=False))
    b.modul('waffe', 'schwert', lambda: messer(f, .72, .052, 'ritter', knauf='eisen', parier=.09))

def baue_legion(f, b):
    def bas():
        f.ton = 'hell'; f.haut([('armR', lambda P, W_: (P[:, 0] < -.24) & (P[:, 2] > .8), 750, 1.), ('armL', lambda P, W_: (P[:, 0] > .24) & (P[:, 2] > .8), 700, .9), ('bein', lambda P, W_: (P[:, 2] < .585) & (P[:, 2] > .09) & (np.abs(P[:, 0]) < .4), 450, .8)], ton='hell', bart=.3, haarf=X.BRAUN, alter=.4)
        P, F = f.augen; v = F[(P[F][:, :, 1] < f.G['auge'][1] + .013).all(1)]; P, F = N.aufraeumen(P, v); f.teil('auge', (P, F), N.dezimiere(P, F, 40), lambda p, n: L.auge(p, f.G), gew=f.starr('Head'), dichte=1.6)
        X.tunika(f, .54, tief=600); T.kettenhemd(f, .72, .52, tief=700); T.guertel(f, ab=.026, platten=14, cingulum=True); T.schuhe(f); T.scheide(f, gurt=False)
    b.basis(bas)
    for i, (ton, bart, alter) in enumerate((('hell', .22, .1), ('oliv', .3, .5), ('hell', .6, 1.), ('oliv', .75, .7), ('dunkel', .5, .5))): b.modul('kopf', 'k%d' % i, lambda: kopf(f, i + 21, ton if ton in L.HAUT else 'oliv', bart, alter))
    b.modul('haar', 'kurz', lambda: T.haarschopf(f, NEUTRAL, .0, voll=.011, strubbel=.8))
    b.modul('helm', 'haube', lambda: T.helm_haube(f, 'bronze', spitz=.86, top=1.795, knauf=.03, nackenschutz=.055, braue=True))
    b.modul('helm', 'feder', lambda: T.helm_montefortino(f, schmuck='schweif', farbe=(.42, .09, .06)))
    b.modul('helm', 'eisen', lambda: T.helm_haube(f, 'eisen', spitz=.95, top=1.79, knauf=.035, nackenschutz=.05, stirnband=True))
    b.modul('schild', 'scutum', lambda: T.schild(f, .66, 1.08, 'eckig', zyl=.13, spina=False, buckel='rund', rand='bronze', mal=X.m_legion, vor=.055, oben=.04))
    b.modul('waffe', 'gladius', lambda: T.klinge(f, f.Gr[0], f.d['A_schwert'], X.FB, .52, .056, 'gladius'))

def schreibe(f, name, mod, art):
    fach_stufen = []
    bits = [t['var'] for t in f.teile]
    for stufe, ziel in enumerate((None, 2600)):
        netze = {}
        for t in f.teile: netze.setdefault(t['var'], []).append(t)
        gesamt = sum(len(t['F']) for t in f.teile if t['var'] == -1) + sum(np.mean([sum(len(t['F']) for t in netze[1 << i]) for i, m in enumerate(mod) if m[0] == fa]) for fa in {m[0] for m in mod})
        aus = {}
        for var, ts in netze.items():
            P = np.concatenate([t['P'] for t in ts]); Nn = np.concatenate([t['N'] for t in ts]); U = np.concatenate([t['uv'] for t in ts]); Wg = np.concatenate([t['gew'](t['P']) for t in ts])
            o = 0; F = []
            for t in ts: F.append(t['F'] + o); o += len(t['P'])
            F = np.concatenate(F)
            if ziel: P, Nn, U, Wg, F = B.dez(P, U, Wg, F, min(1, ziel / gesamt * (1.3 if len(F) < 600 else 1)))
            key = 'basis' if var == -1 else '.'.join(mod[int(np.log2(var))])
            aus[key] = B.pack(P, Nn, U, Wg, F, np.zeros(len(P)))
        fach_stufen.append(aus)
    B.schreibe(type('o', (), dict(tex=f.tex, stufen=fach_stufen))(), 'probe_' + name, AUS, art)
    os.replace(os.path.join(AUS, f'f2_probe_{name}.json'), os.path.join(AUS, f'probe_f2_{name}.json'))
    for k in 'anr': os.replace(os.path.join(AUS, f'f2_probe_{name}_{k}.webp'), os.path.join(AUS, f'probe_f2_{name}_{k}.webp'))
    for i, st in enumerate(fach_stufen):
        n = {k: v['tris'] for k, v in st.items()}; faecher = {m[0] for m in mod}
        print('  Stufe', i, 'Basis', n['basis'], '+ je Fach (Mittel)', {fa: int(np.mean([v for k, v in n.items() if k.startswith(fa + '.')])) for fa in faecher}, '= je Mann etwa', int(n['basis'] + sum(np.mean([v for k, v in n.items() if k.startswith(fa + '.')]) for fa in faecher)))

ART = dict(kelt=('lang', baue_kelt), aufgebot=('schwert', baue_aufgebot), legion=('schwert', baue_legion))
for name in W:
    t0 = time.time(); art, fn = ART[name]; f = figur.Figur(O, 'schwert', 'schild', 'eu', art=art, kit='probe_' + name); b = Bau(f); fn(f, b); f.art = art
    print(name, len(b.mod), 'Bausteine'); B.backe(f, 1024, 32); schreibe(f, name, b.mod, art); print('  ', round(time.time() - t0), 's')
