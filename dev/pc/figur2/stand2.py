"""Stand der Soldaten (29.12.): Gewicht auf ein Bein (`stehen` rechts, `stehen_b` links), Spielbein leicht vor und nach außen, Becken gegen Schultern.
Die Handgelenke bleiben je Bild an Ort und Stelle (samt Drehung), Waffe und Schild liegen also wie vorher. Kampfclips bleiben unberührt.
Einmal je Datei (Kennzeichen `stand2`), nach allen anderen Schritten:  python3 stand2.py ../../proto/figuren [art …]"""
import sys, json, base64, os, numpy as np
from scipy.spatial.transform import Rotation as Ro
from angriffe import Fig
FUSS = ('schwert', 'lang', 'speer', 'wurf', 'schleuder', 'zweihand', 'stange', 'pike', 'sarissa', 'bogen', 'armbrust', 'muskete', 'fahne')
CLIPS = dict(stehen=-1., stehen_b=1., umsehen=-.7)          # +1: Gewicht links
rx = lambda a: Ro.from_euler('x', a, degrees=True).as_matrix(); ry = lambda a: Ro.from_euler('y', a, degrees=True).as_matrix(); rz = lambda a: Ro.from_euler('z', a, degrees=True).as_matrix()
def bild(F, r, s):
    ix = F.ix; G, h = F.mats(r); X = F.welt(G, h)
    q = X[ix['LeftArm']] - X[ix['RightArm']]; R = rz(np.degrees(np.arctan2(q[1], q[0])))          # Bezug der Figur (vorn = -y)
    D = lambda M: R @ M @ R.T
    haende = {S: (X[ix[S + 'Hand']].copy(), G[ix[S + 'Hand']].copy(), [G[j].copy() for j in F.nk[S + 'Hand']], X[ix[S + 'ForeArm']] - (X[ix[S + 'Arm']] + X[ix[S + 'Hand']]) / 2) for S in ('Left', 'Right')}
    fuss = {S: (X[ix[S + 'Foot']].copy(), G[ix[S + 'Foot']].copy(), G[ix[S + 'ToeBase']].copy()) for S in ('Left', 'Right')}
    h = h + R @ np.array([.036 * s, 0, -.012 * abs(s)])
    for n in ('Hips', 'LHipJoint', 'RHipJoint'): G[ix[n]] = D(rz(3. * s) @ ry(-6. * s)) @ G[ix[n]]
    F.dreh(G, 'LowerBack', D(ry(1.5 * s))); F.dreh(G, 'Spine', D(rz(-1.5 * s) @ ry(1.5 * s))); F.dreh(G, 'Spine1', D(rz(-2.5 * s) @ ry(.8 * s)))
    F.dreh(G, 'Neck', D(ry(-1.2 * s))); F.dreh(G, 'Head', D(rz(-4. * s) @ ry(-1.0 * s)))
    for S, sg in (('Left', 1), ('Right', -1)):
        ort, RF, RT = fuss[S]; frei = max(0., -s * sg)                       # Spielbein
        ort = ort + R @ np.array([-sg * .012 * frei, -.115 * frei, .005 * frei]); dreh = D(rz(sg * 13. * frei) @ rx(3. * frei))
        F.ik(G, h, S + 'UpLeg', S + 'Leg', S + 'Foot', ort, R @ np.array([sg * (.10 + .10 * frei), -1, .05]))
        G[ix[S + 'Foot']] = dreh @ RF; G[ix[S + 'ToeBase']] = dreh @ RT
    for S in ('Left', 'Right'):
        ziel, RH, kinder, knick = haende[S]
        F.ik(G, h, S + 'Arm', S + 'ForeArm', S + 'Hand', ziel, knick)
        for j, m in zip(F.nk[S + 'Hand'], kinder): G[j] = m
    F.q[r] = Ro.from_matrix(G).as_quat(); F.hip[r] = h
    return max(np.linalg.norm(F.welt(G, h)[ix[S + 'Hand']] - haende[S][0]) for S in haende)
for p in (os.path.join(sys.argv[1], 'b2_%s.json' % a) for a in (sys.argv[2:] or FUSS)):
    if not os.path.exists(p): continue
    F = Fig(json.load(open(p)))
    if F.d.get('stand2'): print(os.path.basename(p), 'schon gesetzt'); continue
    ab = 0.
    for n, s in CLIPS.items():
        if n in F.cl:
            c = F.cl[n]
            for f in range(c['len']): ab = max(ab, bild(F, c['row'] + f, s))
    F.d['stand2'] = 1
    F.d['q'] = base64.b64encode(np.round(np.clip(F.q, -1, 1) * 32767).astype('<i2').tobytes()).decode(); F.d['hip'] = base64.b64encode(F.hip.astype('<f4').tobytes()).decode()
    json.dump(F.d, open(p, 'w'), separators=(',', ':')); print(os.path.basename(p), 'Stand gesetzt, Hände höchstens %.1f cm verschoben' % (ab * 100))
