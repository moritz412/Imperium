import math
from skizzen import Blatt, bild, UEBERSICHT, TINTE, ROT

def ueb(name, ausschnitt, fn): UEBERSICHT.setdefault('europa', []).append((name, ausschnitt, fn))

# ---------- 1 Deutsche Höhenburg mit drei Höfen ----------
def hoehenburg_plan(p):
    p.oval(78, 44, 76, 40, 'erde2', 'dunkel', 2, rau=.07, seed=4)
    p.oval(76, 42, 68, 33, 'fels', 'dunkel', 2, rau=.08, seed=9)
    # Höfe
    p.poly([(94, 24), (124, 28), (134, 44), (122, 62), (94, 62)], 'hof', None)
    p.poly([(62, 20), (94, 24), (94, 62), (64, 62)], 'erde', None)
    p.poly([(20, 28), (40, 18), (62, 20), (64, 62), (32, 64), (18, 48)], 'weiss', None)
    # Zwinger an der Südseite
    p.mauer([(20, 56), (30, 71), (94, 70), (124, 68), (134, 52)], 1.2, 'stein2')
    # Ringmauern
    p.mauer([(94, 24), (124, 28), (134, 44), (122, 62), (94, 62)], 1.5)
    p.mauer([(62, 20), (94, 24), (94, 62), (64, 62)], 2.0)
    p.mauer([(62, 20), (40, 18), (20, 28), (18, 48), (32, 64), (64, 62)], 2.2, zu=False)
    p.mauer([(62, 20), (64, 62)], 2.2)
    # Torhäuser
    p.dach(128, 46, 9, 9, 'dach', walm=True)
    p.dach(90, 26, 8, 9, 'dach', walm=True)
    p.dach(59, 49, 8, 9, 'dach', walm=True)
    # Bauten
    p.dach(96, 53, 20, 8, 'holz', False); p.dach(98, 30, 12, 8, 'stroh')
    p.dach(68, 52, 17, 9, 'dach'); p.dach(70, 26, 12, 7, 'dach')
    p.dach(22, 30, 11, 25, 'dachgrau')          # Palas
    p.dach(38, 53, 14, 8, 'dachgrau')           # Küchenbau
    p.rect(52, 30, 10, 10, 'stein2'); p.kreis(57, 35, 2.2, 'schwarz')  # Bergfried
    p.kreis(43, 40, 1.8, 'wasser')              # Zisterne
    p.kreis(20, 48, 4, 'stein'); p.kreis(124, 28, 3.5, 'stein'); p.kreis(122, 62, 3.5, 'stein')
    # Zufahrt und Graben vor dem ersten Tor
    p.band([(140, 30), (139, 50), (132, 62)], 5, 'dunkel')
    p.rect(135, 49, 9, 4, 'holz')
    p.baeume(2, 2, 40, 12, 14); p.baeume(110, 4, 40, 14, 12, seed=7); p.baeume(4, 76, 130, 8, 24, 2, seed=2)
    p.pfeil([(153, 78), (150, 56), (137, 51), (126, 50), (112, 46), (103, 34), (90, 31), (80, 42), (72, 52), (63, 53), (52, 50), (50, 36)])
    p.marke(1, 136, 51, 30, -55); p.marke(2, 110, 44, 0, 34); p.marke(3, 94, 30, 24, -62); p.marke(4, 79, 40, 14, 0)
    p.marke(5, 63, 53, -10, 52); p.marke(6, 57, 33, 0, -92); p.marke(7, 27, 42); p.marke(8, 43, 40, -10, -30); p.marke(9, 100, 69, 14, 46)

def hoehenburg_schnitt(s):
    s.boden([(0, -4), (12, 2), (18, 12), (62, 12), (64, 7), (93, 7), (95, 2), (132, 2), (134, -3), (141, -3), (143, 2), (158, 0)], 'fels', -8)
    s.rect(18, 12, 2.2, 10, 'stein'); s.zinnen(18, 22, 2.2)
    s.haus_s(22, 12, 11, 11, 7, 'weiss', 'dachgrau', stock=3.6)
    s.haus_s(38, 12, 12, 6, 4, 'weiss', 'dachgrau')
    s.turm(52, 12, 10, 30, 'stein', 'spitz', 9, 'dachgrau'); s.rect(62-3.4, 22, 1.2, 2.2, 'schwarz'); s.linie([(62, 22), (66, 22)], 'holz2', 4)
    s.turm(62, 7, 2.2, 14); s.turm(59, 7, 5, 12, 'stein', 'walm', 4); s.rect(60.2, 7, 2.6, 3.4, 'schwarz')
    s.haus_s(68, 7, 13, 5.5, 4, 'weiss', 'dach')
    s.turm(92, 2, 2, 13); s.turm(89, 2, 7, 10, 'stein', 'walm', 4); s.rect(91, 2, 3, 3.6, 'schwarz')
    s.haus_s(99, 2, 16, 3.4, 4, 'holz', 'stroh', fenster=False)
    s.turm(128, 2, 7, 9, 'stein', 'walm', 3.5); s.rect(129.8, 2, 3, 3.6, 'schwarz')
    s.rect(134, 1.4, 9, .6, 'holz')
    for x, z in ((47, 12), (77, 7), (122, 2), (148, 1.4)): s.mensch(x, z)
    s.marke(6, 57, 36, -70, 0); s.marke(7, 27, 26, -10, -40); s.marke(5, 61, 12, 30, -20); s.marke(3, 92, 9, 36, -28); s.marke(1, 132, 8, 24, -50)

@bild('europa_2_hoehenburg')
def _():
    return (Blatt('Deutsche Höhenburg, drei Höfe', 'Hochmittelalter, um 1250. Vorbild: Marksburg (Form frei vereinfacht)')
        .grundriss((-4, -2, 158, 86), hoehenburg_plan)
        .schnitt((-2, -8, 160, 56), hoehenburg_schnitt, 'Schnitt von West (links) nach Ost (rechts)')
        .legende([(1, 'Äußeres Tor mit Zugbrücke über den kleinen Graben'), (2, 'Vorburg: Ställe, Scheune (Hof 1)'),
                  (3, 'Zweites Tor, versetzt zum ersten'), (4, 'Unterer Burghof: Werkstätten, Gesinde (Hof 2)'),
                  (5, 'Drittes Tor zur Kernburg'), (6, 'Bergfried, Eingang rund 10 m über dem Hof'), (7, 'Palas (Wohn- und Saalbau)'),
                  (8, 'Zisterne (Regenwasserspeicher)'), (9, 'Zwinger (Streifen zwischen zwei Mauern)'), ('pfeil', 'Weg des Angreifers')],
                 'Figur in Rot = Mensch, 1,7 m. Maße siehe burgen_europa.md.'))
