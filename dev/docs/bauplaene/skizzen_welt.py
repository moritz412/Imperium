import math, random
from skizzen import Blatt, bild, UEBERSICHT, TINTE, ROT

def ueb(name, aus, fn): UEBERSICHT.setdefault('welt', []).append((name, aus, fn))
def blatt(name, titel, unter, aus, plan, saus, schnitt, stext, leg, fuss='Figur in Rot = Mensch, 1,7 m.', uname=None, hoch=1000):
    def f():
        return (Blatt(titel, unter).grundriss(aus, plan, hoch=hoch).schnitt(saus, schnitt, stext)
                .legende(leg + [('pfeil', 'Weg des Angreifers')], fuss))
    bild(name)(f)
    if uname: ueb(uname, aus, plan)

def boeschung(s, x, z, w, h, ein=.25, f='stein2'):
    """Schräger Steinsockel."""
    s.poly([(x, z), (x+w, z), (x+w-h*ein, z+h), (x+h*ein, z+h)], f)
    for i in range(1, int(h/1.5)+1):
        zz = z + i*1.5
        if zz < z+h: s.linie([(x+(zz-z)*ein, zz), (x+w-(zz-z)*ein, zz)], 'dunkel', 1)
def kurvdach(s, x, z, w, h, f='dachgrau', ueb=1.2):
    """Ostasiatisches Dach mit aufgebogenen Traufen."""
    s.poly([(x-ueb, z+h*.25), (x-ueb*.3, z), (x+w+ueb*.3, z), (x+w+ueb, z+h*.25), (x+w*.82, z+h*.45), (x+w*.7, z+h), (x+w*.3, z+h), (x+w*.18, z+h*.45)], f)

# ================= Japan =================
def japan_plan(p):
    p.rect(8, 8, 244, 184, 'wasser', 'dunkel')
    p.poly([(22, 22), (238, 22), (238, 178), (22, 178)], 'erde', None)
    p.mauer([(22, 22), (238, 22), (238, 178), (22, 178)], 4, 'stein2', zu=True)
    p.haeuser(30, 140, 150, 32, 14, 9, 'dachgrau', 2, 4); p.haeuser(196, 30, 36, 90, 12, 10, 'dachgrau', 5, 4)
    ni = [(36, 36), (184, 36), (184, 76), (164, 76), (164, 132), (36, 132)]
    p.poly(ni, 'hof', None); p.mauer(ni, 6, 'stein2', zu=True); p.mauer(ni, 1.2, 'weiss', zu=True)
    p.dach(44, 110, 36, 14, 'dachgrau'); p.dach(130, 44, 40, 12, 'dachgrau'); p.dach(140, 96, 14, 26, 'dachgrau')
    hon = [(50, 46), (116, 46), (116, 100), (50, 100)]
    p.poly(hon, 'weiss', None); p.mauer(hon, 7, 'stein', zu=True); p.mauer(hon, 1.2, 'weiss', zu=True)
    p.rect(60, 54, 30, 24, 'stein2'); p.dach(63, 56, 24, 20, 'dachgrau', walm=True); p.dach(69, 61, 12, 10, 'dachgrau', walm=True)
    p.dach(94, 56, 14, 8, 'dachgrau')
    for x, y in ((36, 36), (184, 36), (36, 132), (50, 46), (116, 46), (50, 100), (22, 22), (238, 22), (238, 178), (22, 178)):
        p.dach(x-5, y-5, 10, 10, 'dachgrau', walm=True)
    # Haupttor und Knicktor
    p.rect(206, 178, 22, 14, 'holz'); p.rect(202, 154, 30, 24, 'hof', None)
    p.mauer([(212, 178), (202, 178), (202, 154), (232, 154), (232, 178), (224, 178)], 3, 'stein2')
    p.rect(198, 160, 8, 12, 'holz2'); p.rect(212, 174, 12, 8, 'holz2')
    for gx, gy, w, h in ((158, 104, 12, 12), (112, 84, 10, 12)):
        p.rect(gx, gy, w, h, 'holz2')
    p.pfeil([(218, 210), (218, 166), (200, 166), (188, 150), (176, 110), (164, 110), (136, 90), (116, 90), (100, 90), (78, 80)])
    p.marke(1, 218, 188, 46, 0); p.marke(2, 217, 164, 40, -30); p.marke(3, 176, 128, 0, 6); p.marke(4, 164, 110, 34, 34); p.marke(5, 115, 90, 24, 34); p.marke(6, 75, 66)

def japan_schnitt(s):
    s.boden([(-2, 0), (4, -5), (18, -5), (20, 0), (150, 0)], 'erde', -8); s.wasser(2, 20, -1.5, 3.5)
    boeschung(s, 20, 0, 10, 5); s.rect(22, 5, 5, 2.4, 'weiss'); s.poly([(21, 7.4), (28, 7.4), (24.5, 9)], 'dachgrau')
    boeschung(s, 46, 0, 92, 8, .3, 'stein2'); s.rect(49, 8, 3, 2.4, 'weiss'); s.poly([(48, 10.4), (53, 10.4), (50.5, 12)], 'dachgrau')
    boeschung(s, 70, 8, 56, 7, .3, 'stein')
    boeschung(s, 82, 15, 32, 9, .3, 'stein')
    z = 24
    for w, h in ((24, 6.5), (20, 5.5), (15, 5), (11, 4.5)):
        x = 98 - w/2; s.rect(x, z, w, h-2, 'weiss')
        for i in range(int(w/3)): s.rect(x+1+i*3, z+.8, 1, 1.4, 'schwarz', None)
        kurvdach(s, x, z+h-2, w, 2.2 if w > 11 else 4.5); z += h
    s.haus_s(54, 8, 12, 3.2, 2.4, 'holz', 'dachgrau')
    for x, zz in (36, 0), (68, 8), (131, 8), (146, 0): s.mensch(x, zz)
    s.marke(6, 98, 38, -90, 0); s.marke(3, 62, 5, -30, -60); s.marke(1, 24, 6, 0, -60)

blatt('japan', 'Japan: Burg mit drei Höfen', 'Um 1600. Vorbild: Himeji (stark vereinfacht)', (0, 0, 260, 214), japan_plan,
      (-2, -8, 152, 54), japan_schnitt, 'Schnitt: Graben, Steinsockel, Höfe, Hauptturm',
      [(1, 'Brücke und erstes Tor'), (2, 'Knicktor: kleiner Hof, zweites Tor quer'), (3, 'Zweiter Hof auf schrägem Steinsockel'),
       (4, 'Tor zum zweiten Hof'), (5, 'Tor zum innersten Hof'), (6, 'Hauptturm (Tenshu)')], uname='Japan: Burg')

# ================= China =================
def china_plan(p):
    p.rect(0, 0, 440, 360, 'erde', None)
    p.mauer([(16, 16), (424, 16), (424, 316), (16, 316)], 18, 'wasser', zu=True)
    p.rect(40, 40, 360, 252, 'hof', None); p.mauer([(40, 40), (400, 40), (400, 292), (40, 292)], 11, 'lehm', zu=True)
    for x in (40, 160, 280, 400):
        for y in (40, 292): p.rect(x-10, y-10, 20, 20, 'lehm2')
    for y in (124, 208):
        for x in (40, 400): p.rect(x-10, y-10, 20, 20, 'lehm2')
    for x, y, w, h in ((60, 60, 130, 70), (60, 188, 130, 88), (250, 60, 130, 70), (250, 188, 130, 88)):
        p.haeuser(x, y, w, h, 17, 13, 'dachgrau', int(x+y), 5)
    p.band([(46, 160), (394, 160)], 12, 'erde2'); p.band([(220, 46), (220, 340)], 14, 'erde2')
    p.rect(194, 52, 52, 62, 'weiss'); p.dach(204, 60, 32, 14, 'dach'); p.dach(204, 88, 32, 16, 'dach')
    p.rect(206, 146, 28, 28, 'stein'); p.dach(209, 149, 22, 22, 'dachgrau', walm=True)
    # Vorhof (Wengcheng) am Südtor
    p.rect(186, 292, 68, 46, 'erde', None)
    p.mauer([(186, 292), (186, 338), (254, 338), (254, 292)], 9, 'lehm')
    p.rect(182, 306, 16, 18, 'holz2'); p.dach(204, 283, 32, 18, 'dachgrau', walm=True)
    p.rect(160, 313, 22, 6, 'holz')
    p.pfeil([(120, 354), (150, 316), (190, 316), (220, 312), (220, 292), (220, 200), (220, 182)])
    p.marke(1, 170, 316, -10, -40); p.marke(2, 228, 320, 62, 14); p.marke(3, 220, 292, -62, -8); p.marke(4, 280, 292, 30, -34); p.marke(5, 220, 160, 44, -18); p.marke(6, 220, 82, 62, 0)

