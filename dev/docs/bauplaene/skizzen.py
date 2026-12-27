#!/usr/bin/env python3
"""Zeichnet alle Bauplan-Skizzen (Tinte auf Papier). Alle Koordinaten in Metern.
Aufruf:  python3 skizzen.py            alle Bilder
         python3 skizzen.py japan ...  nur Bilder, deren Name so beginnt
Die Inhalte stehen in skizzen_europa.py, skizzen_welt.py, skizzen_haeuser.py."""
import math, os, sys, io, random, importlib
import cairocffi as cairo
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
B = 1400                      # Bildbreite in Pixel
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16)/255 for i in (0, 2, 4))
PAPIER, TINTE, ROT = '#f3ecda', '#2b2620', '#b3271e'
F = dict(stein='#bdb5a4', stein2='#9c9483', holz='#b08a5e', holz2='#8a6a45', erde='#d8c49a', erde2='#c4ab7c',
         lehm='#d3a873', lehm2='#b98a58', ziegel='#c0705a', dach='#a85a44', dachgrau='#77797a', stroh='#cdb26a',
         wasser='#a9c6cc', gruen='#b7bf8f', baum='#8d9c69', weiss='#efe9db', hof='#e8dcbd', fels='#b8ab92',
         gold='#c9a24a', dunkel='#6a5c4a', schwarz='#3a332b', blau='#6d8fa3', filz='#e6e0d0')
def farbe(n): return rgb(F.get(n, n))

