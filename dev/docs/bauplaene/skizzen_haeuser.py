"""Je Weltgegend typische Wohnhäuser: Grundriss und Ansicht."""
import math
from skizzen import Blatt, bild, TINTE, ROT
from skizzen_welt import kurvdach

def raeume(p, liste, wand=.25, wf='lehm'):
    """liste: (x, y, w, h, Bodenfarbe, Wandfarbe oder None)."""
    for r in liste:
        x, y, w, h, f = r[:5]; wfa = r[5] if len(r) > 5 else wf
        p.rect(x, y, w, h, wfa); p.rect(x+wand, y+wand, w-2*wand, h-2*wand, f, TINTE, 1.5)
def tuer(p, x, y, b=.9, quer=False, t=.35):
    if quer: p.rect(x-t/2, y-b/2, t, b, 'erde', TINTE, 1)
    else: p.rect(x-b/2, y-t/2, b, t, 'erde', TINTE, 1)
def loch(s, x, z, b=.7, h=.9): s.rect(x, z, b, h, 'schwarz', TINTE, 1)
def tor(s, x, z=0, b=.9, h=1.9, f='holz2'): s.rect(x, z, b, h, f, TINTE, 1.5)
def satteldach(s, x, z, w, h, f, ueb=.5): s.poly([(x-ueb, z), (x+w+ueb, z), (x+w/2, z+h)], f)
def langdach(s, x, z, w, h, f, ueb=.5): s.poly([(x-ueb, z), (x+w+ueb, z), (x+w-.6, z+h), (x+.6, z+h)], f)

def sheet(name, titel, unter, haeuser, fuss='Figur = 1,7 m. Maße sind Richtwerte (geschätzt), siehe welt.md.'):
    def f():
        b = Blatt(titel, unter); leg = []
        for h in haeuser:
            b.grundriss(h['ga'], h['grund'], f"{h['name']}: Grundriss", hoch=640)
            b.schnitt(h['aa'], h['ansicht'], f"{h['name']}: Ansicht", hoch=520)
            leg += h['leg']
        return b.legende(leg, fuss)
    bild('haeuser_' + name)(f)

def H(name, ga, grund, aa, ansicht, leg): return dict(name=name, ga=ga, grund=grund, aa=aa, ansicht=ansicht, leg=leg)
def M(s, *xs):
    for x in xs: s.mensch(x, 0)
def grund_s(s, a, b): s.boden([(a, 0), (b, 0)], 'erde', -.5)

# ---- Japan ----
def g(p):
    raeume(p, [(0, 0, 5.4, 4, 'erde2', 'holz2'), (0, 4, 5.4, 4, 'stroh', 'holz2'), (0, 8, 5.4, 4, 'stroh', 'holz2'), (0, 15, 5.4, 3.5, 'weiss', 'weiss')], .15)
    p.rect(.15, .15, 1.5, 11.7, 'erde', TINTE, 1); p.rect(0, 12, 5.4, 3, 'gruen'); tuer(p, .9, 0, 1.2); tuer(p, .9, 12, 1)
    p.marke(1, 3.4, 2); p.marke(2, 3.4, 6); p.marke(3, 2.7, 13.5); p.marke(4, 2.7, 16.7)
def a(s):
    grund_s(s, -3, 9); s.rect(0, 0, 5.4, 4.6, 'holz2'); tor(s, .4, 0, 1.2, 1.9, 'schwarz')
    for i in range(14): s.linie([(2+i*.23, .5), (2+i*.23, 2.1)], 'holz', 4)
    s.rect(-.4, 2.3, 6.2, .35, 'dachgrau'); s.rect(.3, 2.9, 4.8, 1.3, 'weiss')
    for i in range(12): s.rect(.6+i*.37, 3.1, .15, .9, 'schwarz', None)
    langdach(s, 0, 4.6, 5.4, 1.7, 'dachgrau'); M(s, -1.6, 7)
m1 = H('Stadthaus (Machiya)', (-1, -1, 9, 19), g, (-3, -.5, 9, 7), a, [(1, 'Laden an der Straße, Erdgang läuft seitlich nach hinten'), (2, 'Wohnräume mit Reisstrohmatten (Tatami)'), (3, 'Kleiner Hofgarten'), (4, 'Speicher aus Lehm, feuerfest')])
def g(p):
    raeume(p, [(0, 0, 5, 8, 'erde2', 'holz2'), (5, 0, 4.5, 4, 'holz', 'holz2'), (5, 4, 4.5, 4, 'stroh', 'holz2'), (9.5, 0, 4.5, 4, 'stroh', 'holz2'), (9.5, 4, 4.5, 4, 'stroh', 'holz2')], .15)
    p.rect(6.4, 1.4, 1.4, 1.2, 'dunkel'); tuer(p, 2.5, 8, 1.8); p.marke(5, 2.5, 4); p.marke(6, 7.1, 2); p.marke(7, 11.7, 6)
def a(s):
    grund_s(s, -3, 17); s.rect(0, 0, 14, .4, 'stein2'); s.rect(0, .4, 14, 2.4, 'weiss')
    for x in (0, 2.3, 4.6, 7, 9.3, 11.6, 13.8): s.rect(x, .4, .2, 2.4, 'holz2', TINTE, 1)
    tor(s, 1.4, .4, 1.8, 1.9, 'holz'); s.poly([(-1, 2.7), (15, 2.7), (10.5, 7.8), (3.5, 7.8)], 'stroh'); s.rect(3.2, 7.6, 7.6, .5, 'holz2'); M(s, -1.8, 15.8)
