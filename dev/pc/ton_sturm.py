"""Geraeusche fuer Sturm und Schlacht, rechnerisch erzeugt (22.12.2026): python3 ton_sturm.py <ausgabeordner>
Modalsynthese (gedaempfte Eigentoene), gefiltertes Rauschen, Truemmer als viele kleine Stoesse. Kein PC/GPU noetig. Nicht angehoert, nur gemessen."""
import sys, os, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR = 44100; AUS = sys.argv[1]; R = np.random.default_rng(7)
def band(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'highpass', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'lowpass', fs=SR, output='sos'), x)
    return x
n_ = lambda s: int(s * SR); T = lambda s: np.arange(n_(s)) / SR; rau = lambda s: R.standard_normal(n_(s))
def moden(s, F, D, A, stoss=.0015):
    t = T(s); y = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * f * t + R.uniform(0, .6)) for f, d, a in zip(F, D, A)); return y * (1 - np.exp(-t / stoss))
def setz(y, x, t, g=1.):
    i = n_(t); m = min(len(x), len(y) - i)
    if m > 0: y[i:i + m] += x[:m] * g
def raum(y, s=.9, g=.22, hi=3200):   # kurzer Nachhall im Freien vor einer Mauer
    ir = rau(s) * np.exp(-T(s) / (s * .22)); ir = band(ir, 120, hi); ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(y, ir)[:len(y)]; return y + g * w
def stein(gr=1.):   # ein Brocken schlaegt auf: kurzer, dumpfer Klack mit unharmonischen Toenen
    f = R.uniform(500, 1900) / gr; s = .05 + .09 * gr; k = moden(s, f * np.array([1, 1.53, 2.31, 3.2]), s * np.array([.22, .15, .1, .07]), [1, .7, .5, .3], .0004); return k + band(rau(s), 300 / gr, 5200 / gr) * np.exp(-T(s) / (s * .13)) * .9
def geroell(y, t0, t1, n, laut=1., gross=2.5, steil=2.2):
    for _ in range(n):
        u = R.uniform() ** steil; g = R.uniform(.35, gross); setz(y, stein(g), t0 + (t1 - t0) * u, laut * R.uniform(.12, 1) * g ** .5 * (1 - .75 * u))
def grollen(s, hi, an, ab): t = T(s); x = band(np.cumsum(rau(s)) * .02, 28, hi, 3); return x / np.abs(x).max() * np.minimum(1, t / an) * np.exp(-np.maximum(0, t - an) / ab)
def holzknack(): s = R.uniform(.03, .10); f = R.uniform(260, 900); return moden(s, f * np.array([1, 2.1, 3.4]), s * np.array([.25, .15, .1]), [1, .6, .4], .0003) + band(rau(s), 700, 6500) * np.exp(-T(s) / (s * .16)) * .8
def ramme(v):
    y = np.zeros(n_(1.7)); f = [46, 50, 43][v]; setz(y, moden(1.6, f * np.array([1, 1.72, 2.61, 4.1, 6.3, 9.2]), [.2, .17, .14, .10, .07, .045], [1, .8, .62, .5, .34, .22]), .01, 1); setz(y, band(rau(.25), 60, 1500) * np.exp(-T(.25) / .035), .01, .8)
    for k in range(5): setz(y, holzknack(), .02 + R.uniform(0, .22), .22)
    for k in range(7): setz(y, moden(.35, R.uniform(1500, 2600) * np.array([1, 1.51, 2.4]), [.09, .06, .04], [1, .6, .5], .0004), .03 + .035 * k + R.uniform(0, .02), .07 * (1 - k / 8))   # Beschlaege klirren nach
    return raum(y, .9, .28)
def mauer_treffer(v):
    y = np.zeros(n_(2.3)); setz(y, moden(.5, np.array([72, 118, 187, 305, 640]) * [1, .92, 1.08][v], [.11, .09, .06, .04, .02], [1, .8, .7, .5, .4], .0006), .005); setz(y, band(rau(.3), 150, 5000) * np.exp(-T(.3) / .03), .005, 1.1); geroell(y, .06, 1.9, 42, .34, 1.6); return raum(y, 1., .3)
def mauer_sturz(v):
    y = np.zeros(n_(6)); g = grollen(6, 210, .55, 1.5); y[:len(g)] += g * 1.0; y += band(rau(6), 180, 2400) * np.minimum(1, T(6) / .5) * np.exp(-np.maximum(0, T(6) - .6) / .95) * .16
    for k in range(9): setz(y, mauer_treffer(k % 3), .12 + k * .17 + R.uniform(0, .1), .5 * (1 - k / 14))
    geroell(y, .3, 5.2, 260, .30, 3.2, 1.7); return raum(y, 1.6, .35, 2200)
