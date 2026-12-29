"""Webstruktur für Tuniken und Mäntel aus der Vorlage (29.12.): kachelbarer Wollstoff, KI-erzeugt mit Google Gemini von Moritz (vorlagen/stoff_krapp.jpg).
Farbe fällt weg (das Volk färbt ein). R, G = Gefälle der Fäden, B = Helligkeit (Fäden, Knoten, Wolken).  python3 gewebe.py ../../proto/figuren"""
import sys, os, numpy as np, cv2
I = cv2.imread(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vorlagen', 'stoff_krapp.jpg'), cv2.IMREAD_GRAYSCALE).astype('f4')
I = cv2.resize(I, (512, 512), interpolation=cv2.INTER_AREA)
def weich(a, s):   # kachelbar weichzeichnen
    r = int(s * 3) + 1; return cv2.GaussianBlur(cv2.copyMakeBorder(a, r, r, r, r, cv2.BORDER_WRAP), (0, 0), s)[r:-r, r:-r]
norm = lambda a, s: np.clip(128 + a / a.std() * s, 0, 255)
B = norm(weich(I, .6) - weich(I, 30), 27)
H = weich(I, .9) - weich(I, 6)
dx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / 2; dy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / 2
R = norm(-dx, 23); G = norm(dy, 23)
cv2.imwrite(os.path.join(sys.argv[1], 'gewebe.webp'), np.dstack([B, G, R]).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 80])
