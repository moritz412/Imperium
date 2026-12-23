"""Zusaetzliche Kampfbewegungen (23.12., Spieltest „mehr Bewegungsvielfalt, mehr Gemetzel“): Ueberkopfhieb, tiefer Stich, Schilddruecken, Gnadenstoss,
Siegesschrei im Kampf, dazu drei Tode (weggeschleudert, herumgerissen, langsam auf die Knie). Haengt Clips an b2_*.json an; erneuter Lauf ersetzt sie.
Aufruf nach angriffe.py:  python3 mehr.py ../../proto/figuren [koerper_eu.npz]"""
import sys, json, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro, Slerp
from figur import WAFFE
from angriffe import Fig
NEU = ('ueberkopf', 'tiefstich', 'draengen', 'niederstoss', 'bruell', 'sterben_wurf', 'sterben_dreh', 'sterben_langsam', 'testudo_dach', 'testudo_vorn', 'testudo_links', 'testudo_rechts')
glatt = lambda t: t * t * (3 - 2 * t)
def kuerze(F):
    alt = [c for c in F.d['clips'] if c['n'] in NEU]
    if alt:
        h = min(c['row'] for c in alt); F.q = F.q[:h].copy(); F.hip = F.hip[:h].copy(); F.d['clips'] = [c for c in F.d['clips'] if c['n'] not in NEU]; F.d['h'] = h
    F.cl = {c['n']: c for c in F.d['clips']}
def anlegen(F, name, n, loop=False):
    c = dict(n=name, row=len(F.q), len=n, loop=loop); F.d['clips'].append(c); F.cl[name] = c
    F.q = np.concatenate([F.q, np.zeros((n, F.n, 4))]); F.hip = np.concatenate([F.hip, np.zeros((n, 3))]); F.d['h'] = len(F.q); return c
def bild(F, c, t):   # Zwischenbild eines vorhandenen Clips, t 0..1
    x = np.clip(t, 0, 1) * (c['len'] - 1); a = int(x); b = min(a + 1, c['len'] - 1); u = x - a; A, B = Ro.from_quat(F.q[c['row'] + a]), Ro.from_quat(F.q[c['row'] + b])
    return A * Ro.from_rotvec((A.inv() * B).as_rotvec() * u), F.hip[c['row'] + a] * (1 - u) + F.hip[c['row'] + b] * u
LUFT = dict(Hips=.11, LowerBack=.11, Spine=.12, Spine1=.12, Neck=.09, Head=.10, LeftArm=.07, RightArm=.07, LeftForeArm=.05, RightForeArm=.05, LeftHand=.04, RightHand=.04, LeftUpLeg=.10, RightUpLeg=.10, LeftLeg=.06, RightLeg=.06, LeftFoot=.075, RightFoot=.075, LeftToeBase=.02, RightToeBase=.02)
def fall(F, name, n, keys, los=.5, arc=None, dreh=None):
    """Sturz aus Schluesselhaltungen (t, Drehmatrizen, Tempo): bis `los` stehen die Fuesse, danach rollt der Koerper; tiefster Punkt immer auf dem Boden"""
    c = F.cl[name] if name in F.cl else anlegen(F, name, n); n = c['len']; Q = [Ro.from_matrix(k[1]) for k in keys]; an = None; jz = [(F.ix[a], v) for a, v in LUFT.items()]; h = np.zeros(3); hz = []
    for f in range(n):
        t = f / (n - 1); k = max(0, min(len(keys) - 2, sum(t >= q[0] for q in keys) - 1)); u = np.clip((t - keys[k][0]) / (keys[k + 1][0] - keys[k][0]), 0, 1); w = keys[k + 1][2]
        u = u * u * (3 - 2 * u) if w == 'weich' else u ** 1.8 if w == 'fall' else 1 - (1 - u) ** 2 if w == 'aus' else u
        R = (Q[k] * Ro.from_rotvec((Q[k].inv() * Q[k + 1]).as_rotvec() * u)).as_matrix()
        if dreh is not None: R = Ro.from_euler('z', dreh(t), degrees=True).as_matrix() @ R
        X = F.welt(R, np.zeros(3)); fuss = (X[F.ix['LeftFoot'], :2] + X[F.ix['RightFoot'], :2]) / 2
        if an is None: an = F.hip[F.cl['kampf_bereit']['row'], :2] + fuss
        if t <= los or f == 0: h[:2] = an - fuss
        else: h[:2] = h[:2] + v * .86; 
        v = (h[:2] - hz[-1][:2]) if hz else np.zeros(2)
        h[2] = -min(X[i, 2] - r for i, r in jz) + (arc(t) if arc else 0); hz.append(h.copy())
        F.q[c['row'] + f] = Ro.from_matrix(R).as_quat(); F.hip[c['row'] + f] = h