ueb('Deutsche Höhenburg', (0, 0, 156, 86), hoehenburg_plan)

# ---------- 2 Turmhügelburg ----------
def motte_plan(p):
    p.oval(73, 45, 38, 33, 'wasser', 'dunkel', rau=.04)   # Graben Vorburg
    p.oval(30, 40, 26, 26, 'wasser', 'dunkel')            # Graben Hügel
    p.oval(73, 45, 31, 26, 'hof', TINTE, rau=.04)
    p.kreis(30, 40, 20, 'erde2'); p.kreis(30, 40, 9, 'erde')
    for a in range(0, 360, 20):
        r = math.radians(a)
        p.linie([(30 + 10*math.cos(r), 40 + 10*math.sin(r)), (30 + 19*math.cos(r), 40 + 19*math.sin(r))], 'dunkel', 1.2)
    p.mauer(p.ovalpunkte(73, 45, 30, 25, 40, a0=math.radians(205), a1=math.radians(515)), .6, 'holz')
    p.mauer(p.ovalpunkte(30, 40, 8.5, 8.5, 30), .5, 'holz', zu=True)
    p.dach(26.5, 36.5, 7, 7, 'holz2', walm=True)
    p.dach(62, 24, 18, 8, 'stroh'); p.dach(86, 36, 8, 16, 'stroh'); p.dach(58, 58, 14, 7, 'stroh'); p.dach(78, 56, 9, 6, 'holz')
    p.kreis(68, 45, 1.3, 'wasser')
    p.band([(105, 45), (125, 45)], 4, 'erde2'); p.rect(100, 43, 12, 4, 'holz'); p.dach(99, 40, 5, 10, 'holz2')
    p.rect(36, 38.5, 16, 3, 'holz')
    p.pfeil([(132, 45), (102, 45), (80, 45), (55, 40), (38, 40)])
    p.marke(1, 106, 45, 0, 56); p.marke(2, 74, 40, 0, -20); p.marke(3, 46, 40, 0, -55); p.marke(4, 30, 40, 0, -80); p.marke(5, 68, 45, -10, 52)

def motte_schnitt(s):
    s.boden([(-2, 0), (2, 0), (5, -3), (9, -3), (12, 0), (21, 8), (39, 8), (48, 0), (52, -3), (58, -3), (61, 0), (100, 0), (103, -3), (109, -3), (112, 0), (125, 0)], 'erde', -6)
    s.wasser(3.5, 10.5, -1.5, 1.5); s.wasser(50.5, 59.5, -1.5, 1.5); s.wasser(101.5, 110.5, -1.5, 1.5)
    for x in (21.5, 38.5, 98, 62): s.rect(x - .3, 8 if x < 50 else 0, .6, 3, 'holz')
    s.turm(26.5, 8, 7, 9, 'holz', 'walm', 3.5, 'stroh'); s.rect(26, 13.5, 8, 2, 'holz2'); s.rect(29.5, 8, 1, 2, 'schwarz')
    s.linie([(38.5, 8), (61, .4)], 'holz2', 6)
    for x in (42, 48, 53): s.linie([(x, -.5 if x < 52 else -2.5), (x, 8 - (x - 38.5)*.34)], 'holz2', 3)
    s.haus_s(68, 0, 16, 2.6, 3.4, 'lehm', 'stroh', fenster=False)
    s.turm(96, 0, 5, 5, 'holz', 'walm', 2, 'stroh'); s.rect(97.3, 0, 2.4, 2.8, 'schwarz'); s.rect(100, -.2, 12, .5, 'holz')
    for x, z in (23.5, 8), (65, 0), (90, 0), (117, 0): s.mensch(x, z)
    s.marke(4, 30, 17, -60, -20); s.marke(3, 49, 5, 0, -55); s.marke(2, 76, 6, 0, -40); s.marke(1, 99, 7, 0, -30)

@bild('europa_1_motte')
def _():
    return (Blatt('Turmhügelburg (Motte)', 'Frühes Mittelalter, 900 bis 1100. Holz und Erde')
        .grundriss((-2, 8, 134, 86), motte_plan)
        .schnitt((-3, -6, 126, 26), motte_schnitt, 'Schnitt durch Hügel und Vorburg')
        .legende([(1, 'Brücke und Tor der Vorburg'), (2, 'Vorburg mit Ställen, Scheune, Schmiede'), (3, 'Schmaler Steg auf den Hügel, kann abgeworfen werden'),
                  (4, 'Holzturm auf dem Hügel (letzte Stellung)'), (5, 'Brunnen'), ('pfeil', 'Weg des Angreifers')],
                 'Figur in Rot = Mensch, 1,7 m.'))
ueb('Turmhügelburg', (0, 8, 128, 84), motte_plan)

