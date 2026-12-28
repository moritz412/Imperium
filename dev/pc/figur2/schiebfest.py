"""Nachtrag 28.12.2026 zu fussfest.py: der Clip „schieben“ (Geschützbedienung) war nicht dabei, die Füße rutschten 20 cm je Schritt.
  python3 schiebfest.py ../../proto/figuren   (einmal; Kennzeichen `schieb` in b2_geschuetz.json)"""
import sys, json, base64, numpy as np
from angriffe import Fig
from fussfest import Gang
p = sys.argv[1] + '/b2_geschuetz.json'; x = json.load(open(p))
if x.get('schieb'): sys.exit('schon fest')
x['schieb'] = 1; F = Fig(x); F.frei = np.frombuffer(base64.b64decode(F.d['frei']), '<f4').copy() if F.d.get('frei') else None
c = next(c for c in F.d['clips'] if c['n'] == 'schieben'); g = Gang(F, c); v = c['speed']; a = g.rutsch(v); ab, fe = g.fest(v); g.schreibe(); print('Rutschen je Schritt %.1f → %.1f cm, Rumpf tiefer %.1f cm, fehlt %.1f cm' % (a, g.rutsch(v), 100 * ab, 100 * fe))
if F.frei is not None: F.d['frei'] = base64.b64encode(F.frei.astype('<f4').tobytes()).decode()
for q in F.d['clips']:
    if q.get('loop') is False: del q['loop']
F.sichere(p)