def china_schnitt(s):
    s.boden([(-2, 0), (6, 0), (9, -6), (24, -6), (27, 0), (130, 0)], 'erde', -9); s.wasser(7.5, 25.5, -1.5, 4.5)
    s.rect(5, -.2, 24, .6, 'holz')
    s.poly([(40, 0), (49, 0), (48, 9), (41, 9)], 'lehm'); s.zinnen(41, 9, 7, 'lehm')
    s.rect(40.5, 0, 8, 4, 'schwarz'); kurvdach(s, 40, 10.5, 9, 4); s.rect(42, 9, 5, 1.5, 'holz2')
    s.poly([(88, 0), (104, 0), (102, 12), (90, 12)], 'lehm'); s.rect(89, 0, 14, 4.8, 'schwarz')
    s.zinnen(90, 12, 12, 'lehm')
    s.rect(91, 13, 10, 4, 'ziegel'); kurvdach(s, 90, 16.6, 12, 2.6); s.rect(92.5, 18.5, 7, 3, 'ziegel'); kurvdach(s, 92, 21.5, 8, 4.5)
    s.haus_s(112, 0, 9, 3, 2.6, 'weiss', 'dachgrau')
    for x in (33, 62, 74, 108, 126): s.mensch(x, 0)
    s.marke(1, 17, .4, 0, -46); s.marke(2, 68, 0, 0, -50); s.marke(3, 96, 14, 80, -10)

blatt('china', 'China: Kreisstadt mit Vorhof-Tor', 'Ming-Zeit (1368 bis 1644). Maße nach der Mauer von Xi’an, Stadt verkleinert', (0, 0, 440, 362), china_plan,
      (-2, -9, 132, 30), china_schnitt, 'Schnitt durch das Südtor (links außen)',
      [(1, 'Brücke über den Wassergraben'), (2, 'Vorhof (Wengcheng): Falle mit Tor zur Seite'), (3, 'Haupttor mit mehrstöckigem Torturm'),
       (4, 'Bastion: ragt vor, deckt die Mauer'), (5, 'Trommelturm an der Kreuzung'), (6, 'Amtssitz (Yamen)')], uname='China: Stadt')

# ================= Korea =================
def korea_plan(p):
    for i, q in enumerate((1.0, .84, .66, .46)):
        p.oval(160, 118, 158*q, 118*q, ('gruen', '#aab384', '#9ea878', '#c6c79a')[i], 'dunkel', 1, rau=.07, seed=3+i)
    w = [(52, 120), (64, 68), (108, 46), (150, 58), (196, 30), (252, 58), (278, 108), (250, 160), (262, 188), (204, 200), (160, 182), (112, 196), (74, 164)]
    p.mauer(w, 4, 'stein', zu=True)
    p.poly([(120, 100), (200, 92), (220, 140), (170, 160), (126, 146)], 'hof', None)
    p.dach(134, 104, 34, 12, 'dachgrau'); p.dach(136, 126, 22, 10, 'dachgrau'); p.haeuser(176, 108, 40, 36, 10, 8, 'stroh', 4, 3)
    p.dach(214, 66, 24, 12, 'dachgrau'); p.dach(232, 82, 10, 18, 'dachgrau')   # Tempel
    for x, y in ((118, 150), (206, 160), (96, 110)): p.kreis(x, y, 4, 'wasser')
    p.rect(150, 176, 22, 13, 'holz2'); p.dach(152, 177, 18, 11, 'dachgrau', walm=True)
    p.rect(60, 62, 8, 8, 'holz'); p.rect(269, 104, 12, 8, 'holz')
    p.dach(188, 24, 16, 14, 'dachgrau', walm=True)
    p.baeume(4, 4, 70, 36, 30, 4); p.baeume(250, 190, 66, 40, 28, 4, seed=9); p.baeume(4, 180, 60, 50, 24, 4, seed=4)
    p.pfeil([(150, 244), (132, 232), (178, 218), (146, 204), (160, 190), (160, 168), (164, 148)])
    p.marke(1, 160, 218, 44, 14); p.marke(2, 161, 182, -44, -8); p.marke(3, 64, 66, -10, -34); p.marke(4, 275, 108, 14, 40); p.marke(5, 118, 150, -30, 0); p.marke(6, 226, 80, 6, -46); p.marke(7, 196, 31, 46, -2); p.marke(8, 150, 112, -6, -34)

def korea_schnitt(s):
    pr = [(-4, 0), (20, 6), (52, 22), (66, 26), (74, 26), (90, 24), (150, 22), (166, 27), (186, 32)]
    s.boden(pr, 'erde', -6)
    s.poly([(66, 26), (70, 26), (69.6, 30), (66.4, 30)], 'stein'); s.zinnen(66.3, 30, 3.4, 'stein', .7, .8)
    s.rect(58, 22.5, 8, 7.5, 'stein'); s.rect(60.5, 24, 3, 3.4, 'schwarz'); s.rect(59, 30, 6, 2.6, 'holz2'); kurvdach(s, 58, 32.4, 8, 3.4)
    s.haus_s(96, 23.6, 12, 2.6, 0, 'weiss'); kurvdach(s, 96, 26.2, 12, 3)
    s.haus_s(116, 23, 8, 2.2, 2.2, 'lehm', 'stroh')
    s.rect(140, 22, 3, 1, 'wasser')
    s.poly([(178, 30), (181, 31), (180.6, 34.6), (178.4, 34)], 'stein')
    for x, z in (10, 3), (37, 14.5), (86, 24.5), (132, 22.3): s.mensch(x, z)
    s.marke(1, 30, 10, 0, -46); s.marke(2, 62, 31, 34, -52); s.marke(5, 141, 23, 0, -48)

blatt('korea', 'Korea: Bergfestung (Sanseong)', 'Drei Reiche bis Joseon. Mauer folgt dem Grat', (0, 0, 320, 250), korea_plan,
      (-4, -6, 188, 40), korea_schnitt, 'Schnitt: der Aufstieg zum Haupttor',
      [(1, 'Langer Weg den Hang hinauf, in Kehren'), (2, 'Haupttor mit Holzpavillon'), (3, 'Geheimpforte im Nordwesten'), (4, 'Geheimpforte im Osten'),
       (5, 'Brunnen und Teiche'), (6, 'Tempel (kein Angriffsziel)'), (7, 'Kommandoturm auf dem höchsten Punkt'), (8, 'Verwaltung und Vorratshäuser')], uname='Korea: Bergfestung')

# ================= Levante =================
def levante_plan(p):
    p.rect(0, 0, 400, 300, 'erde', None)
    for a in ((4, 4, 392, 40), (4, 252, 130, 44), (260, 252, 136, 44), (4, 48, 44, 200), (356, 48, 40, 200)):
        p.haeuser(*a, 16, 12, 'weiss', int(a[0]+a[2]), 4)
    p.oval(200, 148, 150, 100, 'wasser', 'dunkel')
    p.oval(200, 148, 132, 82, 'stein2', TINTE)
    for i in range(48):
        a = i/48*6.2832
        p.linie([(200+114*math.cos(a), 148+66*math.sin(a)), (200+131*math.cos(a), 148+81*math.sin(a))], 'dunkel', 1)
    p.oval(200, 148, 112, 64, 'hof', None)
    w = p.ovalpunkte(200, 148, 112, 64, 18)
    p.mauer(w, 4, 'stein', zu=True)
    for x, y in w: p.rect(x-5, y-5, 10, 10, 'stein')
    p.haeuser(122, 118, 150, 30, 14, 9, 'stein', 8, 4); p.haeuser(130, 168, 66, 28, 12, 9, 'stein', 3, 4)
    p.kreis(176, 156, 6, 'wasser'); p.rect(236, 160, 34, 24, 'weiss'); p.kreis(253, 172, 7, 'stein')
    # Brücke und Torbau
    for i in range(8): p.rect(192, 232 + i*5.2, 16, 2, 'stein2', TINTE, 1)
    p.rect(196, 230, 8, 44, 'stein'); p.rect(184, 270, 32, 18, 'stein'); p.rect(174, 188, 52, 44, 'stein')
    p.band([(200, 232), (200, 222), (184, 222), (184, 210), (216, 210), (216, 196), (200, 196), (200, 184)], 6, 'erde2')
    p.pfeil([(150, 298), (200, 292), (200, 222), (184, 222), (184, 210), (216, 210), (216, 196), (200, 196), (200, 166)])
    p.marke(1, 200, 279, 58, 0); p.marke(2, 200, 252, 48, 0); p.marke(3, 184, 216, -62, -4); p.marke(4, 176, 156, -34, -6); p.marke(5, 310, 148, 0, 0); p.marke(6, 253, 172, 16, 34)

def levante_schnitt(s):
    s.boden([(-2, 0), (30, 0), (36, -10), (58, -10), (96, 30), (240, 30), (282, -10), (304, -10), (310, 0), (340, 0)], 'erde', -14)
    s.poly([(58, -10), (96, 30), (100, 30), (64, -10)], 'stein2')
    s.wasser(33, 59, -5, 5); s.wasser(281, 307, -5, 5)
    s.turm(2, 0, 14, 9, 'stein')
    s.rect(14, 0, 82, .1, 'stein')
    s.poly([(16, 0), (16, 2), (96, 30), (96, 27), (20, 0)], 'stein')
    for x in (36, 52, 68, 82): s.rect(x, -10, 4, (x-16)*.35+9, 'stein')
    s.turm(92, 30, 26, 20, 'stein'); s.rect(94, 30, 6, 7, 'schwarz')
    s.turm(236, 30, 7, 9, 'stein')
    s.haus_s(140, 30, 24, 7, 0, 'weiss'); s.haus_s(172, 30, 16, 5, 0, 'weiss')
    for x, z in (24, 3), (126, 30), (210, 30), (325, 0): s.mensch(x, z)
    s.marke(1, 8, 9, 0, -46); s.marke(2, 52, 14, 0, -46); s.marke(3, 105, 46, 80, 0); s.marke(5, 77, 8, 46, 24)