# ---------- 3 Französische Burg mit Donjon ----------
def donjon_plan(p):
    p.oval(62, 50, 68, 48, 'erde2', 'dunkel', rau=.06)
    p.poly([(38, 12), (112, 20), (116, 76), (44, 88), (14, 68), (14, 30)], 'hof', None)
    p.mauer([(38, 12), (112, 20), (116, 76), (44, 88), (14, 68), (14, 30)], 2.2, zu=True)
    for x, y in ((38, 12), (112, 20), (116, 76), (44, 88), (14, 68), (14, 30)):
        p.kreis(x, y, 5.5, 'stein'); p.kreis(x, y, 2.6, 'dachgrau', TINTE, 1)
    p.kreis(115, 40, 5, 'stein'); p.kreis(115.4, 56, 5, 'stein'); p.rect(112, 45, 6, 6, 'holz2')
    # Chemise um den Donjon
    p.poly([(22, 28), (62, 28), (70, 46), (62, 66), (22, 66)], 'weiss', None)
    p.mauer([(22, 28), (62, 28), (70, 46), (62, 66), (22, 66)], 2.0, zu=True)
    for x, y in ((22, 28), (62, 28), (62, 66), (22, 66)): p.kreis(x, y, 3.6, 'stein')
    p.rect(28, 36, 25, 14, 'stein2'); p.rect(31, 39, 19, 8, 'dachgrau')
    p.rect(53, 38, 9, 10, 'stein2'); p.rect(55, 40, 5, 6, 'dachgrau')
    p.dach(30, 55, 26, 8, 'dachgrau')
    p.dach(76, 24, 26, 10, 'dach'); p.dach(96, 44, 9, 22, 'dach'); p.dach(68, 72, 22, 9, 'dach')
    p.kreis(80, 52, 1.6, 'wasser')
    p.band([(134, 48), (116, 48)], 5, 'erde')
    p.pfeil([(140, 48), (118, 48), (92, 48), (84, 62), (74, 66), (68, 54), (65, 46), (59, 43)])
    p.marke(1, 115, 48, 26, -52); p.marke(2, 86, 46, 0, -18); p.marke(3, 68, 56, 30, 10); p.marke(4, 57, 43, 4, -74); p.marke(5, 40, 43); p.marke(6, 115, 56, 30, 30)

def donjon_schnitt(s):
    s.boden([(-4, -6), (6, 0), (130, 0), (140, -3)], 'fels', -8)
    s.turm(14, 0, 2.2, 10)
    s.turm(22, 0, 2, 9)
    s.turm(28, 0, 25, 37, 'stein');
    for z in (10, 19, 28):
        for x in (33, 40, 47): s.rect(x, z, .9, 2.4, 'schwarz')
    for x in (28, 36.3, 44.6, 51.6): s.rect(x, 0, 1.4, 37, 'stein2', TINTE, 1)
    s.turm(53, 0, 9, 25, 'stein'); s.rect(58, 9, 1.4, 2.6, 'schwarz'); s.linie([(61, 0), (60, 9)], 'holz2', 5)
    s.turm(68, 0, 2, 9)
    s.haus_s(76, 0, 22, 6.5, 5, 'weiss', 'dach', stock=3.2)
    s.turm(111, 0, 9, 15, 'stein', 'spitz', 7, 'dachgrau'); s.rect(113.5, 0, 3.5, 4, 'schwarz')
    for x in (65, 103, 126): s.mensch(x, 0)
    s.marke(5, 40, 32, -80, -10); s.marke(4, 57, 20, 40, -30); s.marke(3, 69, 8, 30, -30); s.marke(1, 115, 10, 50, -20)

@bild('europa_3_donjon')
def _():
    return (Blatt('Französische Burg mit Donjon', '11. bis 13. Jh. Vorbild: Loches (Donjon 11. Jh., Flankentürme später)')
        .grundriss((-6, 0, 142, 100), donjon_plan)
        .schnitt((-4, -8, 142, 48), donjon_schnitt, 'Seitenansicht (Mauern aufgeschnitten)')
        .legende([(1, 'Torbau zwischen zwei runden Türmen'), (2, 'Unterer Hof: Saal, Kapelle, Ställe'), (3, 'Chemise (enge Mantelmauer um den Donjon)'),
                  (4, 'Vorbau des Donjon: Eingang im Obergeschoss'), (5, 'Donjon: Wohnturm und letzte Stellung'), (6, 'Runder Flankenturm (erst ab etwa 1200)'),
                  ('pfeil', 'Weg des Angreifers')], 'Figur in Rot = Mensch, 1,7 m.'))
ueb('Französische Burg', (-6, 2, 134, 98), donjon_plan)

# ---------- 4 Englische Ringburg ----------
def konzentrisch_plan(p):
    p.poly([(2, 30), (30, 2), (102, 2), (130, 30), (130, 102), (102, 130), (30, 130), (2, 102)], 'wasser', 'dunkel')
    aussen = [(20, 40), (40, 20), (66, 15), (92, 20), (112, 40), (117, 66), (112, 92), (92, 112), (66, 117), (40, 112), (20, 92), (15, 66)]
    p.poly(aussen, 'erde', None); p.mauer(aussen, 2.2, zu=True)
    for i, (x, y) in enumerate(aussen): p.kreis(x, y, 3.6, 'stein')
    p.rect(35, 35, 62, 62, 'hof', None); p.mauer([(35, 35), (97, 35), (97, 97), (35, 97)], 4.7, zu=True)
    for x, y in ((35, 35), (97, 35), (97, 97), (35, 97)): p.kreis(x, y, 8, 'stein'); p.kreis(x, y, 3.6, 'dachgrau')
    for x in (35, 97): p.kreis(x, 66, 6, 'stein')
    for y in (27, 89):                                 # zwei große Torbauten
        p.rect(54, y, 24, 16, 'stein2'); p.kreis(57, y if y > 50 else y + 16, 5, 'stein'); p.kreis(75, y if y > 50 else y + 16, 5, 'stein')
        p.rect(63, y, 6, 16, 'erde2', TINTE, 1)
    p.dach(40, 46, 8, 40, 'dach'); p.dach(84, 46, 8, 30, 'dach')
    p.rect(74, 108, 10, 12, 'stein2'); p.rect(77.5, 108, 3.5, 12, 'erde2', TINTE, 1)
    p.rect(76, 119, 6, 15, 'holz')
    p.pfeil([(79, 142), (79, 120), (79, 106), (68, 105), (66, 98), (66, 84), (66, 70)])
    p.marke(1, 79, 128, 46, 6); p.marke(2, 79, 112, 42, -2); p.marke(3, 55, 106, -20, 4); p.marke(4, 60, 92, -46, 8); p.marke(5, 66, 62); p.marke(6, 97, 35, 34, -30)

