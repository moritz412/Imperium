"""Traglasten der Einwohner (29.12.): Form und Griffpunkte an EINER Stelle, damit Hand und Gegenstand zusammenpassen.
Alle Punkte in der Ruhelage der Figur (Blender: vorn = -y, links = +x, hoch = z). zivil.py baut daraus die Netze,
zivil_bew.py führt die Hände an die GRIFFE, mess_griff.py misst den Abstand. Jede Last hängt starr an einem Knochen:
amphore/korb immer am Rumpf (Spine1); buendel/joch/krug am Zusatzknochen Last (nur in den Tragebewegungen sichtbar)."""
import numpy as np
A = lambda *c: np.array(c, 'f8')
N_ = lambda v: np.asarray(v, 'f8') / (np.linalg.norm(v) + 1e-12)

# ---------- Amphore auf der rechten Schulter, Hals nach vorn außen ----------
AMPH_O = A(-.222, .045, 1.576); AMPH_A = N_((-.30, -.80, .47)); AMPH_X = N_(np.cross(AMPH_A, (0, 0, 1)))   # AMPH_X zeigt nach -x (außen)
if AMPH_X[0] > 0: AMPH_X = -AMPH_X
AMPH_PR = [(.001, -.215), (.022, -.205), (.040, -.165), (.088, -.080), (.114, .020), (.110, .095), (.080, .160), (.044, .200), (.036, .285), (.053, .305), (.038, .318), (.001, .31)]
def amph_henkel(sg): q = AMPH_X * sg; o, a = AMPH_O, AMPH_A; return np.array([o + a * .272 + q * .034, o + a * .270 + q * .080, o + a * .215 + q * .092, o + a * .135 + q * .082])
# ---------- Korb vor dem Bauch ----------
KORB_O = A(0, -.318, .985)
KORB_PR = [(.001, .0), (.112, .004), (.146, .055), (.166, .115), (.180, .130), (.164, .137), (.001, .115)]
# ---------- Bündel (Sack) auf der linken Schulter ----------
SACK_O = A(.205, .055, 1.566); SACK_A = N_((.12, -.92, -.10))
SACK_PR = [(.001, -.20), (.075, -.185), (.118, -.11), (.128, -.01), (.112, .08), (.075, .14), (.030, .185), (.022, .215), (.040, .245), (.001, .255)]
# ---------- Joch quer über den Schultern, Eimer an Stricken ----------
JOCH_Z, JOCH_Y, JOCH_X, JOCH_R = 1.508, .062, .60, .021
def joch_stange(): return np.array([[x, JOCH_Y - .030 * (abs(x) / JOCH_X) ** 2, JOCH_Z + .022 * np.cos(x / JOCH_X * np.pi * 2) * (abs(x) > .25) - .012 * (abs(x) < .09)] for x in np.linspace(-JOCH_X, JOCH_X, 25)])
EIMER_PR = [(.001, .0), (.085, .002), (.108, .10), (.118, .19), (.126, .20), (.108, .205), (.001, .17)]
EIMER_Z = .80
# ---------- Krug auf dem Kopf, auf einem Tragring, rechte Hand am Henkel ----------
RING_O = A(0, -.028, 1.752); RING_R, RING_D = .066, .022
KRUG_O = RING_O + A(0, 0, .016)
KRUG_PR = [(.001, .0), (.060, .004), (.098, .050), (.112, .105), (.104, .160), (.062, .215), (.044, .245), (.046, .280), (.066, .300), (.052, .306), (.001, .295)]
def krug_henkel(sg): o = KRUG_O; return np.array([o + A(sg * .046, 0, .272), o + A(sg * .118, 0, .272), o + A(sg * .150, 0, .200), o + A(sg * .100, 0, .120)])

def _p(mitte, richtung, abstand): return mitte + N_(richtung) * abstand
def griffe():
    """je Last: Hand -> (Berührpunkt auf dem Gegenstand, Handfläche zeigt nach, Finger zeigen nach, Ellbogen weg nach)"""
    h = amph_henkel(1); m = (h[1] + h[2]) / 2
    amph = dict(Right=(_p(m, AMPH_X, .012), -AMPH_X, N_((.15, -.35, .92)), A(-.55, -.15, -.82)))
    korb = {}
    for S, sg in (('Left', 1), ('Right', -1)): korb[S] = (KORB_O + A(sg * .165, .008, .085), A(-sg, 0, .12), N_((-sg * .10, -.86, -.30)), A(sg * .55, .55, -.62))
    hals = SACK_O + SACK_A * .205
    sack = dict(Left=(_p(hals, (.9, 0, .45), .024), N_((-.9, 0, -.45)), N_((-.35, -.10, .93)), A(.55, -.20, -.81)))
    st = joch_stange(); joch = {}
    for S, sg in (('Left', 1), ('Right', -1)):
        i = int(np.argmin(np.abs(st[:, 0] - sg * .345))); q = st[i]; joch[S] = (_p(q, (0, -.97, -.25), JOCH_R), N_((0, .97, .25)), N_((0, -.15, .99)), A(sg * .30, -.15, -.94))
    k = krug_henkel(-1); m = (k[1] + k[2]) / 2 + A(0, 0, -.012)
    krug = dict(Right=(_p(m, (-1, 0, -.25), .011), N_((1, 0, .25)), N_((.15, -.25, .96)), A(-1, -.20, -.25)))
    return dict(amphore=amph, korb=korb, buendel=sack, joch=joch, krug=krug)

