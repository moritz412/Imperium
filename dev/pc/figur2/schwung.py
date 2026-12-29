"""Wucht und Vielfalt (29.12.): Angriffe mit Ausfallschritt, Hüfte vor Schulter vor Arm und Nachschwung; Treffer mit Kopfschlag, Knicken und Rückschritt;
Stürze mit nachziehenden Gliedern; Jubel in mehreren Arten. LETZTER Schritt nach aufnahme.py, einmal je Datei (Kennzeichen `schwung`):
  python3 schwung.py <ordner mit b2_*.json> [art …]
Cliplängen und Trefferzeitpunkt (Hälfte des Clips) bleiben: am Kampfausgang ändert sich nichts. Arme, Waffe und Schild werden am Brustkorb mitgeführt
(beide Arme mit demselben Versatz), damit beidhändige Griffe halten. Achsen: vorn = -y, rechts = -x, oben = +z."""
import sys, os, json, base64, numpy as np
from scipy.spatial.transform import Rotation as Ro, Slerp
from angriffe import Fig, eul

sm = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
def kurve(t, pkte):   # weiche Kurve durch (Zeit, Wert)
    T, V = zip(*pkte); k = max(0, min(len(T) - 2, np.searchsorted(T, t, 'right') - 1)); u = sm((t - T[k]) / (T[k + 1] - T[k])); return V[k] * (1 - u) + V[k + 1] * u
KURZ = ('LeftShoulder', 'RightShoulder')
SCHILD = ('schwert', 'lang', 'speer', 'wurf', 'schleuder')
ARTEN = ('armbrust', 'bogen', 'fahne', 'lang', 'muskete', 'pike', 'sarissa', 'schleuder', 'schwert', 'speer', 'stange', 'wurf', 'zweihand', 'r_bogen', 'r_lanze', 'r_wurf')
#            Schritt m, Verdrehung aus / durch (Grad)
ANGRIFF = dict(schlag_a=(.22, -13, 13), schlag_a_b=(.16, -10, 10), schlag_a2=(.20, -12, 12), schlag_a3=(.20, -12, 12), schlag_b=(.24, -17, 15), schlag_b_b=(.18, -14, 13),
               schlag_b2=(.20, 14, -14), schlag_b3=(.24, -15, 15), schlag_c=(.18, -18, 18), schlag_c2=(.18, -16, 16), schlag_c3=(.22, -20, 20), stoss_speer=(.28, -15, 12),
               stoss_speer2=(.26, -15, 12), stoss_speer3=(.30, -15, 12), ueberkopf=(.28, -12, 14), ueberkopf2=(.30, -8, 10), tiefstich=(.24, -12, 12), niederstoss=(.20, -8, 8),
               schild_stoss=(.22, 8, -12), schild_stoss2=(.24, 8, -12), sarissa_stoss=(.10, -8, 8), speerwurf=(.30, -18, 16),
               stoss_reiter=(0, -12, 10), stoss_reiter2=(0, -12, 10), schlag_reiter=(0, -16, 16), schlag_reiter2=(0, -16, 16), schlag_reiter3=(0, 14, -14), wurf_reiter=(0, -16, 16))
#            Rückschritt m, Knicken m, Kopfschlag (Grad)
TREFFER = dict(treffer=(.16, .055, 17), treffer2=(.20, .07, 14), treffer3=(.14, .08, 20), stolpern=(.30, .06, 12), stolpern2=(0, .03, 10), abwehr_schild=(.12, .05, 6),
               abwehr_schild2=(.10, .04, 5), parade=(.06, .03, 3), treffer_reiter=(0, 0, 18), treffer_reiter2=(0, 0, 16))

