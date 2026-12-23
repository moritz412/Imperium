"""Haine schliessen (23.12.): Loecher in den Waldbildern von img/veg_bb.json mit dunklerem Laub derselben Aufnahme fuellen, etwas heller. Einmaliger Lauf:  python3 hain_dicht.py <veg_bb.json>"""
import sys, json, base64, io, numpy as np
from PIL import Image
import scipy.ndimage as ndi
f = sys.argv[1]; d = json.load(open(f)); im = Image.open(io.BytesIO(base64.b64decode(d['img'].split(',')[-1]))).convert('RGBA'); W, H = im.size
if d.get('dicht'): sys.exit('schon gefuellt')
for k, v in d['t'].items():
    if not k.startswith('hain'): continue
    x0, x1 = round(v[0] * W), round(v[2] * W); y0, y1 = round((1 - v[3]) * H), round((1 - v[1]) * H); q = im.crop((x0, y0, x1, y1)); A = q.split()[3].point(lambda a: 255 if a > 90 else 0)
    a0 = np.pad(np.asarray(A) > 0, 24); yy, xx = np.mgrid[-9:10, -9:10]; disc = xx * xx + yy * yy <= 81
    m = ndi.binary_fill_holes(ndi.binary_closing(a0, disc)); m = ndi.binary_erosion(m, iterations=2) | a0; m = m[24:-24, 24:-24]; m = Image.fromarray((ndi.gaussian_filter(m.astype('f4'), .8) * 255).astype('u1'))
    base = Image.new('RGBA', q.size, (0, 0, 0, 0))
    for dx, dy in ((0, 14), (13, 5), (-13, 5), (8, -11), (-8, -11), (20, -4), (-20, -4), (0, -20), (0, 26)):
        s = Image.new('RGBA', q.size, (0, 0, 0, 0)); s.paste(q, (dx, dy)); base = Image.alpha_composite(s, base)
    b = np.asarray(base).astype('f4'); ok = b[..., 3:] > 90; mit = (b[..., :3] * ok).sum((0, 1)) / max(1, ok.sum()); b[..., :3] = np.where(ok, b[..., :3], mit) * .72; b[..., 3] = np.asarray(m)
    o = Image.alpha_composite(Image.fromarray(b.clip(0, 255).astype('u1')), q); a = np.asarray(o).astype('f4'); a[..., :3] = (a[..., :3] * [1.14, 1.12, 1.08] + [5, 6, 3]); im.paste(Image.fromarray(a.clip(0, 255).astype('u1')), (x0, y0))
B = io.BytesIO(); im.save(B, 'WEBP', quality=88, method=6); d['img'] = 'data:image/webp;base64,' + base64.b64encode(B.getvalue()).decode(); d['dicht'] = 1; json.dump(d, open(f, 'w'), separators=(',', ':'))
im.crop((0, 0, W, H // 2)).save('/tmp/lb/veg2.png')