m2 = H('Bauernhaus (Minka)', (-1, -1, 15, 9.5), g, (-3, -.5, 17, 9), a, [(5, 'Küche und Arbeit auf Erdboden'), (6, 'Raum mit offener Feuerstelle'), (7, 'Schlaf- und Gästeraum')])
sheet('japan', 'Japan: zwei Wohnhäuser', 'Holzgerüst, Schiebewände, große Dachüberstände', [m1, m2])
# ---- China ----
def g(p):
    p.rect(0, 0, 18, 24, 'erde'); p.mauer([(0, 0), (18, 0), (18, 24), (0, 24)], .5, 'stein', zu=True)
    raeume(p, [(3, .3, 12, 5.5, 'weiss', 'stein'), (.3, 7, 4.5, 9, 'weiss', 'stein'), (13.2, 7, 4.5, 9, 'weiss', 'stein'), (.3, 19.5, 13, 4.2, 'weiss', 'stein')], .35)
    p.mauer([(0, 18), (7, 18)], .3, 'stein'); p.mauer([(11, 18), (18, 18)], .3, 'stein'); tuer(p, 15.8, 24, 1.6); p.kreis(9, 11.5, 1.3, 'baum')
    for x, y, q in ((9, 5.8, False), (4.8, 11.5, True), (13.2, 11.5, True), (9, 19.5, False)): tuer(p, x, y, 1.2, q, .4)
    p.marke(1, 6, 3); p.marke(2, 2.5, 11.5); p.marke(3, 9, 14.5); p.marke(4, 6, 21.5); p.marke(5, 15.8, 22)
def a(s):
    grund_s(s, -3, 21); s.rect(0, 0, 18, 2.8, 'stein'); tor(s, 15, 0, 1.6, 2.4, 'ziegel'); kurvdach(s, 14.4, 2.8, 2.8, 1.2, 'dachgrau', .5)
    for x in (2, 5, 8, 11): loch(s, x, 1.6, .6, .6)
    kurvdach(s, 0, 2.8, 14, 1.6, 'dachgrau', .3); kurvdach(s, 3, 4.2, 12, 2, 'dachgrau', .5); M(s, -1.8, 19.8)
c1 = H('Hofhaus im Norden (Siheyuan)', (-1, -1, 19, 25), g, (-3, -.5, 21, 7), a, [(1, 'Haupthaus im Norden: Eltern'), (2, 'Seitenhäuser: Kinder'), (3, 'Hof mit Baum'), (4, 'Vorderhaus: Gäste, Gesinde'), (5, 'Tor in der Südostecke mit Sichtschutz')])
def g(p):
    p.rect(-1, 12.6, 12, 3, 'wasser'); p.rect(-1, 11.6, 12, 1, 'stein2')
    raeume(p, [(0, 0, 10, 4.5, 'holz', 'weiss'), (0, 4.5, 3, 3, 'weiss', 'weiss'), (7, 4.5, 3, 3, 'weiss', 'weiss'), (0, 7.5, 10, 4, 'erde2', 'weiss')], .3)
    p.rect(3, 4.5, 4, 3, 'stein'); tuer(p, 5, 11.5, 1.8); tuer(p, 5, 7.5, 1.4); p.marke(6, 5, 9.5); p.marke(7, 5, 6); p.marke(8, 2.5, 2.2); p.marke(9, 8.5, 12)
def a(s):
    grund_s(s, -3, 13); s.rect(0, 0, 10, 5.6, 'weiss'); s.rect(0, 0, 10, .5, 'stein2')
    tor(s, 4.1, 0, 1.8, 2.2, 'holz2')
    for x in (1, 2.6, 6.6, 8.2): loch(s, x, 3.6, .8, 1); loch(s, x, 1.1, .8, 1)
    kurvdach(s, 0, 5.6, 10, 2, 'dachgrau', .4)
    for x in (0, 9.5): s.poly([(x, 5.6), (x, 7.2), (x+.5, 7.9), (x+.5, 5.6)], 'weiss')
    M(s, -1.6, 11.8)
c2 = H('Haus am Kanal im Süden', (-2, -1, 12, 16), g, (-3, -.5, 13, 9), a, [(6, 'Laden oder Werkstatt zur Kanalgasse'), (7, 'Lichthof („Himmelsbrunnen“)'), (8, 'Wohnraum, Schlafen oben'), (9, 'Kai und Kanal')])
sheet('china', 'China: zwei Wohnhäuser', 'Außen geschlossen, innen um Höfe', [c1, c2])
# ---- Korea ----
def g(p):
    p.rect(-2, -2, 18, 14, 'erde'); raeume(p, [(0, 0, 4, 9, 'stroh', 'holz2'), (4, 0, 5, 4, 'holz', 'holz2'), (9, 0, 4, 4, 'stroh', 'holz2')], .15)
    p.rect(0, 9, 4, 2.2, 'lehm2'); p.rect(13.4, 1.5, .8, .8, 'ziegel'); p.marke(1, 2, 4.5); p.marke(2, 6.5, 2); p.marke(3, 11, 2); p.marke(4, 2, 10); p.marke(5, 13.8, 1.9); p.marke(6, 8.5, 7.5)
def a(s):
    grund_s(s, -3, 17); s.rect(-.3, 0, 13.6, .7, 'stein'); 
    s.rect(0, .7, 13, 2.4, 'weiss')
    for x in (0, 2.5, 4.3, 6.6, 8.8, 10.8, 12.8): s.rect(x, .7, .22, 2.4, 'holz2', TINTE, 1)
    for x in (1, 7, 11.3): tor(s, x, .9, .9, 1.7, 'erde')
    s.rect(4.5, .9, 2, .15, 'holz'); s.rect(14, 0, .7, 2.2, 'ziegel'); kurvdach(s, 0, 3.1, 13, 2.2, 'dachgrau', 1.1); M(s, -1.8, 15.8)