def konzentrisch_schnitt(s):
    s.boden([(-2, 0), (0, 0), (2, -3.5), (14, -3.5), (15, 0), (117, 0), (118, -3.5), (130, -3.5), (132, 0), (138, 0)], 'erde', -7)
    s.wasser(.6, 14.7, -.8, 2.7); s.wasser(117.3, 131.4, -.8, 2.7)
    for x in (15, 114.8): s.turm(x, 0, 2.2, 5.5)
    for x in (33, 94.3):
        s.turm(x, 0, 4.7, 11)
    s.haus_s(41, 0, 9, 5, 3.6, 'weiss', 'dach'); s.haus_s(82, 0, 9, 5, 3.6, 'weiss', 'dach')
    s.linie([(17, 6.4), (33, 11.9), (120, 5.5)], ROT, 2, [6, 8])
    for x in (25, 66, 106, 135): s.mensch(x, 0)
    s.mensch(35.5, 11); s.mensch(16.1, 5.5)
    s.marke(4, 35, 13, -30, -44); s.marke(3, 25, 0, 0, -46); s.marke(5, 66, 2, 0, -46)

@bild('europa_4_ringburg')
def _():
    return (Blatt('Englisch-walisische Burg, zwei Ringe', 'Um 1300. Vorbild: Beaumaris (nie ganz fertig gebaut)')
        .grundriss((-4, -2, 136, 146), konzentrisch_plan, hoch=1120)
        .schnitt((-3, -7, 139, 24), konzentrisch_schnitt, 'Schnitt West nach Ost: innen höher als außen')
        .legende([(1, 'Brücke über den Wassergraben'), (2, 'Äußeres Tor mit Vorwerk'), (3, 'Zwischenraum, rund 18 m: hier muss man seitlich laufen'),
                  (4, 'Inneres Torhaus, gegen das äußere versetzt'), (5, 'Innenhof'), (6, 'Runder Eckturm der inneren Mauer'), ('pfeil', 'Weg des Angreifers')],
                 'Gestrichelte rote Linie im Schnitt: Schützen innen schießen über die äußere Mauer. Figur = 1,7 m.'.replace(' Figur = 1,7 m.', '')))
ueb('Englische Ringburg', (-2, 0, 134, 136), konzentrisch_plan)

# ---------- 5 Ordensburg ----------
def orden_plan(p):
    p.poly([(4, 8), (100, 8), (100, 112), (4, 112)], 'erde', 'dunkel')
    p.rect(12, 16, 84, 88, 'wasser', 'dunkel')
    p.rect(24, 30, 64, 62, 'erde2', TINTE); p.mauer([(24, 30), (88, 30), (88, 92), (24, 92)], 1.2, zu=True)
    p.rect(31, 36, 50, 50, 'ziegel');
    for a, b in (((31, 36), (81, 36)), ((31, 86), (81, 86))): pass
    p.dach(31, 36, 50, 13, 'dach'); p.dach(31, 73, 50, 13, 'dach'); p.dach(31, 49, 12, 24, 'dach'); p.dach(69, 49, 12, 24, 'dach')
    p.rect(43, 49, 26, 24, 'hof'); p.kreis(52, 61, 1.5, 'wasser')
    for x, y in ((31, 36), (75, 36), (31, 80), (75, 80)): p.dach(x, y, 6, 6, 'dachgrau', walm=True)
    p.poly([(86.5, 37), (89, 34), (93, 34), (95.5, 37), (95.5, 41), (93, 44), (89, 44), (86.5, 41)], 'ziegel')
    # große Vorburg
    p.poly([(100, 12), (244, 4), (244, 118), (100, 110)], 'hof', None)
    p.mauer([(100, 12), (244, 4), (244, 118), (100, 110)], 1.8, 'ziegel', zu=True)
    for x, y in ((100, 12), (172, 8), (244, 4), (244, 118), (172, 114), (100, 110)): p.rect(x-3, y-3, 6, 6, 'ziegel')
    p.dach(112, 18, 50, 14, 'dach'); p.dach(182, 14, 46, 14, 'dach'); p.dach(114, 90, 44, 13, 'dach'); p.dach(184, 92, 40, 12, 'holz'); p.dach(216, 40, 14, 36, 'dach')
    p.rect(240, 56, 10, 12, 'ziegel'); p.band([(250, 62), (268, 62)], 6, 'erde2')
    p.rect(86, 80, 18, 6, 'holz')
    p.pfeil([(272, 62), (236, 62), (180, 66), (125, 72), (104, 83), (86, 83), (78, 89), (58, 89), (56, 70)])
    p.marke(1, 245, 62, 6, -55); p.marke(2, 172, 55); p.marke(3, 96, 83, 20, 50); p.marke(4, 65, 89, -6, 52); p.marke(5, 56, 61); p.marke(6, 91, 39, 20, -55)

def orden_schnitt(s):
    s.boden([(10, 0), (13, -4), (23, -4), (25, 0), (99, 0), (101, -4), (110, -4), (112, 0), (150, 0)], 'erde', -8)
    s.wasser(12, 24, -1, 3); s.wasser(100, 111, -1, 3)
    s.turm(25, 0, 1.4, 5.5, 'ziegel');
    for x in (31, 69):
        s.rect(x, 0, 12, 19, 'ziegel'); s.poly([(x-.4, 19), (x+12.4, 19), (x+6, 28)], 'dach')
        for i in range(3):
            for dx in (2, 5.6, 9.2): s.rect(x+dx, 2.5 + i*5.8, 1, 2.4 if i == 1 else 1.6, 'schwarz', None)
    s.rect(43, 0, 26, 4.5, 'weiss');
    for x in range(44, 68, 4): s.rect(x, 0, 2.4, 3.2, 'schwarz', None)
    s.rect(43, 4.5, 26, .5, 'holz')
    s.turm(89, 0, 9, 44, 'ziegel', 'spitz', 8, 'dach')
    for z in (14, 26, 36): s.rect(92.8, z, 1.4, 2.4, 'schwarz')
    s.turm(112, 0, 1.8, 7, 'ziegel')
    s.haus_s(120, 0, 26, 6, 7, 'ziegel', 'dach')
    for x in (28, 55, 117, 148): s.mensch(x, 0)
    s.marke(6, 93.5, 40, 56, 0); s.marke(5, 56, 2, 0, -60); s.marke(3, 105.5, 0, 0, -56); s.marke(2, 128, 14, 0, -20)

