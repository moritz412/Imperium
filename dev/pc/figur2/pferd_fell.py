"""Fellzeichnung und Muskeln aus der Vorlage (29.12.): erfundenes Pferd im Profil, KI-erzeugt mit Google Gemini von Moritz (vorlagen/pferd_braun.jpg).
Nur das Fell (eingefärbter Teil): Licht und Schatten der Muskeln, Sehnen und Adern in die Farbtextur, dasselbe Relief in die Normalen.
Die Fellfarbe bleibt Sache des Spiels (Palette: Braun, Fuchs, Rappe, Schimmel, Falbe). Einmal je Datei (Kennzeichen `fell`), nach pferd_fein.py:
python3 pferd_fell.py ../../proto/figuren"""
import sys, os, json, numpy as np, cv2
from scipy.interpolate import RBFInterpolator
from schau import Paket
from pferd_fein import teile
from netz import ss

HIER = os.path.dirname(os.path.abspath(__file__))
# (y, z) am Modell -> Bildpunkt der Vorlage (1344×756, Kopf links)
PUNKTE = [((-1.47, 1.45), (213, 258)), ((-1.40, 1.40), (262, 286)), ((-1.279, 1.714), (290, 147)), ((-1.09, 1.88), (318, 92)), ((-1.20, 1.50), (335, 225)),
          ((-.90, 1.78), (420, 112)), ((-.70, 1.59), (540, 155)), ((-.45, 1.46), (660, 190)), ((0, 1.42), (790, 200)), ((.30, 1.46), (900, 176)), ((.55, 1.45), (975, 185)),
          ((.84, 1.20), (1055, 285)), ((-.91, 1.20), (468, 340)), ((-.85, 1.02), (485, 395)), ((-.56, .90), (545, 430)), ((0, .87), (760, 445)), ((.45, .95), (920, 405)),
          ((.82, 1.00), (1030, 390)), ((-.62, .55), (552, 565)), ((-.66, .02), (525, 725)), ((.74, .58), (1030, 535)), ((.66, .02), (1012, 728)), ((-.99, 1.06), (440, 285))]

def vorlage():
    I = cv2.imread(os.path.join(HIER, 'vorlagen', 'pferd_braun.jpg')).astype('f4') / 255
    L = I @ np.array([.11, .59, .3], 'f4')
    m = ((np.abs(I - np.median(I[:60], (0, 1))).max(2) > .07) | (L < .25)).astype('f4'); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5))); m = cv2.erode(m, np.ones((5, 5)))
    weich = lambda s: cv2.GaussianBlur(L * m, (0, 0), s) / np.maximum(cv2.GaussianBlur(m, (0, 0), s), 1e-3)
    fein = weich(2.0) ; gross = weich(26)
    rel = np.clip(fein / np.maximum(gross, .06), .55, 1.5)          # Wülste hell, Furchen dunkel; die Grundfarbe (auch schwarze Beine) fällt heraus
    rel = 1 + (rel - 1) * cv2.GaussianBlur(cv2.erode(m, np.ones((9, 9))), (0, 0), 6)     # am Umriss auslaufen
    return rel, (weich(2.5) - weich(16)) * m

def hol(I, uv):
    u = np.clip(uv[:, 0], 0, I.shape[1] - 1.001); v = np.clip(uv[:, 1], 0, I.shape[0] - 1.001); i, j = u.astype(int), v.astype(int); a, b = u - i, v - j
    return I[j, i] * (1 - a) * (1 - b) + I[j, i + 1] * a * (1 - b) + I[j + 1, i] * (1 - a) * b + I[j + 1, i + 1] * a * b