blatt('levante', 'Levante: Zitadelle auf dem Hügel', 'Ayyubiden und Mamluken (12. bis 15. Jh.). Vorbild: Zitadelle von Aleppo', (0, 0, 400, 300), levante_plan,
      (-2, -14, 312, 56), levante_schnitt, 'Schnitt: links Vortor, Brücke, Torbau; oben das Plateau',
      [(1, 'Vortor vor dem Graben'), (2, 'Hohe Bogenbrücke, steigt an'), (3, 'Torbau: Weg knickt fünfmal, drei Tore'),
       (4, 'Brunnen und Zisternen'), (5, 'Glatter, mit Stein belegter Hang'), (6, 'Gebetshaus (kein Angriffsziel)')], uname='Levante: Zitadelle')

# ================= Medina mit Kasbah =================
def medina_plan(p):
    p.rect(0, 0, 330, 270, 'erde', None)
    m = [(30, 60), (90, 26), (220, 22), (300, 52), (308, 190), (250, 244), (90, 248), (24, 180)]
    p.poly(m, 'hof', None)
    for a in ((48, 62, 80, 60), (48, 136, 86, 56), (60, 200, 66, 36), (150, 138, 70, 90), (232, 110, 62, 96), (150, 40, 60, 74)):
        p.haeuser(*a, 12, 10, 'weiss', int(a[0]*3+a[1]), 2.6)
    p.band([(166, 250), (150, 210), (142, 170), (140, 130), (180, 122), (226, 100), (244, 90)], 8, 'erde2')
    p.rect(96, 112, 40, 14, 'holz'); p.rect(144, 118, 24, 14, 'stroh')
    p.rect(150, 86, 34, 28, 'weiss'); p.rect(176, 88, 6, 6, 'stein')
    p.mauer(m, 3.5, 'lehm', zu=True)
    for x, y in m + [(160, 24), (306, 120), (170, 246), (26, 120)]: p.rect(x-6, y-6, 12, 12, 'lehm2')
    k = [(228, 22), (300, 50), (302, 100), (228, 100)]
    p.poly(k, 'weiss', None); p.mauer(k, 4, 'lehm2', zu=True)
    p.dach(246, 48, 40, 14, 'dach'); p.dach(262, 68, 26, 22, 'dach'); p.kreis(240, 84, 3, 'wasser')
    for x, y in ((228, 22), (300, 50), (302, 100), (228, 100)): p.rect(x-7, y-7, 14, 14, 'lehm2')
    p.rect(156, 236, 22, 20, 'lehm2'); p.rect(160, 250, 8, 6, 'erde'); p.rect(160, 244, 16, 6, 'erde'); p.rect(170, 236, 6, 14, 'erde')
    p.rect(238, 94, 12, 14, 'lehm2')
    p.pfeil([(130, 268), (164, 260), (164, 247), (173, 247), (173, 228), (150, 210), (142, 170), (140, 130), (180, 122), (226, 100), (244, 92), (258, 74)])
    p.marke(1, 167, 246, 52, 6); p.marke(2, 143, 176, -30, 0); p.marke(3, 156, 125, -22, -40); p.marke(4, 244, 101, 26, 30); p.marke(5, 266, 58, 20, -34); p.marke(6, 160, 100, -34, -10)

def medina_schnitt(s):
    s.boden([(-2, 0), (130, 0)], 'erde', -4)
    s.turm(12, 0, 11, 11, 'lehm'); s.rect(15.5, 0, 4, 5, 'schwarz')
    x = 28
    for w, h in ((8, 6), (7, 7.5), (9, 6.5), (7, 8)):
        s.haus_s(x, 0, w, h, 0, 'weiss', stock=3.2); s.rect(x-.2, h, w+.4, .9, 'lehm'); x += w + 1.6
    s.turm(78, 0, 2.4, 10, 'lehm'); s.turm(84, 0, 9, 13, 'lehm2'); s.haus_s(95, 0, 16, 9, 0, 'weiss', stock=3.2)
    kurv = [(94, 9), (112, 9), (108, 12.5), (98, 12.5)]; s.poly(kurv, 'dach'); s.turm(114, 0, 3, 11, 'lehm')
    for x in (6, 25.5, 75, 124): s.mensch(x, 0)
    s.marke(1, 17, 11, 0, -40); s.marke(4, 88, 13, 0, -42); s.marke(5, 103, 8, 10, -70)

blatt('medina', 'Nordafrika: Medina mit Kasbah', 'Mittelalter bis Neuzeit. Typbild ohne einzelnes Vorbild', (0, 0, 330, 272), medina_plan,
      (-2, -4, 128, 20), medina_schnitt, 'Schnitt: Stadttor, Häuser, Kasbah',
      [(1, 'Stadttor mit Knick'), (2, 'Hauptgasse, 4 m breit'), (3, 'Markt (Suk), teils überdacht'), (4, 'Tor der Kasbah (Zitadelle)'),
       (5, 'Statthaltersitz in der Kasbah'), (6, 'Moschee mit Turm (kein Angriffsziel)')], uname='Nordafrika: Medina')

# ================= Ksar =================
def ksar_plan(p):
    p.rect(0, 0, 170, 140, 'erde', None)
    p.oval(80, 30, 74, 30, 'fels', 'dunkel', rau=.1)
    w = [(30, 40), (134, 40), (140, 112), (26, 112)]
    p.poly(w, 'hof', None)
    for a in ((36, 46, 38, 30), (90, 46, 40, 30), (34, 82, 40, 24), (92, 82, 42, 24)):
        p.haeuser(*a, 11, 9, 'lehm', int(a[0]+a[1]), 1.4, .97)
    p.band([(83, 112), (82, 78), (80, 40), (80, 24)], 5, 'erde2')
    p.mauer(w, 2, 'lehm2', zu=True)
    for x, y in w: p.rect(x-6, y-6, 12, 12, 'lehm2'); p.rect(x-3, y-3, 6, 6, 'lehm')
    p.rect(74, 106, 18, 14, 'lehm2'); p.rect(80, 114, 6, 6, 'erde', TINTE, 1); p.rect(80, 114, 12, 5, 'erde', TINTE, 1); p.rect(80, 106, 6, 10, 'erde', TINTE, 1)
    p.dach(70, 12, 22, 13, 'lehm2'); p.kreis(146, 76, 2.5, 'wasser'); p.kreis(16, 126, 7, 'erde2'); p.kreis(36, 130, 6, 'erde2')
    p.pfeil([(132, 134), (100, 128), (100, 116), (83, 116), (83, 80), (80, 42), (80, 28)])
    p.marke(1, 92, 116, 40, 6); p.marke(2, 82, 92, -34, 0); p.marke(3, 26, 112, -18, -44); p.marke(4, 80, 20, 58, -6); p.marke(5, 36, 130, 46, -8); p.marke(6, 146, 76, 12, 36)

def ksar_schnitt(s):
    s.boden([(-2, 0), (60, 0), (80, 8), (96, 10), (108, 6)], 'erde', -4)
    s.turm(8, 0, 7, 14, 'lehm2');
    for z in (11.5, 13):
        for i in range(3): s.poly([(9+i*2, z), (10+i*2, z-.9), (11+i*2, z)], 'weiss', TINTE, 1)
    s.rect(15, 0, 6, 8, 'lehm2'); s.rect(16.5, 0, 3, 3.4, 'schwarz')
    x = 24
    for i, (w, h) in enumerate(((8, 7), (7, 9), (9, 8), (8, 10))):
        s.haus_s(x, 0, w, h, 0, 'lehm', stock=3); s.zinnen(x, h, w, 'lehm', .7, .7); x += w + 1
    s.turm(72, 4.5, 6, 11, 'lehm2'); s.turm(82, 8.4, 12, 7, 'lehm')
    for x, z in (3, 0), (64, 1.5), (99, 9): s.mensch(x, z)
    s.marke(1, 18, 8, 0, -52); s.marke(3, 11.5, 14, -16, -40); s.marke(4, 88, 15, 0, -42)

blatt('ksar', 'Nordafrika: Ksar (befestigtes Lehmdorf)', 'Vorbild: Aït-Ben-Haddou (heutige Bauten ab 17. Jh.)', (0, 0, 170, 142), ksar_plan,
      (-2, -4, 110, 24), ksar_schnitt, 'Schnitt: Eckturm, Häuser, Speicher oben',
      [(1, 'Einziges Tor mit Knick'), (2, 'Enge, teils überbaute Gasse'), (3, 'Eckturm mit Ziegelmustern'), (4, 'Speicherburg oben (letzte Stellung)'),
       (5, 'Dreschplätze vor der Mauer'), (6, 'Brunnen')], uname='Ksar')

