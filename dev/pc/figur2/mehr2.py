"""Zweite Lage Bewegungen (24.12., „doppelt so viele Animationen“): weitere Hiebe, Stiche, Treffer, Tode, Regungen im Stand, Jubel, Hinken, Flucht mit Blick zurück.
Hängt Clips an b2_*.json an (erneuter Lauf ersetzt sie). Der Schlachtkern wählt sie als Varianten (ALT in schlacht_spiel.html).
Aufruf nach mehr.py:  python3 mehr2.py ../../proto/figuren"""
import sys, json, glob, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from figur import WAFFE
from angriffe import Fig, eul
from mehr import anlegen, fall, glatt
NEU = ('schlag_a2', 'schlag_a3', 'schlag_b2', 'schlag_b3', 'schlag_c2', 'schlag_c3', 'stoss_speer2', 'stoss_speer3', 'ueberkopf2', 'schild_stoss2', 'treffer2', 'treffer3', 'stolpern2', 'ausweichen2', 'abwehr_schild2', 'sterben_seite', 'sterben_bauch', 'sterben_starr', 'sterben_schleppen', 'umsehen', 'helm', 'schultern', 'strecken', 'waffe_heben', 'jubeln2', 'jubeln3', 'bruell2', 'fliehen2', 'hinken', 'stoss_reiter2', 'schlag_reiter2', 'schlag_reiter3', 'treffer_reiter2', 'reiten_umsehen')
def kuerze(F):
    alt = [c for c in F.d['clips'] if c['n'] in NEU]
    if alt: h = min(c['row'] for c in alt); F.q = F.q[:h].copy(); F.hip = F.hip[:h].copy(); F.d['clips'] = [c for c in F.d['clips'] if c['n'] not in NEU]; F.d['h'] = h
    F.cl = {c['n']: c for c in F.d['clips']}
