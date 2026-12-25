"""Letzter Lauf über alle b2_*.json (25.12.2026): Gangarten werden echte, nahtlose Schrittzyklen, alles leicht geglättet, Kampfhaltung lebt.
Befund: „gehen“ war nur 23 von 34 Bildern eines Doppelschritts lang – das rechte Bein sprang bei jedem Durchlauf um 50–60 Grad (Stop-Motion-Eindruck).
Der fehlende Teil kommt aus dem gespiegelten anderen Bein, um einen halben Zyklus versetzt. Drehungen in q sind weltbezogen (Abweichung von der Ruhelage).
Aufruf: python3 glatt.py ../../proto/figuren   (nur einmal je Datei; Kennzeichen 'glatt')"""
import sys, json, glob, base64, numpy as np
O = sys.argv[1]; TAU = 2 * np.pi
norm = lambda q: q / np.maximum(np.linalg.norm(q, axis=-1, keepdims=True), 1e-9)
def mul(a, b):
    ax, ay, az, aw = np.moveaxis(np.asarray(a), -1, 0); bx, by, bz, bw = np.moveaxis(np.asarray(b), -1, 0)
    return np.stack([aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz], -1)
konj = lambda q: q * np.array([-1, -1, -1, 1.])
def gleich(q):   # Vorzeichen entlang der Zeit angleichen
    q = q.copy()
    for t in range(1, len(q)): s = (q[t] * q[t-1]).sum(-1) < 0; q[t][s] *= -1
    return q
def pot(q, s):   # q^s
    q = np.where(q[..., 3:] < 0, -q, q); a = np.arccos(np.clip(q[..., 3], -1, 1)); si = np.sin(a); k = np.where(si > 1e-6, np.sin(a * s) / np.maximum(si, 1e-9), s); return norm(np.concatenate([q[..., :3] * k[..., None], np.cos(a * s)[..., None]], -1))
def achse(ax, w): w = np.asarray(w); r = np.zeros(w.shape + (4,)); r[..., ax] = np.sin(w / 2); r[..., 3] = np.cos(w / 2); return r
def filt(x, sig, kreis):   # Gauss entlang der Zeit
    r = int(np.ceil(sig * 3)); k = np.exp(-.5 * (np.arange(-r, r + 1) / sig) ** 2); k /= k.sum()
    y = np.concatenate([x[-r:], x, x[:r]]) if kreis else np.concatenate([np.repeat(x[:1], r, 0), x, np.repeat(x[-1:], r, 0)])
    return sum(k[i] * y[i:i + len(x)] for i in range(2 * r + 1))
def glaetten(q, h, sig, kreis):
    if kreis: q = q.copy(); q = gleich(np.concatenate([q[-4:], q]))[4:]; e = (q[0] * q[-1]).sum(-1) < 0
    q = gleich(q)
    if kreis:   # Naht: Vorzeichen am Übergang
        r = 6; ext = gleich(np.concatenate([q[-r:], q, q[:r]])); g = filt(ext, sig, False)[r:-r]
    else: g = filt(q, sig, False); g[0] = q[0]; g[-1] = q[-1]
    return norm(g), filt(h, sig, kreis)
def fourier(x, t, T, K):   # kleinste Quadrate mit K Oberwellen, periodisch über T; x beliebige Werte je Zeile
    b = lambda u: np.stack([np.ones_like(u)] + [f(TAU * k * u / T) for k in range(1, K + 1) for f in (np.cos, np.sin)], 1)
    A = b(t); n = A.shape[1]; R = np.eye(n) * 1e-2; R[0, 0] = 0; c = np.linalg.solve(A.T @ A + R, A.T @ x.reshape(len(x), -1)); return (b(np.arange(T, dtype=float)) @ c).reshape((T,) + x.shape[1:])