k1 = H('Ziegeldach-Haus (Giwajip)', (-2.5, -2.5, 16.5, 12.5), g, (-3, -.5, 17, 7), a, [(1, 'Zimmer mit Fußbodenheizung (Ondol)'), (2, 'Offene Holzdiele (Maru)'), (3, 'Zweites Zimmer'), (4, 'Küche, ihr Ofen heizt den Boden'), (5, 'Niedriger Schornstein'), (6, 'Hof')])
def g(p):
    p.rect(-2, -2, 13, 9, 'erde'); raeume(p, [(0, 0, 2.8, 4, 'erde2'), (2.8, 0, 3, 4, 'stroh'), (5.8, 0, 3, 4, 'stroh')], .2); tuer(p, 1.4, 4); tuer(p, 4.3, 4); tuer(p, 7.3, 4)
    p.marke(7, 1.4, 2); p.marke(8, 4.3, 2); p.marke(9, 9.8, 3)
def a(s):
    grund_s(s, -3, 12); s.rect(0, 0, 8.8, .3, 'stein2'); s.rect(0, .3, 8.8, 2, 'lehm')
    for x in (.9, 3.8, 6.8): tor(s, x, .3, .9, 1.6, 'holz')
    s.poly([(-.7, 2.1)] + [(4.4 - 5.1*math.cos(t*math.pi/20), 2.3 + 1.8*math.sin(t*math.pi/20)) for t in range(21)] + [(9.5, 2.1)], 'stroh'); M(s, -1.6, 10.8)
k2 = H('Strohdach-Haus (Chogajip)', (-2.5, -2.5, 12, 7.5), g, (-3, -.5, 12, 5), a, [(7, 'Küche'), (8, 'Zwei Wohnzimmer'), (9, 'Vorratstöpfe im Hof')])
sheet('korea', 'Korea: zwei Wohnhäuser', 'Ein Geschoss, Steinsockel, weit auskragende Dächer', [k1, k2])
# ---- Steppe ----
def g(p):
    p.kreis(3, 3, 3, 'filz', TINTE, 4)
    for i in range(16):
        a_ = i/16*6.28; p.linie([(3, 3), (3+2.9*math.cos(a_), 3+2.9*math.sin(a_))], 'holz', 1.5)
    p.kreis(3, 3, .55, 'dunkel'); p.rect(2.5, 5.8, 1, .35, 'holz2'); p.rect(1.2, .9, 1.4, .6, 'holz'); p.rect(.35, 2.3, .7, 1.6, 'blau'); p.rect(4.9, 2.3, .7, 1.6, 'ziegel')
    p.marke(1, 3, 3); p.marke(2, 3, 6); p.marke(3, 1.9, 1.2); p.marke(4, .7, 3.1); p.marke(5, 5.3, 3.1)
def a(s):
    grund_s(s, -3, 9); s.rect(0, 0, 6, 1.6, 'filz'); s.poly([(-.1, 1.6), (1.4, 2.6), (2.5, 3), (3.5, 3), (4.6, 2.6), (6.1, 1.6)], 'filz')
    for z in (.6, 1.3): s.linie([(0, z), (6, z)], 'holz2', 3)
    tor(s, 2.55, 0, .9, 1.45, 'ziegel'); s.rect(2.5, 3, 1, .2, 'holz2'); M(s, -1.4, 7.4)
s1 = H('Filzzelt (Jurte)', (-1, -1, 7, 7), g, (-3, -.5, 9, 4), a, [(1, 'Feuerstelle unter dem Rauchloch'), (2, 'Tür nach Süden'), (3, 'Ehrenplatz im Norden'), (4, 'Westseite: Männer, Sattelzeug'), (5, 'Ostseite: Frauen, Küche')])
def g(p):
    p.rect(0, 0, 10, 9, 'erde'); p.mauer([(0, 0), (10, 0), (10, 9), (0, 9)], .5, 'lehm2', zu=True)
    raeume(p, [(0, 0, 10, 3.5, 'weiss'), (0, 3.5, 3.5, 3.5, 'erde2')], .45); tuer(p, 5, 3.5); tuer(p, 3.5, 5.2, .9, True, .5); tuer(p, 7, 9, 1.2)
    p.marke(6, 5, 1.7); p.marke(7, 1.7, 5.2); p.marke(8, 6.5, 6)
def a(s):
    grund_s(s, -3, 13); s.rect(0, 0, 10, 3, 'lehm'); tor(s, 6.4, 0, 1.2, 2); loch(s, 2, 1.7, .5, .6); loch(s, 8.6, 1.7, .5, .6)
    s.rect(-.15, 3, 10.3, .4, 'lehm2')
    for x in range(1, 10, 2): s.rect(x, 2.7, .2, .2, 'holz2', TINTE, 1)
    M(s, -1.6, 11.6)
s2 = H('Lehmhaus in der Oase', (-1, -1, 11, 10), g, (-3, -.5, 13, 5), a, [(6, 'Wohnraum mit Schlafbank'), (7, 'Vorrat'), (8, 'Hof mit hoher Mauer')])
sheet('steppe', 'Steppe: zwei Wohnformen', 'Jurte (beweglich) und Lehmhaus der Oasen', [s1, s2])
# ---- Indien ----
def g(p):
    raeume(p, [(0, 0, 14, 4.5, 'weiss', 'ziegel'), (0, 4.5, 4, 6, 'weiss', 'ziegel'), (10, 4.5, 4, 6, 'weiss', 'ziegel'), (0, 10.5, 5.5, 4.5, 'weiss', 'ziegel'), (8.5, 10.5, 5.5, 4.5, 'weiss', 'ziegel')], .45)
    p.rect(4, 4.5, 6, 6, 'erde'); p.rect(5.5, 10.5, 3, 4.5, 'erde2'); p.kreis(7, 7.5, .6, 'baum'); tuer(p, 7, 15, 1.8); tuer(p, 7, 4.5, 1.4)
    for x in (4, 10): tuer(p, x, 7.5, 1.2, True, .5)
    p.marke(1, 7, 13); p.marke(2, 5.5, 7.5); p.marke(3, 7, 2.2); p.marke(4, 2.7, 12.7)
