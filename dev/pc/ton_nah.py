"""Koerper- und Nahschicht der Schlacht (23.12.2026): python3 ton_nah.py <tonordner>
Koerper, Schilde, Schritte, Hufe aus gedaempften Eigentoenen und gefiltertem Rauschen; Stimmschnipsel (aechz, ruf_nah, masse_fern) aus den
vorhandenen s_treffer/s_tod/s_kriegsgeschrei/s_feldherr_ruf im selben Ordner. Kein PC/GPU noetig. Nicht angehoert, nur gemessen."""
import sys, os, glob, subprocess, tempfile
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample
from scipy.io import wavfile
SR = 44100; AUS = sys.argv[1]; R = np.random.default_rng(23)
def band(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'highpass', fs=SR, output='sos'), x)
    if hi: x = sosfilt(butter(o, hi, 'lowpass', fs=SR, output='sos'), x)
    return x
n_ = lambda s: int(s * SR); T = lambda s: np.arange(n_(s)) / SR; rau = lambda s: R.standard_normal(n_(s))
norm = lambda x: x / (np.abs(x).max() + 1e-9)
def setz(y, x, t, g=1.):
    i = n_(t); m = min(len(x), len(y) - i)
    if m > 0: y[i:i + m] += x[:m] * g
def moden(s, F, D, A, an=.002):
    t = T(s); y = sum(a * np.exp(-t / d) * np.sin(2 * np.pi * f * t + R.uniform(0, .5)) for f, d, a in zip(F, D, A)); return y * (1 - np.exp(-t / an))
def raum(y, s=.7, g=.2, hi=2400):
    ir = rau(s) * np.exp(-T(s) / (s * .2)); ir = band(ir, 90, hi); ir /= np.sqrt((ir ** 2).sum()); return y + g * fftconvolve(y, ir)[:len(y)]
def stoss(f, d=.09, hi=500):   # dumpfer Schlag von Fleisch, Leder, Erde
    t = T(.5); ph = 2 * np.pi * (f * t + f * .5 * .03 * (1 - np.exp(-t / .03)))
    y = np.sin(ph) * np.exp(-t / d) * (1 - np.exp(-t / .004)); y = np.tanh(y * 2.2) / np.tanh(2.2)   # Obertoene: kleine Lautsprecher (iPad) geben 60 Hz nicht wieder
    return y * .8 + 1.1 * norm(band(rau(.5), 140, hi * 1.9)) * np.exp(-t / (d * .42))
def schildschlag():   # Holzschild mit Leder: tiefe, kurze Eigentoene, kein Metallklang
    f = R.uniform(150, 260); y = moden(.45, f * np.array([1, 1.6, 2.35, 3.4]), [.09, .06, .035, .02], [1, .7, .45, .25])
    return y + 1.1 * norm(band(rau(.45), 200, R.uniform(1000, 1900))) * np.exp(-T(.45) / .022)
def ruestung(s=.3, n=6, hi=5200):
    y = np.zeros(n_(s))
    for k in range(n): setz(y, moden(.12, R.uniform(1100, 3200) * np.array([1, 1.47, 2.3]), [.022, .014, .009], [1, .6, .4], .0004), R.uniform(0, s * .7), R.uniform(.2, 1))
    return band(y, 500, hi)