@bild('europa_5_ordensburg')
def _():
    return (Blatt('Backsteinburg des Deutschen Ordens', '13. bis 15. Jh. Vorbild: Radzyń Chełmiński (Rehden)')
        .grundriss((0, -2, 276, 124), orden_plan)
        .schnitt((8, -8, 152, 56), orden_schnitt, 'Schnitt: Hauptburg und Beginn der Vorburg')
        .legende([(1, 'Tor der Vorburg'), (2, 'Große Vorburg: Speicher, Ställe, Werkstätten'), (3, 'Brücke über den inneren Graben'),
                  (4, 'Tor mit Fallgatter im Südflügel der Hauptburg'), (5, 'Innenhof mit Holzlaubengang und Brunnen'), (6, 'Achteckiger Hauptturm, frei neben den Flügeln'),
                  ('pfeil', 'Weg des Angreifers')], 'Lage von Turm und Toren vereinfacht. Figur in Rot = 1,7 m.'))
ueb('Ordensburg', (0, 0, 252, 122), orden_plan)

# ---------- 6 Wasserburg ----------
def wasserburg_plan(p):
    p.rect(2, 4, 136, 118, 'erde', None); p.rect(14, 14, 112, 98, 'wasser', 'dunkel')
    p.rect(47, 40, 46, 41, 'hof', None)
    p.dach(47, 40, 46, 9, 'dachgrau'); p.dach(47, 72, 46, 9, 'dachgrau'); p.dach(47, 49, 9, 23, 'dachgrau'); p.dach(84, 49, 9, 23, 'dachgrau')
    p.mauer([(47, 40), (93, 40), (93, 81), (47, 81)], 1.9, zu=True)
    for x, y in ((47, 40), (93, 40), (93, 81), (47, 81)): p.kreis(x, y, 5, 'stein'); p.kreis(x, y, 2.4, 'schwarz')
    p.rect(64, 34, 12, 10, 'stein2'); p.rect(68, 34, 4, 10, 'erde2', TINTE, 1)     # Torhaus Nord
    p.rect(65, 78, 10, 7, 'stein2'); p.rect(43, 55, 7, 11, 'stein2'); p.rect(90, 55, 7, 11, 'stein2')
    p.rect(63, 17, 14, 8, 'stein2'); p.rect(68, 17, 4, 8, 'erde2', TINTE, 1)      # Vorwerk auf Insel
    p.rect(68.3, 25, 3.4, 9, 'holz'); p.rect(68.3, 14, 3.4, 3, 'holz')
    p.band([(70, 12), (28, 12)], 4, 'erde2')
    p.kreis(29, 12, 4, 'erde2')
    p.baeume(2, 116, 136, 8, 26, 2.4)
    p.pfeil([(4, 8), (40, 9), (70, 10), (70, 30), (70, 50), (68, 60)])
    p.marke(1, 36, 12, 0, 46); p.marke(2, 70, 21, 56, 0); p.marke(3, 70, 30, -46, 0); p.marke(4, 70, 39, 60, -4); p.marke(5, 70, 61, -30, 10); p.marke(6, 93, 81, 36, 30)

def wasserburg_schnitt(s):
    s.boden([(0, 0), (12, 0), (16, -4), (124, -4), (128, 0), (138, 0)], 'erde', -8)
    s.rect(41, -4, 57, 4.6, 'stein2')
    s.wasser(15, 41, -.6, 3.4); s.wasser(98, 125, -.6, 3.4)
    s.turm(42, .6, 9, 17); s.turm(88, .6, 9, 17)
    s.turm(51, .6, 37, 11, 'stein', 'keine'); s.zinnen(51, 11.6, 37)
    s.turm(63, .6, 14, 15); s.rect(68, .6, 4, 4.4, 'schwarz')
    for x in (54, 58, 80, 84):
        for z in (3, 7.5): s.rect(x, z, .9, 1.8, 'schwarz')
    for x in (44.5, 90.5):
        for z in (4, 9, 13): s.rect(x+1.3, z, .5, 1.6, 'schwarz')
    s.rect(14, -.1, 28, .5, 'holz')
    for x in (19, 30, 40): s.rect(x, -4, .7, 4, 'holz2')
    for x in (7, 27, 133): s.mensch(x, .4 if x == 27 else 0)
    s.marke(3, 33, .5, 0, -46); s.marke(4, 70, 15, 0, -50); s.marke(6, 92, 17, 30, -36)

@bild('europa_6_wasserburg')
def _():
    return (Blatt('Wasserburg', '14. Jh. Vorbild: Bodiam (Viereck mitten im Wassergraben)')
        .grundriss((0, 0, 140, 126), wasserburg_plan, hoch=1080)
        .schnitt((-1, -8, 141, 28), wasserburg_schnitt, 'Ansicht von Norden (Torseite)')
        .legende([(1, 'Damm mit Knick: Angreifer zeigt die Flanke'), (2, 'Vorwerk (Barbakane) auf kleiner Insel'), (3, 'Holzbrücke mit Zugbrücke'),
                  (4, 'Torhaus'), (5, 'Hof, Wohnflügel rundum an der Mauer'), (6, 'Runder Eckturm'), ('pfeil', 'Weg des Angreifers')],
                 'Zugangsweg und Maße frei für das Spiel gewählt. Figur in Rot = 1,7 m.'))
ueb('Wasserburg', (2, 4, 138, 124), wasserburg_plan)