class Clip:
    def __init__(s, F, c):
        s.F, s.c, s.n = F, c, c['len']; r = slice(c['row'], c['row'] + s.n); s.G = Ro.from_quat(F.q[r].reshape(-1, 4)).as_matrix().reshape(s.n, F.n, 3, 3); s.h = F.hip[r].copy()
        s.extra = [i for i in range(F.n) if F.pa[i] == -2]; s.fr = F.frei[r].copy(); s.X = np.array([s.welt(s.G[f], s.h[f], s.fr[f]) for f in range(s.n)])
        br = F.ix['Spine1']; inv = s.G[:, br].transpose(0, 2, 1)
        s.rel = inv[:, None] @ s.G; s.ort = np.einsum('fij,fkj->fki', inv, s.X - s.X[:, br:br + 1])   # alles relativ zum Brustkorb
        s.arme = [j for a in KURZ for j in F.nk[a]]
    def welt(s, G, h, fr):
        F = s.F; X = np.zeros((F.n, 3)); X[0] = h; k = 0
        for i in range(1, F.n):
            if F.pa[i] == -2: X[i] = fr[k]; k += 1
            else: X[i] = X[F.pa[i]] + G[F.pa[i]] @ (F.J[i] - F.J[F.pa[i]])
        return X
    def zwischen(s, A, t):   # Drehungen A (n, k, 3, 3) zum Zeitpunkt t (0..1)
        x = np.clip(t, 0, 1) * (s.n - 1); a = int(x); b = min(a + 1, s.n - 1); u = x - a
        P, Q = Ro.from_matrix(A[a]), Ro.from_matrix(A[b]); return (P * Ro.from_rotvec((P.inv() * Q).as_rotvec() * u)).as_matrix()
    def arme_dran(s, G, h, t, kopf_t=None):
        """Arme und Zusatzknochen aus dem Clip zum Zeitpunkt t an den (neuen) Brustkorb hängen"""
        F = s.F; br = F.ix['Spine1']; R = s.zwischen(s.rel[:, s.arme + s.extra], t)
        for k, j in enumerate(s.arme + s.extra): G[j] = G[br] @ R[k]
        x = np.clip(t, 0, 1) * (s.n - 1); a = int(x); b = min(a + 1, s.n - 1); u = x - a
        X = s.welt(G, h, np.zeros((len(s.extra), 3)))
        return np.array([X[br] + G[br] @ (s.ort[a, j] * (1 - u) + s.ort[b, j] * u) for j in s.extra]).reshape(len(s.extra), 3)
    def schreibe(s, G, h, fr):
        F = s.F; r = slice(s.c['row'], s.c['row'] + s.n); F.q[r] = Ro.from_matrix(G.reshape(-1, 3, 3)).as_quat().reshape(s.n, F.n, 4); F.hip[r] = h; F.frei[r] = fr

def beine(F, G, h, X0, Gq, ziel, heb):
    """Füße auf ziel {Seite: Ort}, Fußlage wie in der Quelle, Ferse bei Bedarf um heb Grad angehoben"""
    for S, sg in (('Left', 1), ('Right', -1)):
        fi, zi = F.ix[S + 'Foot'], F.ix[S + 'ToeBase']; knie = X0[F.ix[S + 'Leg']] - (X0[F.ix[S + 'UpLeg']] + X0[fi]) / 2
        if np.linalg.norm(knie) < .03: knie = np.array([sg * .12, -1, .05])
        F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', ziel[S], knie)
        R = Ro.from_euler('x', heb.get(S, 0), degrees=True).as_matrix(); G[fi] = R @ Gq[fi]; G[zi] = Gq[zi]

