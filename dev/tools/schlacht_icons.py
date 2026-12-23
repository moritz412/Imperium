# Bronze-Symbole der Schlacht-Oberfläche: eigene Formen, als Relief gerendert (gleiche Machart wie die Kampagnenleiste).
# Aufruf: python3 dev/tools/schlacht_icons.py  -> ersetzt die Zeile `const SYMB={…};` in dev/proto/schlacht_spiel.html
# und legt eine Übersicht in /tmp/schlacht_icons.png ab. Danach: node dev/tools/sync_schlacht.js
import base64, io, json, math, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

S = 384   # Zeichenfläche; ausgegeben wird 112 px (Knopf 56 px bei doppelter Pixeldichte)
C = 96    # Koordinaten der Formen: 0…96
K = S / C

def P(pts): return [(x * K, y * K) for x, y in pts]
def poly(d, pts, f=255): d.polygon(P(pts), fill=f)
def line(d, pts, w, f=255):
    d.line(P(pts), fill=f, width=int(w * K), joint='curve')
    for x, y in (pts[0], pts[-1]): kreis(d, x, y, w / 2, f)
def kreis(d, x, y, r, f=255): d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=f)
def rund(d, x0, y0, x1, y1, r, f=255): d.rounded_rectangle([x0 * K, y0 * K, x1 * K, y1 * K], r * K, fill=f)
def bogen(d, x, y, r, a0, a1, w, f=255):
    n = 40
    line(d, [(x + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), y + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)], w, f)

def schild(d, x, y, r):          # Rundschild: Rand, Rinne, Buckel
    kreis(d, x, y, r + 1.6, 0); kreis(d, x, y, r); kreis(d, x, y, r * .76, 120); kreis(d, x, y, r * .62, 235); kreis(d, x, y, r * .26)
def scutum(d, x, y, w, h):       # Langschild
    rund(d, x - w / 2 - 1.6, y - h / 2 - 1.6, x + w / 2 + 1.6, y + h / 2 + 1.6, w * .28, 0)
    rund(d, x - w / 2, y - h / 2, x + w / 2, y + h / 2, w * .26)
    rund(d, x - w / 2 + 3.2, y - h / 2 + 3.2, x + w / 2 - 3.2, y + h / 2 - 3.2, w * .2, 150)
    line(d, [(x, y - h / 2 + 4), (x, y + h / 2 - 4)], 3.4); kreis(d, x, y, w * .2)
def speer(d, a, b, w=4.6):
    line(d, [a, b], w)
    dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy); ux, uy = dx / l, dy / l; nx, ny = -uy, ux
    poly(d, [(b[0] + ux * 13, b[1] + uy * 13), (b[0] - ux * 1 + nx * 6.5, b[1] - uy * 1 + ny * 6.5), (b[0] - ux * 5, b[1] - uy * 5), (b[0] - ux * 1 - nx * 6.5, b[1] - uy * 1 - ny * 6.5)])
def helm(d, x, y, r):            # Helm von vorn mit Busch
    kreis(d, x, y, r + 1.4, 0); d.pieslice([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], 180, 360, fill=255)
    rund(d, x - r, y - 1, x - r * .38, y + r * .95, 2); rund(d, x + r * .38, y - 1, x + r, y + r * .95, 2); rund(d, x - r * .12, y - 1, x + r * .12, y + r * .55, 1)
    line(d, [(x - r * 1.05, y - 1), (x + r * 1.05, y - 1)], 2.6, 160)

def i_alle(d): schild(d, 24, 56, 19); schild(d, 72, 56, 19); schild(d, 48, 44, 26)
def i_halten(d):
    speer(d, (20, 80), (20, 24)); speer(d, (76, 80), (76, 24)); scutum(d, 48, 48, 40, 66); line(d, [(12, 88), (84, 88)], 6)
def i_angreifen(d): speer(d, (14, 84), (72, 22), 6); speer(d, (82, 84), (24, 22), 6); schild(d, 48, 60, 19)
def i_eng(d):
    for j, y in enumerate((24, 50, 76)):
        for x in (26, 48, 70): helm(d, x, y, 11)
def i_locker(d):
    for x, y in ((18, 26), (78, 26), (48, 50), (18, 76), (78, 76)): helm(d, x, y, 12)
