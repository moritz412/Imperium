"""Krieger der Völkerwanderung (31.12.2026): Goten, Vandalen, Alemannen, Franken. Vorher trugen alle das lange Kettenhemd der Huskarle.
Wird am Ende von kits.py geladen; Gesichter, Helme und Haare je Aussehen kommen aus looks.frueh (Kennung M1_)."""
import numpy as np, teile as T, malen as L, kits as X
from kits import kit, tunika, haut, FB, G, W, m_wirbel, m_vier, schnurrbart, BLOND, ROTB
import netz as N
def axt(f, lang=.56, kopf=.44, ruck=.13):
    """Franziska: kurzer Stiel, Blatt nach vorn oben geschwungen; Schneide zeigt in Hiebrichtung wie die Klinge"""
    g, ax = f.Gr[0], T.norm(f.d['A_schwert']); fl = T.norm(np.array(FB) - ax * (np.array(FB) @ ax)); no = np.cross(ax, fl); a, b = g - ax * ruck, g + ax * (lang - .02)
    T._w(f, 'stiel', T.schlauch(T.lin([a, b], 18), .0135, 9), T.schlauch(np.array([a, (a + b) / 2, b]), .0145, 5), lambda p, n: L.holz(p, ax, (.40, .28, .17), 5), .8)
    o = g + ax * kopf; pts = np.array([(-.022, -.03), (-.030, .02), (-.045, .075), (-.075, .135), (.015, .158), (.105, .140), (.062, .075), (.030, .02), (.024, -.03)]); m = len(pts); i = np.arange(m)
    P = np.array([o + ax * u + fl * v for u, v in pts]); di = np.interp(pts[:, 1], [-.03, .02, .075, .16], [.017, .015, .008, .001])[:, None]; c = P.mean(0)
    V = np.r_[P + no * di, [c + no * .011], P - no * di, [c - no * .011]]; j = np.roll(i, -1); z = i * 0
    F = np.r_[np.stack([i, j, z + m, z + m], 1), np.stack([j, i, z + m, z + m], 1) + m + 1, np.stack([j, i, i + m + 1, j + m + 1], 1)]
    tr = V[N.tri(F)]; F = F if np.einsum('ij,ij->', tr[:, 0] - c, np.cross(tr[:, 1] - tr[:, 0], tr[:, 2] - tr[:, 0])) > 0 else F[:, ::-1]
    T._w(f, 'axtblatt', (V, F), (V, F), lambda p, n: L.eisen(p, 3, .14, 1.05), 1.3)
@kit('M1_krieger', 'lang')
def _(f): tunika(f, .64, 1.75, toenen=True, borte=(.66, .50, .28)); T.hose(f, (.33, .28, .20), None, wickel=True); haut(f, .5, bart=.8, haar=BLOND, bein=False, arm=.44); T.guertel(f, breit=.05, platten=6); T.haarschopf(f, BLOND, .05, voll=.022, strubbel=1.7); T.umhang(f, (.40, .33, .24), 0, .66); T.schuhe(f, 'bund', .11); T.scheide(f, lang=.74, breit=.056, beschlag='eisen'); T.schild(f, .90, .90, 'rund', buckel='rund', rand='leder', mal=m_wirbel(3, G, 2.2), vor=.045); T.klinge(f, f.Gr[0], f.d['A_schwert'], FB, .76, .055, 'spatha', knauf='bronze', parier=.045)
@kit('M1_franke', 'lang')
def _(f): tunika(f, .68, .60, toenen=True, borte=(.72, .62, .36)); T.hose(f, (.42, .35, .22), (.26, .22, .14), wickel=True); haut(f, .5, bart=.25, haar=ROTB, bein=False, arm=.24); schnurrbart(f, ROTB); T.guertel(f, breit=.075, platten=8); T.haarschopf(f, ROTB, .0, voll=.024, strubbel=1.2); T.schuhe(f, 'bund', .13); T.schild(f, .84, .84, 'rund', buckel='rund', rand='eisen', mal=m_vier(G), vor=.045); axt(f)