def angriff(F, c, schritt, aus, durch, vorn):
    K = Clip(F, c); hinten = 'Right' if vorn == 'Left' else 'Left'; reiter = schritt == 0
    G2, h2, fr2 = K.G.copy(), K.h.copy(), K.fr.copy()
    tw = lambda t: kurve(t, [(0, 0), (.28, aus), (.34, aus), (.52, durch * .85), (.66, durch), (.80, durch * .45), (1, 0)])
    for f in range(K.n):
        t = f / (K.n - 1); G = K.G[f].copy(); h = K.h[f].copy()
        # Hüfte führt, Brust folgt, der Kopf bleibt beim Gegner
        hu = tw(min(1, t + .05)) * (.25 if reiter else .55); br = tw(min(1, t + .015)) * (.75 if reiter else .45)
        R = eul(hu, 0)
        if reiter: F.dreh(G, 'LowerBack', eul(hu + br, 0))
        else:
            for j in range(F.n):
                if F.pa[j] != -2: G[j] = R @ G[j]
            F.dreh(G, 'LowerBack', eul(br, 0))
        ges = hu + br; F.dreh(G, 'Neck', eul(-ges * .55, 0)); F.dreh(G, 'Head', eul(-ges * .35, 0))
        vor = kurve(t, [(0, 0), (.24, 0), (.45, 1), (.68, 1), (.92, 0), (1, 0)])
        gew = kurve(t, [(0, 0), (.26, -.5), (.50, 1), (.68, .85), (1, 0)])   # Gewicht: erst zurück aufs hintere Bein, dann nach vorn und hinein
        if not reiter:
            h = h + np.array([0, -gew * schritt * .34, -max(0, gew) * schritt * .10 - abs(min(0, gew)) * .025])
        # Arm und Waffe: beim Ausholen leicht voraus, nach dem Treffer nachschwingen (im Trefferbild unverändert)
        ta = t - kurve(t, [(0, 0), (.50, 0), (.66, .085), (.82, .055), (1, 0)]) + kurve(t, [(0, 0), (.22, .04), (.46, 0), (1, 0)])
        fr2[f] = K.arme_dran(G, h, ta)
        if F.d['art'] in SCHILD: F.dreh(G, 'LeftArm', eul(-ges * .8, 0))   # der Schild bleibt zum Gegner gewandt
        if not reiter:
            X0 = K.X[f]; ziel = {S: X0[F.ix[S + 'Foot']].copy() for S in ('Left', 'Right')}
            luft = sum(np.sin(np.pi * np.clip((t - a0) / (a1 - a0), 0, 1)) ** .5 for a0, a1 in ((.22, .47), (.66, .94)))   # erst abheben, dann wandern
            ziel[vorn] += np.array([0, -schritt * vor, .075 * luft])
            ferse = kurve(t, [(0, 0), (.34, 0), (.52, 24), (.68, 18), (.95, 0), (1, 0)]); ziel[hinten] += np.array([0, -.03, .045]) * (ferse / 24)
            beine(F, G, h, X0, K.G[f], ziel, {hinten: ferse})
        G2[f], h2[f] = G, h
    K.schreibe(G2, h2, fr2)

def treffer(F, c, rueck, knick, kopf, vorn):
    K = Clip(F, c); hinten = 'Right' if vorn == 'Left' else 'Left'; reiter = c['n'].endswith(('reiter', 'reiter2')) or F.d['art'].startswith('r_')
    G2, h2, fr2 = K.G.copy(), K.h.copy(), K.fr.copy()
    for f in range(K.n):
        t = f / (K.n - 1); G = K.G[f].copy(); h = K.h[f].copy()
        schlag = kurve(t, [(0, 0), (.16, 1), (.34, .45), (.55, -.22), (.8, .05), (1, 0)]); k2 = kurve(t, [(0, 0), (.24, 1), (.44, .2), (.66, -.28), (1, 0)])
        F.dreh(G, 'Spine', eul(0, -schlag * kopf * .30)); F.dreh(G, 'Neck', eul(0, -k2 * kopf * .55)); F.dreh(G, 'Head', eul(k2 * kopf * .2, -k2 * kopf * .65, k2 * kopf * .25))
        sack = kurve(t, [(0, 0), (.14, .25), (.34, 1), (.58, .55), (1, 0)])
        zur = kurve(t, [(0, 0), (.08, 0), (.40, 1), (.62, 1), (.94, 0), (1, 0)])
        if not reiter: h = h + np.array([0, rueck * .5 * zur, -knick * sack])
        fr2[f] = K.arme_dran(G, h, t - kurve(t, [(0, 0), (.12, .09), (.45, .05), (.75, .02), (1, 0)]))   # die Arme hinken dem Stoß hinterher
        if not reiter and F.cl.get('sterben_vorn'):
            X0 = K.X[f]; ziel = {S: X0[F.ix[S + 'Foot']].copy() for S in ('Left', 'Right')}
            ziel[hinten] += np.array([0, rueck * zur, .05 * np.sin(np.pi * np.clip((t - .08) / .32, 0, 1)) * (rueck > 0) + .035 * np.sin(np.pi * np.clip((t - .62) / .32, 0, 1)) * (rueck > 0)])
            beine(F, G, h, X0, K.G[f], ziel, {})
        G2[f], h2[f] = G, h
    K.schreibe(G2, h2, fr2)