class Feld:
    """Eine Zeichenfläche. art='grundriss': (x,y) mit y nach unten. art='schnitt': (x,z) mit z nach oben."""
    def __init__(s, c, art, x0, y0, k):
        s.c, s.art, s.x0, s.y0, s.k = c, art, x0, y0, k
        s.marken = []
    def P(s, x, y):
        if s.art == 'schnitt': return (s.x0 + x*s.k, s.y0 - y*s.k)
        return (s.x0 + x*s.k, s.y0 + y*s.k)
    def _weg(s, pts, zu=True):
        s.c.new_path()
        for i, p in enumerate(pts):
            (s.c.move_to if i == 0 else s.c.line_to)(*s.P(*p))
        if zu: s.c.close_path()
    def _male(s, f, rand, lw):
        c = s.c
        if f:
            c.set_source_rgb(*farbe(f)); c.fill_preserve() if rand else c.fill()
        if rand:
            c.set_source_rgb(*farbe(rand)); c.set_line_width(lw); c.stroke()
        c.new_path()
    def poly(s, pts, f=None, rand=TINTE, lw=2): s._weg(pts); s._male(f, rand, lw)
    def rect(s, x, y, w, h, f=None, rand=TINTE, lw=2): s.poly([(x, y), (x+w, y), (x+w, y+h), (x, y+h)], f, rand, lw)
    def kreis(s, x, y, r, f=None, rand=TINTE, lw=2):
        s.c.new_path(); X, Y = s.P(x, y); s.c.arc(X, Y, r*s.k, 0, 6.2832); s._male(f, rand, lw)
    def oval(s, x, y, rx, ry, f=None, rand=TINTE, lw=2, n=60, rau=0, seed=1):
        s.poly(s.ovalpunkte(x, y, rx, ry, n, rau, seed), f, rand, lw)
    def ovalpunkte(s, x, y, rx, ry, n=60, rau=0, seed=1, a0=0, a1=6.2832):
        z = random.Random(seed); pts = []
        for i in range(n + (0 if a1-a0 > 6.28 else 1)):
            a = a0 + (a1-a0)*i/n; q = 1 + rau*(z.random()-.5)
            pts.append((x + math.cos(a)*rx*q, y + math.sin(a)*ry*q))
        return pts
    def linie(s, pts, f=TINTE, lw=2, strich=None, zu=False):
        s._weg(pts, zu); s.c.set_source_rgb(*farbe(f)); s.c.set_line_width(lw)
        s.c.set_dash(strich or []); s.c.stroke(); s.c.set_dash([])
    def mauer(s, pts, d, f='stein', zu=False, rand=TINTE):
        """Mauerzug mit echter Dicke d (m)."""
        c = s.c; c.set_line_join(cairo.LINE_JOIN_MITER); c.set_line_cap(cairo.LINE_CAP_BUTT)
        for farb, br in ((rand, max(d*s.k, 3) + 3), (f, max(d*s.k, 3) - 1)):
            s._weg(pts, zu); c.set_source_rgb(*farbe(farb)); c.set_line_width(br); c.stroke()
    def band(s, pts, d, f='wasser', zu=False):
        """Graben, Fluss, Straße: breites Band ohne harte Kontur."""
        c = s.c; c.set_line_join(cairo.LINE_JOIN_ROUND); c.set_line_cap(cairo.LINE_CAP_ROUND)
        s._weg(pts, zu); c.set_source_rgb(*farbe(f)); c.set_line_width(d*s.k); c.stroke()
        c.set_line_cap(cairo.LINE_CAP_BUTT)
    def dach(s, x, y, w, h, f='dach', walm=False):
        """Haus von oben: Dachfläche mit First entlang der langen Seite."""
        s.rect(x, y, w, h, f, TINTE, 1.6)
        e = min(w, h)/2 if walm else 0
        if w >= h:
            a, b = (x+e, y+h/2), (x+w-e, y+h/2)
            if walm:
                for p in ((x, y), (x, y+h)): s.linie([p, a], TINTE, 1)
                for p in ((x+w, y), (x+w, y+h)): s.linie([p, b], TINTE, 1)
        else:
            a, b = (x+w/2, y+e), (x+w/2, y+h-e)
            if walm:
                for p in ((x, y), (x+w, y)): s.linie([p, a], TINTE, 1)
                for p in ((x, y+h), (x+w, y+h)): s.linie([p, b], TINTE, 1)
        s.linie([a, b], TINTE, 1.6)
    def haeuser(s, x, y, w, h, gx=10, gy=8, f='dach', seed=3, luecke=1.6, voll=.9):
        """Baublock-Füllung mit kleinen Dächern."""
        z = random.Random(seed); yy = y
        while yy + gy <= y + h + .1:
            xx = x
            while xx + gx*.7 <= x + w:
                b = min(gx*(.75 + z.random()*.6), x + w - xx)
                if z.random() < voll: s.dach(xx, yy, b, gy*(.8 + z.random()*.2), f)
                xx += b + luecke
            yy += gy + luecke
    def baeume(s, x, y, w, h, n, r=2.5, seed=5):
        z = random.Random(seed)
        for _ in range(n): s.kreis(x + z.random()*w, y + z.random()*h, r*(.7 + z.random()*.6), 'baum', TINTE, 1)
    def schraffur(s, pts, abst=12, f='dunkel'):
        s.c.save(); s._weg(pts); s.c.clip()
        xs = [s.P(*p)[0] for p in pts]; ys = [s.P(*p)[1] for p in pts]
        h = max(ys) - min(ys); x = min(xs) - h
        s.c.set_source_rgb(*farbe(f)); s.c.set_line_width(1)
        while x < max(xs):
            s.c.move_to(x, max(ys)); s.c.line_to(x + h, min(ys)); x += abst
        s.c.stroke(); s.c.restore(); s.c.new_path()
    def pfeil(s, pts, f=ROT, lw=6):
        c = s.c; c.set_line_cap(cairo.LINE_CAP_ROUND); c.set_line_join(cairo.LINE_JOIN_ROUND)
        s._weg(pts, False); c.set_source_rgb(*farbe(f)); c.set_line_width(lw); c.set_dash([14, 11]); c.stroke(); c.set_dash([])
        (ax, ay), (bx, by) = s.P(*pts[-2]), s.P(*pts[-1])
        a = math.atan2(by-ay, bx-ax); L = 26
        c.move_to(bx, by); c.line_to(bx - L*math.cos(a-.45), by - L*math.sin(a-.45))
        c.line_to(bx - L*math.cos(a+.45), by - L*math.sin(a+.45)); c.close_path(); c.fill()
        c.set_line_cap(cairo.LINE_CAP_BUTT)
    def marke(s, n, x, y, dx=0, dy=0):
        """Nummer (Schlüsselort). dx,dy verschieben den Kreis in Pixeln, mit Hinweislinie."""
        X, Y = s.P(x, y); s.marken.append((n, X, Y, X+dx, Y+dy))
    def marken_malen(s):
        c = s.c
        for n, X, Y, U, V in s.marken:
            if abs(U-X) + abs(V-Y) > 8:
                c.set_source_rgb(*rgb(TINTE)); c.set_line_width(2); c.move_to(X, Y); c.line_to(U, V); c.stroke()
                c.arc(X, Y, 4, 0, 6.3); c.fill()
            c.new_path(); c.arc(U, V, 21, 0, 6.3); c.set_source_rgb(*rgb('#fffdf5')); c.fill_preserve()
            c.set_source_rgb(*rgb(ROT)); c.set_line_width(3.5); c.stroke()
            text(c, U, V + 10, str(n), 27, ROT, fett=True, mitte=True)
    # ---- Schnitt-Helfer ----
    def boden(s, profil, f='erde', tief=-6):
        pts = list(profil) + [(profil[-1][0], tief), (profil[0][0], tief)]
        s.poly(pts, f, TINTE, 2.5); s.schraffur(pts, 22)
    def wasser(s, x0, x1, z, tief):
        s.rect(x0, z - tief, x1 - x0, tief, 'wasser', None)
        s.linie([(x0, z), (x1, z)], 'blau', 3)
    def zinnen(s, x, z, w, f='stein', zb=.9, zh=.9):
        n = max(1, int((w + zb*.7)/(zb*1.7))); g = (w - n*zb)/max(1, n-1) if n > 1 else 0
        for i in range(n): s.rect(x + i*(zb + g), z, zb, zh, f, TINTE, 1.2)
    def turm(s, x, z, w, h, f='stein', kopf='zinnen', dach_h=None, dachf='dach'):
        s.rect(x, z, w, h, f)
        if kopf == 'zinnen': s.zinnen(x, z + h, w, f)
        elif kopf == 'spitz': s.poly([(x-.4, z+h), (x+w+.4, z+h), (x+w/2, z+h+(dach_h or w*.9))], dachf)
        elif kopf == 'walm': s.poly([(x-.6, z+h), (x+w+.6, z+h), (x+w*.7, z+h+(dach_h or w*.35)), (x+w*.3, z+h+(dach_h or w*.35))], dachf)
    def haus_s(s, x, z, w, wand_h, dach_h, f='weiss', dachf='dach', ueb=.5, fenster=True, tuer=True, stock=2.6):
        s.rect(x, z, w, wand_h, f)
        if dach_h: s.poly([(x-ueb, z+wand_h), (x+w+ueb, z+wand_h), (x+w/2, z+wand_h+dach_h)], dachf)
        if fenster:
            for i in range(max(1, int(wand_h/stock))):
                xx = x + 1.0
                while xx + .8 < x + w - .6:
                    if not (tuer and i == 0 and abs(xx - (x+w/2 - .4)) < 1.2): s.rect(xx, z + i*stock + 1.0, .7, 1.0, 'schwarz', None)
                    xx += 2.2
        if tuer: s.rect(x + w/2 - .5, z, 1.0, 1.9, 'holz2', TINTE, 1.2)
    def mensch(s, x, z=0):
        """Figur 1,7 m."""
        k = s.k
        def L(a, b, br):
            s.c.set_source_rgb(*rgb(ROT)); s.c.set_line_width(max(br*k, 2)); s.c.set_line_cap(cairo.LINE_CAP_ROUND)
            s.c.move_to(*s.P(*a)); s.c.line_to(*s.P(*b)); s.c.stroke(); s.c.set_line_cap(cairo.LINE_CAP_BUTT)
        L((x, z+.75), (x, z+1.33), .34); L((x-.04, z+.75), (x-.2, z+.05), .16); L((x+.04, z+.75), (x+.2, z+.05), .16)
        L((x, z+1.28), (x-.34, z+.82), .11); L((x, z+1.28), (x+.34, z+.82), .11)
        s.kreis(x, z+1.56, max(.15, 1.6/k), ROT, None)