def a(s):
    grund_s(s, -3, 17); s.rect(0, 0, 14, 7, 'ziegel'); tor(s, 6.1, 0, 1.8, 2.6, 'holz2'); s.poly(s.ovalpunkte(7, 2.6, 1.3, .9, 14, a0=0, a1=math.pi), 'weiss')
    for x in (1, 3.4, 9.6, 12): loch(s, x, 1.2, .7, .9); s.rect(x-.3, 4.2, 1.6, 2, 'erde'); loch(s, x+.15, 4.5, .7, 1.2); s.rect(x-.5, 4, 2, .2, 'weiss')
    s.rect(-.2, 3.4, 14.4, .25, 'weiss'); s.zinnen(0, 7, 14, 'ziegel', .5, .5)
    for x in (.3, 11.7): s.rect(x, 7.5, .15, 1.4, 'weiss'); s.rect(x+1.9, 7.5, .15, 1.4, 'weiss'); s.poly(s.ovalpunkte(x+1.05, 8.9, 1.2, .9, 14, a0=0, a1=math.pi), 'weiss')
    M(s, -1.6, 15.8)
i1 = H('Hofhaus eines Händlers (Haveli)', (-1, -1, 15, 16), g, (-3, -.5, 17, 11), a, [(1, 'Torgang mit Sitzbänken'), (2, 'Innenhof'), (3, 'Empfangs- und Wohnraum'), (4, 'Laden oder Lager')])
def g(p):
    p.rect(-1, -1, 11, 10, 'erde'); raeume(p, [(0, 0, 3, 4, 'erde2'), (3, 0, 4, 4, 'lehm')], .35); p.rect(0, 4, 7, 1.6, 'holz'); tuer(p, 5, 4); p.kreis(8.5, 2, .5, 'dunkel'); p.kreis(8, 6.5, 1.1, 'stroh')
    p.marke(5, 5, 2); p.marke(6, 2, 4.8); p.marke(7, 8.5, 2); p.marke(8, 8, 6.5)
def a(s):
    grund_s(s, -3, 11); s.rect(0, 0, 7, .4, 'erde2'); s.rect(0, .4, 7, 2.2, 'lehm'); tor(s, 4.5, .4, .9, 1.7); loch(s, 1.4, 1.4, .5, .5)
    s.poly([(-.8, 2.3), (7.8, 2.3), (6, 4.4), (1, 4.4)], 'stroh'); s.linie([(6.8, .4), (6.8, 2.4)], 'holz2', 4); M(s, -1.6, 9.5)
i2 = H('Dorfhaus aus Lehm', (-2, -2, 11, 10), g, (-3, -.5, 11, 5.5), a, [(5, 'Ein Hauptraum'), (6, 'Überdachte Veranda'), (7, 'Herd im Freien'), (8, 'Kornspeicher')])
sheet('indien', 'Indien: zwei Wohnhäuser', 'Norden und Westen: Hof und Flachdach; Dörfer: Lehm und Stroh', [i1, i2])
# ---- Persien ----
def g(p):
    raeume(p, [(0, 0, 16, 4.5, 'weiss'), (0, 4.5, 3.5, 9, 'weiss'), (12.5, 4.5, 3.5, 9, 'weiss'), (0, 13.5, 16, 3.5, 'weiss')], .5)
    p.rect(3.5, 4.5, 9, 9, 'erde'); p.rect(6.5, 6.5, 3, 5, 'wasser')
    for x, y in ((4.3, 5.3), (10.7, 5.3), (4.3, 11.2), (10.7, 11.2)): p.rect(x, y, 1, 1.5, 'gruen')
    p.rect(6.6, .5, 2.8, 4, 'erde2'); p.rect(12.8, .3, 2, 2, 'dunkel'); tuer(p, 2, 17, 1.4)
    p.marke(1, 8, 12.5); p.marke(2, 8, 2.5); p.marke(3, 13.8, 1.3); p.marke(4, 2.5, 15.3)
def a(s):
    grund_s(s, -3, 19); s.rect(0, 0, 16, 5, 'lehm'); tor(s, 1.3, 0, 1.4, 2.3); s.poly(s.ovalpunkte(2, 2.3, .7, .6, 12, a0=0, a1=math.pi), 'holz2')
    for x in (4, 8, 12): s.poly(s.ovalpunkte(x+.5, 5, 1.8, 1.2, 14, a0=0, a1=math.pi), 'lehm2')
    s.rect(13, 5, 2, 6, 'lehm'); 
    for x in (13.2, 13.8, 14.4): s.rect(x, 8.8, .35, 1.8, 'schwarz', None)
    s.rect(12.85, 11, 2.3, .3, 'lehm2'); M(s, -1.6, 17.6)
p1 = H('Hofhaus mit Windturm', (-1, -1, 17, 18), g, (-3, -.5, 19, 12), a, [(1, 'Hof mit Wasserbecken und Beeten'), (2, 'Offene Halle (Iwan) zum Hof'), (3, 'Windturm: leitet Luft nach unten'), (4, 'Geknickter Eingang')])
def g(p):
    raeume(p, [(0, 0, 4.5, 4.5, 'weiss'), (4.5, 0, 4.5, 4.5, 'weiss'), (0, 4.5, 4.5, 4.5, 'erde2')], .6); p.rect(4.5, 4.5, 4.5, 4.5, 'erde'); tuer(p, 2.2, 4.5, .9); tuer(p, 4.5, 2.2, .9, True, .7)
    for x, y in ((2.25, 2.25), (6.75, 2.25), (2.25, 6.75)): p.kreis(x, y, 1.7, None, 'dunkel', 1.5)
    p.marke(5, 2.25, 2.25); p.marke(6, 6.75, 2.25); p.marke(7, 2.25, 6.75); p.marke(8, 6.75, 6.75)