def sturz(F, c):
    """Arme und Kopf ziehen dem Rumpf nach und federn beim Aufschlag nach; die Endlage bleibt unverändert"""
    K = Clip(F, c); G2, h2, fr2 = K.G.copy(), K.h.copy(), K.fr.copy(); hand = [F.ix['LeftHand'], F.ix['RightHand']]
    for f in range(K.n):
        t = f / (K.n - 1)
        for staerke in (1., .6, .3, 0.):
            G = K.G[f].copy(); h = K.h[f].copy()
            w = staerke * kurve(t, [(0, 0), (.10, 1), (.60, 1), (.86, 0), (1, 0)])
            if w > 0:   # Kopf schleudert nach
                a = K.zwischen(K.rel[:, [F.ix['Head']]], t - w * 3.0 / K.n * 1.0)[0]; b = K.rel[f, F.ix['Head']]; d = Ro.from_matrix(a @ b.T).as_rotvec(); F.dreh(G, 'Head', G[F.ix['Spine1']] @ Ro.from_rotvec(d).as_matrix() @ G[F.ix['Spine1']].T)
            fr = K.arme_dran(G, h, t - w * 4.0 / K.n)
            X = K.welt(G, h, fr)
            if X[hand, 2].min() >= min(.035, K.X[f, hand, 2].min() - .02): break   # keine Hand durch den Boden
        G2[f], h2[f], fr2[f] = G, h, fr
    K.schreibe(G2, h2, fr2)

# ---- Jubel ----------------------------------------------------------------
def tief_maske(F):
    """wie jubelTief im Schlachtkern, für den bisherigen Clip „jubeln“ festgehalten (Wechsel-Sperre ändert sich durch neue Jubel nicht)"""
    c = F.cl['jubeln']; hd = [F.ix['LeftHand'], F.ix['RightHand']]; ziel = F.d.get('ruhe_hand')
    ort = lambda r: F.welt(*F.mats(r))[hd]
    if not ziel: ziel = ort(F.cl['stehen']['row'])
    a = [np.linalg.norm(ort(c['row'] + f) - np.array(ziel), axis=1).max() for f in range(c['len'])]; g = min(a) + .2
    return ''.join('1' if v <= g else '0' for v in a)

