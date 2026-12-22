"""Fallbewegungen auf den Boden setzen (22.12.): tiefster Gelenkpunkt je Bild knapp über dem Boden. Zuletzt aufrufen: python3 boden.py ../../proto/figuren  (mehrfach unschädlich)"""
import sys, json, glob, os, numpy as np
from angriffe import Fig
for p in sorted(glob.glob(sys.argv[1] + '/b2_*.json')):
    art = os.path.basename(p)[3:-5]
    if art in ('pferd', 'elefant'): continue
    F = Fig(json.load(open(p))); aus = []
    if not F.d.get('boden'):   # In die Knie: kippt in der zweiten Haelfte in die Bauchlage (endete vorher kniend)
        from scipy.spatial.transform import Rotation as Ro
        a, b = F.cl['sterben_knie'], F.cl['sterben_vorn']; e = b['row'] + b['len'] - 1; B = Ro.from_quat(F.q[e]); n = a['len']
        for i in range(n // 2 - 4, n):
            f = a['row'] + i; t = min(1, (i - (n // 2 - 4)) / (n * .42)); t = t * t; A = Ro.from_quat(F.q[f]); F.q[f] = (A * Ro.from_rotvec((A.inv() * B).as_rotvec() * t)).as_quat()
        F.d['boden'] = 1
    for n, c in F.cl.items():
        if not n.startswith('sterben'): continue
        dz = []
        for i in range(c['len']):
            f = c['row'] + i; G, h = F.mats(f); X = F.welt(G, h); auf = np.clip((X[F.ix['Head'], 2] - X[:, 2].min() - .35) / 1.0, 0, 1)   # 1 = steht, 0 = liegt
            dz.append(X[:, 2].min() - (.03 * auf + .085 * (1 - auf)))
        dz = np.array(dz); k = np.ones(5) / 5; g = np.convolve(np.pad(dz, 2, 'edge'), k, 'valid'); F.hip[c['row']:c['row'] + c['len'], 2] -= g; aus.append((n, round(float(dz[-1]), 2), round(float(F.hip[c['row'] + c['len'] - 1, 2]), 2)))
    F.sichere(p); print(art, aus)