def i_plaenkeln(d):
    bogen(d, 26, 48, 40, -62, 62, 7.5); line(d, [(44.8, 12.7), (30, 48), (44.8, 83.3)], 2.4, 190)
    line(d, [(24, 48), (78, 48)], 4.6); poly(d, [(92, 48), (74, 38), (78, 48), (74, 58)])
    poly(d, [(30, 48), (16, 39), (24, 48), (16, 57)]); poly(d, [(40, 48), (27, 40), (34, 48), (27, 56)])
def i_loesen(d):
    bogen(d, 56, 46, 26, -90, 90, 10); line(d, [(56, 20), (32, 20)], 10); line(d, [(56, 72), (20, 72)], 10)
    poly(d, [(8, 20), (33, 3), (33, 37)])
def i_keil(d):
    for x, y in ((48, 16), (34, 40), (62, 40), (20, 64), (48, 64), (76, 64), (6 + 4, 86), (34, 86), (62, 86), (86, 86)): helm(d, x, y, 10.5)
def i_schildkroete(d):
    for j, (y, xs, w) in enumerate(((28, (36, 60), 23), (48, (24, 48, 72), 23), (70, (18, 38, 58, 78), 19))):
        for x in xs: scutum(d, x, y, w, 24)
    line(d, [(6, 88), (90, 88)], 5)
def i_schildwall(d):
    speer(d, (22, 40), (10, 12), 3.6); speer(d, (50, 36), (38, 8), 3.6); speer(d, (78, 40), (66, 12), 3.6)
    scutum(d, 22, 58, 30, 52); scutum(d, 74, 58, 30, 52); scutum(d, 48, 56, 32, 56)
def i_salve(d):
    speer(d, (8, 62), (64, 16), 4.6); speer(d, (16, 80), (76, 34), 4.6); speer(d, (34, 90), (84, 56), 4.6)
def i_sammeln(d):
    line(d, [(48, 14), (48, 92)], 6); kreis(d, 48, 9, 6.5); line(d, [(20, 22), (76, 22)], 5.5)
    poly(d, [(24, 26), (72, 26), (72, 66), (60, 58), (48, 66), (36, 58), (24, 66)]); poly(d, [(30, 31), (66, 31), (66, 54), (30, 54)], 150)
    schild(d, 48, 43, 10)
def i_anfeuern(d):               # Signalhorn (Tuba) mit Schallbögen
    line(d, [(10, 84), (52, 46)], 7.5); poly(d, [(46, 44), (52, 36), (50, 18), (78, 48), (60, 46), (55, 52)])
    line(d, [(50, 18), (78, 48)], 6.5); kreis(d, 10, 84, 6.5); kreis(d, 30, 66, 5.5)
    bogen(d, 62, 34, 20, -78, -8, 5); bogen(d, 62, 34, 32, -80, -6, 5)
def i_pause(d): rund(d, 22, 14, 41, 82, 6); rund(d, 55, 14, 74, 82, 6)
def i_weiter(d): poly(d, [(27, 12), (82, 48), (27, 84)])
def i_tempo(d):
    rund(d, 18, 6, 78, 17, 4); rund(d, 18, 79, 78, 90, 4)
    poly(d, [(25, 17), (71, 17), (68, 30), (53, 46), (53, 50), (68, 66), (71, 79), (25, 79), (28, 66), (43, 50), (43, 46), (28, 30)])
    poly(d, [(33, 27), (63, 27), (48, 44)], 140); poly(d, [(48, 58), (66, 75), (30, 75)], 140)
def i_rueckzug(d):
    line(d, [(24, 8), (24, 90)], 6.5); kreis(d, 24, 8, 6)
    poly(d, [(28, 14), (50, 20), (66, 14), (88, 20), (80, 34), (90, 50), (68, 44), (50, 52), (28, 46)])
def i_gefecht(d):                # Kartenrolle
    poly(d, [(16, 18), (38, 10), (60, 20), (80, 12), (80, 78), (60, 86), (38, 76), (16, 84)])
    line(d, [(38, 14), (38, 74)], 2.4, 110); line(d, [(60, 22), (60, 84)], 2.4, 110)
    line(d, [(23, 68), (34, 50), (47, 58), (55, 40)], 3.4, 60)
    line(d, [(62, 28), (73, 42)], 4.4, 60); line(d, [(73, 28), (62, 42)], 4.4, 60)