def text(c, x, y, t, gr, f=TINTE, fett=False, mitte=False, serif=False, kursiv=False):
    c.select_font_face('DejaVu Serif' if serif else 'DejaVu Sans', cairo.FONT_SLANT_ITALIC if kursiv else cairo.FONT_SLANT_NORMAL,
                       cairo.FONT_WEIGHT_BOLD if fett else cairo.FONT_WEIGHT_NORMAL)
    c.set_font_size(gr); b = c.text_extents(t)[4]
    c.set_source_rgb(*farbe(f)); c.move_to(x - b/2 if mitte else x, y); c.show_text(t); c.new_path()
    return b

def umbruch(c, t, gr, breite):
    c.select_font_face('DejaVu Sans'); c.set_font_size(gr)
    zeilen, z = [], ''
    for w in t.split():
        p = (z + ' ' + w).strip()
        if c.text_extents(p)[4] > breite and z: zeilen.append(z); z = w
        else: z = p
    return zeilen + [z]

def massbalken(c, x, y, k):
    """Balken mit runder Länge, höchstens 280 px."""
    L = 1
    for v in (1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000):
        if v*k <= 280: L = v
    w = L*k
    for i in range(4):
        c.rectangle(x + i*w/4, y, w/4, 11); c.set_source_rgb(*rgb(TINTE if i % 2 == 0 else '#fffdf5')); c.fill_preserve()
        c.set_source_rgb(*rgb(TINTE)); c.set_line_width(1.5); c.stroke()
    text(c, x + w + 14, y + 13, f'{L} m', 28)

