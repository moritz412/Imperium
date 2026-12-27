# Baut img/veg_bb.json: neue Renderbilder (baeume.py) + übernommene Bilder der übrigen Klimazonen aus dem bisherigen Atlas.
# Aufruf: python3 atlas.py <renderordner> [alter_atlas.json] [ziel.json]
import sys, os, io, json, base64
from PIL import Image

WURZEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
ren = sys.argv[1]
alt = sys.argv[2] if len(sys.argv) > 2 else os.path.join(WURZEL, 'img', 'veg_bb.json')
ziel = sys.argv[3] if len(sys.argv) > 3 else os.path.join(WURZEL, 'img', 'veg_bb.json')
BEHALTEN = ['akazie', 'bambus', 'baobab', 'dschungelbaum', 'kiefer_ostasien', 'kirschbaum', 'kokospalme', 'saguaro', 'steppengras', 'schilf']
GROSS = os.environ.get('GROSS') == '1'   # v422: Bäume aus der Schlacht (baeume_schlacht.js), größerer Atlas
if GROSS:
    BEHALTEN = ['fels', 'baobab', 'kiefer_ostasien', 'kirschbaum', 'saguaro', 'steppengras', 'schilf']
AW, AH, RAND = (3072, 1696, 3) if GROSS else (2048, 1024, 3)

j = json.load(open(alt))
alt_im = Image.open(io.BytesIO(base64.b64decode(j['img'].split(',', 1)[1]))).convert('RGBA')
meta = json.load(open(os.path.join(ren, 'meta.json')))
teile = []   # (name, bild, zusatzwerte)
for n, m in meta.items():
    kante = (380 if n.startswith('hain') else 190) if GROSS else 248 if n.startswith('hain') else 160 if n.startswith('fels') else 132
    teile.append((n, Image.open(os.path.join(ren, n + '.png')).convert('RGBA').resize((kante, kante), Image.LANCZOS),
                  [1.0, round(m['anker'], 4), round(m['groesse'], 4)]))
for n, t in j['t'].items():
    if n.rsplit('_', 1)[0] not in BEHALTEN:
        continue
    box = (round(t[0] * alt_im.width), round((1 - t[3]) * alt_im.height), round(t[2] * alt_im.width), round((1 - t[1]) * alt_im.height))
    teile.append((n, alt_im.crop(box), t[4:]))

atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
t_neu = {}
x = y = zeile = 0
for n, im, extra in sorted(teile, key=lambda q: (-q[1].height, q[0])):
    w, h = im.size
    if x + w + 2 * RAND > AW:
        x, y, zeile = 0, y + zeile, 0
    if y + h + 2 * RAND > AH:
        raise SystemExit('Atlas voll bei ' + n)
    atlas.paste(im, (x + RAND, y + RAND))
    t_neu[n] = [round((x + RAND) / AW, 5), round(1 - (y + RAND + h) / AH, 5), round((x + RAND + w) / AW, 5), round(1 - (y + RAND) / AH, 5)] + extra
    x += w + 2 * RAND
    zeile = max(zeile, h + 2 * RAND)

# Farbe in durchsichtige Pixel ausdehnen, damit Mipmaps keine dunklen Ränder ziehen
import numpy as np
a = np.asarray(atlas).astype(np.float32)
rgb, al = a[..., :3], a[..., 3:] / 255.0
w = al.copy()
acc = rgb * al
fuell = rgb.copy()
leer = al[..., 0] < 0.02
for _ in range(10):
    acc = sum(np.roll(np.roll(acc, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 9
    w = sum(np.roll(np.roll(w, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1)) / 9
    neu = leer & (w[..., 0] > 1e-5)
    fuell[neu] = (acc / np.maximum(w, 1e-6))[neu]
    leer = leer & ~neu
a[..., :3] = fuell
atlas = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA')
b = io.BytesIO()
atlas.save(b, 'WEBP', quality=86, alpha_quality=90, method=6, exact=True)
json.dump({'img': 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode(), 't': t_neu}, open(ziel, 'w'), separators=(',', ':'))
print('Atlas', len(t_neu), 'Bilder,', os.path.getsize(ziel), 'Byte, belegt bis Zeile', y + zeile)