# ---------- 7 Iberischer Burgbezirk ----------
def iberia_plan(p):
    p.oval(80, 56, 86, 58, 'erde2', 'dunkel', rau=.08)
    umriss = [(22, 30), (52, 14), (100, 12), (134, 30), (140, 70), (112, 96), (60, 100), (24, 80), (16, 54)]
    p.poly(umriss, 'hof', None); p.mauer(umriss, 2.4, 'lehm', zu=True)
    for x, y in umriss + [(36, 22), (76, 13), (118, 21), (137, 50), (86, 98), (41, 91)]: p.rect(x-3.5, y-3.5, 7, 7, 'lehm2')
    # vorgestellter Turm
    p.rect(137, 50, 15, 3, 'holz');
    p.poly([(154, 46), (160, 46), (164, 50), (164, 55), (160, 59), (154, 59), (150, 55), (150, 50)], 'lehm2')
    # Tor mit Knick
    p.rect(122, 80, 14, 12, 'lehm2'); p.rect(125, 85, 11, 4, 'erde', TINTE, 1); p.rect(125, 80, 4, 9, 'erde', TINTE, 1)
    p.mauer([(30, 64), (62, 58), (66, 24)], 1.8, 'lehm')
    p.rect(30, 30, 24, 22, 'weiss'); p.rect(37, 36, 10, 10, 'wasser', TINTE, 1)     # Palast mit Hof
    p.haeuser(74, 22, 44, 34, 9, 7, 'dach', 11); p.haeuser(36, 68, 70, 24, 10, 7, 'dach', 4, 2.4, .8)
    p.rect(98, 62, 14, 14, 'stein'); p.rect(101, 65, 8, 8, 'wasser', TINTE, 1)
    p.baeume(4, 100, 150, 10, 16, 2.4)
    p.pfeil([(168, 100), (142, 96), (127, 93), (127, 87), (118, 85), (90, 66), (68, 62), (54, 58), (46, 48)])
    p.marke(1, 158, 52, 4, -58); p.marke(2, 144, 51, 0, 48); p.marke(3, 129, 86, 24, 46); p.marke(4, 84, 62, 0, -6); p.marke(5, 61, 58, -6, 28); p.marke(6, 36, 32, -26, -36); p.marke(7, 105, 69)

def iberia_schnitt(s):
    s.boden([(-4, -4), (8, 8), (120, 8), (138, 2), (150, 1), (162, 0)], 'fels', -8)
    s.turm(8, 8, 7, 13, 'lehm'); s.haus_s(19, 8, 22, 7, 2.6, 'weiss', 'dach'); s.turm(50, 8, 1.8, 8, 'lehm')
    s.haus_s(62, 8, 11, 5, 2, 'weiss', 'dach'); s.haus_s(78, 8, 11, 5, 2, 'weiss', 'dach')
    s.turm(108, 8, 2.4, 10, 'lehm')
    s.turm(132, 1.5, 12, 19, 'lehm'); s.rect(121, 16.5, 11, 1.2, 'holz'); s.turm(110, 8, 11, 12.5, 'lehm')
    s.poly([(121, 8), (121, 15), (126, 16.5), (132, 16.5), (132, 2), (130, 2), (130, 11), (123, 12)], 'lehm2')
    for x, z in (56, 8), (101, 8), (157, .3): s.mensch(x, z)
    s.marke(1, 138, 18, 30, -34); s.marke(2, 126, 17.6, -10, -52); s.marke(6, 30, 16, 0, -30)

@bild('europa_7_iberien')
def _():
    return (Blatt('Iberischer Burgbezirk (Alcazaba)', '9. bis 13. Jh. Vorbild: Albarrana-Turm wie in Badajoz')
        .grundriss((-8, -4, 170, 116), iberia_plan)
        .schnitt((-4, -8, 164, 34), iberia_schnitt, 'Seitenansicht: rechts der vorgestellte Turm')
        .legende([(1, 'Albarrana: Turm steht frei vor der Mauer'), (2, 'Brücke zum Turm, das Holzstück ist wegnehmbar'), (3, 'Tor mit Knick (zweimal um die Ecke)'),
                  (4, 'Burgbezirk mit Häusern der Besatzung'), (5, 'Innere Quermauer'), (6, 'Palast mit Wasserbecken'), (7, 'Zisterne'),
                  ('pfeil', 'Weg des Angreifers')], 'Kein Nachbau von Badajoz, nur das Bauprinzip. Figur = 1,7 m.'))
ueb('Iberischer Burgbezirk', (-6, -2, 170, 112), iberia_plan)

# ---------- 8 Kern einer Rus-Stadt ----------
def rus_plan(p):
    p.band([(-10, 140), (40, 128), (70, 150), (130, 168), (290, 160)], 30)
    p.band([(-10, 40), (30, 90), (40, 128)], 16)
    kern = [(46, 92), (56, 46), (98, 26), (138, 40), (146, 96), (120, 132), (80, 134), (56, 118)]
    p.poly(kern, 'hof', None)
    p.band([(98, 16), (146, 30), (158, 96), (130, 142)], 13, 'dunkel')
    p.mauer(kern, 6, 'holz', zu=True)
    for i in range(len(kern)):                        # Zellen (gorodni)
        (ax, ay), (bx, by) = kern[i], kern[(i+1) % len(kern)]
        L = math.hypot(bx-ax, by-ay); nx, ny = -(by-ay)/L*3, (bx-ax)/L*3
        for j in range(int(L/4) + 1):
            x, y = ax + (bx-ax)*j*4/L, ay + (by-ay)*j*4/L
            p.linie([(x-nx, y-ny), (x+nx, y+ny)], TINTE, 1.4)
    p.rect(139, 72, 14, 4, 'holz')
    p.rect(68, 56, 16, 16, 'weiss'); p.kreis(76, 64, 5, 'gold'); p.dach(100, 52, 14, 30, 'holz2', walm=True)
    p.dach(66, 94, 24, 10, 'holz'); p.dach(96, 100, 16, 9, 'holz'); p.haeuser(62, 112, 56, 16, 8, 7, 'stroh', 6)
    p.kreis(92, 82, 1.6, 'wasser')
    for i, (x, y) in enumerate(((172, 34), (206, 36), (240, 40), (174, 66), (210, 70), (244, 74), (180, 100), (216, 102), (248, 108))):
        p.rect(x, y, 30, 27, 'erde', 'dunkel'); p.dach(x+3, y+3, 9, 9, 'stroh'); p.dach(x+16, y+15, 9, 8, 'holz')
    p.band([(154, 74), (172, 62), (206, 68), (280, 72)], 5, 'erde2')
    p.pfeil([(284, 72), (206, 68), (170, 63), (152, 74), (132, 74), (108, 90), (90, 80)])
    p.marke(1, 222, 68, 0, -6); p.marke(2, 146, 74, 4, -48); p.marke(3, 140, 42, 40, -30); p.marke(4, 76, 64, -44, -20); p.marke(5, 107, 66); p.marke(6, 56, 118, -36, 24)