def relief(maske):
    """Maske (0 = leer, Grauwert = Höhe) -> geprägte Bronze mit Kante, Licht von oben links und Schlagschatten."""
    m = np.asarray(maske, float) / 255
    a = (np.asarray(maske) > 20).astype(np.uint8) * 255
    A = Image.fromarray(a)
    def weich(x, r): return np.asarray(Image.fromarray((x * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), float) / 255
    h = weich(m, 3) * .45 + weich(m, 8) * .4 + weich(a / 255, 15) * .35
    gy, gx = np.gradient(h * 34)
    n = np.dstack((-gx, -gy, np.ones_like(h))); n /= np.linalg.norm(n, axis=2, keepdims=True)
    L = np.array((-.55, -.72, .55)); L /= np.linalg.norm(L)
    lam = np.clip(n @ L, 0, 1); spec = np.clip(n @ ((L + (0, 0, 1)) / np.linalg.norm(L + (0, 0, 1))), 0, 1) ** 24
    rng = np.random.default_rng(7)
    korn = weich(rng.random(h.shape), 1.4) - .5
    t = np.clip(.12 + lam * .78 + (m - .7) * .28 + korn * .35, 0, 1)
    stufen = np.array([0, .35, .62, .85, 1.0])
    farben = np.array([(42, 28, 12), (98, 70, 32), (158, 118, 58), (210, 170, 96), (248, 222, 158)], float)
    rgb = np.dstack([np.interp(t, stufen, farben[:, c]) for c in range(3)])
    rgb += spec[..., None] * np.array((110, 92, 56)) * .7
    rand = np.asarray(A.filter(ImageFilter.MinFilter(9)), float) / 255
    rgb *= (.42 + .58 * weich(rand, 1.5))[..., None]
    bild = Image.fromarray(np.dstack((np.clip(rgb, 0, 255), np.asarray(A, float))).astype(np.uint8), 'RGBA')
    schatten = Image.new('RGBA', bild.size, (0, 0, 0, 0))
    schatten.paste((0, 0, 0, 170), (7, 10), A)
    schatten = schatten.filter(ImageFilter.GaussianBlur(7))
    return Image.alpha_composite(schatten, bild).resize((112, 112), Image.LANCZOS)

def main():
    wurzel = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    namen = [n[2:] for n in globals() if n.startswith('i_')]
    bilder = {}
    for n in namen:
        m = Image.new('L', (S, S), 0); globals()['i_' + n](ImageDraw.Draw(m)); bilder[n] = relief(m)
    # Marsch, Eilmarsch und Lauer sind die Symbole der Kampagnenleiste, verkleinert
    s = open(os.path.join(wurzel, 'imperium.html'), encoding='utf8').read()
    i = s.index('const LSYM=') + len('const LSYM=')
    lsym = json.loads(s[i:s.index('\n', i)].rstrip().rstrip(';'))
    for neu, alt in (('schritt', 'marsch'), ('laufen', 'gewalt'), ('lauer', 'lauer')):
        bilder[neu] = Image.open(io.BytesIO(base64.b64decode(lsym[alt].split(',', 1)[1]))).convert('RGBA').resize((112, 112), Image.LANCZOS)
    daten = {}
    for n, b in bilder.items():
        f = io.BytesIO(); b.save(f, 'WEBP', quality=82, method=6)
        daten[n] = 'data:image/webp;base64,' + base64.b64encode(f.getvalue()).decode()
    q = os.path.join(wurzel, 'proto', 'schlacht_spiel.html')
    roh = open(q, 'rb').read().decode('utf8')
    neu, k = re.subn(r'const SYMB=\{[^\n]*?\};', lambda _: 'const SYMB=' + json.dumps(daten, separators=(',', ':')) + ';', roh)
    if k != 1: raise SystemExit('Zeile „const SYMB={…};“ nicht genau einmal gefunden: %d' % k)
    open(q, 'wb').write(neu.encode('utf8'))
    bogenbild = Image.new('RGB', (8 * 130, (len(bilder) + 7) // 8 * 140), (21, 17, 11)); dr = ImageDraw.Draw(bogenbild)
    for k, (n, b) in enumerate(bilder.items()):
        x, y = k % 8 * 130, k // 8 * 140; bogenbild.paste(b, (x + 9, y + 5), b); dr.text((x + 10, y + 124), n, fill=(243, 234, 214))
    bogenbild.save('/tmp/schlacht_icons.png')
    print(len(daten), 'Symbole,', sum(map(len, daten.values())) // 1024, 'KB')

if __name__ == '__main__':
    main()