def a(s):
    grund_s(s, -3, 12); s.rect(0, 0, 9, 2.8, 'lehm')
    for x in (2.25, 6.75): s.poly(s.ovalpunkte(x, 2.8, 2, 1.5, 18, a0=0, a1=math.pi), 'lehm2'); s.kreis(x, 4.3, .15, 'schwarz', None)
    tor(s, 6.2, 0, .9, 1.8); loch(s, 1.8, 1.3, .5, .5); M(s, -1.6, 10.6)
p2 = H('Dorfhaus mit Lehmkuppeln', (-1, -1, 10, 10), g, (-3, -.5, 12, 5.5), a, [(5, 'Wohnraum unter Kuppel'), (6, 'Küche und Schlafen'), (7, 'Stall oder Vorrat'), (8, 'Kleiner Hof')])
sheet('persien', 'Persien und Mesopotamien: zwei Wohnhäuser', 'Dicke Lehmwände, Höfe, Kuppeln', [p1, p2])
# ---- Arabien und Levante ----
def g(p):
    raeume(p, [(0, 0, 9, 8, 'weiss', 'stein2')], .8); p.rect(5.4, 4.2, 2.8, 3, 'stein'); p.kreis(6.8, 5.7, .4, 'dunkel'); tuer(p, 3, 8, 1.3, False, .9)
    p.marke(1, 3, 6.5); p.marke(2, 6.8, 5.7); p.marke(3, 3, 3)
def a(s):
    grund_s(s, -3, 13)
    s.rect(0, 0, 9, 6, 'stein2'); s.rect(0, 6, 9, 11, 'ziegel'); tor(s, 2.3, 0, 1.3, 2.3)
    for x in (1, 4, 7): loch(s, x, 4, .4, .8)
    for i in range(4):
        z = 6.6 + i*2.7
        s.rect(-.1, z-.5, 9.2, .2, 'weiss', TINTE, 1)
        for x in (.9, 3.9, 6.9):
            s.rect(x, z, 1.2, 1.5, 'weiss'); loch(s, x+.2, z+.15, .8, 1.1); s.poly(s.ovalpunkte(x+.6, z+1.5, .6, .45, 10, a0=0, a1=math.pi), 'weiss')
    s.zinnen(0, 17, 9, 'weiss', .5, .5); M(s, -1.6, 10.8)
ar1 = H('Jemenitisches Turmhaus (Art Sanaa)', (-1, -1, 10, 9), g, (-3, -.5, 13, 18.5), a, [(1, 'Ein Eingang, unten keine Fenster'), (2, 'Treppenkern'), (3, 'Unten Vieh und Vorrat, oben Wohnen, zuoberst Empfangsraum')])
def g(p):
    p.rect(0, 0, 13, 11, 'erde'); p.mauer([(0, 0), (13, 0), (13, 11), (0, 11)], .6, 'stein', zu=True)
    raeume(p, [(0, 0, 13, 4.5, 'weiss'), (0, 4.5, 4.5, 6.5, 'weiss')], .6, 'stein'); p.kreis(8.5, 7.5, .7, 'wasser'); tuer(p, 9, 11, 1.2, False, .7); tuer(p, 8, 4.5, 1, False, .7); tuer(p, 4.5, 7.5, 1, True, .7)
    p.marke(4, 6.5, 2.2); p.marke(5, 2.2, 7.7); p.marke(6, 10.5, 7.5)
def a(s):
    grund_s(s, -3, 16); s.rect(0, 0, 13, 3.6, 'stein'); s.rect(0, 3.6, 7, 3, 'stein'); tor(s, 8.4, 0, 1.2, 2.2); s.poly(s.ovalpunkte(9, 2.2, .6, .6, 12, a0=0, a1=math.pi), 'holz2')
    for x in (1.5, 4.5): loch(s, x, 1.3, .7, 1); loch(s, x, 4.5, .9, 1.2)
    loch(s, 11, 1.3, .7, 1); s.poly(s.ovalpunkte(10, 3.6, 2.2, 1.1, 18, a0=0, a1=math.pi), 'weiss'); s.zinnen(0, 6.6, 7, 'stein', .4, .4); M(s, -1.6, 14.6)
ar2 = H('Steinhaus der Levante', (-1, -1, 14, 12), g, (-3, -.5, 16, 9), a, [(4, 'Hauptraum mit Gewölbe'), (5, 'Küche und Vorrat'), (6, 'Hof mit Zisterne')])
sheet('arabien', 'Arabien und Levante: zwei Wohnhäuser', 'Turmhaus im Jemen, Hofhaus aus Kalkstein', [ar1, ar2])
# ---- Nordafrika ----
def g(p):
    raeume(p, [(0, 0, 11, 3.5, 'weiss', 'weiss'), (0, 3.5, 3, 5, 'weiss', 'weiss'), (8, 3.5, 3, 5, 'weiss', 'weiss'), (0, 8.5, 11, 3, 'weiss', 'weiss')], .4)
    p.rect(3, 3.5, 5, 5, 'erde'); p.kreis(5.5, 6, .8, 'wasser'); tuer(p, 9.5, 11.5, 1.1, False, .5)
    p.marke(1, 5.5, 7.6); p.marke(2, 5.5, 1.7); p.marke(3, 9.5, 10)
def a(s):
    grund_s(s, -3, 14); s.rect(0, 0, 11, 6.2, 'weiss'); tor(s, 9, 0, 1.1, 2.1, 'blau'); s.poly(s.ovalpunkte(9.55, 2.1, .55, .55, 12, a0=0, a1=math.pi), 'blau')
    for x in (1.5, 4.5, 8): loch(s, x, 4.1, .5, .6)
    s.rect(-.1, 6.2, 11.2, .9, 'weiss'); M(s, -1.6, 12.6)