class Blatt:
    def __init__(s, titel, unter=''):
        s.titel, s.unter, s.teile = titel, unter, []
    def grundriss(s, ausschnitt, fn, ueber='Grundriss (von oben)', hoch=1000):
        s.teile.append(('grundriss', ueber, ausschnitt, fn, hoch)); return s
    def schnitt(s, ausschnitt, fn, ueber='Schnitt', hoch=620):
        s.teile.append(('schnitt', ueber, ausschnitt, fn, hoch)); return s
    def legende(s, punkte, fuss=''):
        s.punkte, s.fuss = punkte, fuss; return s
    def speichern(s, name):
        mess = cairo.Context(cairo.ImageSurface(cairo.FORMAT_ARGB32, 10, 10))
        kopf = 70 + (40 if s.unter else 0) + 25
        masse = []
        for art, ueber, (xa, ya, xb, yb), fn, hoch in s.teile:
            k = min((B - 80)/(xb - xa), hoch/(yb - ya))
            masse.append((k, int((yb - ya)*k)))
        leg = [(n, umbruch(mess, t, 30, B - 150)) for n, t in getattr(s, 'punkte', [])]
        fuss = umbruch(mess, s.fuss, 27, B - 80) if getattr(s, 'fuss', '') else []
        H = kopf + sum(h + 62 + 66 for _, h in masse) + sum(len(z)*40 + 12 for _, z in leg) + 70 + len(fuss)*36 + 30
        sur = cairo.ImageSurface(cairo.FORMAT_ARGB32, B, H); c = cairo.Context(sur)
        c.set_source_rgb(*rgb(PAPIER)); c.paint()
        c.set_source_rgb(*rgb(TINTE)); c.set_line_width(3); c.rectangle(12, 12, B-24, H-24); c.stroke()
        text(c, 40, 72, s.titel, 44, serif=True, fett=True)
        if s.unter: text(c, 40, 114, s.unter, 28, 'dunkel', kursiv=True)
        y = kopf
        for (art, ueber, (xa, ya, xb, yb), fn, hoch), (k, h) in zip(s.teile, masse):
            c.set_source_rgb(*rgb(TINTE)); c.set_line_width(1.5); c.move_to(40, y); c.line_to(B-40, y); c.stroke()
            text(c, 40, y + 42, ueber, 32, fett=True, serif=True)
            y += 62
            w = (xb - xa)*k; links = (B - w)/2
            c.save(); c.rectangle(links - 1, y, w + 2, h + 1); c.clip()
            if art == 'schnitt': feld = Feld(c, art, links - xa*k, y + yb*k, k)
            else: feld = Feld(c, art, links - xa*k, y - ya*k, k)
            fn(feld); c.restore()
            feld.marken_malen()
            massbalken(c, 44, y + h + 22, k)
            y += h + 66
        c.set_source_rgb(*rgb(TINTE)); c.set_line_width(1.5); c.move_to(40, y); c.line_to(B-40, y); c.stroke()
        y += 50
        for n, zeilen in leg:
            if isinstance(n, int):
                c.new_path(); c.arc(62, y - 10, 19, 0, 6.3); c.set_source_rgb(*rgb(ROT)); c.set_line_width(3); c.stroke()
                text(c, 62, y - 1, str(n), 25, ROT, fett=True, mitte=True)
            elif n == 'pfeil':
                c.set_source_rgb(*rgb(ROT)); c.set_line_width(6); c.set_dash([10, 7]); c.move_to(40, y-10); c.line_to(86, y-10); c.stroke(); c.set_dash([])
            for z in zeilen:
                text(c, 102, y, z, 30); y += 40
            y += 12
        y += 8
        for z in fuss: text(c, 40, y, z, 27, 'dunkel', kursiv=True); y += 36
        speichere_png(sur, name)