# ---- Stimmen aus den vorhandenen Aufnahmen ----
def lies(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def stuecke(arten, dau, je=3):   # lauteste Abschnitte je Datei, ohne Ueberlappung
    L = []
    for a in arten:
        for f in sorted(glob.glob(f'{AUS}/s_{a}_[0-9]*.mp3')):
            x = lies(f); m = n_(dau); e = np.convolve(x ** 2, np.ones(n_(.08)) / n_(.08), 'same'); nimm = e.max() * .12
            for _ in range(je):
                i = int(np.argmax(e))
                if e[i] < nimm: break
                a0 = max(0, i - n_(.1)); s = x[a0:a0 + m].copy(); e[max(0, i - m):i + m] = 0
                if len(s) < n_(.15): continue
                an, ab = n_(.015), min(len(s), n_(.14)); s[:an] *= np.linspace(0, 1, an); s[-ab:] *= np.linspace(1, 0, ab) ** 2; L.append(norm(s))
    return L
def tempo(x, k): return resample(x, max(64, int(len(x) / k)))   # k < 1: tiefer und langsamer
AECHZ = stuecke(['treffer', 'tod'], .55, 2); RUF = stuecke(['feldherr_ruf', 'kriegsgeschrei'], .8, 3)
pick = lambda L: L[R.integers(len(L))]
def koerperfall():
    y = np.zeros(n_(1.3)); setz(y, stoss(R.uniform(52, 82), R.uniform(.08, .13), 420), .02, 1); setz(y, stoss(R.uniform(70, 120), .06, 600), R.uniform(.11, .22), R.uniform(.45, .7))
    setz(y, norm(band(rau(.45), 150, 1800)) * np.sin(np.pi * T(.45) / .45) ** 2, .05, .16)   # Stoff und Erde schleifen
    setz(y, ruestung(.35, 5), R.uniform(.05, .18), .09)
    if R.random() < .6: setz(y, schildschlag(), R.uniform(.12, .3), R.uniform(.25, .55))
    return raum(y, .5, .15, 1800)
def aufprall_linie():
    y = np.zeros(n_(3.2))
    for k in range(70): t = abs(R.normal(.22, .2)) if k < 52 else R.uniform(.5, 2.0); setz(y, schildschlag(), t, R.uniform(.2, .9) * (1 if t < .7 else .55))
    for k in range(34): setz(y, stoss(R.uniform(50, 110), R.uniform(.07, .14), 500), abs(R.normal(.3, .3)), R.uniform(.2, .8))
    for k in range(14): setz(y, tempo(pick(AECHZ), R.uniform(.75, .95)), R.uniform(.08, 1.7), R.uniform(.12, .34))
    for k in range(9): setz(y, ruestung(.25, 4, 3800), R.uniform(0, 1.2), .08)
    g = norm(band(np.cumsum(rau(3.2)), 30, 160, 3)) * np.minimum(1, T(3.2) / .12) * np.exp(-np.maximum(0, T(3.2) - .4) / .7); y += g * 2.2
    return raum(y, 1.1, .28)
def schild_dumpf():
    y = np.zeros(n_(.6)); setz(y, schildschlag(), .004, 1); setz(y, stoss(R.uniform(65, 100), .05, 350), .004, .7); return raum(y, .35, .12, 1600)
def schritt_nah():
    y = np.zeros(n_(1.0))
    for k, t in enumerate(np.cumsum([.03, R.uniform(.22, .3), R.uniform(.22, .3)])):
        setz(y, stoss(R.uniform(115, 170), .03, 500), t, R.uniform(.6, 1)); setz(y, norm(band(rau(.12), 400, 3200)) * np.exp(-T(.12) / .03), t + .012, R.uniform(.12, .26)); setz(y, ruestung(.14, 2, 4200), t + .03, .08)
    return raum(y, .4, .12, 2000)
def schleife(x, uebl=1.):
    m = n_(uebl); a = np.sqrt(np.linspace(0, 1, m)); y = x[:-m].copy(); y[:m] = x[:m] * a + x[-m:] * a[::-1]; return y
def atmen(s, n, lo=.45): return np.interp(T(s), np.linspace(0, s, n), R.uniform(lo, 1, n))
def gedraenge_tief():   # tiefes Draengen Schild an Schild: Grollen, Stoesse, gepresste Stimmen
    s = 11; y = norm(band(np.cumsum(rau(s)), 45, 190, 3)) * atmen(s, 14, .25) * .32
    y += norm(band(rau(s), 90, 420)) * atmen(s, 22, .2) * .09
    for k in range(95): setz(y, schildschlag(), R.uniform(0, s - .5), R.uniform(.05, .5) ** 1.3)
    for k in range(60): setz(y, stoss(R.uniform(55, 120), .08, 450), R.uniform(0, s - .5), R.uniform(.08, .45))
    for k in range(34): setz(y, band(tempo(pick(AECHZ), R.uniform(.68, .9)), None, 1100), R.uniform(0, s - 1), R.uniform(.05, .2))
    return schleife(raum(y, .8, .22))
def masse_fern():   # viele Stimmen weit weg, verschwommen
    s = 12; y = np.zeros(n_(s))
    for k in range(150): setz(y, tempo(pick(RUF if k % 3 else AECHZ), R.uniform(.7, 1.05)), R.uniform(0, s - 1.3), R.uniform(.08, .5) ** 1.2)
    y = band(y, 140, 1100) * atmen(s, 9, .3); y = raum(y, 1.8, 1.1, 1400); y = norm(y)
    y += norm(band(np.cumsum(rau(s)), 40, 180, 3)) * atmen(s, 10, .3) * .5
    for k in range(80): setz(y, band(schildschlag(), None, 500), R.uniform(0, s - .5), R.uniform(.03, .22))
    return schleife(y, 1.5)
def huf_donner():   # viele Pferde im Galopp: Dreischlag je Tier, tiefe Erde
    s = 9; y = np.zeros(n_(s))
    for pf in range(11):
        per = R.uniform(.50, .62); t = R.uniform(0, per); g = R.uniform(.3, 1)
        while t < s - .4:
            for d, a in ((0, .8), (.09, 1), (.19, .9)): setz(y, stoss(R.uniform(48, 95), R.uniform(.035, .06), 320), max(0, t + d + R.normal(0, .012)), g * a * .5)
            setz(y, norm(band(rau(.06), 600, 2800)) * np.exp(-T(.06) / .012), t + .09, g * .07); t += per * R.uniform(.96, 1.04)
    y += norm(band(np.cumsum(rau(s)), 32, 120, 3)) * atmen(s, 12, .5) * .55
    return schleife(raum(y, .7, .16, 900))
def aechz(i): x = tempo(AECHZ[(i * 3) % len(AECHZ)], R.uniform(.82, 1.0)); return raum(np.concatenate([band(x, 90, 3400), np.zeros(n_(.25))]), .5, .14, 2200)
def ruf_nah(i): x = tempo(RUF[(i * 5 + 1) % len(RUF)], R.uniform(.88, 1.04)); return raum(np.concatenate([band(x, 110, 4200), np.zeros(n_(.4))]), .9, .2, 2600)
W = dict(koerperfall=[koerperfall] * 8, aufprall_linie=[aufprall_linie] * 4, schild_dumpf=[schild_dumpf] * 6, schritt_nah=[schritt_nah] * 6, gedraenge_tief=[gedraenge_tief] * 3,
         masse_fern=[masse_fern] * 2, huf_donner=[huf_donner] * 3, aechz=[lambda i=i: aechz(i) for i in range(8)], ruf_nah=[lambda i=i: ruf_nah(i) for i in range(6)])
ZIEL = dict(gedraenge_tief=-19, masse_fern=-20, huf_donner=-19)
alle = []
for a, L in W.items():
    for i, f in enumerate(L, 1):
        y = band(f(), 65); y = norm(y)
        if a in ZIEL: y = np.tanh(y * 10 ** (ZIEL[a] / 20) / np.sqrt((y ** 2).mean()) / .92) * .92
        else: y = np.tanh(y * 1.5) / np.tanh(1.5) * .9; e = n_(.03); y[-e:] *= np.linspace(1, 0, e)
        w = tempfile.mktemp('.wav'); wavfile.write(w, SR, (y * 32767).astype(np.int16)); z = f'{AUS}/s_{a}_{i}.mp3'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-b:a', '80k', z], check=True); os.remove(w)
        S = np.abs(np.fft.rfft(y)) ** 2; fr = np.fft.rfftfreq(len(y), 1 / SR); tief = S[fr < 150].sum() / S.sum(); alle.append(os.path.getsize(z))
        print(f'{a}_{i}: {len(y) / SR:.1f} s, RMS {10 * np.log10((y ** 2).mean()):.1f} dB, <150 Hz {tief * 100:.0f} %, <300 Hz {S[fr < 300].sum() / S.sum() * 100:.0f} %, >2 kHz {S[fr > 2000].sum() / S.sum() * 100:.0f} %')
print(len(alle), 'Dateien,', sum(alle) // 1024, 'KB')