n1 = H('Hofhaus in der Medina', (-1, -1, 12, 12.5), g, (-3, -.5, 14, 8.5), a, [(1, 'Innenhof mit Brunnen'), (2, 'Langer Wohnraum'), (3, 'Geknickter Eingang')])
def g(p):
    p.rect(0, 0, 9, 9, 'erde'); p.mauer([(0, 0), (9, 0), (9, 9), (0, 9)], .45, 'lehm2', zu=True); raeume(p, [(0, 0, 4.5, 4, 'lehm'), (4.5, 0, 4.5, 4, 'lehm')], .45, 'lehm2'); tuer(p, 2.2, 4); tuer(p, 6.7, 4); tuer(p, 4.5, 9, 1.1)
    p.kreis(7.5, 7, .7, 'dunkel'); p.kreis(1.5, 6, .6, 'stroh'); p.marke(4, 2.2, 2); p.marke(5, 6.7, 2); p.marke(6, 4.5, 6.5); p.marke(7, 7.5, 7)
def a(s):
    grund_s(s, -3, 12); s.rect(0, 0, 9, 3, 'lehm'); tor(s, 3.9, 0, 1.1, 1.9); loch(s, 1.5, 1.8, .4, .4); loch(s, 7, 1.8, .4, .4)
    s.rect(-.1, 3, 9.2, .3, 'lehm2')
    for i in range(20): s.linie([(.3+i*.43, 3.3), (.5+i*.43, 3.9)], 'gruen', 3)
    M(s, -1.6, 10.5)
n2 = H('Lehmziegelhaus im Niltal', (-1, -1, 10, 10), g, (-3, -.5, 12, 5), a, [(4, 'Wohnraum'), (5, 'Vorrat'), (6, 'Hof, Schlafen im Sommer auf dem Dach'), (7, 'Backofen')])
sheet('nordafrika', 'Ägypten und Nordafrika: zwei Wohnhäuser', 'Flachdach als Wohnraum, Fenster klein', [n1, n2])
# ---- Afrika ----
def g(p):
    p.oval(6, 6, 7, 7, 'erde')
    p.mauer(p.ovalpunkte(6, 6, 6.6, 6.6, 36, a0=1.8, a1=7.6), .4, 'lehm2')
    for x, y, r in ((3, 4, 1.9), (8.6, 3, 1.6),): p.kreis(x, y, r, 'lehm2'); p.kreis(x, y, r-.35, 'weiss')
    p.rect(6.5, 7.5, 4.5, 3, 'lehm2'); p.rect(6.85, 7.85, 3.8, 2.3, 'weiss'); p.kreis(3.2, 9, .9, 'stroh'); p.marke(1, 3, 4); p.marke(2, 8.7, 9); p.marke(3, 3.2, 9)
def a(s):
    grund_s(s, -3, 15); s.rect(0, 0, 6, 3.4, 'lehm')
    for x in (0, 1.8, 3.6, 5.4): s.poly([(x, 3.4), (x+.3, 4.4), (x+.6, 3.4)], 'lehm')
    tor(s, 2.5, 0, .9, 1.7, 'schwarz'); loch(s, .9, 2, .4, .5); loch(s, 4.6, 2, .4, .5)
    for x in (.8, 2.2, 3.6, 5): s.rect(x, 2.9, .2, .2, 'holz2', TINTE, 1)
    s.rect(8, 0, .3, .6, 'stein'); s.rect(9.7, 0, .3, .6, 'stein'); s.poly(s.ovalpunkte(9, 1.7, 1.2, 1.3, 18), 'lehm'); s.poly([(7.5, 2.8), (10.5, 2.8), (9, 4.6)], 'stroh'); M(s, -1.6, 12.5)
af1 = H('Sudan-Gürtel: Lehmgehöft', (-2, -2, 14, 14), g, (-3, -.5, 15, 6), a, [(1, 'Rund- oder Rechteckräume an einer Hofmauer'), (2, 'Eingangs- und Wohnhaus'), (3, 'Kornspeicher auf Steinen')])
def g(p):
    raeume(p, [(0, 0, 9, 3, 'weiss', 'stein'), (0, 3, 9, 3, 'weiss', 'stein'), (0, 6, 9, 3.2, 'weiss', 'stein')], .45); p.rect(0, 9.2, 9, 4, 'erde'); p.mauer([(0, 9), (0, 13.2), (9, 13.2), (9, 9)], .45, 'stein')
    for y in (3, 6, 9.2): tuer(p, 4.5, y, 1.1, False, .5)
    tuer(p, 7, 13.2, 1.2, False, .5); p.marke(4, 7, 11); p.marke(5, 2, 7.6); p.marke(6, 2, 1.5)
def a(s):
    grund_s(s, -3, 12); s.rect(0, 0, 9, 6, 'weiss'); tor(s, 3.8, 0, 1.3, 2.2, 'holz2'); s.rect(3.6, 2.2, 1.7, .3, 'holz')
    for x in (1.3, 7): loch(s, x, 1.6, .6, .9); loch(s, x, 4, .7, 1.1)
    loch(s, 4.1, 4, .7, 1.1); s.zinnen(0, 6, 9, 'weiss', .7, .6); M(s, -1.6, 10.6)
af2 = H('Swahili-Küste: Haus aus Korallenstein', (-1, -1, 10, 14), g, (-3, -.5, 12, 8), a, [(4, 'Vorhof'), (5, 'Räume hintereinander, hinten am privatesten'), (6, 'Innerster Raum')])
def g(p):
    p.oval(4, 4, 5.4, 5.4, 'erde'); p.kreis(3, 3.4, 2.6, 'lehm2'); p.kreis(3, 3.4, 2.25, 'erde2'); p.kreis(3, 3.4, .45, 'dunkel'); tuer(p, 3, 5.9, .9)
    p.mauer(p.ovalpunkte(4, 4, 5, 5, 30, a0=-1, a1=2.2), .7, 'stein2'); p.marke(7, 3, 3.4); p.marke(8, 8.6, 5.4)