def rus_schnitt(s):
    s.boden([(-6, -8), (0, -8), (10, -7), (20, 6), (84, 6), (88, 1), (94, 1), (99, 6), (130, 6)], 'erde', -12)
    s.wasser(-6, 11, -5, 4)
    for x in (22, 76):
        s.rect(x, 6, 6, 5, 'holz');
        for z in range(1, 10): s.linie([(x, 6 + z*.5), (x+6, 6 + z*.5)], TINTE, 1)
        s.rect(x + (0 if x == 22 else 4.8), 11, 1.2, 1.3, 'holz2')
        s.poly([(x-.4, 12.6), (x+6.4, 12.6), (x+3, 14.8)], 'holz2'); s.linie([(x+.6, 11), (x+.6, 12.6)], TINTE, 2); s.linie([(x+5.4, 11), (x+5.4, 12.6)], TINTE, 2)
    s.rect(40, 6, 11, 9, 'weiss'); s.rect(43.5, 15, 4, 3, 'weiss'); s.poly([(43.2, 18), (43.8, 19.6), (45.5, 20.8), (47.2, 19.6), (47.8, 18)], 'gold'); s.linie([(45.5, 20.8), (45.5, 22.4)], TINTE, 2)
    s.haus_s(56, 6, 13, 4, 4.5, 'holz', 'holz2')
    s.haus_s(108, 6, 10, 2.8, 3, 'holz', 'stroh')
    for x in (34, 73, 103, 124): s.mensch(x, 6)
    s.marke(3, 79, 15, 24, -34); s.marke(4, 45.5, 21, -50, 0); s.marke(1, 113, 12, 0, -30)

@bild('europa_8_rus')
def _():
    return (Blatt('Kern einer Rus-Stadt (Detinez)', '10. bis 13. Jh. Holz und Erde')
        .grundriss((-6, 8, 286, 180), rus_plan)
        .schnitt((-6, -12, 130, 28), rus_schnitt, 'Schnitt: Fluss, Wand aus Kästen, Graben, Vorstadt')
        .legende([(1, 'Offene Handwerkerstadt (Posad) mit Flechtzäunen'), (2, 'Tor als Lücke in der Wand, ohne Torturm, rund 3 m breit'),
                  (3, 'Wand aus Blockkästen (Gorodni), mit Erde gefüllt, oben Brustwehr'), (4, 'Kirche'), (5, 'Hof des Fürsten'), (6, 'Zum Wasser: Steilhang statt Graben'),
                  ('pfeil', 'Weg des Angreifers')], 'Figur in Rot = 1,7 m.'))
ueb('Rus-Kern', (0, 12, 282, 176), rus_plan)

# ---------- 9 Turmhaus ----------
def turmhaus_plan(p):
    p.oval(24, 20, 25, 20, 'fels', 'dunkel', rau=.12, seed=8)
    p.rect(7, 11, 16, 19, 'hof', None); p.mauer([(23, 14.2), (23, 11), (7, 11), (7, 30), (23, 30), (23, 23.2)], 1.0)
    p.rect(5.5, 18.5, 3, 3, 'erde', None)
    p.rect(23, 14, 12.1, 9.4, 'stein2'); p.rect(25.4, 16.4, 7.3, 4.6, 'weiss')
    p.rect(27, 21, 2, 2.4, 'holz2'); p.kreis(33.2, 21.6, 1.3, 'dunkel')
    p.dach(9, 12, 12, 5, 'stroh'); p.dach(10, 24.5, 9, 4.5, 'stroh')
    p.pfeil([(-4, 26), (1, 20), (13, 20), (24, 26), (28, 24)])
    p.marke(1, 7, 20, -26, -34); p.marke(2, 15, 21, 0, 0); p.marke(3, 28, 23.4, 0, 52); p.marke(4, 29, 17, 0, -74); p.marke(5, 33.2, 21.6, 42, 12)

def turmhaus_schnitt(s):
    s.boden([(-6, -3), (4, 0), (38, 0), (48, -3)], 'fels', -5)
    s.turm(6, 0, 1, 2.6)
    x = 23; s.rect(x, 0, 12.1, 14, 'stein')
    s.rect(x+2.4, .3, 7.3, 3.4, 'weiss'); s.rect(x+2.4, 4.6, 7.3, 4, 'weiss'); s.rect(x+2.4, 9.2, 7.3, 2.8, 'weiss'); s.rect(x+2.4, 12.4, 7.3, 2, 'weiss')
    for z in (2.6, 6, 10): s.rect(x, z, .9, 1.1, 'schwarz', None); s.rect(x+11.2, z, .9, 1.1, 'schwarz', None)
    s.rect(x, 0, 2.4, 2.4, 'schwarz')
    s.zinnen(x, 14, 2.4); s.zinnen(x+9.7, 14, 2.4)
    s.poly([(x+1.6, 14), (x+10.5, 14), (x+6, 17.8)], 'dachgrau')
    s.haus_s(9, 0, 10, 2.2, 2.4, 'stein', 'stroh', fenster=False)
    for xx, z in (3, 0), (20.5, 0), (29, 4.6), (42, -1.2): s.mensch(xx, z)
    s.marke(3, 23.5, 1.4, -26, -30); s.marke(4, 29, 7, 100, 0)

@bild('europa_9_turmhaus')
def _():
    return (Blatt('Schottisch-irisches Turmhaus', '15. bis 17. Jh. Vorbild: Smailholm Tower')
        .grundriss((-6, -1, 50, 42), turmhaus_plan, hoch=900)
        .schnitt((-6, -5, 50, 22), turmhaus_schnitt, 'Schnitt', hoch=640)
        .legende([(1, 'Schmales Tor in der Hofmauer'), (2, 'Hof (Barmkin, in Irland Bawn), 16 × 19 m'), (3, 'Eingang des Turms'),
                  (4, 'Vier Geschosse: Keller, Saal, Kammern'), (5, 'Wendeltreppe: nur einer kommt nach'), ('pfeil', 'Weg des Angreifers')],
                 'Figur in Rot = Mensch, 1,7 m.'))
ueb('Turmhaus', (-4, -1, 50, 42), turmhaus_plan)