def bearbeite(o):
    pk = Paket(o, 'P_pferd'); A = cv2.imread(f'{o}/f2_P_pferd_a.webp').astype('f4'); Nk = cv2.imread(f'{o}/f2_P_pferd_n.webp').astype('f4'); S = A.shape[0]; P = pk.P
    art, _ = teile(P, pk.idx); F = pk.idx[(art[pk.idx] == 'haut').all(1)]
    pos = np.zeros((S, S, 3), 'f4'); wer = np.zeros((S, S), bool); Ru = np.zeros((S, S, 3), 'f4'); Rv = np.zeros((S, S, 3), 'f4')
    for f in F:
        U = pk.uv[f] * S - .5; lo = np.maximum(np.floor(U.min(0)).astype(int) - 1, 0); hi = np.minimum(np.ceil(U.max(0)).astype(int) + 1, S - 1)
        if (hi < lo).any(): continue
        X, Y = np.meshgrid(np.arange(lo[0], hi[0] + 1), np.arange(lo[1], hi[1] + 1)); a, b, c = U
        dn = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])
        if abs(dn) < 1e-9: continue
        w1 = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / dn; w2 = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / dn; w0 = 1 - w1 - w2; m = (w0 > -.08) & (w1 > -.08) & (w2 > -.08)
        Y, X = Y[m], X[m]; W = np.clip(np.stack([w0[m], w1[m], w2[m]], 1), 0, 1); pos[Y, X] = (W / W.sum(1, keepdims=True)) @ P[f]; wer[Y, X] = True
    y_, x_ = np.nonzero(wer); p = pos[y_, x_].astype('f8')
    A3 = np.array([q for q, _ in PUNKTE], 'f8'); B3 = np.array([q for _, q in PUNKTE], 'f8')
    uv = RBFInterpolator(A3, B3, kernel='thin_plate_spline', smoothing=1e-4)(p[:, 1:])
    rel, hoehe = vorlage(); r = hol(rel, uv); h = hol(hoehe, uv)
    fell = ss(150, 230, Nk[y_, x_, 0]) * ss(1.60, 1.45, np.where(p[:, 1] < -1.05, p[:, 2], 0))    # Kopf: nur unterhalb der Augen schwächer (eigene Zeichnung)
    fell = ss(150, 230, Nk[y_, x_, 0]) * np.where(p[:, 1] < -1.05, .5, 1.)
    A[y_, x_] *= (1 + (np.clip(r, .72, 1.3) ** .7 - 1) * fell)[:, None]
    # Relief: Höhe in den Atlas, Gefälle je Texel in die Normalen (x = +u, y = +v wie beim Backen)
    H = np.zeros((S, S), 'f4'); H[y_, x_] = h * fell
    from scipy.ndimage import distance_transform_edt
    d_, (iy, ix) = distance_transform_edt(~wer, return_indices=True); saum = (d_ > 0) & (d_ <= 4); H[saum] = H[iy[saum], ix[saum]]
    H = cv2.GaussianBlur(H, (0, 0), 1.3); dx = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=3) / 8; dy = cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=3) / 8
    nx = Nk[y_, x_, 2] / 127.5 - 1; ny = Nk[y_, x_, 1] / 127.5 - 1; nz = np.sqrt(np.clip(1 - nx * nx - ny * ny, .05, 1))
    nx -= np.clip(dx[y_, x_] * 26, -.6, .6) * nz; ny -= np.clip(dy[y_, x_] * 26, -.6, .6) * nz; l = np.sqrt(nx * nx + ny * ny + nz * nz)
    Nk[y_, x_, 2] = (nx / l + 1) * 127.5; Nk[y_, x_, 1] = (ny / l + 1) * 127.5
    cv2.imwrite(f'{o}/f2_P_pferd_a.webp', np.clip(A + .5, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 88])
    cv2.imwrite(f'{o}/f2_P_pferd_n.webp', np.clip(Nk + .5, 0, 255).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 90])

if __name__ == '__main__':
    o = sys.argv[1]; bp = o + '/b2_pferd.json'; B = json.load(open(bp))
    if B.get('fell'): print('schon fertig'); sys.exit()
    bearbeite(o); B['fell'] = 1; json.dump(B, open(bp, 'w'), separators=(',', ':')); print('Fell fertig')