def haltungen(F, K, name, n, keys):
    """neuer Jubel-Clip aus Schlüsseln (t, rumpf, tief, arme, waffe, achse, kopf); Anfang und Ende = Kampfbereitschaft. keys ohne Arme: Arme bleiben am Brustkorb"""
    f0 = F.cl['kampf_bereit']['row']; G0, h0 = F.mats(f0); P = []
    for t, rumpf, tief, arme, waffe, achse, kopf in keys:
        if rumpf is None: P.append((t, G0.copy(), h0.copy(), False)); continue
        G, h = F.haltung(f0, rumpf, 0, tief, arme or {}, waffe, achse, kopf=kopf); P.append((t, G, h, bool(arme)))
    if name in F.cl:
        c = F.cl[name]; n = c['len']
    else:
        c = dict(n=name, row=len(F.q), len=n, loop=False); F.d['clips'].append(c); F.cl[name] = c
        F.q = np.concatenate([F.q, np.zeros((n, F.n, 4))]); F.hip = np.concatenate([F.hip, np.zeros((n, 3))]); F.frei = np.concatenate([F.frei, np.zeros((n,) + F.frei.shape[1:])]); F.d['h'] = len(F.q)
    fr0 = F.frei[f0].copy()
    br = F.ix['Spine1']; X0 = K.welt(G0, h0, fr0); extra = K.extra; rel = [G0[br].T @ G0[j] for j in extra]; ort = [G0[br].T @ (X0[j] - X0[br]) for j in extra]
    Q = [Ro.from_matrix(p[1]) for p in P]
    def bild(t, i):   # Schlüssel-Mischung zum Zeitpunkt t
        k = max(0, min(len(P) - 2, sum(t >= p[0] for p in P) - 1)); u = sm((t - P[k][0]) / (P[k + 1][0] - P[k][0]))
        return (Q[k][i] * Ro.from_rotvec((Q[k][i].inv() * Q[k + 1][i]).as_rotvec() * u)).as_matrix(), P[k][2] * (1 - u) + P[k + 1][2] * u
    alle = np.arange(F.n); arm = [j for a in KURZ for j in F.nk[a]]; fi = [F.ix[S + q] for S in ('Left', 'Right') for q in ('Foot', 'ToeBase')]
    for f in range(n):
        t = f / (n - 1); G, h = bild(t, alle)
        G2, _ = bild(max(0, t - .055), alle)   # Arme kommen nach dem Rumpf
        inv = G2[br].T
        for j in arm: G[j] = G[br] @ inv @ G2[j]
        ziel = {S: X0[F.ix[S + 'Foot']] for S in ('Left', 'Right')}
        beine(F, G, h, X0, G0, ziel, {})
        X = K.welt(G, h, np.zeros((len(extra), 3)))
        for k, j in enumerate(extra): G[j] = G[br] @ rel[k]; F.frei[c['row'] + f, k] = X[br] + G[br] @ ort[k]
        F.q[c['row'] + f] = Ro.from_matrix(G).as_quat(); F.hip[c['row'] + f] = h

def jubel(F, ax):
    K = Clip(F, F.cl['jubeln']); b = (0, None, None, None, None, None, 0); e = (1,) + b[1:]
    def keys(*k): return [b, *k, e]
    R = lambda o, u: {'Right': (o, u)}
    if 'jubeln2' in F.cl:   # Schwert und Speer (einhändig, mit Schild)
        hoch = (.02, -.35, .94)
        stoss = lambda t, s: (t, (10 * s, -9 * s, 0), .05 * (1 - s), R((-.42 - .05 * s, -.30, .55 + .35 * s), (-.05 - .06 * s, -.30 + .15 * s, .75 + .25 * s)), hoch, ax, 7 * s)
        haltungen(F, K, 'jubeln', 60, keys((.14, (-14, 10, 0), .09, R((-.45, .15, -.80), (-.20, -.80, -.10)), None, None, 0), stoss(.34, 1), stoss(.48, .25), stoss(.60, .9), stoss(.72, .3), (.82, (6, -4, 0), .02, R((-.45, -.45, .10), (-.10, -.70, .65)), hoch, ax, 4)))
        sch = {'Left': ((.30, -.80, -.35), (-.45, -.85, .25))}
        an = lambda t, v: (t, (15 * v, 3, 0), .06, {**sch, 'Right': ((-.15, -.82, -.05), (.55, -.80, .22))}, (.75, -.45, .48), ax, 3)
        weg = lambda t, v: (t, (-18, -6 * v, 0), .03, {**sch, 'Right': ((-.62, -.42, .28), (-.12, -.72, .68))}, (.10, -.45, .89), ax, 9)
        haltungen(F, K, 'jubeln2', 60, keys(weg(.16, 1), an(.27, 1), weg(.40, .6), an(.50, 1), weg(.66, 1.4), an(.76, .7)))
        schild = lambda t, s: (t, (-6 + 6 * s, -10 * s, -3), .03, {'Left': ((.35, -.45, .55 + .2 * s), (.05, -.35, .93)), 'Right': ((-.40, .05, -.90), (-.30, -.55, -.75))}, None, None, 10 * s)
        haltungen(F, K, 'jubeln3', 72, keys((.12, (8, 14, 0), .10, None, None, None, -4), schild(.30, 1), schild(.45, .5), schild(.60, 1), schild(.74, .7)))
    # Brüllen aus den Knien, Waffe bleibt unten
    br = lambda t, s, g: (t, (g, 20 * s, 0), .06 + .09 * s, None, None, None, -16 * s)
    auf = lambda t, s, g: (t, (g, -11 * s, 0), .02, None, None, None, 10 * s)
    haltungen(F, K, 'jubeln4', 56, keys(br(.18, 1, 6), auf(.36, 1, -8), br(.52, .8, -14), auf(.68, .8, 10), br(.82, .35, 4)))
    if 'jubeln2' in F.cl:   # erschöpft und erleichtert: Waffe sinkt, tief atmen, dann aufrichten
        ab = lambda t, s, k: (t, (-4, 30 * s, 3), .08 * s, {'Right': ((-.28, -.25, -.93), (-.12, -.45, -.88))}, (.05, -.55, -.83), ax, -k)
        haltungen(F, K, 'jubeln5', 78, keys(ab(.20, .9, 6), ab(.34, 1.1, 14), ab(.47, .85, 4), ab(.60, 1.05, 12), (.80, (10, -8, 0), .02, {'Right': ((-.35, -.15, -.92), (-.20, -.50, -.84))}, (.05, -.55, -.83), ax, 8)))

