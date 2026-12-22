"""Clip „bogen_reiter“ (22.12.): Reitsitz (Huefte, Beine) + Bogenschuss (Rumpf, Arme, Kopf). Nach bewegung.py aufrufen:
   python3 reiterbogen.py ../../proto/figuren/b2_r_bogen.json"""
import sys, json, base64, numpy as np
f = sys.argv[1]; d = json.load(open(f)); n = len(d['bones']); q = np.frombuffer(base64.b64decode(d['q']), '<i2').reshape(d['h'], n, 4); h = np.frombuffer(base64.b64decode(d['hip']), '<f4').reshape(d['h'], 3); cl = {c['n']: c for c in d['clips']}
if 'bogen_reiter' in cl: sys.exit('schon vorhanden')
b, r = cl['bogen'], cl['reiten']; i = np.arange(b['len']); Q = q[b['row'] + i].copy(); k = r['row'] + i % r['len']
bein = [j for j, x in enumerate(d['bones']) if any(s in x['n'] for s in ('Hips', 'HipJoint', 'Leg', 'Foot', 'Toe'))]
Q[:, bein] = q[k][:, bein]; H = h[k]
c = dict(b, n='bogen_reiter', row=d['h']); d['clips'].append(c); d['h'] += b['len']; d['q'] = base64.b64encode(np.r_[q, Q].tobytes()).decode(); d['hip'] = base64.b64encode(np.r_[h, H].tobytes()).decode()
json.dump(d, open(f, 'w'), separators=(',', ':')); print(c, len(bein))