# ================= Persien =================
def persien_plan(p):
    p.rect(0, 0, 500, 500, 'erde', None)
    w = [(40, 40), (460, 40), (460, 460), (40, 460)]
    p.mauer([(16, 16), (484, 16), (484, 484), (16, 484)], 14, 'wasser', zu=True)
    p.poly(w, 'hof', None)
    for a in ((60, 230, 160, 90), (270, 230, 170, 90), (60, 340, 160, 100), (270, 340, 170, 100), (60, 60, 60, 140), (380, 60, 60, 140)):
        p.haeuser(*a, 20, 16, 'lehm', int(a[0]+a[1]), 5)
    p.band([(245, 500), (245, 232)], 14, 'erde2'); p.band([(245, 260), (245, 330)], 16, 'holz')
    p.rect(140, 350, 72, 56, 'weiss'); p.kreis(176, 378, 6, 'wasser')
    p.mauer(w, 8, 'lehm', zu=True)
    for i in range(10):
        t = 40 + i*46.7
        for x, y in ((t, 40), (t, 460), (40, t), (460, t)): p.kreis(x, y, 9, 'lehm2')
    # Burgbezirk und Statthalterfels
    b = [(130, 56), (370, 56), (370, 212), (130, 212)]
    p.poly(b, 'erde', None); p.mauer(b, 7, 'lehm2', zu=True)
    p.haeuser(146, 160, 90, 40, 26, 14, 'holz', 4, 6); p.haeuser(268, 160, 90, 40, 24, 14, 'lehm', 6, 6)
    p.oval(250, 108, 62, 40, 'fels', TINTE, rau=.06)
    p.mauer(p.ovalpunkte(250, 108, 54, 34, 10), 5, 'lehm2', zu=True)
    p.dach(222, 92, 38, 20, 'lehm'); p.rect(268, 96, 20, 20, 'lehm2'); p.kreis(240, 124, 5, 'wasser')
    p.rect(232, 204, 26, 18, 'holz2'); p.rect(232, 136, 24, 14, 'holz2'); p.rect(226, 448, 38, 24, 'holz2')
    p.pfeil([(200, 500), (245, 490), (245, 230), (245, 190), (262, 170), (244, 148), (248, 126), (270, 108)])
    p.marke(1, 245, 460, 56, -4); p.marke(2, 245, 296, 44, 0); p.marke(3, 176, 378, -30, 0); p.marke(4, 245, 213, -58, -2); p.marke(5, 300, 135, 36, 10); p.marke(6, 278, 106, 30, -34)

def persien_schnitt(s):
    s.boden([(-2, 0), (8, 0), (11, -4), (24, -4), (27, 0), (150, 0), (175, 18), (225, 18), (245, 0)], 'fels', -8); s.wasser(9.5, 25.5, -1, 3)
    s.poly([(34, 0), (44, 0), (42, 7), (36, 7)], 'lehm'); s.zinnen(36, 7, 6, 'lehm', .9, 1)
    x = 54
    for w in (10, 9, 11):
        s.haus_s(x, 0, w, 4.5, 0, 'lehm', stock=3); s.poly(s.ovalpunkte(x+w/2, 4.5, w*.3, 1.8, 14, a0=0, a1=math.pi), 'lehm2'); x += w+3
    s.turm(104, 0, 5, 10, 'lehm2')
    s.haus_s(118, 0, 18, 4, 2.4, 'holz', 'holz2', fenster=False)
    s.turm(168, 13, 4, 11, 'lehm2'); s.haus_s(178, 18, 20, 7, 0, 'lehm', stock=3.4); s.turm(204, 18, 10, 14, 'lehm2'); s.turm(224, 16, 3, 8, 'lehm2')
    for x, z in (31, 0), (48, 0), (145, 0), (200, 18): s.mensch(x, z)
    s.marke(1, 39, 8, 0, -44); s.marke(4, 106, 10, 0, -46); s.marke(6, 209, 32, -70, 0); s.marke(5, 170, 24, -40, -30)

blatt('persien', 'Persien: Stadt mit Zitadelle', 'Vorbild: Arg-e Bam (Sassaniden bis Neuzeit, Lehmziegel)', (0, 0, 500, 502), persien_plan,
      (-2, -8, 248, 40), persien_schnitt, 'Schnitt: Graben, Mauer, Stadt, Burgbezirk, Fels',
      [(1, 'Stadttor hinter dem Wassergraben'), (2, 'Basar: überwölbte Ladengasse'), (3, 'Gebetshaus (kein Angriffsziel)'), (4, 'Tor zum Burgbezirk: Ställe, Kaserne'),
       (5, 'Zweite Mauer um den Fels'), (6, 'Statthalterburg mit Hauptturm')], uname='Persien: Stadt')

# ================= Indien =================
def indien_plan(p):
    p.rect(0, 0, 320, 270, 'erde', None)
    p.oval(160, 116, 150, 108, 'erde2', 'dunkel', rau=.07, seed=5); p.oval(160, 110, 128, 90, 'fels', 'dunkel', rau=.07, seed=2)
    w = p.ovalpunkte(160, 108, 112, 76, 16, rau=.1, seed=11)
    p.poly(w, 'hof', None); p.mauer(w, 5, 'stein', zu=True)
    for x, y in w: p.kreis(x, y, 8, 'stein')
    p.rect(78, 70, 62, 44, 'weiss'); p.dach(84, 76, 22, 32, 'stein'); p.kreis(124, 92, 9, 'weiss')
    p.rect(176, 56, 44, 26, 'wasser', TINTE); p.rect(190, 124, 36, 22, 'wasser', TINTE)
    p.haeuser(96, 126, 80, 40, 13, 10, 'dach', 3, 3); p.haeuser(226, 90, 34, 50, 11, 10, 'dach', 8, 3)
    p.kreis(208, 100, 10, 'gold')
    # Rampe mit Kehren an der Südseite
    weg = [(36, 250), (120, 236), (236, 224), (248, 212), (132, 206), (122, 194), (160, 186), (160, 176)]
    p.band(weg, 9, 'erde2'); p.mauer([(40, 260), (122, 246), (246, 232), (262, 210), (246, 200)], 3, 'stein')
    p.mauer([(246, 200), (140, 196), (138, 190), (156, 182)], 3, 'stein')
    for x, y, a, b in ((112, 229, 12, 18), (236, 209, 18, 12), (118, 194, 16, 12), (152, 176, 18, 14)):
        p.rect(x, y, a, b, 'holz2')
    p.baeume(2, 2, 60, 40, 24, 4); p.baeume(266, 210, 50, 56, 24, 4, seed=8)
    p.pfeil([(10, 258)] + weg + [(160, 150)])
    p.marke(1, 118, 237, -8, 34); p.marke(2, 245, 214, 40, -4); p.marke(3, 126, 200, -44, -8); p.marke(4, 161, 183, 44, -10); p.marke(5, 198, 68); p.marke(6, 110, 90, -44, -36)

def indien_schnitt(s):
    s.boden([(-2, 0), (20, 2), (60, 10), (90, 18), (104, 24), (112, 40), (190, 40)], 'fels', -5)
    for x, z in ((24, 2.8), (58, 9.6), (88, 17.5)):
        s.turm(x, z, 9, 9, 'stein'); s.rect(x+2.5, z, 4, 5.2, 'holz2')
        for i in range(3):
            for j in range(3): s.kreis(x+3.2+i*1.2, z+2.6+j*.8, .16, 'schwarz', None)
    s.poly([(108, 30), (117, 30), (116, 50), (109, 50)], 'stein'); s.zinnen(109, 50, 7)
    s.haus_s(130, 40, 24, 9, 0, 'weiss', stock=3.6)
    for x in (134, 148): s.rect(x, 49, 3, 2, 'weiss'); s.poly(s.ovalpunkte(x+1.5, 51, 1.8, 1.8, 14, a0=0, a1=math.pi), 'weiss')
    s.haus_s(162, 40, 16, 6, 0, 'lehm')
    for x, z in (12, 1.2), (46, 7.2), (78, 15), (124, 40), (184, 40): s.mensch(x, z)
    s.marke(1, 28, 11, -10, -40); s.marke(2, 62, 18, -10, -44); s.marke(3, 92, 26, -30, -44); s.marke(4, 112, 48, -50, -24); s.marke(6, 142, 48, 0, -60)

blatt('indien', 'Indien: Bergfestung mit Torrampe', 'Rajputen und Mogulzeit. Vorbild: Bergforts von Rajasthan', (0, 0, 320, 270), indien_plan,
      (-2, -5, 192, 60), indien_schnitt, 'Schnitt (gestaucht entlang der Rampe): Tor über Tor',
      [(1, 'Erstes Tor unten an der Rampe'), (2, 'Zweites Tor in der Kehre'), (3, 'Drittes Tor, mit Eisendornen'), (4, 'Haupttor in der Ringmauer'),
       (5, 'Wasserbecken'), (6, 'Palast')], uname='Indien: Bergfort')