def baue(pfad, ax):
    d = json.load(open(pfad))
    if d.get('schwung'): print(os.path.basename(pfad), 'schon gesetzt'); return
    F = Fig(d); extra = sum(b['p'] == -2 for b in d['bones']); art = d['art']
    F.frei = np.frombuffer(base64.b64decode(d['frei']), '<f4').astype('f8').reshape(d['h'], extra, 3) if d.get('frei') else np.zeros((d['h'], extra, 3))
    alt = os.path.getsize(pfad); vorn = 'Left'
    if 'kampf_bereit' in F.cl:
        X = F.welt(*F.mats(F.cl['kampf_bereit']['row'])); vorn = 'Left' if X[F.ix['LeftFoot'], 1] <= X[F.ix['RightFoot'], 1] else 'Right'
    if 'jubeln' in F.cl and not art.startswith('r_'): d['tief'] = dict(jubeln=tief_maske(F))
    n = [0, 0, 0]
    for c in list(d['clips']):
        nm = c['n']
        if art.startswith('r_') and not nm.endswith(('reiter', 'reiter2', 'reiter3')): continue
        if nm in ANGRIFF: s, a, b = ANGRIFF[nm]; angriff(F, c, s, a, b, vorn); n[0] += 1
        elif nm in TREFFER: treffer(F, c, *TREFFER[nm], vorn); n[1] += 1
        elif nm.startswith(('sterben', 'g_fall')): sturz(F, c); n[2] += 1
    if 'jubeln' in F.cl and not art.startswith('r_'): jubel(F, ax)
    if extra: d['frei'] = base64.b64encode(F.frei.astype('<f4').tobytes()).decode()
    d['schwung'] = 1
    F.sichere(pfad); print('%s: %d Angriffe, %d Treffer, %d Stürze, %d Zeilen, Größe %+.1f %%, vorn %s' % (art, *n, d['h'], 100 * (os.path.getsize(pfad) / alt - 1), vorn), flush=True)

if __name__ == '__main__':
    from figur import WAFFE
    koerper = os.environ.get('KOERPER', '/home/claude/fig/koerper_eu.npz')
    ax_schwert = np.load(koerper)['A_schwert']
    for art in (sys.argv[2:] or ARTEN):
        p = os.path.join(sys.argv[1], 'b2_%s.json' % art)
        if os.path.exists(p): baue(p, WAFFE if art in ('speer', 'wurf', 'sarissa') else ax_schwert)