for f in sorted(glob.glob(O + '/b2_*.json')):
    d = json.load(open(f))
    if d.get('glatt') or len(d['bones']) != 31: continue
    nb = 31; N = [b['n'] for b in d['bones']]; I = {n: i for i, n in enumerate(N)}; par = [b['p'] for b in d['bones']]; J = np.array(d['j'], float)
    Q = norm(np.frombuffer(base64.b64decode(d['q']), '<i2').reshape(-1, nb, 4) / 32767.); H = np.frombuffer(base64.b64decode(d['hip']), '<f4').reshape(-1, 3).astype(float)
    SP = np.array([I[('Right' + n[4:]) if n.startswith('Left') else ('Left' + n[5:]) if n.startswith('Right') else {'LHipJoint': 'RHipJoint', 'RHipJoint': 'LHipJoint', 'LThumb': 'RThumb', 'RThumb': 'LThumb'}.get(n, n)] for n in N])
    BEIN = [I[n] for n in ('LHipJoint', 'LeftUpLeg', 'LeftLeg', 'LeftFoot', 'LeftToeBase', 'RHipJoint', 'RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase')]
    unter = {}
    for i in range(nb):
        k = i
        while k >= 0: unter.setdefault(k, []).append(i); k = par[k]
    C = {c['n']: dict(c) for c in d['clips']}; D = {n: (Q[c['row']:c['row'] + c['len']], H[c['row']:c['row'] + c['len']]) for n, c in C.items()}
    spiegel = lambda q: q[:, SP] * np.array([1, -1, -1, 1.])
    def zyklus(q, h, halb=17):   # Bruchstück (23 Bilder) -> voller Doppelschritt (34 Bilder)
        n = len(q); T = 2 * halb; q = gleich(q); m = spiegel(q); mh = h * np.array([-1, 1, 1.]); aus = np.zeros((T, nb, 4)); hs = np.zeros((T, 3)); mitte = h.mean(0)
        sym = set(BEIN) | {I['Hips']}
        for t in range(T):
            K = []   # (Quelle, Bild, Gewicht)
            for u in (t, t + T):
                if u < n: K.append((q, h, u, min(u + 1, n - u)))
                if 0 <= u - halb < n: K.append((m, mh, u - halb, min(u - halb + 1, n - u + halb)))
            w = np.array([k[3] for k in K], float); ref = K[int(w.argmax())][0][K[int(w.argmax())][2]]
            a = sum(wi * np.where(((k[0][k[2]] * ref).sum(-1, keepdims=True) < 0), -1, 1) * k[0][k[2]] for wi, k in zip(w, K)); aus[t] = norm(a); hs[t] = sum(wi * k[1][k[2]] for wi, k in zip(w, K)) / w.sum()
        oben = [i for i in range(nb) if i not in sym]; g = norm(fourier(q[:, oben], np.arange(n, dtype=float), T, 1)); aus[:, oben] = g   # Rumpf und Waffenarme: ruhiges Mitschwingen
        hs[:, 2] = hs[:, 2]; return glaetten(aus, hs, 1.0, True)
    def naht(q, h):   # fast geschlossene Schleife: Restfehler über den ganzen Zyklus verteilen
        q = gleich(q); L = len(q); v = mul(q[-1], konj(q[-2])); ziel = norm(mul(pot(v, .8), q[-1])); err = mul(q[0], konj(ziel)); eh = h[0] - (h[-1] + (h[-1] - h[-2]) * .8); s = (np.arange(L) / L - .5)
        return norm(np.stack([mul(pot(err, x), q[t]) for t, x in enumerate(s)])), np.stack([h[t] + eh * x for t, x in enumerate(s)])
    def dreh(q, i, ax, w):   # Knochen i samt Nachfolgern um Weltachse, w je Bild (Bogenmass)
        r = achse(ax, w)[:, None]; q = q.copy(); q[:, unter[i]] = norm(mul(r, q[:, unter[i]])); return q
    def fuss(q, h):   # Schrittgeschwindigkeit: mittlere Rückwärtsbewegung des tieferen Knöchels
        def rot(Q_, v): x, y, z, w = np.moveaxis(Q_, -1, 0); u = np.stack([x, y, z], -1); return v + 2 * np.cross(u, np.cross(u, v) + w[..., None] * v)
        X = np.zeros((len(q), nb, 3)); X[:, 0] = h
        for i in range(1, nb): X[:, i] = X[:, par[i]] + rot(q[:, par[i]], np.broadcast_to(J[i] - J[par[i]], (len(q), 3)))
        a = X[:, [I['LeftToeBase'], I['RightToeBase']]]; hoch = 2 if np.ptp(J[:, 2]) > np.ptp(J[:, 1]) else 1; vor = 3 - hoch; v = np.roll(a, -1, 0) - a; tief = a[:, :, hoch].argmin(1); s = np.array([v[t, tief[t], vor] for t in range(len(q) - 1)]); b = a[:, :, hoch].min(1)[:-1]; return abs(np.median(s[b < b.min() + .025])) * 30
    alt = {n: fuss(*D[n]) for n in ('gehen', 'laufen')}
    for n in list(D):
        q, h = D[n]
        if n in ('gehen', 'gehen_sarissa', 'schieben') or n.startswith('testudo_') and len(q) == 23: D[n] = zyklus(q, h)
        elif n in ('laufen', 'fliehen', 'fliehen2'): D[n] = glaetten(*naht(q, h), 1.0, True)
        elif C[n].get('loop'): D[n] = glaetten(q, h, .8, True) if len(q) > 12 else (q, h)
        elif len(q) > 6: D[n] = glaetten(q, h, .75, False)
    # Zweite Gangarten: eigener Takt und eigene Haltung statt der zerrissenen Aufnahmen
    T = len(D['gehen'][0]); ph = TAU * np.arange(T) / T; q, h = D['gehen']; q = dreh(q, I['LowerBack'], 0, .05 + .02 * np.sin(2 * ph)); q = dreh(q, I['LowerBack'], 2, .05 * np.sin(ph)); q = dreh(q, I['Neck'], 0, -.04 + 0 * ph); D['gehen_b'] = (np.roll(q, 9, 0), np.roll(h, 9, 0))
    T = len(D['laufen'][0]); ph = TAU * np.arange(T) / T; q, h = D['laufen']; q = dreh(q, I['LowerBack'], 0, .10 + .03 * np.sin(2 * ph)); q = dreh(q, I['Neck'], 0, -.09 + 0 * ph); q = dreh(q, I['LowerBack'], 1, .05 * np.sin(ph)); D['laufen_b'] = (np.roll(q, 7, 0), np.roll(h, 7, 0))
    if 'hinken' in D:   # rechtes Bein steif, Oberkörper fällt beim Auftreten ein
        q, h = D['gehen']; T = len(q); ph = TAU * np.arange(T) / T; q = q.copy(); m = norm(gleich(q)[:, BEIN[5:]].mean(0, keepdims=True)); r = gleich(q)[:, BEIN[5:]]; q[:, BEIN[5:]] = norm(mul(pot(mul(r, konj(np.broadcast_to(m, r.shape))), .55), np.broadcast_to(m, r.shape))); q = dreh(q, I['LowerBack'], 0, .20 + .07 * np.sin(ph)); q = dreh(q, I['LowerBack'], 2 if np.ptp(J[:, 2]) < np.ptp(J[:, 1]) else 1, .10 * np.sin(ph)); D['hinken'] = (q, h - np.array([0, 0, 0]) )
    # Kampfhaltung und Drängen: atmen, Gewicht verlagern, Schild und Waffe tasten
    def leben(n, L, k):
        if n not in D: return
        q0, h0 = D[n]; q = np.repeat(norm(gleich(q0).mean(0, keepdims=True)), L, 0); h = np.repeat(h0.mean(0, keepdims=True), L, 0); p = TAU * np.arange(L) / L; hoch = 2 if np.ptp(J[:, 2]) > np.ptp(J[:, 1]) else 1
        q = dreh(q, I['LowerBack'], 0, k * (.045 * np.sin(2 * p) + .03 * np.sin(3 * p + 1))); q = dreh(q, I['LowerBack'], hoch, k * (.075 * np.sin(p) + .035 * np.sin(2 * p + 2))); q = dreh(q, I['Spine1'], 0, k * .03 * np.sin(4 * p)); q = dreh(q, I['Neck'], hoch, k * (-.07 * np.sin(p) + .07 * np.sin(p + 2.2)))
        q = dreh(q, I['RightArm'], 0, k * (.09 * np.sin(2 * p + .7) + .05 * np.sin(3 * p))); q = dreh(q, I['RightForeArm'], 0, k * .08 * np.sin(3 * p + 1.4)); q = dreh(q, I['LeftArm'], 0, k * (.05 * np.sin(2 * p + 2.4))); D[n] = (q, h); C[n]['len'] = L
    leben('kampf_bereit', 90, 1.); leben('draengen', 48, .8)
    row = 0; qs = []; hs = []; cl = []
    for c in d['clips']:
        q, h = D[c['n']]; c = dict(C[c['n']]); c['row'] = row; c['len'] = len(q); row += len(q); qs.append(gleich(norm(q))); hs.append(h)
        for g, b in (('gehen', ('gehen', 'gehen_b', 'gehen_sarissa', 'hinken')), ('laufen', ('laufen', 'laufen_b'))):
            if c.get('speed') and c['n'] in b: pass
        if c['n'] in ('gehen', 'gehen_b', 'gehen_sarissa', 'laufen', 'laufen_b'): c['speed'] = round(float(fuss(q, h)), 2)   # gemessen: Füße rutschen nicht
        cl.append(c)
    neu = {n: fuss(*D[n]) for n in alt}; print(f.split('b2_')[1], d['h'], '->', row, {n: (round(alt[n], 2), round(neu[n], 2), C[n].get('speed')) for n in alt})
    d.update(h=row, clips=cl, glatt=1, q=base64.b64encode(np.clip(np.round(np.concatenate(qs) * 32767), -32767, 32767).astype('<i2').tobytes()).decode(), hip=base64.b64encode(np.concatenate(hs).astype('<f4').tobytes()).decode()); json.dump(d, open(f, 'w'), separators=(',', ':'))