def alles(ordner, ax_schwert):
    for p in sorted(glob.glob(ordner + '/b2_*.json')):
        art = os.path.basename(p)[3:-5]
        if art in ('pferd', 'elefant') or 'sterben_hinten' not in {c['n'] for c in json.load(open(p))['clips']}: continue
        F = Fig(json.load(open(p))); kuerze(F); f0 = F.cl['kampf_bereit']['row']; b = F.mats(f0); speer = art in ('speer', 'wurf', 'sarissa'); ax = WAFFE if speer else ax_schwert
        if art in ('schwert', 'lang', 'speer', 'wurf'):
            m = lambda r, v, t, o, u, w, **k: F.haltung(f0, r, v, t, {'Right': (o, u), **k.pop('mit', {})}, w, ax, **k)
            if speer:   # Speer von oben über den Schildrand
                aus = m((-26, -8, 0), -.08, .0, (-.45, .20, .85), (-.10, -.10, 1), (.02, -.97, -.16)); hit = m((30, 22, 0), .42, .13, (-.05, -.92, .38), (.0, -.99, -.10), (.02, -.94, -.34)); nach = m((26, 20, 0), .42, .14, (-.05, -.9, .25), (.0, -.97, -.2), (.02, -.93, -.38))
            else:
                aus = m((-22, -13, 0), -.08, .0, (-.32, .12, .94), (-.05, .55, .83), (.05, .72, .69)); hit = m((26, 28, 0), .42, .16, (.0, -.90, -.30), (.10, -.90, -.42), (.06, -.90, -.44)); nach = m((32, 36, 0), .42, .20, (.10, -.72, -.68), (.18, -.66, -.73), (.12, -.55, -.83))
            anlegen(F, 'ueberkopf', 32); F.schreibe('ueberkopf', [(0, b, 0), (.36, aus, 'weich'), (.42, aus, 'weich'), (.52, hit, 'schnell'), (.64, nach, 'weich'), (1, b, 'weich')])
            anlegen(F, 'tiefstich', 26); F.schreibe('tiefstich', [(0, b, 0), (.32, m((-32, 9, 0), -.03, .17, (-.42, .58, -.70), (-.08, -.95, -.12), (.02, -1, -.02)), 'weich'), (.50, m((36, 20, 0), .42, .23, (.0, -.86, -.50), (.08, -.98, -.08), (.03, -.98, -.18)), 'schnell'), (.62, m((32, 18, 0), .40, .22, (.0, -.84, -.55), (.09, -.97, -.12), (.03, -.98, -.18)), 'weich'), (1, b, 'weich')])
            c = anlegen(F, 'draengen', 40, True); K = []
            for k in range(5):
                s = np.sin(k / 4 * 2 * np.pi); K.append((k / 4, m((20 + 4 * s, 20 + 4 * s, 0), .13 + .05 * s, .11 + .015 * s, (-.42, .50, -.72), (-.12, -.94, .10 + .05 * s), (.0, -1, .06), mit={'Left': ((.30, -.68, -.62), (-.22, -.95, .05 + .04 * s))}), 'weich'))
            F.schreibe('draengen', K)
            anlegen(F, 'niederstoss', 40); hoch = m((-10, 4, 0), .05, .02, (-.30, -.30, .88), (.05, -.45, .86), (.0, -.28, -.96)); ab = m((16, 44, 0), .26, .25, (-.06, -.66, -.74), (.05, -.42, -.90), (.0, -.20, -.98))
            F.schreibe('niederstoss', [(0, b, 0), (.34, hoch, 'weich'), (.50, ab, 'schnell'), (.68, ab, 'weich'), (1, b, 'weich')])
            anlegen(F, 'bruell', 48); w = (.05, -.15, .99) if speer else (.05, -.28, .96); h1 = m((8, -13, 0), .02, .0, (-.34, -.12, .93), (-.04, -.10, .99), w, kopf=6); h2 = m((4, -8, 0), .02, .03, (-.60, -.22, .55), (-.10, -.25, .96), w, kopf=-4)
            F.schreibe('bruell', [(0, b, 0), (.20, h1, 'schnell'), (.36, h2, 'weich'), (.50, h1, 'schnell'), (.64, h2, 'weich'), (.78, h1, 'schnell'), (1, b, 'weich')])
        M = lambda r, v, t, l, rr, w=None, **k: F.haltung(f0, r, v, t, {'Left': l, 'Right': rr}, w, ax if w else None, **k)
        ende = lambda n: F.mats(F.cl[n]['row'] + F.cl[n]['len'] - 1)[0]; ruecken, bauch, knie = ende('sterben_hinten'), ende('sterben_vorn'), F.mats(F.cl['sterben_knie']['row'] + 17)[0]
        hoch = M((-8, -26, 6), -.10, .06, ((.75, -.45, .15), (.55, -.45, .55)), ((-.80, -.30, .20), (-.55, -.30, .70)))[0]; weit = M((-14, -40, 10), -.16, .12, ((.85, -.20, .40), (.60, -.15, .75)), ((-.85, -.10, .45), (-.55, .0, .85)))[0]
        krumm = M((10, 40, -6), .06, .16, ((.25, -.55, -.75), (-.70, -.60, .05)), ((-.25, -.50, -.80), (.70, -.60, .05)))[0]; seit = M((55, 6, 14), .05, .10, ((.70, .25, .25), (.60, .10, .60)), ((-.30, -.85, .10), (.45, -.85, .10)))[0]
        fall(F, 'sterben_hinten', 40, [(0, b[0], 0), (.16, hoch, 'aus'), (.30, weit, 'weich'), (.58, ruecken, 'fall'), (1, ruecken, 'weich')], los=.42)
        fall(F, 'sterben_vorn', 40, [(0, b[0], 0), (.20, krumm, 'aus'), (.42, knie, 'weich'), (.72, bauch, 'fall'), (1, bauch, 'weich')], los=.50)
        fall(F, 'sterben_wurf', 36, [(0, b[0], 0), (.12, weit, 'aus'), (.50, ruecken, 'weich'), (1, ruecken, 'weich')], los=.12, arc=lambda t: .55 * np.sin(np.pi * np.clip((t - .06) / .46, 0, 1)) + .05 * np.sin(np.pi * np.clip((t - .52) / .16, 0, 1)))
        fall(F, 'sterben_dreh', 42, [(0, b[0], 0), (.18, seit, 'aus'), (.42, krumm, 'weich'), (.76, bauch, 'fall'), (1, bauch, 'weich')], los=.50, dreh=lambda t: 170 * glatt(min(1, t / .62)))
        fall(F, 'sterben_langsam', 84, [(0, b[0], 0), (.12, krumm, 'aus'), (.30, knie, 'weich'), (.68, knie, 'weich'), (.88, bauch, 'fall'), (1, bauch, 'weich')], los=.70)
        if 'gehen' in F.cl:   # Treffer, Ausweichen, Deckung: vorher kaum sichtbar
            s1 = [(0, b, 0)]
            F.schreibe('treffer', s1 + [(.28, M((-26, -20, 8), -.12, .05, ((.45, -.55, -.45), (.05, -.95, .25)), ((-.60, .05, -.75), (-.35, -.80, .15))), 'schnell'), (.5, M((-20, -14, 6), -.12, .07, ((.40, -.55, -.55), (.0, -.95, .2)), ((-.5, .1, -.8), (-.3, -.85, .1))), 'weich'), (1, b, 'weich')])
            F.schreibe('stolpern', s1 + [(.22, M((-18, -30, 12), -.20, .10, ((.75, -.35, .10), (.45, -.60, .60)), ((-.80, -.10, .05), (-.50, -.40, .70))), 'schnell'), (.5, M((14, 26, -8), -.14, .24, ((.45, -.50, -.70), (.10, -.95, -.10)), ((-.45, -.40, -.75), (-.10, -.60, -.75))), 'weich'), (.72, M((8, 18, -4), -.08, .18, ((.35, -.45, -.75), (.0, -.98, .0)), ((-.35, -.2, -.9), (-.1, -.8, -.4))), 'weich'), (1, b, 'weich')])
            F.schreibe('ausweichen', s1 + [(.34, M((22, -24, 14), -.26, .10, ((.35, -.45, -.70), (-.10, -.98, .10)), ((-.55, .10, -.80), (-.30, -.85, .10))), 'schnell'), (.58, M((18, -16, 10), -.24, .12, ((.35, -.45, -.70), (-.10, -.98, .10)), ((-.5, .1, -.8), (-.3, -.85, .1))), 'weich'), (1, b, 'weich')])
            deck = ((.20, -.86, -.12), (-.42, -.62, .62)); F.schreibe('abwehr_schild', s1 + [(.26, M((26, 12, 0), .10, .13, deck, ((-.45, .45, -.75), (-.15, -.92, .10))), 'schnell'), (.44, M((20, 4, 0), .02, .17, deck, ((-.45, .48, -.74), (-.15, -.92, .05))), 'weich'), (.6, M((22, 8, 0), .06, .14, deck, ((-.45, .45, -.75), (-.15, -.92, .10))), 'weich'), (1, b, 'weich')])
            if ax is not WAFFE: F.schreibe('parade', s1 + [(.34, M((20, -4, -4), .04, .07, ((.30, -.55, -.70), (-.10, -.98, .10)), ((-.30, -.80, .20), (.45, -.55, .65)), (.75, -.25, .60)), 'schnell'), (.55, M((14, -8, -4), -.02, .09, ((.30, -.55, -.70), (-.10, -.98, .10)), ((-.35, -.72, .12), (.42, -.50, .70)), (.80, -.10, .58)), 'weich'), (1, b, 'weich')])
        if art in ('schwert', 'lang', 'speer', 'wurf'):   # Schildkröte: Beine gehen langsam, Schild über dem Kopf, vor dem Leib oder zur Seite
            g = F.cl['gehen']; rx = lambda w: Ro.from_euler('x', w, degrees=True).as_matrix(); rz = lambda w: Ro.from_euler('z', w, degrees=True).as_matrix()
            for name, l, dreh, neig in (('testudo_dach', ((.42, -.50, .62), (-.62, -.10, .72)), rx(-84), 10), ('testudo_vorn', ((.22, -.52, -.82), (-.35, -.92, .12)), rx(-6), 14), ('testudo_links', ((.62, -.30, -.72), (.42, -.80, .22)), rz(78), 8), ('testudo_rechts', ((-.10, -.72, -.68), (-.92, -.30, .10)), rz(-78), 8)):
                c = anlegen(F, name, g['len'], True)
                for j in range(g['len']):
                    f = g['row'] + j; G, h = F.haltung(f, (0, neig, 0), reiter=True, arme={'Left': l, 'Right': ((-.30, .30, -.90), (-.10, -.92, -.05))}); L0 = F.mats(f0)[0][F.ix['LeftHand']]; F.dreh(G, 'LeftHand', dreh @ L0 @ G[F.ix['LeftHand']].T)
                    F.q[c['row'] + j] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + j] = h
        F.sichere(p); print(art, F.d['h'], 'fertig')
if __name__ == '__main__': alles(sys.argv[1], np.load(sys.argv[2] if len(sys.argv) > 2 else '/home/claude/fig/koerper_eu.npz')['A_schwert'])