# ================= Sudan-Gürtel =================
def sudan_plan(p):
    p.rect(0, 0, 560, 470, 'erde', None)
    w = [(90, 40), (300, 26), (470, 80), (522, 240), (450, 396), (260, 436), (90, 380), (36, 214)]
    p.mauer([(90+0, 24), (306, 8), (486, 70), (540, 244), (458, 414), (260, 454), (78, 394), (18, 214)], 10, 'dunkel', zu=True)
    p.poly(w, 'hof', None)
    for a in ((80, 90, 90, 60), (330, 300, 110, 70)):
        for i in range(8): p.rect(a[0], a[1]+i*a[3]/8, a[2], a[3]/16, 'gruen', None)
    for a in ((190, 90, 100, 90), (320, 100, 100, 90), (100, 200, 110, 100), (330, 200, 110, 80), (170, 320, 130, 76)):
        p.haeuser(*a, 18, 15, 'lehm', int(a[0]+a[1]), 6)
    p.oval(120, 330, 40, 30, 'fels', 'dunkel', rau=.1)
    p.rect(226, 206, 84, 70, 'stroh'); p.haeuser(232, 212, 72, 60, 8, 6, 'holz', 2, 5)
    p.rect(232, 320, 1, 1, None, None); p.rect(226, 120, 1, 1, None, None)
    p.rect(320, 190, 4, 4, None, None)
    p.rect(230, 130, 56, 52, 'weiss'); p.rect(272, 134, 10, 10, 'lehm')
    p.rect(320, 40+30, 2, 2, None, None)
    p.rect(150, 156, 62, 36, 'lehm2'); p.rect(158, 162, 46, 24, 'lehm')
    p.mauer(w, 14, 'lehm2', zu=True)
    for x, y in ((300, 26), (522, 240), (260, 436), (36, 214)): p.rect(x-18, y-18, 36, 36, 'lehm')
    p.band([(560, 250), (522, 240), (420, 244), (310, 240)], 16, 'erde2')
    p.pfeil([(556, 282), (524, 244), (420, 244), (316, 240), (272, 196), (214, 176)])
    p.marke(1, 522, 240, -6, -48); p.marke(2, 125, 120); p.marke(3, 268, 240); p.marke(4, 180, 174, -34, -30); p.marke(5, 120, 330); p.marke(6, 258, 156); p.marke(7, 450, 396, -40, -30)

def sudan_schnitt(s):
    s.boden([(-2, 0), (8, 0), (12, -4), (20, -4), (24, 0), (110, 0)], 'erde', -6)
    s.poly([(30, 0), (42, 0), (38, 9), (34, 9)], 'lehm2'); s.poly([(34, 9), (34.8, 10.6), (35.6, 9), (36.4, 9), (37.2, 10.6), (38, 9)], 'lehm2')
    s.turm(58, 0, 9, 5, 'lehm', 'keine');
    for x in (58, 61.2, 64.4, 66.2): s.poly([(x, 5), (x+.5, 6.4), (x+1, 5)], 'lehm')
    for x in (59, 61, 63, 65): s.linie([(x, 4.2), (x, 4.2)], 'holz2', 1); s.rect(x, 4, .5, .4, 'holz2', TINTE, 1)
    s.rect(61.5, 0, 1.4, 2.2, 'schwarz')
    s.turm(72, 0, 7, 3.6, 'lehm', 'keine'); s.rect(74.5, 0, 1.2, 2, 'schwarz')
    s.poly(s.ovalpunkte(85, 1.8, 1.6, 1.8, 20), 'lehm'); s.poly([(83.2, 3.2), (86.8, 3.2), (85, 5)], 'stroh')
    for x in range(91, 108, 2): s.linie([(x, 0), (x, 1.2)], 'gruen', 4)
    for x in (4, 27, 48, 70, 89): s.mensch(x, 0)
    s.marke(1, 36, 10, 0, -40); s.marke(3, 62.5, 5, 0, -48)

blatt('sudan', 'Sudan-Gürtel: Lehmstadt mit Erdmauer', 'Vorbild: Mauern von Kano (ab etwa 1095, erweitert im 16. Jh.)', (0, 0, 560, 470), sudan_plan,
      (-2, -6, 112, 16), sudan_schnitt, 'Schnitt: Graben, Erdmauer, Hof, Speicher, Feld',
      [(1, 'Torbau in der dicken Erdmauer'), (2, 'Felder innerhalb der Mauer'), (3, 'Markt'), (4, 'Hof des Herrschers'),
       (5, 'Felshügel als Ausguck'), (6, 'Moschee (kein Angriffsziel)'), (7, 'Weiter Mauerbogen: schwer zu besetzen')],
      'Stadt stark verkleinert. Figur in Rot = 1,7 m.', uname='Sudan: Lehmstadt')

# ================= Swahili =================
def swahili_plan(p):
    p.rect(0, 0, 300, 230, 'erde', None)
    p.poly([(0, 150), (60, 162), (120, 150), (200, 170), (300, 156), (300, 230), (0, 230)], 'wasser', 'dunkel')
    for a in ((34, 40, 70, 46), (34, 96, 62, 44), (112, 30, 66, 42), (112, 84, 60, 50)):
        p.haeuser(*a, 15, 12, 'weiss', int(a[0]+a[1]), 2.6, .95)
    p.band([(150, 180), (108, 134), (106, 78), (60, 90)], 5, 'erde2')
    p.rect(182, 96, 42, 34, 'weiss');
    for i in range(3):
        for j in range(3): p.kreis(189+i*12, 102+j*11, 4, 'stein')
    p.rect(34, 10, 72, 24, 'stein'); p.rect(50, 16, 20, 12, 'weiss'); p.kreis(88, 22, 7, 'wasser')
    f = [(232, 106), (280, 106), (280, 152), (232, 152)]
    p.poly(f, 'hof', None); p.mauer(f, 4, 'stein', zu=True)
    p.rect(226, 100, 12, 12, 'stein2'); p.kreis(280, 152, 9, 'stein2'); p.rect(250, 104, 12, 8, 'holz2')
    p.rect(146, 160, 8, 34, 'holz')
    for x, y in ((70, 190), (100, 206), (196, 200)): p.oval(x, y, 12, 3.5, 'holz', TINTE)
    p.baeume(2, 4, 26, 140, 22, 4); p.baeume(186, 14, 108, 60, 24, 4, seed=6)
    p.pfeil([(230, 222), (180, 206), (152, 190), (150, 176), (108, 134), (106, 78), (80, 80), (68, 36)])
    p.marke(1, 150, 180, -34, 14); p.marke(2, 106, 108, 30, 0); p.marke(3, 66, 22, -26, -2); p.marke(4, 203, 113); p.marke(5, 256, 134, 0, 0); p.marke(6, 66, 120)

def swahili_schnitt(s):
    s.boden([(-2, -3), (16, -3), (24, 0), (110, 0)], 'erde', -6); s.wasser(-2, 19, -1.2, 1.8)
    s.poly([(4, -1.2), (14, -1.2), (12.5, -2.2), (5.5, -2.2)], 'holz'); s.linie([(9, -1.2), (9, 6)], 'holz2', 3); s.poly([(9, 6), (9, .5), (14, 1.5)], 'weiss')
    for x, h in ((30, 6), (41, 8.5), (51, 6.5)):
        s.haus_s(x, 0, 9, h, 0, 'weiss', stock=3); s.rect(x-.2, h, 9.4, .7, 'stein')
    s.haus_s(66, 0, 14, 4.5, 0, 'weiss');
    for x in (68, 72.5, 77): s.poly(s.ovalpunkte(x+.5, 4.5, 2, 1.8, 14, a0=0, a1=math.pi), 'stein')
    s.turm(92, 0, 14, 9, 'stein'); s.turm(106, 0, 5, 12, 'stein2')
    for x in (26, 62, 86): s.mensch(x, 0)
    s.marke(1, 12, 0, 0, -56); s.marke(5, 99, 9, -20, -52); s.marke(4, 73, 6, 0, -48)

blatt('swahili', 'Swahili-Küste: Steinstadt am Hafen', 'Mittelalter; das Fort ab 1500. Vorbild: Kilwa (Typbild)', (0, 0, 300, 232), swahili_plan,
      (-2, -6, 114, 16), swahili_schnitt, 'Schnitt: Hafen, Steinhäuser, Moschee, Fort',
      [(1, 'Landung am Steg'), (2, 'Enge Gasse zwischen Steinhäusern'), (3, 'Palast am Nordrand'), (4, 'Große Moschee (kein Angriffsziel)'),
       (5, 'Fort (erst portugiesisch, ab 1505)'), (6, 'Wohnviertel mit Flachdächern')], uname='Swahili: Hafenstadt')