# ---------- 10 Sternfestung ----------
def _fuenfeck(cx, cy, r, i): a = math.radians(-90 + 72*i); return (cx + r*math.cos(a), cy + r*math.sin(a))
def stern_umriss(cx, cy, r):
    pts = []
    for i in range(5):
        v = _fuenfeck(cx, cy, r, i); vor = _fuenfeck(cx, cy, r, i-1); nach = _fuenfeck(cx, cy, r, i+1)
        def auf(a, b, d):
            L = math.hypot(b[0]-a[0], b[1]-a[1]); return (a[0] + (b[0]-a[0])*d/L, a[1] + (b[1]-a[1])*d/L)
        def raus(q, w, nb):
            # senkrecht zur Seite nach außen
            mx, my = (v[0]+nb[0])/2 - cx, (v[1]+nb[1])/2 - cy; L = math.hypot(mx, my)
            return (q[0] + mx/L*w, q[1] + my/L*w)
        a1, a2 = auf(v, vor, r*.27), auf(v, nach, r*.27)
        tip = (cx + (v[0]-cx)*1.38, cy + (v[1]-cy)*1.38)
        pts += [a1, raus(a1, r*.13, vor), tip, raus(a2, r*.13, nach), a2]
    return pts

def stern_plan(p):
    cx, cy, r = 200, 200, 110
    p.poly([_fuenfeck(cx, cy, 214, i + j) for i in range(5) for j in (0, .5)], 'gruen', 'dunkel')
    graben = [_fuenfeck(cx, cy, 176, i + j) for i in range(5) for j in (0, .5)]
    p.poly(graben, 'erde', TINTE)
    p.poly(stern_umriss(cx, cy, r*1.25), 'wasser', 'dunkel')
    for i in range(5):                                 # Ravelins
        m = math.radians(-90 + 72*i + 36); n = math.radians(-90 + 72*i + 36 + 90)
        P = lambda d, q: (cx + math.cos(m)*d + math.cos(n)*q, cy + math.sin(m)*d + math.sin(n)*q)
        p.poly([P(110, -42), P(166, 0), P(110, 42), P(126, 0)], 'wasser', None, 0)
        p.poly([P(118, -30), P(154, 0), P(118, 30), P(128, 0)], 'erde2', TINTE, 3)
    s = stern_umriss(cx, cy, r); p.poly(s, 'erde2', TINTE, 6); p.poly(stern_umriss(cx, cy, r*.9), 'hof', TINTE, 2)
    p.rect(176, 176, 48, 48, 'weiss'); p.haeuser(150, 148, 100, 22, 14, 9, 'dach', 2, 4); p.haeuser(130, 176, 40, 48, 12, 9, 'dach', 3, 4)
    p.haeuser(230, 176, 40, 48, 12, 9, 'dach', 4, 4); p.haeuser(152, 232, 96, 26, 14, 9, 'dach', 5, 4)
    m = math.radians(-90 + 72*2 + 36)    # Südtor
    P = lambda d: (cx + math.cos(m)*d, cy + math.sin(m)*d)
    p.band([P(215), P(154)], 6, 'erde'); p.band([P(130), P(88)], 5, 'holz')
    p.pfeil([(196, 436), (188, 392), (214, 372), (202, 352), P(136), P(92), (200, 232), (200, 208)])
    p.marke(1, *P(190), dx=42, dy=10); p.marke(2, *P(168), dx=-46, dy=-6); p.marke(3, *P(140), dx=54, dy=0); p.marke(4, *P(96), dx=-52, dy=-4)
    p.marke(5, 200, 200); p.marke(6, *_fuenfeck(cx, cy, r*1.2, 1)); p.marke(7, *_fuenfeck(cx, cy, r*.86, 4), dx=-10, dy=-10)

def stern_schnitt(s):
    s.boden([(-2, 0), (30, 4), (33, 4), (34, 2), (42, 2), (43, -5), (63, -5), (65, 1.5), (74, 3.5), (78, 3.5), (86, -5), (108, -5), (111, 4), (119, 6.5), (123, 8), (130, 8), (138, 0), (168, 0)], 'erde', -9)
    s.wasser(43, 63.6, -3, 2); s.wasser(85, 108.3, -3, 2)
    s.poly([(63, -5), (65, 1.5), (65.8, -5)], 'ziegel'); s.poly([(108, -5), (111, 4), (112, -5)], 'ziegel'); s.poly([(42.2, -5), (42.2, 2), (43.4, -5)], 'ziegel')
    s.linie([(44, 5.3), (-2, .3)], ROT, 2, [6, 8]); s.linie([(122, 9.8), (30, 5.2)], ROT, 2, [6, 8])
    s.haus_s(142, 0, 14, 6, 4, 'weiss', 'dach')
    for x, z in (10, 1.3), (36.5, 2), (70, 2.6), (126, 8), (160, 0): s.mensch(x, z)
    s.marke(1, 18, 2.4, 0, -46); s.marke(2, 38, 2.2, 0, -52); s.marke(3, 76, 3.5, 0, -50); s.marke(4, 111, 4, -6, -60); s.marke(7, 126, 10, 26, -34)

@bild('europa_10_sternfestung')
def _():
    return (Blatt('Sternfestung mit Außenwerken', '17. bis frühes 19. Jh. Vorbild: Neuf-Brisach (vereinfacht zum Fünfeck)')
        .grundriss((-14, -16, 414, 442), stern_plan, hoch=1250)
        .schnitt((-4, -9, 170, 22), stern_schnitt, 'Schnitt durch die Werke (Höhen nicht überzeichnet)')
        .legende([(1, 'Glacis: flacher, leerer Hang, ohne jede Deckung'), (2, 'Gedeckter Weg hinter der Brustwehr'), (3, 'Ravelin: Dreieckswerk vor dem Tor'),
                  (4, 'Hauptgraben und Tor in der Kurtine (gerade Wallstrecke)'), (5, 'Paradeplatz mit Arsenal'), (6, 'Bastion: deckt Graben und Nachbarn'), (7, 'Hauptwall aus Erde, außen Mauerwerk'),
                  ('pfeil', 'Weg des Angreifers')], 'Gestrichelt rot: Schusslinien knapp über dem Hang. Figur = 1,7 m.'))
ueb('Sternfestung', (-14, -16, 414, 420), stern_plan)
