"""Bewegungen der Geschützmannschaften (24.12.): aus b2_schwert.json wird b2_geschuetz.json mit kurbeln, wischen, laden, zuenden, ohren, schieben, heben.
Aufruf nach mehr.py:  python3 geschuetz.py ../../proto/figuren
Achsen: rechts der Figur = -x, vorn = -y, oben = +z. WAFFE = Längsachse des Geräts in der rechten Hand (Lunte, Wischer)."""
import sys, json, numpy as np
from scipy.spatial.transform import Rotation as Ro
from figur import WAFFE
from angriffe import Fig, nach
from mehr import anlegen
O = sys.argv[1]; F = Fig(json.load(open(O + '/b2_schwert.json'))); raus = ('testudo_dach', 'testudo_vorn', 'testudo_links', 'testudo_rechts', 'ueberkopf', 'tiefstich', 'draengen', 'niederstoss', 'bruell', 'speerwurf', 'schleuder', 'bogen', 'schild_hoch', 'schild_stoss', 'abwehr_schild')
def packe():   # entfernte Clips auch aus der Tabelle nehmen
    q, h, r = [], [], 0
    F.d['clips'] = [c for c in F.d['clips'] if c['n'] not in raus]
    for c in sorted(F.d['clips'], key=lambda c: c['row']): q.append(F.q[c['row']:c['row'] + c['len']]); h.append(F.hip[c['row']:c['row'] + c['len']]); c['row'] = r; r += c['len']
    F.q = np.concatenate(q); F.hip = np.concatenate(h); F.d['h'] = r; F.cl = {c['n']: c for c in F.d['clips']}
packe(); f0 = F.cl['stehen']['row']; ix = F.ix
def haende(f, R, Li, rumpf=(0, 0, 0), vor=0., tief=0., waffe=None, reiter=False, ell=(-.8, .35, -.45), lell=(.8, .35, -.45), kopf=0.):
    """beide Hände an feste Orte (Figurenraum, Meter); waffe: Richtung des Geräts in der rechten Hand"""
    G, h = F.haltung(f, rumpf, vor, tief, arme={'Left': ((.3, -.3, -.9), (.1, -.9, -.3))}, reiter=reiter, kopf=kopf)
    if R is not None: F.ik(G, h, 'RightArm', 'RightForeArm', 'RightHand', np.asarray(R, 'f8'), ell)
    if Li is not None: F.ik(G, h, 'LeftArm', 'LeftForeArm', 'LeftHand', np.asarray(Li, 'f8'), lell)
    if waffe is not None: F.dreh(G, 'RightHand', nach(G[ix['RightHand']] @ WAFFE, waffe))
    return G, h
b = F.mats(f0)
# Kurbeln an der Winde: beide Hände kreisen gegenläufig versetzt, der Rücken arbeitet mit
anlegen(F, 'kurbeln', 44, True); K = []
for k in range(9):
    a = -k / 8 * 2 * np.pi; c, s = np.cos(a), np.sin(a); K.append((k / 8, haende(f0, (-.24, -.50 + .17 * c, .90 + .17 * s), (.24, -.50 - .17 * c, .90 - .17 * s), (6 * c, 30 + 7 * s, 0), .04, .10 + .02 * s, (.95, -.1, -.3)), 'lin'))