def a(s):
    grund_s(s, -3, 11); s.rect(0, 0, 5.2, 2.1, 'lehm'); tor(s, 2.1, 0, .9, 1.7, 'schwarz'); s.poly([(-.7, 2), (5.9, 2), (2.6, 4.8)], 'stroh')
    s.poly([(7, 0), (8.6, 0), (8.4, 2.6), (7.2, 2.6)], 'stein2'); M(s, -1.6, 10)
af3 = H('Simbabwe: Rundhaus', (-2, -2, 10, 10), g, (-3, -.5, 11, 5.5), a, [(7, 'Ein Raum mit Herdmulde, Wand aus Lehm (Dhaka)'), (8, 'Trockenmauer um das Gehöft')])
def g(p):
    p.kreis(4, 4, 4, 'holz2'); p.kreis(4, 4, 3.75, 'lehm'); p.kreis(4, 4, 2.3, 'erde2', TINTE); p.kreis(4, 4, .3, 'holz2'); tuer(p, 4, 7.9, 1); tuer(p, 4, 6.3, .9)
    p.marke(9, 4, 4); p.marke(10, 1.1, 4)
def a(s):
    grund_s(s, -3, 11); s.rect(0, 0, 8, 2.4, 'lehm')
    for i in range(27): s.linie([(.15+i*.3, 0), (.15+i*.3, 2.4)], 'holz2', 1.5)
    tor(s, 3.5, 0, 1, 1.9, 'holz'); s.poly([(-.8, 2.2), (8.8, 2.2), (4, 5.6)], 'stroh'); s.linie([(4, 5.5), (4, 6.2)], 'holz2', 4); M(s, -1.7, 10)
af4 = H('Abessinien: Rundhaus (Tukul)', (-1, -1, 9, 9), g, (-3, -.5, 11, 7), a, [(9, 'Innenraum mit Mittelpfosten'), (10, 'Äußerer Ring: Vorrat, Tiere')])
sheet('afrika', 'Afrika südlich der Sahara: vier Häuser', 'Vier Gegenden, vier Bauweisen', [af1, af2, af3, af4])
# ---- Südostasien ----
def g(p):
    raeume(p, [(0, 0, 8, 5, 'holz', 'holz2'), (0, 5, 8, 2.5, 'holz', 'holz2')], .15); p.rect(2, 7.5, 1.2, 2.5, 'holz2'); tuer(p, 4, 5, 1)
    for x in (0, 2.67, 5.33, 8):
        for y in (0, 3.75, 7.5): p.kreis(x, y, .18, TINTE)
    p.marke(1, 4, 2.5); p.marke(2, 6, 6.2); p.marke(3, 2.6, 9)
def a(s):
    grund_s(s, -3, 12)
    for x in (.2, 2.7, 5.2, 7.7): s.linie([(x, 0), (x, 2.2)], 'holz2', 7)
    s.rect(0, 2.2, 8, .25, 'holz'); s.rect(.3, 2.45, 7.4, 2.4, 'holz'); tor(s, 3.5, 2.45, .9, 1.9); loch(s, 1.3, 3.2, .8, .9); loch(s, 5.8, 3.2, .8, .9)
    s.poly([(-1, 4.7), (9, 4.7), (4, 8.2)], 'stroh'); s.linie([(2.6, 0), (3.6, 2.4)], 'holz', 6); M(s, -1.7, 10.5); s.mensch(6.5, 0)
so1 = H('Pfahlhaus auf dem Land', (-1, -1, 9, 11), g, (-3, -.5, 12, 9), a, [(1, 'Ein großer Wohnraum'), (2, 'Offene Veranda'), (3, 'Leiter, nachts eingezogen')])
def g(p):
    p.rect(-2, -2, 11, 13, 'wasser'); p.rect(-.4, -.4, 6.8, 9.8, 'holz', TINTE); raeume(p, [(0, 2, 6, 7, 'holz', 'holz2')], .15); tuer(p, 3, 2, 1.8); p.oval(8, 5, .6, 2.2, 'holz2', TINTE)
    p.marke(4, 3, 6); p.marke(5, 3, 1); p.marke(6, 8, 5)
def a(s):
    s.boden([(-3, -2), (12, -2)], 'erde', -2.6); s.wasser(-3, 12, 0, 2)
    for x in range(0, 7): s.kreis(x+.4, 0, .4, 'stroh')
    s.rect(0, .4, 6.4, .2, 'holz'); s.rect(.3, .6, 5.8, 2.3, 'holz'); tor(s, 2.3, .6, 1.8, 1.9, 'schwarz'); satteldach(s, .3, 2.9, 5.8, 2.4, 'stroh', .7)
    s.poly([(7.5, .3), (11, .3), (10.2, -.3), (8.3, -.3)], 'holz2'); s.mensch(1.2, .6); s.mensch(-1.7, 0)
so2 = H('Floßhaus am Fluss', (-2.5, -2.5, 9.5, 11.5), g, (-3, -2.5, 12, 6.5), a, [(4, 'Wohnraum auf Bambusfloß'), (5, 'Ladenfront zum Wasser'), (6, 'Boot')])
sheet('suedostasien', 'Südostasien: zwei Wohnhäuser', 'Holz und Bambus, gegen Hochwasser gebaut', [so1, so2])
# ---- Nordamerika ----
def g(p):
    p.poly([(0, 1), (1, 0), (29, 0), (30, 1), (30, 5), (29, 6), (1, 6), (0, 5)], 'erde2')
    for i in range(1, 5):
        x = i*6
        p.kreis(x, 3, .45, 'dunkel')
    for i in range(0, 5): p.rect(i*6+.8, .3, 4.4, 1.3, 'holz'); p.rect(i*6+.8, 4.4, 4.4, 1.3, 'holz')
    tuer(p, 0, 3, 1.2, True, .5); tuer(p, 30, 3, 1.2, True, .5); p.marke(1, 6, 3); p.marke(2, 15, 1); p.marke(3, .2, 3)