AX = np.load('/home/claude/fig/koerper_eu.npz')['A_schwert']
for p in sorted(glob.glob(sys.argv[1] + '/b2_*.json')):
    art = os.path.basename(p)[3:-5]
    if art in ('pferd', 'elefant'): continue
    F = Fig(json.load(open(p))); kuerze(F); f0 = F.cl['kampf_bereit']['row']; b = F.mats(f0); nah = art in ('schwert', 'lang'); sp = art in ('speer', 'wurf'); ax = WAFFE if sp or art in ('sarissa', 'r_lanze', 'r_wurf', 'geschuetz') else AX; reiter = art.startswith('r_'); n0 = len(F.cl)
    m = lambda r, v, t, o, u, w, **k: F.haltung(f0, r, v, t, {'Right': (o, u), **k.pop('mit', {})}, w, ax, **k)
    M = lambda r, v, t, l, rr, w=None, f=f0, **k: F.haltung(f, r, v, t, {**({'Left': l} if l else {}), **({'Right': rr} if rr else {})}, w, ax if w else None, **k)
    def angriff(name, n, aus, hit, na, t=(.32, .50, .64)): anlegen(F, name, n); F.schreibe(name, [(0, b, 0), (t[0], m(*aus), 'weich'), (t[1], m(*hit), 'schnell'), (t[2], m(*na), 'weich'), (1, b, 'weich')])
    if nah:
        # tiefer Ausfallstich unter dem Schild durch
        angriff('schlag_a2', 34, ((-30, 6, 0), -.06, .10, (-.46, .58, -.66), (-.10, -.94, -.10), (.02, -1, .10)), ((34, 24, 0), .46, .20, (.02, -.92, -.40), (.10, -.99, .10), (.05, -1, .08)), ((28, 20, 0), .44, .20, (.0, -.88, -.46), (.12, -.99, .05), (.06, -1, .03)))
        # hoher Stich ins Gesicht, Hand gedreht
        angriff('schlag_a3', 30, ((-34, -4, 0), -.05, .02, (-.60, .30, .52), (-.10, -.60, .75), (.04, -.98, .10)), ((32, 14, 0), .30, .06, (.0, -.96, .22), (.08, -.99, -.05), (.03, -1, -.14)), ((24, 10, 0), .26, .06, (.0, -.94, .15), (.10, -.98, -.05), (.05, -1, -.12)))
        # Rückhandhieb von links oben
        angriff('schlag_b2', 36, ((38, -6, 6), .0, .05, (.45, -.62, .42), (.25, .20, .90), (.60, .25, .75)), ((-10, 16, -4), .30, .09, (-.30, -.92, -.05), (-.30, -.94, -.08), (-.35, -.92, -.20)), ((-30, 18, -6), .28, .10, (-.72, -.60, -.28), (-.70, -.66, -.22), (-.80, -.45, -.40)))
        # Finte, dann schwerer Hieb
        anlegen(F, 'schlag_b3', 46); F.schreibe('schlag_b3', [(0, b, 0), (.14, m((-18, -4, 0), -.02, .03, (-.45, .10, .60), (-.05, .10, .95), (.02, .30, .95)), 'weich'), (.24, m((10, 6, 0), .08, .05, (-.10, -.80, .30), (.05, -.75, .60), (.02, -.80, .55)), 'schnell'), (.38, m((-28, -10, 0), .06, .02, (-.42, .20, .85), (-.05, .60, .80), (.05, .85, .50)), 'weich'), (.50, m((30, 22, 0), .36, .14, (.0, -.92, -.18), (.12, -.95, -.28), (.10, -.86, -.50)), 'schnell'), (.64, m((36, 26, 0), .34, .15, (.20, -.74, -.62), (.30, -.72, -.62), (.35, -.60, -.70)), 'weich'), (1, b, 'weich')])
        # aufsteigender Hieb von unten rechts
        angriff('schlag_c2', 34, ((-40, 14, -4), -.02, .14, (-.62, .40, -.66), (-.50, .10, -.86), (-.35, .15, -.92)), ((18, 2, 4), .28, .05, (-.05, -.96, .10), (.10, -.88, .46), (.10, -.72, .68)), ((36, -6, 6), .26, .02, (.35, -.72, .58), (.40, -.40, .82), (.45, -.10, .88)))
        # waagrechter Rundschlag mit Schritt
        angriff('schlag_c3', 40, ((-52, 0, -4), -.08, .06, (-.92, .30, .18), (-.75, .35, .55), (-.62, .62, .45)), ((22, 10, 0), .34, .10, (-.12, -.98, .06), (.15, -.98, .02), (.10, -.99, .0)), ((54, 8, 0), .32, .10, (.60, -.76, .0), (.92, -.38, .0), (.98, .0, .05)))
        angriff('ueberkopf2', 38, ((-6, -18, 0), -.06, -.0, (-.20, -.10, .97), (.10, .70, .70), (.15, .90, .40)), ((10, 32, 0), .38, .20, (.02, -.86, -.45), (.06, -.80, -.60), (.04, -.72, -.70)), ((12, 38, 0), .38, .23, (.05, -.66, -.75), (.10, -.55, -.82), (.08, -.40, -.92)))
    if sp:
        angriff('stoss_speer2', 32, ((-30, -4, 0), -.06, .02, (-.60, .35, .40), (-.20, -.50, .60), (.02, -1, .04)), ((32, 16, 0), .34, .06, (-.02, -.96, .12), (.05, -1, -.02), (.02, -.99, -.10)), ((24, 12, 0), .30, .06, (-.05, -.92, .05), (.05, -1, -.05), (.03, -.99, -.10)))
        angriff('stoss_speer3', 34, ((-28, 10, 0), -.04, .16, (-.40, .68, -.62), (-.14, -.70, -.55), (.02, -.97, -.22)), ((32, 24, 0), .42, .22, (-.02, -.86, -.52), (.06, -.96, -.24), (.03, -.94, -.34)), ((26, 20, 0), .40, .21, (-.05, -.80, -.60), (.05, -.96, -.28), (.03, -.94, -.34)))
    if nah or sp:
        s0 = ((.30, -.68, -.62), (-.22, -.95, .05)); s1 = ((.28, -.90, .10), (.02, -.92, .40)); w = (-.45, .45, -.75), (-.15, -.92, .10)
        anlegen(F, 'schild_stoss2', 28); F.schreibe('schild_stoss2', [(0, b, 0), (.28, M((30, 14, 0), -.04, .14, s0, w), 'weich'), (.50, M((-24, 4, 0), .34, .02, s1, w), 'schnell'), (.62, M((-20, 6, 0), .32, .03, s1, w), 'weich'), (1, b, 'weich')])
        deck = ((.10, -.70, .52), (-.55, -.45, .70)); anlegen(F, 'abwehr_schild2', 26); F.schreibe('abwehr_schild2', [(0, b, 0), (.26, M((18, 18, 6), .02, .20, deck, w), 'schnell'), (.46, M((14, 22, 6), -.04, .24, deck, w), 'weich'), (1, b, 'weich')])
        hoch = (.05, -.10, .99); zu = lambda s: M((6, -10 + 6 * s, 0), .0, .03 * s, None, ((-.40, -.30 + .2 * s, .86), (-.08, -.15, .98)), hoch)
        anlegen(F, 'jubeln2', 60, True); F.schreibe('jubeln2', [(k / 6, zu(k % 2) if k not in (0, 6) else zu(0), 'schnell' if k % 2 == 0 else 'weich') for k in range(7)])
        weit = lambda s: M((-4 + 8 * s, -16, 4 * s), .0, .02, ((.70, -.20, .68 + .1 * s), (.45, -.15, .88)), ((-.70, -.20, .68 - .1 * s), (-.45, -.15, .88)), (-.30, -.10, .95), kopf=8)
        anlegen(F, 'jubeln3', 72, True); F.schreibe('jubeln3', [(0, weit(0), 0), (.25, weit(1), 'weich'), (.5, weit(0), 'weich'), (.75, weit(-1), 'weich'), (1, weit(0), 'weich')])
        # Waffe gegen den Schild schlagen, dazu brüllen
        sch = ((.30, -.80, -.35), (-.45, -.85, .25)); an = M((14, -2, 0), .02, .02, sch, ((-.10, -.80, .10), (.55, -.80, .25)), (.75, -.45, .50)); aus = M((-14, -6, 0), .0, .02, sch, ((-.60, -.45, .30), (-.10, -.75, .65)), (.10, -.45, .90))
        anlegen(F, 'bruell2', 54); F.schreibe('bruell2', [(0, b, 0), (.14, aus, 'weich'), (.24, an, 'schnell'), (.38, aus, 'weich'), (.48, an, 'schnell'), (.62, aus, 'weich'), (.72, an, 'schnell'), (1, b, 'weich')])
    if not reiter and 'gehen' in F.cl:
        k = M((30, -4, 10), -.10, .06, ((.70, -.10, -.40), (.35, -.60, .50)), ((-.40, -.60, -.55), (.05, -.95, .15))); k2 = M((24, 4, 8), -.10, .09, ((.60, -.15, -.55), (.25, -.70, .40)), ((-.40, -.55, -.65), (.0, -.95, .1)))
        anlegen(F, 'treffer2', 26); F.schreibe('treffer2', [(0, b, 0), (.26, k, 'schnell'), (.5, k2, 'weich'), (1, b, 'weich')])
        g = M((6, 38, 0), -.14, .12, ((.25, -.55, -.75), (-.60, -.60, .10)), ((-.35, -.45, -.80), (.20, -.85, -.10))); g2 = M((4, 32, 0), -.12, .14, ((.25, -.50, -.78), (-.55, -.62, .10)), ((-.35, -.45, -.80), (.15, -.85, -.10)))
        anlegen(F, 'treffer3', 30); F.schreibe('treffer3', [(0, b, 0), (.24, g, 'schnell'), (.55, g2, 'weich'), (1, b, 'weich')])
        anlegen(F, 'stolpern2', 34); F.schreibe('stolpern2', [(0, b, 0), (.22, M((-26, 14, -10), .10, .16, ((.80, -.20, -.10), (.60, -.40, .50)), ((-.70, .20, -.40), (-.60, -.50, .30))), 'schnell'), (.48, M((10, 34, 4), .20, .30, ((.50, -.60, -.50), (.30, -.80, -.40)), ((-.50, -.30, -.70), (-.20, -.80, -.40))), 'weich'), (.72, M((4, 18, 0), .08, .16, ((.40, -.5, -.7), (.1, -.95, .0)), ((-.45, -.2, -.8), (-.2, -.9, -.1))), 'weich'), (1, b, 'weich')])
        anlegen(F, 'ausweichen2', 24); F.schreibe('ausweichen2', [(0, b, 0), (.36, M((-20, 26, -18), -.10, .28, ((.35, -.5, -.7), (-.1, -.98, .1)), ((-.6, .1, -.7), (-.3, -.85, .2))), 'schnell'), (.6, M((-16, 20, -12), -.10, .24, ((.35, -.5, -.7), (-.1, -.98, .1)), ((-.55, .1, -.75), (-.3, -.85, .15))), 'weich'), (1, b, 'weich')])
        ende = lambda n: F.mats(F.cl[n]['row'] + F.cl[n]['len'] - 1)[0]; ruecken, bauch, knie = ende('sterben_hinten'), ende('sterben_vorn'), F.mats(F.cl['sterben_knie']['row'] + 17)[0]
        rot = lambda R, w: Ro.from_euler('z', w, degrees=True).as_matrix() @ R
        halt = M((8, 44, -4), .04, .18, ((.20, -.50, -.80), (-.75, -.55, .05)), ((-.20, -.50, -.80), (.75, -.55, .05)))[0]; tau = M((-30, -12, 16), -.12, .10, ((.80, .0, .10), (.60, -.30, .50)), ((-.70, .20, -.30), (-.60, -.40, .30)))[0]; starr = M((0, -14, 0), -.06, .0, ((.40, -.10, -.85), (.20, -.25, -.92)), ((-.40, -.10, -.85), (-.20, -.25, -.92)))[0]
        fall(F, 'sterben_seite', 44, [(0, b[0], 0), (.18, tau, 'aus'), (.40, rot(knie, 40), 'weich'), (.72, rot(ruecken, 75), 'fall'), (1, rot(ruecken, 75), 'weich')], los=.46)
        fall(F, 'sterben_bauch', 66, [(0, b[0], 0), (.14, halt, 'aus'), (.42, halt, 'weich'), (.58, knie, 'weich'), (.82, rot(bauch, -30), 'fall'), (1, rot(bauch, -30), 'weich')], los=.60)
        fall(F, 'sterben_starr', 34, [(0, b[0], 0), (.16, starr, 'aus'), (.62, ruecken, 'fall'), (1, ruecken, 'weich')], los=.18)
        s = F.cl['stehen_bereit']['row']; r0 = F.mats(s); fr = lambda r, v=0., t=0., l=None, rr=None, w=None, **k: M(r, v, t, l, rr, w, f=s, **k)
        anlegen(F, 'umsehen', 96); F.schreibe('umsehen', [(0, r0, 0), (.18, fr((34, 0, 0)), 'weich'), (.36, fr((38, 2, 0)), 'weich'), (.58, fr((-36, 0, 0)), 'weich'), (.78, fr((-32, -4, 0)), 'weich'), (1, r0, 'weich')])
        li = ((.45, -.55, .55), (-.55, -.10, .80)); anlegen(F, 'schultern', 70); F.schreibe('schultern', [(0, r0, 0), (.2, fr((10, -10, 4), 0, 0), 'weich'), (.4, fr((-10, -12, -4), 0, 0), 'weich'), (.62, fr((0, 10, 0), .02, .03), 'weich'), (1, r0, 'weich')])
        if art in ('schwert', 'lang', 'speer', 'wurf', 'sarissa', 'geschuetz'):   # rechte Hand hebt und prüft die Waffe
            anlegen(F, 'waffe_heben', 76); F.schreibe('waffe_heben', [(0, r0, 0), (.24, fr((8, 6, 0), 0, 0, None, ((-.25, -.62, -.50), (.30, -.70, .62)), (.25, -.35, .90)), 'weich'), (.44, fr((12, 8, 0), 0, 0, None, ((-.25, -.62, -.45), (.40, -.60, .68)), (.55, -.25, .80)), 'weich'), (.64, fr((8, 6, 0), 0, 0, None, ((-.25, -.62, -.50), (.30, -.70, .62)), (.10, -.45, .88)), 'weich'), (1, r0, 'weich')])
        if art in ('bogen', 'armbrust', 'schleuder', 'geschuetz'): anlegen(F, 'strecken', 84); F.schreibe('strecken', [(0, r0, 0), (.3, fr((-8, -20, 6), 0, 0, None, ((-.60, .10, .80), (-.15, .20, .97)), kopf=-6), 'weich'), (.55, fr((10, -22, -6), 0, 0, None, ((-.60, .05, .82), (.10, .25, .96)), kopf=-6), 'weich'), (1, r0, 'weich')])
        anlegen(F, 'helm', 60); F.schreibe('helm', [(0, r0, 0), (.30, fr((-6, 6, 0), 0, 0, None, ((-.45, -.60, .55), (.62, .10, .78))) if art in ('bogen', 'geschuetz', 'schleuder') else fr((-6, 14, 0), .02, .02), 'weich'), (.60, fr((-4, 9, 0), 0, 0, None, ((-.45, -.58, .58), (.60, .15, .78))) if art in ('bogen', 'geschuetz', 'schleuder') else fr((6, 12, 0), .02, .02), 'weich'), (1, r0, 'weich')])
        g = F.cl['gehen']; c = anlegen(F, 'hinken', g['len'], True)
        if 'speed' in g: c['speed'] = g['speed'] * .8
        for j in range(g['len']):
            u = j / g['len'] * 2 * np.pi; G, h = F.haltung(g['row'] + j, (6 * np.sin(u), 22 + 7 * np.cos(u), 9 * np.sin(u)), reiter=True, arme={'Left': ((.30, -.45, -.82), (-.55, -.70, .10))} if art != 'bogen' else {}); F.q[c['row'] + j] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + j] = h - [0, 0, .035 * (1 + np.cos(u))]
        g = F.cl['fliehen']; c = anlegen(F, 'fliehen2', g['len'], True)
        if 'speed' in g: c['speed'] = g['speed']
        for j in range(g['len']): G, h = F.haltung(g['row'] + j, (34, 6, 0), reiter=True, arme={'Right': ((-.75, .10, .10), (-.30, -.30, .85)), 'Left': ((.70, .15, .05), (.35, -.35, .80))} if art not in ('bogen', 'muskete', 'armbrust') else {}); F.dreh(G, 'Head', eul(38, -6)); F.q[c['row'] + j] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + j] = h
    if reiter:
        r = F.cl['reiten']['row']; R0 = F.mats(r); q = lambda ru, o, u, w: F.haltung(r, ru, 0, 0, {'Right': (o, u)}, w, ax, reiter=True)
        def ra(name, n, a, hi, na): anlegen(F, name, n); F.schreibe(name, [(0, R0, 0), (.30, a, 'weich'), (.50, hi, 'schnell'), (.64, na, 'weich'), (1, R0, 'weich')])
        if art != 'r_bogen':
            ra('stoss_reiter2', 32, q((-26, -6, 0), (-.62, .30, .40), (-.20, -.50, .66), (-.02, -.99, -.10)), q((26, 22, 6), (-.10, -.92, .05), (-.02, -.96, -.26), (.0, -.92, -.40)), q((20, 18, 4), (-.14, -.86, -.10), (-.03, -.96, -.26), (.0, -.92, -.40)))
            ra('schlag_reiter2', 36, q((-40, -2, -8), (-.80, .20, .55), (-.45, .30, .84), (-.30, .40, .86)), q((-18, 22, -14), (-.62, -.72, -.10), (-.45, -.80, -.38), (-.35, -.76, -.55)), q((-30, 26, -16), (-.72, -.30, -.60), (-.60, -.10, -.78), (-.55, .20, -.80)))
            ra('schlag_reiter3', 36, q((30, -6, 8), (.35, -.65, .60), (.20, .10, .95), (.45, .20, .86)), q((8, 20, 6), (.05, -.92, .05), (.10, -.95, -.25), (.10, -.86, -.50)), q((-20, 18, -4), (-.55, -.70, -.35), (-.55, -.70, -.45), (-.60, -.50, -.62)))
        anlegen(F, 'treffer_reiter2', 28); z = lambda ru: F.haltung(r, ru, 0, 0, {}, reiter=True); F.schreibe('treffer_reiter2', [(0, R0, 0), (.26, z((26, 24, 14)), 'schnell'), (.5, z((20, 18, 10)), 'weich'), (1, R0, 'weich')])
        anlegen(F, 'reiten_umsehen', 90); F.schreibe('reiten_umsehen', [(0, R0, 0), (.2, z((30, 0, 0)), 'weich'), (.42, z((26, -4, 0)), 'weich'), (.62, z((-32, 0, 0)), 'weich'), (.8, z((-28, 4, 0)), 'weich'), (1, R0, 'weich')])
    F.sichere(p); print(art, 'vorher', n0, 'nachher', len(F.cl), 'Zeilen', F.d['h'], os.path.getsize(p) // 1024, 'KB')