F.schreibe('kurbeln', K)
# Wischer/Ansetzer: Stange zweimal ins Rohr stoßen und zurückziehen
def wi(t, z=1.02): return haende(f0, (-.14, -.12 - .46 * t, z + .06), (.06, -.48 - .40 * t, z + .02), (-22 + 34 * t, 6 + 26 * t, 0), .02 + .26 * t, .05 + .07 * t, (.06, -1, -.04))
anlegen(F, 'wischen', 80, True); F.schreibe('wischen', [(0, wi(0), 0), (.16, wi(1), 'weich'), (.24, wi(.92), 'weich'), (.42, wi(.05), 'weich'), (.56, wi(1), 'schnell'), (.64, wi(1), 'weich'), (.82, wi(.2), 'weich'), (1, wi(0), 'weich')])
# Kugel/Stein vom Boden heben, an die Brust, vorn einlegen
unten = haende(f0, (-.15, -.44, .22), (.15, -.44, .22), (0, 62, 0), .10, .40, kopf=-20); brust = haende(f0, (-.16, -.32, 1.08), (.16, -.32, 1.08), (0, -6, 0), .0, .04); ein = haende(f0, (-.14, -.62, 1.12), (.14, -.62, 1.12), (0, 24, 0), .22, .06); locker = haende(f0, (-.24, -.30, .92), (.24, -.30, .92), (0, 8, 0), 0, .02)
anlegen(F, 'laden', 110, True); F.schreibe('laden', [(0, locker, 0), (.18, unten, 'weich'), (.26, unten, 'weich'), (.46, brust, 'weich'), (.56, brust, 'weich'), (.70, ein, 'weich'), (.80, ein, 'weich'), (1, locker, 'weich')])
# Zünden / Abzug lösen: ausholen, Lunte senken (Schuss bei 0,735), zurückzucken
aus = haende(f0, (-.42, -.22, 1.42), (.30, -.22, 1.05), (-14, -4, 0), -.04, .02, (-.15, -.70, .70)); ab = haende(f0, (-.30, -.66, 1.20), (.26, .05, 1.02), (16, 16, 0), .20, .08, (.02, -.96, -.26)); zuck = haende(f0, (-.44, -.30, 1.18), (.14, -.10, 1.60), (-30, 14, 8), -.20, .16, (-.35, -.80, .45), kopf=14)
anlegen(F, 'zuenden', 74); F.schreibe('zuenden', [(0, b, 0), (.26, aus, 'weich'), (.50, aus, 'weich'), (.70, ab, 'weich'), (.735, ab, 'weich'), (.80, zuck, 'schnell'), (.90, zuck, 'weich'), (1, b, 'weich')])
# Abwenden, Hände an die Ohren
oh = haende(f0, (-.15, -.20, 1.37), (.05, -.27, 1.37), (-34, 26, 6), -.10, .20, ell=(-1, -.2, .1), lell=(1, -.2, .1), kopf=16)
anlegen(F, 'ohren', 60); F.schreibe('ohren', [(0, b, 0), (.18, oh, 'schnell'), (.66, oh, 'weich'), (1, b, 'weich')])
# Hebebaum: Geschütz richten (ruckweise)
def he(t): return haende(f0, (-.12, -.42, .62 + .34 * t), (.14, -.52, .60 + .36 * t), (0, 44 - 30 * t, 0), .08, .26 - .18 * t, (.10, -.85, -.5 + .4 * t))
anlegen(F, 'heben', 70, True); F.schreibe('heben', [(0, he(0), 0), (.22, he(.75), 'weich'), (.34, he(.6), 'weich'), (.52, he(1), 'schnell'), (.72, he(1), 'weich'), (1, he(0), 'weich')])
# Schieben: Gehschritt, Körper gegen das Gerät gestemmt
for n, alt in (('schieben', 'gehen'),):
    g = F.cl[alt]; c = anlegen(F, n, g['len'], True); 
    for k in ('speed',):
        if k in g: c[k] = g[k]
    for j in range(g['len']):
        u = np.sin(j / g['len'] * 4 * np.pi) * .02; X = F.mats(g['row'] + j)[1]; G, h = haende(g['row'] + j, X + [-.22, -.62, .16 + u], X + [.22, -.62, .16 + u], (0, 34, 0), reiter=True); F.q[c['row'] + j] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + j] = h
F.d['art'] = 'geschuetz'; F.sichere(O + '/b2_geschuetz.json'); print('geschuetz fertig', F.d['h'])