# ---------- Netze ----------
def teile(N, L):
    """N = netz, L = malen. Ergebnis je Last: Liste (name, fein, grob, Bemalung, Texturdichte)"""
    ton_ = lambda p, n: L.leder(p, (.56, .30, .18), 5); holz = lambda p, n: L.leder(p, (.36, .24, .13), 6); strick = lambda p, n: L.leder(p, (.52, .40, .22), 4)
    def dreh(pr, o, a=(0, 0, 1), s=(18, 8), grob=None): return (N.dreher(pr, s[0], o, a), N.dreher(grob or pr[::2] + ([pr[-1]] if len(pr) % 2 == 0 else []), s[1], o, a))
    def rohr(bahn, r, s=6, jeder=3): return (N.schlauch(bahn, r, s), N.schlauch(np.r_[bahn[::jeder], bahn[-1:]], r, 4))
    def flecht(o):
        def mal(p, n):
            m = L.leder(p, (.47, .34, .17), 9); w = np.arctan2(p[:, 0] - o[0], p[:, 1] - o[1]); q = np.sin(w * 30 + np.floor(p[:, 2] / .016) * np.pi) * np.sin(p[:, 2] / .016 * np.pi); m['c'] *= (1 + .28 * q)[:, None]; m['h'] += .002 * q; return m
        return mal
    def sackmal(p, n):
        m = L.leder(p, (.50, .40, .25), 7); q = np.sin(p[:, 0] * 560) * np.sin(p[:, 2] * 560); f = N.fbm(p, 14, 3, 5)
        m['c'] *= (1 + .10 * q + .30 * (f - .5))[:, None]; m['h'] += .0008 * q; m['r'] = m['r'] * 0 + .9; return m
    out = {}
    am = [('amphore',) + dreh(AMPH_PR, AMPH_O, AMPH_A, (20, 9), [AMPH_PR[i] for i in (0, 2, 4, 6, 8, 9, 11)]) + (ton_, .6)]
    for sg in (-1, 1): am.append(('henkel%d' % (sg + 1),) + rohr(amph_henkel(sg), .011, 6, 2) + (ton_, .5))
    out['amphore'] = am
    ko = [('korb',) + dreh(KORB_PR, KORB_O, (0, 0, 1), (26, 9), [KORB_PR[i] for i in (0, 1, 3, 4, 6)]) + (flecht(KORB_O), .55)]
    rg = np.random.default_rng(5)
    for i in range(9):
        w = i * 2.4; r = .033 + .012 * i; q = KORB_O + A(np.cos(w) * r, np.sin(w) * r, .130 + rg.uniform(0, .02)); R = .035
        pk = [(.001, -R), (R * .8, -R * .55), (R, .0), (R * .75, R * .65), (.001, R * .9)]; fa = [(.48, .10, .06), (.60, .44, .09), (.34, .36, .11), (.52, .22, .08)][i % 4]
        ko.append(('frucht%d' % i, N.dreher(pk, 9, q), N.dreher(pk[::2], 5, q), (lambda c: lambda p, n: L.leder(p, c, 3))(fa), .35))
    out['korb'] = ko
    hals = SACK_O + SACK_A * .205
    out['buendel'] = [('sack',) + dreh(SACK_PR, SACK_O, SACK_A, (20, 8), [SACK_PR[i] for i in (0, 2, 4, 6, 7, 9)]) + (sackmal, .5),
                      ('sackband',) + dreh([(.020, -.012), (.030, 0), (.020, .012)], hals, SACK_A, (10, 5), [(.020, -.012), (.030, 0), (.020, .012)]) + (strick, .4)]
    st = joch_stange(); jo = [('joch',) + rohr(st, JOCH_R, 8, 3) + (holz, .55)]
    for sg in (-1, 1):
        e = st[-1 if sg > 0 else 0] - A(sg * .035, 0, 0); b = A(e[0], e[1], EIMER_Z)
        jo.append(('eimer%d' % (sg + 1),) + dreh(EIMER_PR, b, (0, 0, 1), (14, 7), [EIMER_PR[i] for i in (0, 1, 3, 4, 6)]) + (holz, .45))
        for k, d in enumerate((A(0, -.112, .19), A(0, .112, .19))):
            jo.append(('strick%d%d' % (sg + 1, k),) + rohr(np.array([e + A(0, 0, -.008), (e + b + d) / 2, b + d]), .006, 4, 2) + (strick, .3))
    out['joch'] = jo
    ri = np.array([RING_O + A(np.cos(w) * RING_R, np.sin(w) * RING_R, 0) for w in np.linspace(0, 2 * np.pi, 17)])
    kr = [('tragring',) + rohr(ri, RING_D, 7, 2) + (lambda p, n: L.leder(p, (.45, .16, .12), 6), .4),
          ('krug',) + dreh(KRUG_PR, KRUG_O, (0, 0, 1), (18, 9), [KRUG_PR[i] for i in (0, 1, 3, 5, 7, 8, 10)]) + (ton_, .55)]
    for sg in (-1, 1): kr.append(('krughenkel%d' % (sg + 1),) + rohr(krug_henkel(sg), .011, 6, 2) + (ton_, .45))
    out['krug'] = kr
    return out
