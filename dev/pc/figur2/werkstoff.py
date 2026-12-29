"""Echte Werkstoffe für die Nähe (29.12.), aus Scans von ambientCG (CC0): python3 werkstoff.py <Ordner mit den entpackten Scans> ../../proto/figuren
gewebe.webp   R, G = Gefälle der Fäden (Fabric030), B = Helligkeit der Fäden und Wolken (Fabric066, handgewebt)
werkstoff.webp R = Leder (Leather030: Narbung, Falten), G = Metall (Metal007: Kratzer, Beulen, Patina), B = Leinen (Fabric036)"""
import sys, os, glob, numpy as np, cv2
S, AUS = sys.argv[1:3]
bild = lambda n, a, n_=512: cv2.resize(cv2.imread(glob.glob(os.path.join(S, n, '*%s*' % a))[0]), (n_, n_), interpolation=cv2.INTER_AREA).astype('f4')
def weich(a, s): r = int(s * 3) + 1; return cv2.GaussianBlur(cv2.copyMakeBorder(a, r, r, r, r, cv2.BORDER_WRAP), (0, 0), s)[r:-r, r:-r]
norm = lambda a, s: np.clip(128 + (a - a.mean()) / a.std() * s, 0, 255)
grau = lambda a: a @ np.array([.11, .59, .3], 'f4')
f = grau(bild('Fabric066', 'Color')); nn = bild('Fabric030', 'NormalGL')
cv2.imwrite(os.path.join(AUS, 'gewebe.webp'), np.dstack([norm(f - .75 * weich(f, 40), 30), norm(nn[..., 1], 25), norm(nn[..., 2], 25)]).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 82])
l = grau(bild('Leather030', 'Color')); m = grau(bild('Metal007', 'Color')); li = grau(bild('Fabric036', 'Color'))
cv2.imwrite(os.path.join(AUS, 'werkstoff.webp'), np.dstack([norm(li - .7 * weich(li, 40), 30), norm(m - .6 * weich(m, 50), 34), norm(l - .7 * weich(l, 40), 34)]).astype('u1'), [cv2.IMWRITE_WEBP_QUALITY, 82])
