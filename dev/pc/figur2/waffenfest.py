"""Waffen in den vereinfachten Stufen (29.12.2026): Beim Vereinfachen bekamen Ecken der Muskete die Gewichte der nahen Hand und umgekehrt.
Beim Gehen wurde die Muskete dadurch zu einem großen dunklen Dreieck verzogen. Jedes zusammenhängende Teil gehört nun ganz zur Waffe oder gar nicht.
Nach bau.py aufrufen, beliebig oft wiederholbar:  python3 waffenfest.py ../../proto/figuren [kit…]"""
import sys, json, glob, os, base64, numpy as np
from scipy.spatial import cKDTree
from unterkleid import teile
O = sys.argv[1]; K = sys.argv[2:] or sorted(os.path.basename(f)[3:-5] for f in glob.glob(O + '/f2_*.json')); B = {}
for k in K:
    p = f'{O}/f2_{k}.json'; d = json.load(open(p)); a = d['clips']
    if a not in B: B[a] = [b['n'] for b in json.load(open(f'{O}/b2_{a}.json'))['bones']] if os.path.exists(f'{O}/b2_{a}.json') else []
    zi = [i for i, n in enumerate(B[a]) if n in ('Waffe', 'Sehne', 'Pfeil')]
    if not zi: continue
    n_ = 0
    for s in d['stufen'][1:]:
        b = lambda q, t: np.frombuffer(base64.b64decode(s[q]), t).copy(); n = s['n']
        v = b('pos', '<u2').reshape(n, 3) / 65535 * np.array(s['sp']) + np.array(s['lo']); idx = b('idx', '<u2').reshape(-1, 3).astype(int); si = b('si', 'u1').reshape(n, 4); sw = b('sw', 'u1').reshape(n, 4); l = teile(v, idx)
        w = (np.isin(si, zi) * sw.astype(int)).sum(1)
        for c in np.unique(l):
            m = np.flatnonzero(l == c); x = w[m]; ja = (x > 127).mean() >= .5; gut = m[x > 250] if ja else m[x == 0]; schlecht = m[x <= 250] if ja else m[x > 0]      # auch halb vermischte Ecken
            if not len(schlecht) or not len(gut): continue
            j = gut[cKDTree(v[gut]).query(v[schlecht])[1]]; si[schlecht] = si[j]; sw[schlecht] = sw[j]; n_ += len(schlecht)
        e = lambda q: base64.b64encode(q.tobytes()).decode(); s['si'], s['sw'] = e(si), e(sw)
    if n_: json.dump(d, open(p, 'w'), separators=(',', ':')); print(k, n_)