# ================= Groß-Simbabwe =================
def mauerbogen(p, pts, d): p.mauer(pts, d, 'stein2')
def simbabwe_plan(p):
    p.rect(0, 0, 320, 300, 'erde', None)
    p.oval(130, 60, 118, 50, 'fels', 'dunkel', rau=.14, seed=4)
    mauerbogen(p, [(44, 62), (70, 40), (108, 46), (120, 70), (90, 84), (60, 80), (44, 62)], 4)
    mauerbogen(p, [(136, 36), (178, 42), (196, 66), (166, 80)], 4)
    g = p.ovalpunkte(200, 210, 46, 37, 60, a0=math.radians(-60), a1=math.radians(250))
    p.poly(p.ovalpunkte(200, 210, 46, 37), 'hof', None)
    mauerbogen(p, g, 5.5)
    mauerbogen(p, p.ovalpunkte(206, 214, 37, 29, 30, a0=math.radians(-20), a1=math.radians(80)), 2.5)
    p.kreis(228, 220, 3.5, 'stein'); p.kreis(222, 230, 1.6, 'stein')
    for x, y in ((182, 196), (196, 216), (180, 220), (206, 194), (192, 234)): p.kreis(x, y, 5, 'stroh')
    for cx, cy in ((84, 150), (120, 196), (86, 230), (138, 248), (280, 130), (276, 240)):
        mauerbogen(p, p.ovalpunkte(cx, cy, 20, 16, 30, a0=1, a1=5.8), 2)
        for dx, dy in ((-7, -4), (6, 2), (-2, 8)): p.kreis(cx+dx, cy+dy, 4, 'stroh')
    for x, y in ((66, 60), (92, 66), (150, 60), (176, 62)): p.kreis(x, y, 5, 'stroh')
    z = random.Random(12)
    for _ in range(70):
        x, y = 20 + z.random()*280, 100 + z.random()*190
        if math.hypot(x-200, y-210) > 62: p.kreis(x, y, 3.2, 'holz')
    p.pfeil([(20, 120), (50, 108), (66, 98), (70, 86), (82, 76)])
    p.marke(1, 66, 98, -26, 30); p.marke(2, 98, 62, 0, -4); p.marke(3, 214, 176, 24, -36); p.marke(4, 228, 220, 56, 6); p.marke(5, 186, 210, -54, 20); p.marke(6, 120, 222, 0, 30)

def simbabwe_schnitt(s):
    s.boden([(-2, 0), (100, 0)], 'erde', -4)
    s.poly([(8, 0), (14, 0), (12.6, 11), (9.4, 11)], 'stein2')
    for z in range(1, 11): s.linie([(8+z*.13, z), (14-z*.13, z)], 'dunkel', 1)
    s.poly([(24, 0), (29, 0), (28.2, 5.5), (25, 5.5)], 'stein')
    s.poly([(33, 0), (38, 0), (36.6, 9), (34.4, 9)], 'stein')
    for z in range(1, 9): s.linie([(33+z*.16, z), (38-z*.16, z)], 'dunkel', 1)
    for x in (46, 57, 68):
        s.rect(x, 0, 6, 2.2, 'lehm'); s.rect(x+2.4, 0, 1.2, 1.7, 'schwarz'); s.poly([(x-.8, 2.2), (x+6.8, 2.2), (x+3, 5.2)], 'stroh')
    s.poly([(84, 0), (90, 0), (88.6, 9), (85.4, 9)], 'stein2')
    for x in (4, 19, 43, 65, 80): s.mensch(x, 0)
    s.marke(3, 11, 11, 30, -30); s.marke(4, 35.5, 9, 24, -36); s.marke(5, 60, 5, 0, -40)

blatt('simbabwe', 'Groß-Simbabwe: Steinmauern ohne Mörtel', '11. bis 15. Jh. Höhepunkt 12. bis 15. Jh.', (0, 0, 320, 300), simbabwe_plan,
      (-2, -4, 100, 16), simbabwe_schnitt, 'Schnitt durch die Große Einfriedung',
      [(1, 'Schmaler Pfad auf den Berg'), (2, 'Bergbezirk zwischen Felsen und Mauern'), (3, 'Große Einfriedung: Mauer bis 11 m hoch'),
       (4, 'Kegelturm (Zweck unbekannt)'), (5, 'Rundhäuser aus Lehm (Dhaka)'), (6, 'Kleinere Einfriedungen und Hütten')],
      'Anordnung vereinfacht. Die Mauern zeigten Rang, keine Kriegsfestung. Figur = 1,7 m.', uname='Groß-Simbabwe')

# ================= Abessinien =================
def abessinien_plan(p):
    p.rect(0, 0, 320, 230, 'erde2', None)
    t = [(60, 46), (130, 26), (220, 38), (268, 90), (250, 160), (170, 188), (90, 168), (52, 110)]
    p.poly([(x + (x-160)*.22, y + (y-108)*.22) for x, y in t], 'fels', 'dunkel')
    p.poly(t, 'gruen', TINTE, 4)
    for x, y in ((100, 70), (124, 60), (112, 96), (190, 70), (212, 100), (170, 130), (130, 134), (200, 140)):
        p.kreis(x, y, 7, 'stroh'); p.kreis(x, y, 1, TINTE)
    p.kreis(158, 92, 13, 'holz'); p.kreis(158, 92, 7, 'stroh'); p.oval(208, 120, 20, 9, 'wasser', TINTE)
    p.rect(90, 120, 24, 18, 'gruen', TINTE)
    p.band([(20, 226), (80, 200), (44, 176), (92, 168), (104, 160)], 4, 'erde')
    p.rect(84, 160, 14, 10, 'stein')
    p.pfeil([(10, 224), (80, 200), (46, 176), (92, 166), (114, 148)])
    p.marke(1, 80, 200, 30, 14); p.marke(2, 90, 165, -36, -28); p.marke(3, 158, 92); p.marke(4, 208, 120); p.marke(5, 262, 130, 14, 10)

def abessinien_schnitt(s):
    s.boden([(-2, 0), (30, 6), (60, 20), (70, 22), (72, 44), (210, 44), (214, 20), (244, 4), (262, 0)], 'fels', -8)
    s.turm(68, 44, 6, 4, 'stein', 'keine'); s.rect(70, 44, 2, 2.6, 'schwarz')
    for x in (96, 118, 172):
        s.rect(x, 44, 9, 2.6, 'lehm'); s.poly([(x-.9, 46.6), (x+9.9, 46.6), (x+4.5, 50.6)], 'stroh')
    s.rect(140, 44, 18, 4, 'holz'); s.poly([(138, 48), (160, 48), (149, 55)], 'stroh')
    for x, z in (20, 4), (88, 44), (190, 44): s.mensch(x, z)
    s.marke(1, 45, 13, 0, -44); s.marke(2, 71, 48, -30, -34); s.marke(5, 212, 32, 36, 0)

blatt('abessinien', 'Abessinien: Tafelberg (Amba)', 'Antike bis Neuzeit. Typbild', (0, 0, 320, 230), abessinien_plan,
      (-2, -8, 264, 62), abessinien_schnitt, 'Schnitt durch den Tafelberg',
      [(1, 'Einziger Pfad in Kehren'), (2, 'Tor oben am Felsrand'), (3, 'Rundkirche (kein Angriffsziel)'), (4, 'Wasserbecken'), (5, 'Steilwand: ringsum Felsen')], uname='Abessinien: Amba')

# ================= Südostasien =================
def sea_plan(p):
    p.rect(0, 0, 520, 520, 'gruen', None)
    p.rect(20, 20, 480, 480, 'wasser', 'dunkel')
    p.rect(74, 74, 372, 372, 'erde', TINTE)
    p.mauer([(84, 84), (436, 84), (436, 436), (84, 436)], 7, 'ziegel', zu=True)
    p.mauer([(98, 98), (422, 98), (422, 422), (98, 422)], 14, 'erde2', zu=True)
    for a in ((120, 120, 110, 100), (290, 120, 110, 100), (120, 300, 110, 100), (290, 300, 110, 100)):
        p.haeuser(*a, 18, 14, 'holz', int(a[0]+a[1]), 9, .85)
    p.band([(110, 260), (410, 260)], 14, 'erde2'); p.band([(260, 110), (260, 510)], 14, 'erde2')
    p.rect(228, 228, 64, 64, 'stein')
    for x, y, r in ((260, 260, 16), (238, 238, 8), (282, 238, 8), (238, 282, 8), (282, 282, 8)): p.kreis(x, y, r, 'stein2')
    p.rect(130, 232, 60, 22, 'wasser', TINTE); p.rect(318, 150+110, 62, 30, 'weiss'); p.dach(326, 264, 46, 20, 'dach')
    for x, y in ((260, 86), (260, 434), (86, 260), (434, 260)): p.rect(x-15, y-12, 30, 24, 'stein')
    p.rect(253, 434, 14, 76, 'stein'); p.rect(10, 253, 74, 14, 'stein')
    for x, y in ((150, 40), (370, 470), (480, 200)): p.oval(x, y, 18, 5, 'holz', TINTE)
    p.pfeil([(230, 516), (260, 500), (260, 436), (260, 300), (320, 292), (346, 284)])
    p.marke(1, 260, 474, 44, 0); p.marke(2, 260, 434, -48, -6); p.marke(3, 98, 160, 0, 0); p.marke(4, 260, 260); p.marke(5, 348, 274, 40, -30); p.marke(6, 150, 40)

