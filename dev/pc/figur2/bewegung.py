"""Bewegungen v2. Aus den alten Paketen je Kampfart eine gemeinsame Datei b2_<art>.json (Drehungen als Quaternionen, Gelenke des neuen
Koerpers); Ruhehaltungen neu gebaut (die alten waren stark gebeugt). Aufruf: python3 bewegung.py <alte figuren> <koerper_eu.npz> <ausgabe>"""
import json, base64, numpy as np, sys, os
from scipy.spatial.transform import Rotation as Ro
ALT, KOE, AUS = sys.argv[1:4]
ART = dict(schwert='A1_hastatus', speer='A1_triarius', lang='A6_keltisch', wurf='A1_veles', schleuder='A4_balearisch', bogen='A7_toxotes', sarissa='A7_phalangit', armbrust='M2_armbrust', r_lanze='A1_eques', r_wurf='A2_numidisch', r_bogen='O1_jp_reiter')
d = np.load(KOE); Jn = dict(zip(d['bones'], d['J'])); norm = lambda v: np.asarray(v, 'f8') / np.linalg.norm(v)
def nach(a, b): a, b = norm(a), norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
rz = lambda g: Ro.from_euler('z', g, degrees=True).as_matrix(); rx = lambda g: Ro.from_euler('x', g, degrees=True).as_matrix()
KIND = dict(LeftUpLeg='LeftLeg', LeftLeg='LeftFoot', LeftFoot='LeftToeBase', LeftArm='LeftForeArm', LeftForeArm='LeftHand', RightUpLeg='RightLeg', RightLeg='RightFoot', RightFoot='RightToeBase', RightArm='RightForeArm', RightForeArm='RightHand')
for art, kit in ART.items():
    p = json.load(open(f'{ALT}/k_{kit}.json')); B = p['bones']; n = len(B); A = np.frombuffer(base64.b64decode(p['anim']['f32']), '<f4').reshape(p['anim']['h'], n, 4, 4).transpose(0, 1, 3, 2).astype('f8')
    # nach Blender-Achsen (x,-z,y): M' = C M C^-1
    C = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0.]]); R = C @ A[:, :, :3, :3] @ C.T; T = A[:, :, :3, 3] @ C.T; nm = [b['n'] for b in B]; pa = [b['p'] for b in B]; ix = {a: i for i, a in enumerate(nm)}
    J = np.array([Jn[a] for a in nm]); hip = np.einsum('fij,j->fi', R[:, 0], J[0]) + T[:, 0]   # Welt-Ort der Huefte
    cl = {c['n']: c for c in p['clips']}
    def welt(Rf, h): 
        X = np.zeros((n, 3)); X[0] = h
        for i in range(1, n): X[i] = X[pa[i]] + Rf[pa[i]] @ (J[i] - J[pa[i]])
        return X
    def pose(ri, rumpf=None, kopf=0., arme=None, fuss=(8, -14)):
        """ri: Knochen -> Weltrichtung; rumpf: Drehmatrix ab LowerBack; arme: Drehungen aus vorhandenem Bild"""
        G = np.zeros((n, 3, 3)); 
        for i, a in enumerate(nm):
            q = np.eye(3) if pa[i] < 0 else G[pa[i]]
            if a == 'LowerBack' and rumpf is not None: q = rumpf
            if a == 'Neck': q = rz(kopf) @ (rumpf @ rx(2) if rumpf is not None else np.eye(3))
            if a in ('LeftFoot', 'RightFoot'): q = rz(fuss[0] if a[0] == 'L' else fuss[1])
            if a in ri: q = nach(J[ix[KIND[a]]] - J[i], ri[a])
            if arme is not None and any(k in a for k in ('Shoulder', 'Arm', 'Hand', 'Finger', 'Thumb')): q = arme[i]
            G[i] = q
        X = welt(G, np.zeros(3)); z = min(X[ix['LeftFoot'], 2] - J[ix['LeftFoot'], 2], X[ix['RightFoot'], 2] - J[ix['RightFoot'], 2]); m = (X[ix['LeftFoot'], :2] + X[ix['RightFoot'], :2]) / 2; return G, np.array([-m[0], -m[1] - .02, -z])
    fuss_art = dict(r_lanze='speer', r_wurf='wurf', r_bogen='bogen').get(art, art)
    if True:
        b0 = cl['stehen_bereit']['row']; arm0 = R[b0]
        for name, sp in (('stehen', 1), ('stehen_b', -1)):
            c = cl[name]
            for k in range(c['len']):
                t = k / c['len'] * 2 * np.pi; at = np.sin(t); lang = np.sin(t + 1.); s = sp
                ri = dict(LeftUpLeg=(.10 + .015 * s, -.10 if s > 0 else -.02, -1), LeftLeg=(.02, .10 if s > 0 else .03, -1), RightUpLeg=(-.10 + .015 * s, -.02 if s > 0 else -.10, -1), RightLeg=(-.02, .03 if s > 0 else .10, -1))
                ru = Ro.from_euler('xyz', [1.0 + 1.1 * at, 1.2 * s + .5 * lang, 5 * s + 1.5 * lang], degrees=True).as_matrix(); arme = None
                if fuss_art in ('schwert', 'lang'): ri.update(LeftArm=(.20, -.16 - .01 * at, -.97), LeftForeArm=(.10, -.98, -.10 + .01 * at), RightArm=(-.17, .10, -.98), RightForeArm=(-.05, -.42 + .02 * at, -.90))
                elif fuss_art in ('speer', 'wurf'): ri.update(LeftArm=(.20, -.16 - .01 * at, -.97), LeftForeArm=(.10, -.98, -.10 + .01 * at), RightArm=(-.24, -.10, -.96), RightForeArm=(-.02, -.16 + .01 * at, .98))
                elif fuss_art == 'schleuder': ri.update(LeftArm=(.16, .04, -.98), LeftForeArm=(.05, -.35, -.93), RightArm=(-.16, .03, -.98), RightForeArm=(-.05, -.40 + .02 * at, -.91))
                elif fuss_art == 'bogen': ri.update(LeftArm=(.15, .05, -.98), LeftForeArm=(.02, -.30, -.95), RightArm=(-.17, -.06, -.98), RightForeArm=(-.02, -.62 + .02 * at, -.78))
                else: arme = arm0
                f = c['row'] + k; R[f], hip[f] = pose(ri, ru, 12 * s * np.sin(t) + 6 * s, arme)
    q = Ro.from_matrix(R.reshape(-1, 3, 3)).as_quat(); q = np.round(q * 32767).astype('<i2')
    clips = p['clips']
    for c in clips:
        if c['n'] in ('sarissa_bereit', 'gehen_sarissa'): c['loop'] = True
    json.dump(dict(v=2, art=art, fps=p['fps'], h=len(R), bones=B, j=np.round(J, 5).tolist(), clips=clips, q=base64.b64encode(q.tobytes()).decode(), hip=base64.b64encode(hip.astype('<f4').tobytes()).decode()), open(f'{AUS}/b2_{art}.json', 'w'), separators=(',', ':')); print(art, len(R), os.path.getsize(f'{AUS}/b2_{art}.json') // 1024, 'KB')
