#!/usr/bin/env python3
"""Standbilder der Viertel (dev/tests/stadtviertel_bilder.js) als webp nach img/ legen und in OFF_MAN eintragen (samt Zivilfiguren des Besuchs).
Aufruf im Repo-Wurzelordner:  python3 dev/tools/stadtbilder.py <ordner mit bild_vr_*.jpg> [qualität]"""
import glob, io, os, re, sys
from PIL import Image
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
q = int(sys.argv[2]) if len(sys.argv) > 2 else 76
for f in sorted(glob.glob(os.path.join(sys.argv[1], 'bild_vr_*.jpg'))):
    n = os.path.basename(f)[5:-4] + '.webp'
    Image.open(f).convert('RGB').save(os.path.join(ROOT, 'img', n), 'WEBP', quality=q, method=6)
bilder = sorted(glob.glob(os.path.join(ROOT, 'img', 'vr_*.webp')))
neu = [('img/' + os.path.basename(f), os.path.getsize(f)) for f in bilder]
for f in sorted(glob.glob(os.path.join(ROOT, 'dev', 'proto', 'figuren', '*'))):
    b = os.path.basename(f)
    if b == 'b2_zivil.json' or re.match(r'f2_Z_.*\.(json|webp)$', b):
        neu.append(('proto/figuren/' + b, os.path.getsize(f)))
# OFF_MAN steht im Quelltext in einem Teil unter dev/src
ziel = [p for p in glob.glob(os.path.join(ROOT, 'dev', 'src', 'spiel', '*.js')) if 'const OFF_MAN=' in open(p, encoding='utf-8').read()][0]
s = open(ziel, encoding='utf-8').read()
m = re.search(r'const OFF_MAN=\[(.*?)\]\]', s, re.S)
paare = re.findall(r'\["([^"]+)", (\d+)', m.group(1) + ']')
namen = {p for p, _ in neu}
alle = [(p, int(g)) for p, g in paare if p not in namen and not p.startswith('img/vr_')] + neu
s = s[:m.start()] + 'const OFF_MAN=[' + ', '.join('["%s", %d]' % x for x in alle) + ']' + s[m.end():]
open(ziel, 'w', encoding='utf-8').write(s)
mb = sum(os.path.getsize(f) for f in bilder) / 1048576
print('%d Bilder, %.2f MB; OFF_MAN %d Einträge' % (len(bilder), mb, len(alle)))