def sea_schnitt(s):
    s.boden([(-2, 0), (6, -6), (52, -6), (58, 0), (64, 0), (68, 0), (92, 7.5), (104, 7.5), (118, 0), (160, 0)], 'erde', -9); s.wasser(3, 55, -1.5, 4.5)
    s.rect(64, 0, 4, 8, 'ziegel'); s.zinnen(64, 8, 4, 'ziegel', .9, .8)
    s.rect(68, 0, 0.1, 8, None)
    for x in (126, 142):
        for dx in (0, 3, 6, 9): s.linie([(x+dx, 0), (x+dx, 2.2)], 'holz2', 4)
        s.rect(x-.3, 2.2, 9.6, 3, 'holz'); s.rect(x+4, 2.2, 1.2, 2.1, 'schwarz'); s.poly([(x-1.8, 5.2), (x+11.1, 5.2), (x+4.6, 9.6)], 'stroh')
    for x, z in (-0.5, -1.5), (61, 0), (98, 7.5), (122, 0), (157, 0): s.mensch(x, z)
    s.marke(2, 66, 9, 0, -44); s.marke(3, 98, 8, 40, -40); s.marke(6, 28, -1.5, 0, -46)

blatt('suedostasien', 'Südostasien: Stadt mit Wassergraben', 'Khmer, 12./13. Jh. Vorbild: Angkor Thom (auf ein Sechstel verkleinert)', (0, 0, 520, 522), sea_plan,
      (-4, -9, 162, 18), sea_schnitt, 'Schnitt: Graben, Mauer, Erdwall, Pfahlhäuser',
      [(1, 'Steindamm als einzige Brücke'), (2, 'Turmtor, Durchfahrt 3,5 m'), (3, 'Erdwall hinter der Mauer'), (4, 'Tempel (kein Angriffsziel)'),
       (5, 'Palast'), (6, 'Boote: zweiter Weg über den Graben')], uname='Südostasien: Stadt')

# ================= Steppe =================
def jurte_o(p, x, y, r=3): p.kreis(x, y, r, 'filz'); p.kreis(x, y, r*.22, TINTE); p.rect(x-.5, y+r-.4, 1, 1, 'holz2', None)
def wagen_o(p, x, y, a):
    c, s = math.cos(a), math.sin(a)
    P = lambda u, v: (x+u*c-v*s, y+u*s+v*c)
    p.poly([P(-2.2, -1.1), P(2.2, -1.1), P(2.2, 1.1), P(-2.2, 1.1)], 'holz', TINTE, 1.5)
    p.linie([P(2.2, 0), P(3.4, 0)], TINTE, 2)
def steppe_plan(p):
    p.rect(0, 0, 170, 150, 'gruen', None)
    for i in range(52):
        a = i/52*6.2832
        if 1.35 < a < 1.75: continue
        wagen_o(p, 80+52*math.cos(a), 70+46*math.sin(a), a+1.571)
    jurte_o(p, 80, 52, 6)
    for x, y in ((62, 62), (98, 62), (56, 80), (104, 80), (66, 94), (94, 94), (60, 46), (100, 46), (80, 34)): jurte_o(p, x, y)
    for x, y in ((136, 30), (146, 100), (20, 120), (16, 30)):
        p.kreis(x, y, 9, 'erde', 'holz2', 3)
        z = random.Random(int(x))
        for _ in range(9): p.oval(x+z.uniform(-6, 6), y+z.uniform(-6, 6), 1.3, .7, 'dunkel', None)
    p.kreis(80, 74, 1.2, ROT)
    wagen_o(p, 74, 118, .2); wagen_o(p, 88, 118, -.2)
    p.pfeil([(130, 146), (96, 134), (81, 118), (80, 90)])
    p.marke(1, 33, 66, -30, 0); p.marke(2, 81, 118, -40, 20); p.marke(3, 80, 52, 36, -40); p.marke(4, 80, 74, 0, 40); p.marke(5, 136, 30, 30, -14); p.marke(6, 127, 70, 36, 0)

def steppe_schnitt(s):
    s.boden([(-2, 0), (32, 0)], 'gruen', -1.6)
    s.rect(1, 1.1, 5.4, 1.4, 'holz')
    for x in (2.2, 5.2): s.kreis(x, .8, .8, 'holz2'); s.kreis(x, .8, .15, TINTE)
    for x in (1.2, 2.7, 4.2, 5.7): s.linie([(x, 2.5), (x, 3.4)], 'holz2', 4)
    s.linie([(1, 3.4), (6.4, 3.4)], 'holz2', 4)
    def jurte(x, w, h, d):
        s.rect(x, 0, w, h, 'filz'); s.poly([(x-.15, h), (x+w*.2, h+d*.65), (x+w*.42, h+d), (x+w*.58, h+d), (x+w*.8, h+d*.65), (x+w+.15, h)], 'filz')
        s.linie([(x, h*.55), (x+w, h*.55)], 'holz2', 3); s.rect(x+w/2-.45, 0, .9, 1.5, 'holz2')
        s.rect(x+w*.42, h+d, w*.16, .25, 'holz2', TINTE, 1)
    jurte(11, 5, 1.6, 1.4); jurte(20, 8, 2.1, 2.4)
    for x in (8.5, 18, 30): s.mensch(x, 0)
    s.marke(1, 3.5, 3.4, 0, -46); s.marke(3, 24, 4.4, 40, -10)

blatt('steppe', 'Steppe: Lager mit Wagenburg', 'Alle Epochen. Zeltlager; feste Städte wie Karakorum sind die Ausnahme', (0, 0, 170, 150), steppe_plan,
      (-2, -1.6, 32, 7.5), steppe_schnitt, 'Ansicht: Wagen mit Schutzwand, kleine und große Jurte',
      [(1, 'Ring aus Wagen'), (2, 'Einfahrt, mit zwei Wagen verschließbar'), (3, 'Jurte des Anführers'), (4, 'Sammelplatz mit Feuer'),
       (5, 'Pferche mit Herden (Beute)'), (6, 'Offene Fläche zum Reiten')], uname='Steppe: Lager')

# ================= Nordamerika =================
def nordamerika_plan(p):
    p.rect(0, 0, 190, 160, 'gruen', None)
    p.oval(90, 78, 80, 66, 'erde', None, rau=.05, seed=6)
    for i, q in enumerate((0, 2.2, 4.4)):
        p.mauer(p.ovalpunkte(90, 78, 74-q, 60-q, 60, a0=.3 + i*.06, a1=6.55 + i*.06), .7, 'holz')
    for x, y, w, h in ((40, 46, 46, 6.5), (44, 60, 55, 6.5), (38, 76, 40, 6.5), (50, 92, 55, 6.5), (106, 48, 6.5, 44), (122, 52, 6.5, 46), (94, 108, 40, 6.5), (62, 28, 50, 6.5)):
        p.rect(x, y, w, h, 'holz2', TINTE, 1.5)
        if w > h:
            for i in range(1, int(w/8)): p.kreis(x+i*8, y+h/2, .9, TINTE)
        else:
            for i in range(1, int(h/8)): p.kreis(x+w/2, y+i*8, .9, TINTE)
    for x, y in ((163, 78), (90, 19), (26, 56)): p.rect(x-4, y-4, 8, 8, 'holz')
    for i in range(7): p.rect(4, 100+i*8, 34, 3.5, 'stroh', None)
    p.band([(176, 0), (182, 60), (176, 160)], 7, 'wasser')
    p.pfeil([(150, 155), (170, 118), (158, 100), (140, 104), (100, 100)])
    p.marke(1, 160, 98, 40, 14); p.marke(2, 90, 20, 34, -6); p.marke(3, 90, 75, 0, 6); p.marke(4, 72, 95, -10, 34); p.marke(5, 20, 124); p.marke(6, 180, 56, -28, -24)

def nordamerika_schnitt(s):
    s.boden([(-2, 0), (40, 0)], 'erde', -2)
    for x, h in ((3, 2.7), (5, 4.6), (7, 2.7)):
        s.poly([(x, 0), (x+.45, 0), (x+.45, h-.6), (x+.22, h), (x, h-.6)], 'holz', TINTE, 1.5)
    s.rect(5.4, 3, 2.4, .25, 'holz2')
    x = 17
    pts = [(x, 0), (x, 3.6)] + s.ovalpunkte(x+3, 3.6, 3, 2.5, 20, a0=math.pi, a1=0)[::1] + [(x+6, 3.6), (x+6, 0)]
    s.poly([(x, 0)] + [(x+3-3*math.cos(t*math.pi/16), 3.6+2.5*math.sin(t*math.pi/16)) for t in range(17)] + [(x+6, 0)], 'holz2')
    for z in (1, 2, 3): s.linie([(x, z), (x+6, z)], 'dunkel', 2)
    s.rect(x+2.4, 0, 1.2, 2.2, 'schwarz')
    for xx in (.5, 12, 26): s.mensch(xx, 0)
    s.marke(1, 5.2, 4.6, 40, -30); s.marke(4, 20, 5.8, -50, -16)

blatt('nordamerika', 'Nordamerika: Dorf mit Palisade', '15. bis 17. Jh. Haudenosaunee (Irokesen) und Wendat', (0, 0, 190, 160), nordamerika_plan,
      (-2, -2, 40, 9), nordamerika_schnitt, 'Schnitt: dreifache Palisade, Langhaus von vorn',
      [(1, 'Zugang: überlappende Enden, schmaler Gang'), (2, 'Wachgerüst über der Palisade'), (3, 'Platz in der Mitte'),
       (4, 'Langhaus: mehrere Familien'), (5, 'Maisfelder'), (6, 'Bach: Wasser zum Löschen')], uname='Nordamerika: Dorf')