def tor_bruch():
    y = np.zeros(n_(3.6)); setz(y, ramme(0), 0, .9)
    for k in range(70): setz(y, holzknack(), .05 + .95 * R.uniform() ** 1.4, R.uniform(.2, .8))
    s = 1.0; kn = moden(s, np.array([140, 233, 391, 702]), [.3, .2, .14, .1], [1, .7, .6, .4]) * (1 + .6 * np.sin(2 * np.pi * 23 * T(s))); setz(y, kn, .35, .3); setz(y, ramme(2), 1.15, .75); setz(y, ramme(1), 1.42, .4)
    for k in range(24): setz(y, holzknack(), 1.2 + 1.5 * R.uniform() ** 1.6, R.uniform(.1, .4))
    return raum(y, 1.1, .3)
def leiter(v):
    y = np.zeros(n_(1.5))
    for k, (t, g) in enumerate([(.02, 1), (.11, .6), (.26, .45), (.47, .25), (.62, .16)]): setz(y, moden(.4, np.array([182, 377, 610, 1040, 1690]) * [1, 1.12][v] * R.uniform(.96, 1.05), [.07, .05, .035, .022, .012], [1, .9, .7, .5, .35], .0005), t, g); setz(y, stein(.8), t, g * .3)
    return raum(y, .7, .22)
def katapult(v):
    y = np.zeros(n_(1.5)); setz(y, moden(.5, np.array([88, 151, 266, 470, 890]) * [1, 1.1][v], [.12, .09, .06, .035, .02], [1, .9, .7, .5, .3], .0008), .01); setz(y, moden(.6, np.array([61, 122, 185, 246]) * 1.9, [.16, .1, .07, .05], [.7, .5, .3, .2]) * (1 + .8 * np.sin(2 * np.pi * 31 * T(.6)) * np.exp(-T(.6) / .1)), .015, .6)
    s = .9; w = band(rau(s), 350, 2600) * np.exp(-((T(s) - .14) / .12) ** 2); setz(y, w, .02, .34)
    for k in range(4): setz(y, holzknack(), .05 + .07 * k, .2)
    return raum(y, .7, .18)
def schleife(x, uebl):   # nahtlos: Ende in den Anfang blenden
    m = n_(uebl); a = np.sqrt(np.linspace(0, 1, m)); y = x[:-m].copy(); y[:m] = x[:m] * a + x[-m:] * a[::-1]; return y
def feuer():
    s = 11; t = T(s); x = band(rau(s), 40, 420) * (1 + .35 * np.interp(t, np.linspace(0, s, 60), R.standard_normal(60))); x = x / np.abs(x).max() * .5; x += band(rau(s), 900, 5000) * .02 * (1 + .5 * np.interp(t, np.linspace(0, s, 90), R.standard_normal(90)))
    for k in range(330): d = R.uniform(.004, .022); c = band(rau(d + .01), 900, 9000, 1) * np.exp(-T(d + .01) / (d * .3)); setz(x, c, R.uniform(0, s - .05), .03 + .30 * R.uniform() ** 4)
    for k in range(26): setz(x, holzknack(), R.uniform(0, s - .2), .05 + .28 * R.uniform() ** 2)
    return schleife(x, 1.)
def glocke(f0, s, teil, dau, amp, schweb):   # Glocke: Unterton, Prim, Terz, Quint, Oktave ... je Teilton leicht verstimmtes Paar (Schwebung)
    t = T(s); y = sum(a * np.exp(-t / d) * (np.sin(2 * np.pi * f0 * p * t) + .6 * np.sin(2 * np.pi * (f0 * p + schweb * p ** .5) * t)) for p, d, a in zip(teil, dau, amp)); y *= 1 - np.exp(-t / .0012); setz(y, band(rau(.05), 1500, 7000) * np.exp(-T(.05) / .008), 0, .5); return y
def sturmglocke():
    y = np.zeros(n_(9)); g = lambda: glocke(236, 5, [.5, 1, 1.19, 1.5, 2, 2.51, 2.66, 3.01, 4.02, 5.4], [3.2, 2., 1.5, 1., 1.1, .6, .5, .5, .3, .15], [.55, .7, .6, .35, .8, .3, .25, .3, .2, .12], .55); e = g()
    for k in range(9): setz(y, e, k * .86 + (.05 if k % 2 else 0), .55 if k % 2 else .7)
    return raum(y * np.minimum(1, (9 - T(9)) / 1.2), 1.6, .3, 4500)
