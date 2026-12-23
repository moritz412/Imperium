"""Siegklang (23.12., Spieltest: „saftiger“): Jubel aus vielen versetzten Rufen im Stereobild, tiefe Trommeln, Hoerner im Akkord, Hall. Aus vorhandenen Aufnahmen gemischt.
Aufruf in dev/:  python3 pc/siegklang.py   -> proto/ton/s_sieg_jubel_1/2.mp3 und snd-Datei sieg.mp3 fuer das Ergebnisfenster"""
import subprocess, numpy as np, os
SR = 44100; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../proto/ton/'); rng = np.random.default_rng(7); ALT = os.environ.get('JUBEL', D)
def lade(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, '<f4').copy()
def ton(a, r): x = np.arange(0, len(a) - 1, r); return np.interp(x, np.arange(len(a)), a)
def tief(a, f): A = np.fft.rfft(a); q = np.fft.rfftfreq(len(a), 1 / SR); return np.fft.irfft(A / np.sqrt(1 + (q / f) ** 4), len(a))
def hoch(a, f): A = np.fft.rfft(a); q = np.fft.rfftfreq(len(a), 1 / SR); return np.fft.irfft(A * (q / f) ** 2 / np.sqrt(1 + (q / f) ** 4), len(a))
def huelle(n, an, ab): t = np.arange(n) / SR; T = n / SR; return np.clip(t / an, 0, 1) * np.clip((T - t) / ab, 0, 1)
def trommel(g=1., f=52):
    t = np.arange(int(1.7 * SR)) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-t * 28))) / SR
    return g * (np.sin(ph) * np.exp(-t * 3.4) + .35 * np.sin(ph * 1.59) * np.exp(-t * 7) + .5 * tief(rng.normal(size=len(t)), 900) * np.exp(-t * 45))
def raum(x, T=2.4, w=.28):
    n = int(T * SR); t = np.arange(n) / SR; out = []
    for c in range(2):
        ir = tief(rng.normal(size=n), 3200) * np.exp(-t * 6.9 / T) * np.clip(t / .02, 0, 1); ir /= np.sqrt((ir ** 2).sum()); L = len(x) + n; out.append(np.fft.irfft(np.fft.rfft(x[:, c], L) * np.fft.rfft(ir, L), L))
    y = np.stack(out, 1); y[:len(x)] = y[:len(x)] * w + x; y[len(x):] *= w; return y
def mische(sek, rufe, hoerner, schlaege):
    N = int(sek * SR); M = np.zeros((N, 2))
    def drauf(a, t, g, p):
        i = int(t * SR); a = a[:max(0, N - i)]; M[i:i + len(a), 0] += a * g * np.cos((p + 1) * np.pi / 4); M[i:i + len(a), 1] += a * g * np.sin((p + 1) * np.pi / 4)
    for a, t, r, g, p, tp in rufe: b = ton(a, r); b = tief(b, tp) * huelle(len(b), .12, .9); drauf(b, t, g, p)
    for a, t, r, g, p in hoerner: b = tief(ton(a, r), 2600) * 1.; drauf(b * huelle(len(b), .03, .5), t, g, p)
    for t, g in schlaege: drauf(trommel(g), t, 1., 0)
    y = raum(M); y = np.stack([hoch(y[:, c], 28) for c in range(2)], 1); y *= np.clip((len(y) / SR - np.arange(len(y)) / SR) / 1.2, 0, 1)[:, None]
    y = np.tanh(y / (np.sqrt((y[:int(5 * SR)] ** 2).mean()) + 1e-9) * .22); return y * .92
def schreibe(y, f): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', f], input=y.astype('<f4').tobytes(), check=True)
J = [lade(ALT + f'/s_anfeuern_jubel_{k}.mp3') for k in (1, 2)] + [lade(D + f's_kriegsgeschrei_{k}.mp3') for k in (1, 2, 3, 4)]; HO = [lade(D + f's_horn_{k}.mp3') for k in (1, 2, 3, 4)]
norm = lambda a: a / (np.sqrt((a ** 2).mean()) + 1e-9) * .12
J = [norm(a) for a in J]; HO = [norm(a) for a in HO]
for k in (1, 2):
    rufe = [(J[rng.integers(len(J))], max(0, rng.normal(1.6 + 1.5 * (i % 3), .8)), rng.uniform(.74, 1.12), rng.uniform(.35, .8), rng.uniform(-.9, .9), rng.uniform(1800, 6500)) for i in range(26)] + [(J[i % 2], .15 + .1 * i, .9 + .06 * i, .9, (-.5, .5, 0)[i], 7000) for i in range(3)]
    h = [(HO[1], .1, .75, .9, -.3), (HO[1], .12, .5, .8, .3), (HO[2], 1.9, .75, .8, .35), (HO[2], 1.92, .5, .8, -.35), (HO[1], 4.0, .667, .9, 0), (HO[1], 4.03, .5, .8, .2)] if k == 1 else [(HO[2], .1, .667, .9, .3), (HO[1], .14, .5, .9, -.3), (HO[1], 2.4, .75, .9, .2), (HO[2], 2.44, .5, .8, -.2)]
    s = [(.05, 1.), (.95, .7), (1.9, 1.), (2.4, .55), (2.85, .7), (3.8, 1.), (4.3, .5), (4.75, .7), (5.7, .9)]
    schreibe(mische(7.5, rufe, h, s), D + f's_sieg_jubel_{k}.mp3')
rufe = [(J[rng.integers(len(J))], max(0, rng.normal(.9, .5)), rng.uniform(.75, 1.1), rng.uniform(.3, .6), rng.uniform(-.9, .9), 3500) for i in range(14)]
schreibe(mische(4.2, rufe, [(HO[1], .02, .75, 1., -.3), (HO[1], .04, .5, 1., .3), (HO[2], .9, .667, .9, 0)], [(.02, 1.1), (.9, .9), (1.35, .5)]), D + 's_sieg_kurz_1.mp3')