# ================= Tenochtitlan =================
def tenochtitlan_plan(p):
    p.rect(0, 0, 640, 560, 'wasser', None)
    p.oval(320, 270, 200, 180, 'erde', TINTE, rau=.1, seed=3)
    for x in (190, 250, 390, 450): p.band([(x, 130), (x, 420)], 9, 'wasser')
    for y in (190, 355): p.band([(140, y), (500, y)], 9, 'wasser')
    for a in ((150, 200, 90, 145), (400, 200, 100, 145), (262, 116, 120, 66), (262, 366, 120, 62), (192, 140, 52, 40), (396, 140, 52, 40)):
        p.haeuser(*a, 18, 14, 'weiss', int(a[0]+a[1]), 5, .85)
    for seite in ((0, 270, 126, 270), (320, 0, 320, 96), (320, 560, 320, 444)):
        x0, y0, x1, y1 = seite; p.band([(x0, y0), (x1, y1)], 18, 'erde2')
        mx, my = (x0+x1)/2, (y0+y1)/2
        if y0 == y1: p.rect(mx-6, my-10, 12, 20, 'wasser', None); p.rect(mx-8, my-5, 16, 10, 'holz')
        else: p.rect(mx-10, my-6, 20, 12, 'wasser', None); p.rect(mx-5, my-8, 10, 16, 'holz')
    p.band([(128, 270), (262, 270)], 14, 'erde2'); p.band([(320, 100), (320, 208)], 14, 'erde2'); p.band([(320, 342), (320, 444)], 14, 'erde2')
    p.rect(262, 208, 116, 134, 'weiss'); p.mauer([(262, 208), (378, 208), (378, 342), (262, 342)], 5, 'stein', zu=True)
    p.rect(330, 248, 40, 52, 'stein'); p.rect(336, 254, 28, 40, 'stein2'); p.rect(346, 262, 12, 24, 'dach')
    p.dach(272, 222, 40, 14, 'stein'); p.kreis(292, 300, 12, 'stein')
    p.rect(272, 362, 4, 4, None, None)
    p.mauer([(58, 232), (58, 270), (100, 270)], 4, 'ziegel')
    for x, y in ((80, 150), (90, 390), (560, 200), (530, 420), (200, 500)): p.oval(x, y, 20, 6, 'holz', TINTE)
    p.pfeil([(0, 288), (126, 284), (262, 284), (290, 270)])
    p.marke(1, 30, 270, -4, 46); p.marke(2, 63, 270, 8, -44); p.marke(3, 262, 270, -36, -34); p.marke(4, 350, 274, 56, -40); p.marke(5, 390, 190); p.marke(6, 530, 420); p.marke(7, 58, 232, 20, -30)

def tenochtitlan_schnitt(s):
    s.boden([(-2, -4), (20, -4), (24, 0), (170, 0)], 'erde', -9); s.wasser(-2, 21, -1, 3)
    s.poly([(4, -1), (16, -1), (14.5, -1.9), (5.5, -1.9)], 'holz')
    for x in (30, 44):
        s.haus_s(x, 0, 10, 3.2, 0, 'weiss'); s.rect(x-.2, 3.2, 10.4, .6, 'ziegel')
    s.turm(64, 0, 2.5, 4, 'stein', 'keine')
    z = 0
    for i, w in enumerate((70, 60, 50, 40, 32)):
        s.rect(78 + (70-w)/2, z, w, 7.6, 'stein' if i % 2 == 0 else 'stein2'); z += 7.6
    s.poly([(73, 0), (97, 38), (103, 38), (103, 0)], 'erde2')
    for i in range(1, 25): s.linie([(73+i*.96, i*1.52), (103, i*1.52)], 'dunkel', 1)
    for x in (102, 117):
        s.rect(x, 38, 10, 6, 'weiss'); s.rect(x+3.5, 38, 3, 3.6, 'schwarz'); s.poly([(x-.5, 44), (x+10.5, 44), (x+8, 52), (x+2, 52)], 'dach' if x < 110 else 'blau')
    for x, zz in (27, 0), (60, 0), (160, 0): s.mensch(x, zz)
    s.marke(4, 90, 34, -50, -20); s.marke(5, 49, 4, 0, -52)

blatt('tenochtitlan', 'Tenochtitlan: Stadt im See', '14. Jh. bis 1521. Verkleinert, Dämme stark gekürzt', (0, 0, 640, 560), tenochtitlan_plan,
      (-2, -9, 172, 56), tenochtitlan_schnitt, 'Schnitt: Kanal, Häuser, großer Tempel',
      [(1, 'Damm: schmal, Boote beschießen die Flanken'), (2, 'Lücke mit abnehmbarer Brücke'), (3, 'Tor zum Tempelbezirk'), (4, 'Großer Tempel (kein Zerstörungsziel)'),
       (5, 'Kanäle teilen die Viertel'), (6, 'Kanus der Verteidiger'), (7, 'Wasserleitung vom Festland (angreifbar)')], uname='Tenochtitlan')

# ================= Inka =================
def zickzack(x0, x1, y, amp, n):
    pts = []
    for i in range(2*n+1): pts.append((x0 + (x1-x0)*i/(2*n), y + (amp if i % 2 else 0)))
    return pts
def inka_plan(p):
    p.rect(0, 0, 320, 250, 'erde', None)
    p.oval(160, 90, 156, 104, 'erde2', 'dunkel', rau=.06)
    p.poly([(36, 148)] + zickzack(36, 284, 160, 16, 9) + [(284, 60), (240, 34), (80, 34), (36, 60)], 'gruen', None)
    for y in (160, 134, 108): p.mauer(zickzack(36, 284, y, 16, 9), 5, 'stein', rand=TINTE)
    p.poly([(56, 40), (264, 40), (264, 98), (56, 98)], 'hof', None)
    for x in (70, 210):
        p.rect(x-4, 50, 44, 40, None, TINTE, 2)
        p.dach(x, 54, 36, 9, 'stroh'); p.dach(x, 77, 36, 9, 'stroh'); p.dach(x, 64, 8, 12, 'stroh')
    p.kreis(160, 66, 16, 'stein'); p.kreis(160, 66, 9, 'stein2')
    p.dach(122, 44, 14, 10, 'stroh'); p.kreis(188, 88, 4, 'wasser')
    for x, y in ((74, 166), (160, 140), (233, 113)): p.rect(x-5, y-7, 10, 16, 'erde2')
    p.pfeil([(40, 236), (74, 200), (74, 160), (110, 148), (160, 140), (200, 124), (233, 114), (222, 100), (176, 82)])
    p.marke(1, 74, 170, -36, 26); p.marke(2, 160, 140, 4, 46); p.marke(3, 233, 112, 46, -4); p.marke(4, 160, 66, 0, -6); p.marke(5, 90, 70, 0, -4); p.marke(6, 188, 88, 40, -10); p.marke(7, 260, 160, 30, 30)

def inka_schnitt(s):
    s.boden([(-2, 0), (20, 0), (20, 8), (32, 8), (32, 14), (44, 14), (44, 19), (96, 19), (110, 17)], 'erde', -4)
    for x, z, h in ((18, 0, 8.8), (30, 8, 6.8), (42, 14, 5.8)):
        s.poly([(x, z), (x+4, z), (x+4, z+h), (x+1, z+h)], 'stein')
        zz = z + 2
        while zz < z+h: s.linie([(x+(zz-z)/h, zz), (x+4, zz)], 'dunkel', 1.5); zz += 2
    s.poly([(56, 19), (64, 19), (63.5, 21.8), (56.5, 21.8)], 'stein'); s.rect(56.8, 21.8, 6.4, .8, 'lehm')
    s.poly([(59.4, 19), (59.7, 21), (60.3, 21), (60.6, 19)], 'schwarz')
    s.poly([(55.6, 22.4), (64.4, 22.4), (60, 30)], 'stroh')
    s.turm(78, 19, 9, 9, 'stein', 'keine'); s.poly([(77, 28), (88, 28), (82.5, 33)], 'stroh')
    for x, z in (10, 0), (27, 8), (40, 14), (52, 19), (72, 19): s.mensch(x, z)
    s.marke(1, 20, 6, -30, -40); s.marke(5, 60, 27, -52, 0); s.marke(4, 82.5, 30, 50, -10)

blatt('inka', 'Anden: Inka-Höhenanlage', '15./16. Jh. Vorbild: Sacsayhuaman (Zweck umstritten)', (0, 0, 320, 250), inka_plan,
      (-2, -4, 110, 36), inka_schnitt, 'Schnitt: drei Stufen, Haus, Turm',
      [(1, 'Erstes Tor in der unteren Zickzackmauer'), (2, 'Zweites Tor, versetzt'), (3, 'Drittes Tor, wieder versetzt'), (4, 'Rundbau (Turm) oben'),
       (5, 'Kancha: Häuser um einen Hof'), (6, 'Wasserbecken'), (7, 'Zacken: Angreifer steht immer zwischen zwei Seiten')], uname='Anden: Inka')