def a(s):
    grund_s(s, -3, 17)
    s.poly([(0, 0)] + [(3-3*math.cos(t*math.pi/20), 3.6+2.4*math.sin(t*math.pi/20)) for t in range(21)] + [(6, 0)], 'holz2')
    for z in (.9, 1.8, 2.7, 3.6): s.linie([(0, z), (6, z)], 'dunkel', 2)
    tor(s, 2.4, 0, 1.2, 2.1, 'schwarz')
    s.rect(9, 0, 6, 3.6, 'holz2'); s.poly([(9, 3.6), (15, 3.6), (14.4, 6), (9.6, 6)], 'holz')
    for x in (10, 11.6, 13.2): s.rect(x, 5.8, .6, .35, 'schwarz', None)
    M(s, -1.7, 7.5, 16)
na1 = H('Langhaus (30 m Teilstück)', (-1, -2, 31, 8), g, (-3, -.5, 17, 7), a, [(1, 'Feuer im Mittelgang, je zwei Familien'), (2, 'Schlafbänke an den Wänden'), (3, 'Türen an den Enden. Ansicht: Stirnseite und Stück Längsseite')])
def g(p):
    p.kreis(2.5, 2.5, 2.3, 'filz', TINTE, 3); p.kreis(2.5, 2.5, .4, 'dunkel'); p.rect(2.1, 4.6, .8, .4, 'erde2')
    for i in range(12):
        a_ = i/12*6.28; p.kreis(2.5+2.2*math.cos(a_), 2.5+2.2*math.sin(a_), .08, 'holz2')
    p.marke(4, 2.5, 2.5); p.marke(5, 2.5, 4.8)
def a(s):
    grund_s(s, -3, 9); s.poly([(0, 0), (4.6, 0), (2.5, 4.4)], 'filz')
    for d in (-.6, -.2, .3, .7): s.linie([(2.4, 4.2), (2.5+d, 5.3)], 'holz2', 3)
    s.poly([(1.9, 0), (2.8, 0), (2.4, 1.6)], 'schwarz'); M(s, -1.4, 6.4)
na2 = H('Stangenzelt (Tipi, Plains)', (-1, -1, 6, 6), g, (-3, -.5, 9, 6), a, [(4, 'Feuer in der Mitte'), (5, 'Eingang, meist nach Osten')])
sheet('nordamerika', 'Nordamerika: zwei Wohnhäuser', 'Langhaus im Waldland, Tipi in den Plains', [na1, na2])
# ---- Mittel- und Südamerika ----
def g(p):
    p.rect(0, 0, 11, 10, 'erde'); raeume(p, [(0, 0, 11, 3.5, 'weiss'), (0, 3.5, 3.5, 6.5, 'weiss'), (7.5, 3.5, 3.5, 4, 'weiss')], .35, 'lehm'); p.mauer([(3.5, 10), (11, 10), (11, 7.5)], .35, 'lehm'); p.rect(-1, 11, 13, 2, 'wasser')
    tuer(p, 5.5, 3.5, 1.2); tuer(p, 3.5, 6.5, 1, True, .4); tuer(p, 7, 10, 1.2); p.marke(1, 5.5, 1.7); p.marke(2, 1.7, 7); p.marke(3, 6, 7.5); p.marke(4, 9, 12)
def a(s):
    grund_s(s, -3, 14); s.rect(0, 0, 11, .5, 'stein2'); s.rect(0, .5, 11, 2.6, 'weiss')
    for x in (1.5, 5, 8.5): tor(s, x, .5, 1, 1.9, 'schwarz')
    s.rect(-.1, 3.1, 11.2, .5, 'ziegel'); M(s, -1.6, 12.4)
am1 = H('Tenochtitlan: Hofhaus', (-2, -1, 12, 13), g, (-3, -.5, 14, 5), a, [(1, 'Hauptraum'), (2, 'Küche und Schlafen'), (3, 'Hof'), (4, 'Kanal am Haus')])
def g(p):
    p.rect(-1, -1, 16, 14, 'erde'); p.mauer([(0, 0), (14, 0), (14, 12), (0, 12)], .6, 'stein', zu=True)
    raeume(p, [(1, .8, 12, 4, 'erde2'), (.8, 5.6, 4, 5.6, 'erde2'), (9.2, 5.6, 4, 5.6, 'erde2')], .6, 'stein'); tuer(p, 7, 4.8, 1.2, False, .7); tuer(p, 4.8, 8.4, 1.1, True, .7); tuer(p, 9.2, 8.4, 1.1, True, .7); tuer(p, 7, 12, 1.2, False, .7)
    p.marke(5, 4, 2.8); p.marke(6, 7, 8.4); p.marke(7, 7, 11.9)
def a(s):
    grund_s(s, -3, 16); s.poly([(0, 0), (12, 0), (11.75, 2.8), (.25, 2.8)], 'stein')
    for z in (.7, 1.4, 2.1): s.linie([(.06*z/.7, z), (12-.06*z/.7, z)], 'dunkel', 1.2)
    for x in (2.2, 8.6): s.poly([(x, 0), (x+1.2, 0), (x+1.02, 2), (x+.18, 2)], 'schwarz')
    s.poly([(-.7, 2.6), (12.7, 2.6), (10.5, 6.8), (1.5, 6.8)], 'stroh'); M(s, -1.6, 14.2)
am2 = H('Anden: Häuser um einen Hof (Kancha)', (-2, -2, 16, 14), g, (-3, -.5, 16, 8), a, [(5, 'Ein Haus, ein Raum, eine Tür (trapezförmig)'), (6, 'Hof'), (7, 'Einziger Zugang')])
sheet('mittel_suedamerika', 'Mittel- und Südamerika: zwei Wohnhäuser', 'Flachdach im Hochtal von Mexiko, steiles Grasdach in den Anden', [am1, am2])