def speichere_png(sur, name):
    buf = io.BytesIO(); sur.write_to_png(buf); buf.seek(0)
    im = Image.open(buf).convert('RGB')
    ziel = os.path.join(HIER, name + '.png')
    for n in (96, 64, 40, 24):
        im.quantize(n, method=Image.MEDIANCUT, dither=Image.Dither.NONE).save(ziel, optimize=True)
        if os.path.getsize(ziel) < 390_000: break
    print(f'{name}.png  {im.size[0]}x{im.size[1]}  {os.path.getsize(ziel)//1024} KB')

BILDER = {}          # name -> Funktion, die ein Blatt liefert
UEBERSICHT = {}      # gruppe -> [(kurzname, ausschnitt, zeichenfunktion)]
def bild(name):
    def d(fn): BILDER[name] = fn; return fn
    return d

def uebersicht(gruppe, name, titel, k_norm, spalten=2):
    spalten = 3 if gruppe == 'welt' else spalten
    """Alle Grundrisse im selben Maßstab; zu große Anlagen werden verkleinert und gekennzeichnet."""
    eintr = UEBERSICHT[gruppe]; zw = (B - 60)/spalten; zh = zw*.86
    zeilen = (len(eintr) + spalten - 1)//spalten; H = int(150 + zeilen*(zh + 70) + 30)
    sur = cairo.ImageSurface(cairo.FORMAT_ARGB32, B, H); c = cairo.Context(sur)
    c.set_source_rgb(*rgb(PAPIER)); c.paint()
    text(c, 40, 68, titel, 44, serif=True, fett=True)
    massbalken(c, 40, 95, k_norm)
    text(c, 460, 108, '= gemeinsamer Maßstab. * = eigener, kleinerer.', 27, 'dunkel')
    for i, (kurz, (xa, ya, xb, yb), fn) in enumerate(eintr):
        cx = 30 + (i % spalten)*zw; cy = 140 + (i//spalten)*(zh + 70)
        passt = min((zw - 30)/(xb - xa), (zh - 10)/(yb - ya)); k = min(k_norm, passt)
        stern = passt < k_norm*.98
        text(c, cx + zw/2, cy + 34, kurz + (' *' if stern else ''), 30, fett=True, mitte=True)
        w, h = (xb - xa)*k, (yb - ya)*k
        ox, oy = cx + (zw - w)/2, cy + 50 + (zh - h)/2
        c.save(); c.rectangle(ox, oy, w, h); c.clip()
        fn(Feld(c, 'grundriss', ox - xa*k, oy - ya*k, k)); c.restore()
        if stern: massbalken(c, cx + 20, cy + zh + 56, k)
    speichere_png(sur, name)

if __name__ == '__main__':
    sys.modules['skizzen'] = sys.modules['__main__']
    sys.path.insert(0, HIER)
    for m in ('skizzen_europa', 'skizzen_welt', 'skizzen_haeuser'):
        if os.path.exists(os.path.join(HIER, m + '.py')): importlib.import_module(m)
    wahl = sys.argv[1:]
    for name, fn in BILDER.items():
        if not wahl or any(name.startswith(w) for w in wahl): fn().speichern(name)
    for g, name, titel, k in (('europa', 'uebersicht_europa', 'Europa: Grundrisse im Vergleich', 3.0),
                              ('welt', 'uebersicht_welt', 'Welt: Grundrisse im Vergleich', 1.6)):
        if g in UEBERSICHT and (not wahl or any(name.startswith(w) for w in wahl)): uebersicht(g, name, titel, k)