def tempelglocke(): y = np.zeros(n_(9)); e = glocke(96, 8.4, [1, 1.62, 2.23, 2.71, 3.42, 4.4, 5.6], [3.6, 2.4, 1.7, 1.2, .8, .5, .3], [1, .75, .6, .5, .35, .25, .15], .5); setz(y, e, .02); setz(y, e, 4.4, .8); return raum(y * np.minimum(1, (9 - T(9)) / 1.5), 1.6, .3, 3000)
def fell(f, d, a=1.): t = T(.9); ph = 2 * np.pi * (f * t + f * .045 * (1 - np.exp(-t / .03)) * .6); return a * (np.sin(ph) * np.exp(-t / d) + .5 * np.sin(1.593 * ph) * np.exp(-t / (d * .55)) + .33 * np.sin(2.135 * ph) * np.exp(-t / (d * .4))) + a * .25 * band(rau(.9), 300, 3000) * np.exp(-t / .012)
def ruehrtrommel(a=1.): t = T(.3); return a * (.55 * fell(168, .07)[:len(t)] + .55 * band(rau(.3), 1300, 7200) * np.exp(-t / .055))
def trommel_marsch():   # Ruehrtrommeln einer Kompanie, 4 Takte zu 100 Schlaegen
    b = .6; s = 16 * b; y = np.zeros(n_(s + 1)); M = ['x...x...x.xxx...', 'x...x...xxxxx...', 'x..xx..xx.xxx...', 'x.xxx.xxxxxxr...']
    for tk, z in enumerate(M):
        for k, c in enumerate(z):
            if c == '.': continue
            for tr in range(4): setz(y, ruehrtrommel(), max(0, (tk * 4 + k / 4) * b + R.normal(0, .007) + .008), (.9 if k % 4 == 0 else .5) * R.uniform(.7, 1.) / 2)
            if c == 'r':
                for q in range(12): setz(y, ruehrtrommel(), (tk * 4 + (k + q / 6) / 4) * b, .28)
    y = raum(y, .8, .25); y[:n_(1)] += y[n_(s):n_(s) + n_(1)]; return y[:n_(s)]
def trommel_krieg():   # grosse Felltrommeln, langsamer Schlag
    b = .68; s = 14 * b; y = np.zeros(n_(s + 1.2))
    for k in range(14):
        for tr in range(3): setz(y, fell(R.uniform(66, 74), .26), max(0, k * b + R.normal(0, .010) + .012), (1 if k % 2 == 0 else .55) / 2)
        if k % 4 == 3:
            for q in (1 / 3, 2 / 3): setz(y, fell(118, .14), (k + q) * b, .4)
    y = raum(y, 1.1, .3, 1800); m = n_(1.2); y[:m] += y[n_(s):n_(s) + m]; return y[:n_(s)]
def donner(v):
    s = 6.5; y = grollen(s, [150, 110][v], [.12, .9][v], 1.7)
    for k in range(9): t0 = R.uniform(0, 3.2); setz(y, grollen(s - t0, R.uniform(90, 260), .15, .7), t0, R.uniform(.2, .6))
    if v == 0: setz(y, band(rau(.8), 200, 2600) * np.exp(-T(.8) / .12), .02, .25)
    return y * np.minimum(1, (s - T(s)) / 1.5)
W = dict(ramme=[lambda: ramme(0), lambda: ramme(1), lambda: ramme(2)], mauer_treffer=[lambda k=k: mauer_treffer(k) for k in range(3)], mauer_sturz=[lambda: mauer_sturz(0), lambda: mauer_sturz(1)], tor_bruch=[tor_bruch], leiter=[lambda: leiter(0), lambda: leiter(1)], katapult=[lambda: katapult(0), lambda: katapult(1)], feuer=[feuer], glocke=[sturmglocke], gong=[tempelglocke], trommel_marsch=[trommel_marsch], trommel_krieg=[trommel_krieg], donner=[lambda: donner(0), lambda: donner(1)])
ZIEL = dict(feuer=-27, trommel_marsch=-22, trommel_krieg=-21, glocke=-22, gong=-22)   # Lautheit (RMS dB); Stoesse nach Spitze
for a, L in W.items():
    for i, f in enumerate(L, 1):
        y = f(); y = band(y, 28); y = y / np.abs(y).max(); 
        if a in ZIEL: y = np.tanh(y * 10 ** (ZIEL[a] / 20) / np.sqrt((y ** 2).mean()) / .9) * .9
        else: y = np.tanh(y * 1.5) / np.tanh(1.5) * .92; e = n_(.03); y[-e:] *= np.linspace(1, 0, e)
        w = tempfile.mktemp('.wav'); wavfile.write(w, SR, (y * 32767).astype(np.int16)); z = f'{AUS}/s_{a}_{i}.mp3'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-b:a', '80k', z], check=True); os.remove(w)
        print(f'{a}_{i}: {len(y) / SR:.1f} s, Spitze {20 * np.log10(np.abs(y).max()):.1f} dB, RMS {20 * np.log10(np.sqrt((y ** 2).mean())):.1f} dB, {os.path.getsize(z) // 1024} KB')
