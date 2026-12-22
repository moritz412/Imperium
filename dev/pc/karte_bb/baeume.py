# Karten-Bäume, Haine und Felsen als Bildkarten: 3D-Modell in Blender (Cycles) gebaut und schräg von oben gerendert
# (Blickwinkel der Kampagnenkarte, CAM.pitch = 0.98; Sonne wie SUN in imperium.html).
# Aufruf: python3 baeume.py <ausgabeordner> [name ...]   ->  je Modell <name>.png (512²) + meta.json
# Danach: python3 atlas.py <ausgabeordner>              ->  img/veg_bb.json
import bpy, bmesh, sys, os, json, math, random
from mathutils import Vector, Matrix, noise

PITCH = 0.98
AUS = sys.argv[1]
NUR = sys.argv[2:]
os.makedirs(AUS, exist_ok=True)

# ---------------- Materialien ----------------
MATS = {}
def lin(c):
    return tuple(((v / 255.0) / 12.92 if v / 255.0 <= 0.04045 else (((v / 255.0) + 0.055) / 1.055) ** 2.4) for v in c)

def mat(rgb, durch=0.0):
    key = (tuple(rgb), durch)
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new('m%d' % len(MATS))
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    aus = nt.nodes.new('ShaderNodeOutputMaterial')
    d = nt.nodes.new('ShaderNodeBsdfDiffuse')
    d.inputs['Color'].default_value = (*lin(rgb), 1)
    if durch > 0:  # Laub lässt etwas Licht durch
        t = nt.nodes.new('ShaderNodeBsdfTranslucent')
        t.inputs['Color'].default_value = (*lin((min(255, rgb[0] * 1.35), min(255, rgb[1] * 1.4), rgb[2])), 1)
        mix = nt.nodes.new('ShaderNodeMixShader')
        mix.inputs['Fac'].default_value = durch
        nt.links.new(d.outputs[0], mix.inputs[1])
        nt.links.new(t.outputs[0], mix.inputs[2])
        nt.links.new(mix.outputs[0], aus.inputs['Surface'])
    else:
        nt.links.new(d.outputs[0], aus.inputs['Surface'])
    MATS[key] = m
    return m

class Netz:
    """Sammelt Dreiecke je Material, am Ende ein Objekt je Material."""
    def __init__(self):
        self.t = {}
    def flaeche(self, m, punkte):
        V, F = self.t.setdefault(m, ([], []))
        n = len(V)
        V.extend(punkte)
        F.append(tuple(range(n, n + len(punkte))))
    def bauen(self):
        objs = []
        for m, (V, F) in self.t.items():
            me = bpy.data.meshes.new('g')
            me.from_pydata(V, [], F)
            me.materials.append(m)
            o = bpy.data.objects.new('g', me)
            bpy.context.collection.objects.link(o)
            objs.append(o)
        return objs

def variiere(c, r, hell=0.14, warm=0.08):
    h = 1 + (r.random() - 0.5) * 2 * hell
    w = (r.random() - 0.5) * 2 * warm
    # auf wenige Stufen runden, damit die Materialzahl klein bleibt
    h = round(h * 14) / 14
    w = round(w * 14) / 14
    return (min(255, int(c[0] * h * (1 + w))), min(255, int(c[1] * h)), min(255, int(c[2] * h * (1 - w))))

def zufall_richtung(r):
    z = r.uniform(-1, 1)
    a = r.uniform(0, math.tau)
    s = math.sqrt(1 - z * z)
    return Vector((math.cos(a) * s, math.sin(a) * s, z))

def blatt(N, m, p, nrm, L, B, r):
    a = nrm.orthogonal().normalized()
    a.rotate(Matrix.Rotation(r.uniform(0, math.tau), 3, nrm))
    b = nrm.cross(a)
    N.flaeche(m, [p - a * L, p - b * B, p + a * L, p + b * B])

def kugel(N, m, c, rx, ry, rz, r, stoer=0.25, teil=2):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=teil, radius=1.0)
    V = []
    off = Vector((r.random() * 9, r.random() * 9, r.random() * 9))
    for v in bm.verts:
        k = 1 + noise.noise(v.co * 1.7 + off) * stoer * 2
        V.append(Vector((c[0] + v.co.x * rx * k, c[1] + v.co.y * ry * k, c[2] + v.co.z * rz * k)))
    for f in bm.faces:
        N.flaeche(m, [V[v.index] for v in f.verts])
    bm.free()

def buschel(N, r, c, rad, farbe, n, L, B, flach=1.0, kern=True, unten=-0.6):
    """Laubbüschel: dunkler Kern + viele Blätter auf einer unregelmäßigen Schale."""
    c = Vector(c)
    if kern:
        kugel(N, mat((int(farbe[0] * .55), int(farbe[1] * .58), int(farbe[2] * .55))), c, rad * .66, rad * .66, rad * .6 * flach, r)
    # Unterbüschel geben der Krone eine knotige Silhouette
    knoten = []
    for _ in range(max(6, int(rad * 7))):
        d = zufall_richtung(r)
        if d.z < unten:
            d.z *= -0.4
        knoten.append((c + Vector((d.x, d.y, d.z * flach)) * rad * r.uniform(.68, .92), variiere(farbe, r, .2, .09)))
    for i in range(n):
        if i % 3 == 0:
            d = zufall_richtung(r)
            if d.z < unten:
                d.z *= -0.4
            p = c + Vector((d.x, d.y, d.z * flach)) * rad * r.uniform(.72, 1.0)
            f = variiere(farbe, r)
        else:
            k, f = knoten[r.randrange(len(knoten))]
            d = zufall_richtung(r)
            p = k + Vector((d.x, d.y, d.z * flach)) * rad * .3 * r.uniform(.5, 1.05)
            f = variiere(f, r, .07, .03)
        nrm = ((p - c).normalized() + zufall_richtung(r) * .8 + Vector((0, 0, .35))).normalized()
        blatt(N, mat(f, .25), p, nrm, L * r.uniform(.75, 1.25), B * r.uniform(.75, 1.25), r)

def rohr(N, m, punkte, radien, seiten=7):
    ringe = []
    for i, p in enumerate(punkte):
        p = Vector(p)
        t = (Vector(punkte[min(i + 1, len(punkte) - 1)]) - Vector(punkte[max(i - 1, 0)])).normalized()
        u = t.orthogonal().normalized()
        v = t.cross(u)
        ringe.append([p + (u * math.cos(k / seiten * math.tau) + v * math.sin(k / seiten * math.tau)) * radien[i] for k in range(seiten)])
    for i in range(len(ringe) - 1):
        for k in range(seiten):
            N.flaeche(m, [ringe[i][k], ringe[i][(k + 1) % seiten], ringe[i + 1][(k + 1) % seiten], ringe[i + 1][k]])

# ---------------- Baumarten (Höhe etwa 10) ----------------
RINDE = (98, 76, 56)

def eiche(N, r, x=0, y=0, s=1.0, farbe=(92, 112, 46), dicht=1.0):
    O = Vector((x, y, 0))
    P = lambda a, b, c: O + Vector((a, b, c)) * s
    rohr(N, mat(RINDE), [P(0, 0, 0), P(.1, 0, 1.8), P(.3, .1, 3.6), P(.2, 0, 5)], [.6 * s, .42 * s, .34 * s, .2 * s])
    for k in range(6):
        a = k / 6 * math.tau + r.random()
        rr = r.uniform(2.2, 3.2)
        h = r.uniform(4.6, 6.2)
        rohr(N, mat(RINDE), [P(.1, 0, 2.8), P(math.cos(a) * rr * .5, math.sin(a) * rr * .5, h - 1), P(math.cos(a) * rr, math.sin(a) * rr, h)], [.24 * s, .15 * s, .06 * s], 5)
        buschel(N, r, P(math.cos(a) * rr, math.sin(a) * rr, h), r.uniform(1.6, 2.2) * s, variiere(farbe, r, .12, .06), int(420 * dicht), .27 * s, .17 * s, .82)
    buschel(N, r, P(.2, 0, 7.0), 2.5 * s, variiere(farbe, r, .06, .04), int(650 * dicht), .27 * s, .17 * s, .82)

def buche(N, r, x=0, y=0, s=1.0, farbe=(112, 134, 52), dicht=1.0):
    O = Vector((x, y, 0))
    P = lambda a, b, c: O + Vector((a, b, c)) * s
    rohr(N, mat((128, 118, 102)), [P(0, 0, 0), P(0, 0, 3), P(.15, 0, 7)], [.46 * s, .32 * s, .12 * s])
    for c, rad in (((0, 0, 4.6), 2.5), ((.9, .3, 6.2), 2.1), ((-.9, -.4, 6.4), 2.0), ((0, .2, 8.0), 1.9), ((.2, -.8, 5.2), 1.7)):
        buschel(N, r, P(c[0] + r.uniform(-.4, .4), c[1] + r.uniform(-.4, .4), c[2] + r.uniform(-.3, .5)), rad * s * r.uniform(.9, 1.1), variiere(farbe, r, .1, .06), int(520 * dicht), .25 * s, .16 * s, 1.0)

def birke(N, r, x=0, y=0, s=1.0, farbe=(146, 160, 62)):
    O = Vector((x, y, 0))
    P = lambda a, b, c: O + Vector((a, b, c)) * s
    rohr(N, mat((224, 222, 212)), [P(0, 0, 0), P(.2, 0, 3), P(.0, .1, 6), P(.2, 0, 8.6)], [.34 * s, .27 * s, .18 * s, .05 * s])
    for k in range(9):   # dunkle Rindenringe
        h = .5 + k * .5 + r.uniform(-.15, .15)
        rohr(N, mat((70, 66, 58)), [P(.2 * min(1, h / 3), 0, h), P(.2 * min(1, h / 3), 0, h + .13)], [.36 * s - h * .02 * s] * 2)
    for k in range(9):
        a = k * 2.4 + r.random()
        h = 3.8 + k * .56
        rr = r.uniform(.6, 1.5) * (1 - k / 16)
        buschel(N, r, P(math.cos(a) * rr, math.sin(a) * rr, h), r.uniform(.9, 1.35) * s, variiere(farbe, r, .12, .08), 190, .22 * s, .15 * s, 1.1, kern=k % 2 == 0)

def pinie(N, r, x=0, y=0, s=1.0, farbe=(80, 102, 46)):
    O = Vector((x, y, 0))
    P = lambda a, b, c: O + Vector((a, b, c)) * s
    lx = r.uniform(-.9, .9)
    ly = r.uniform(-.5, .5)
    top = 9.6 * r.uniform(.92, 1.08)
    rinde = mat((140, 92, 66))
    rohr(N, rinde, [P(0, 0, 0), P(lx * .2, ly * .2, top * .35), P(lx * .55, ly * .5, top * .68), P(lx, ly, top * .85)], [.55 * s, .36 * s, .28 * s, .2 * s])
    for k in range(7):
        a = k / 6 * math.tau + r.random() * .6
        rr = 0 if k == 6 else r.uniform(2.2, 2.9)
        cx, cy = lx + math.cos(a) * rr, ly + math.sin(a) * rr
        h = top + (1.0 if k == 6 else r.uniform(-.1, .7))
        rohr(N, rinde, [P(lx * .8, ly * .8, top * .75), P((cx + lx) / 2, (cy + ly) / 2, h - .6), P(cx, cy, h - .2)], [.2 * s, .12 * s, .06 * s], 5)
        buschel(N, r, P(cx, cy, h), r.uniform(1.6, 2.1) * s, variiere(farbe, r, .12, .06), 560, .3 * s, .09 * s, .42, unten=-.15)

def zypresse(N, r, x=0, y=0, s=1.0, farbe=(62, 88, 46)):
    O = Vector((x, y, 0))
    H = 11.5 * s * r.uniform(.88, 1.1)
    W = 1.35 * s * r.uniform(.9, 1.15)
    rohr(N, mat(RINDE), [O, O + Vector((0, 0, H * .2))], [.25 * s, .2 * s])
    kern = mat((36, 52, 30))
    for k in range(9):
        t = k / 9
        rad = W * math.sin(min(1, t * .84 + .14) * math.pi) ** .75
        kugel(N, kern, O + Vector((0, 0, .9 * s + t * (H - 1.5 * s))), rad * .72, rad * .72, H * .09, r, .2, 1)
    for i in range(2600):
        t = r.random()
        rad = W * math.sin(min(1, t * .86 + .12) * math.pi) ** .75 * r.uniform(.8, 1.08)
        a = r.uniform(0, math.tau)
        p = O + Vector((math.cos(a) * rad, math.sin(a) * rad, .8 * s + t * (H - .9 * s)))
        nrm = Vector((math.cos(a), math.sin(a), .5 + r.random() * .5)).normalized()
        blatt(N, mat(variiere(farbe, r, .2, .07), .15), p, nrm, .3 * s, .1 * s, r)

def tanne(N, r, x=0, y=0, s=1.0, farbe=(62, 90, 54)):
    O = Vector((x, y, 0))
    H = 10.5 * s * r.uniform(.86, 1.12)
    R = 2.9 * s * r.uniform(.9, 1.1)
    rohr(N, mat((86, 66, 48)), [O, O + Vector((0, 0, H * .9))], [.34 * s, .05 * s])
    stufen = 9
    dunkel = mat((int(farbe[0] * .5), int(farbe[1] * .55), int(farbe[2] * .55)))
    for k in range(stufen):
        t = k / stufen
        h = 1.3 * s + t * (H - 1.6 * s)
        rad = R * (1 - t * .86)
        aeste = 11 - k // 2
        d0 = r.random()
        f = variiere(farbe, r, .1, .05)
        for j in range(aeste):
            a = j / aeste * math.tau + d0 + r.uniform(-.15, .15)
            L = rad * r.uniform(.8, 1.15)
            d = Vector((math.cos(a), math.sin(a), 0))
            q = Vector((-d.y, d.x, 0))
            innen = O + Vector((0, 0, h + L * .42))
            spitze = O + d * L + Vector((0, 0, h - .1 * s))
            mitte = innen.lerp(spitze, .6)
            br = L * .3
            m = mat(variiere(f, r, .1, .03), .1)
            N.flaeche(m, [innen, mitte + q * br - Vector((0, 0, br * .35)), spitze, mitte + Vector((0, 0, br * .25))])
            N.flaeche(m, [innen, mitte + Vector((0, 0, br * .25)), spitze, mitte - q * br - Vector((0, 0, br * .35))])
            for _ in range(16):
                p = innen.lerp(spitze, r.uniform(.3, 1.05)) + q * r.uniform(-1, 1) * br
                blatt(N, mat(variiere(f, r, .18, .05), .1), p, (Vector((0, 0, 1)) + zufall_richtung(r) * .6).normalized(), .2 * s, .07 * s, r)
        kugel(N, dunkel, O + Vector((0, 0, h + rad * .2)), rad * .45, rad * .45, rad * .3, r, .2, 1)
    buschel(N, r, O + Vector((0, 0, H * .97)), .45 * s, farbe, 90, .16 * s, .06 * s, 1.8, kern=False)

def olive(N, r, x=0, y=0, s=1.0, farbe=(132, 142, 100)):
    O = Vector((x, y, 0))
    P = lambda a, b, c: O + Vector((a, b, c)) * s
    rinde = mat((112, 98, 78))
    a0 = r.random() * math.tau
    for k in range(3):
        a = a0 + k * 2.1
        ex, ey = math.cos(a), math.sin(a)
        rohr(N, rinde, [P(ex * .2, ey * .2, 0), P(ex * .5 - ey * .5, ey * .5 + ex * .5, 1.4), P(ex * 1.3, ey * 1.3, 3.2), P(ex * 2.0, ey * 2.0, 4.6)], [.5 * s, .32 * s, .2 * s, .07 * s])
        buschel(N, r, P(ex * 2.2, ey * 2.2, r.uniform(4.5, 5.3)), r.uniform(1.6, 2.0) * s, variiere(farbe, r, .1, .05), 460, .23 * s, .09 * s, .78, kern=False)
    buschel(N, r, P(0, 0, 5.4), 2.1 * s, farbe, 560, .23 * s, .09 * s, .75, kern=False)
    for k in range(4):
        a = a0 + k * 1.7
        kugel(N, mat((74, 82, 58)), P(math.cos(a) * 1.4, math.sin(a) * 1.4, 4.7), 1.0 * s, 1.0 * s, .7 * s, r, .3)

def busch(N, r, x=0, y=0, s=1.0, farbe=(96, 112, 52)):
    for k in range(4 + r.randrange(3)):
        a = r.random() * math.tau
        d = r.random() * 1.9
        rad = r.uniform(.8, 1.5) * s
        buschel(N, r, (x + math.cos(a) * d * s, y + math.sin(a) * d * s, rad * .55), rad, variiere(farbe, r, .16, .1), 190, .2 * s, .13 * s, .75)

def dattelpalme(N, r, x=0, y=0, s=1.0, farbe=(118, 134, 58)):
    O = Vector((x, y, 0))
    lx = r.uniform(-1.1, 1.1)
    H = 8.6 * s * r.uniform(.85, 1.1)
    pts = [O + Vector((lx * s * (k / 5) ** 2, 0, H * k / 5)) for k in range(6)]
    rohr(N, mat((130, 100, 68)), pts, [.52 * s, .38 * s, .35 * s, .33 * s, .33 * s, .38 * s], 8)
    for k in range(5):
        for j in range(7):
            a = j / 7 * math.tau + k * .5
            h = H * (k + j / 7) / 5.2
            p = O + Vector((lx * s * (h / H) ** 2 + math.cos(a) * .4 * s, math.sin(a) * .4 * s, h))
            blatt(N, mat((104, 78, 52)), p, Vector((math.cos(a), math.sin(a), .6)).normalized(), .24 * s, .16 * s, r)
    top = pts[-1]
    for k in range(15):
        a = k * 2.39996
        hoch = .95 - (k / 15) * 1.15
        d = Vector((math.cos(a), math.sin(a), 0))
        q = Vector((-d.y, d.x, 0))
        L = r.uniform(3.6, 4.6) * s
        f = variiere(farbe, r, .16, .1)
        vor = top
        for i in range(1, 15):
            t = i / 14
            p = top + d * L * t * .94 + Vector((0, 0, L * (hoch * t - .75 * t * t)))
            br = 1.05 * s * math.sin(math.pi * min(.96, t * .85 + .1))
            for seite in (-1, 1):
                N.flaeche(mat(variiere(f, r, .09, .03), .2), [vor, p, p + q * seite * br + d * .45 * s - Vector((0, 0, br * .45))])
            vor = p
    for k in range(3):
        a = r.random() * math.tau
        kugel(N, mat((186, 118, 48)), top + Vector((math.cos(a) * .55, math.sin(a) * .55, -.55)) * s, .36 * s, .36 * s, .55 * s, r, .3)

# ---------------- Haine: geschlossene Waldstücke mit dunklem Unterwuchs ----------------
def streu(r, n, rx, ry, abstand):
    P = []
    for _ in range(600):
        if len(P) >= n:
            break
        x, y = r.uniform(-rx, rx), r.uniform(-ry, ry)
        if (x / rx) ** 2 + (y / ry) ** 2 > 1:
            continue
        if all((x - a) ** 2 + (y - b) ** 2 > abstand ** 2 for a, b in P):
            P.append((x, y))
    return P

def unterwuchs(N, r, rx, ry, farbe, n=26):
    for x, y in streu(r, n, rx, ry, 1.5):
        rad = r.uniform(.9, 1.6)
        buschel(N, r, (x, y, rad * .3), rad, variiere(farbe, r, .14, .08), 110, .22, .14, .65)

def hain_med(N, r):
    unterwuchs(N, r, 8.6, 6.8, (62, 80, 36))
    for i, (x, y) in enumerate(streu(r, 9, 7.6, 6.0, 3.9)):
        if i % 4 == 1:
            pinie(N, r, x, y, r.uniform(.72, .9), variiere((84, 108, 46), r, .1, .06))
        else:
            eiche(N, r, x, y, r.uniform(.62, .82), variiere((80, 100, 42), r, .16, .1), .55)

def hain_laub(N, r):
    unterwuchs(N, r, 8.6, 6.8, (58, 82, 36))
    for i, (x, y) in enumerate(streu(r, 10, 7.6, 6.0, 3.7)):
        if i % 3 == 0:
            buche(N, r, x, y, r.uniform(.7, .92), variiere((108, 130, 46), r, .14, .12), .55)
        else:
            eiche(N, r, x, y, r.uniform(.64, .86), variiere((84, 108, 42), r, .18, .12), .55)

def hain_nadel(N, r):
    unterwuchs(N, r, 8.0, 6.4, (44, 66, 38), 20)
    for x, y in streu(r, 15, 7.4, 6.0, 2.8):
        tanne(N, r, x, y, r.uniform(.66, .96), variiere((58, 86, 52), r, .18, .08))

# ---------------- Felsen ----------------
def brocken(N, r, c, rx, ry, rz):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0)
    off = Vector((r.random() * 30, r.random() * 30, r.random() * 30))
    schnitt = [(zufall_richtung(r), r.uniform(.66, .9)) for _ in range(11)]   # Bruchflächen
    rot = Matrix.Rotation(r.random() * math.tau, 3, 'Z')
    V = []
    for v in bm.verts:
        p = v.co.copy()
        for d, a in schnitt:
            u = p.dot(d)
            if u > a:
                p -= d * (u - a)
        p *= 1 + noise.noise(p * 2.3 + off) * .2 + noise.noise(p * 7 + off) * .06
        q = rot @ Vector((p.x * rx, p.y * ry, p.z * rz))
        V.append(Vector(c) + q)
    for f in bm.faces:
        P = [V[v.index] for v in f.verts]
        n = (P[1] - P[0]).cross(P[2] - P[0]).normalized()
        m = (P[0] + P[1] + P[2]) / 3
        k = noise.noise(m * .55 + off)
        grund = (128, 120, 106) if k < .1 else (112, 98, 80) if k < .35 else (142, 134, 120)
        if n.z > .82 and noise.noise(m * .9 + off) > .12:
            grund = (88, 96, 50)   # Moos/Gras oben
        N.flaeche(mat(variiere(grund, r, .07, .02)), P)
    bm.free()

def fels(N, r, art):
    if art == 1:      # ein Block mit Trümmern
        brocken(N, r, (0, 0, 1.6), 3.2, 2.6, 2.8)
        brocken(N, r, (2.9, -1.4, .7), 1.6, 1.3, 1.3)
    elif art == 2:    # Felsgruppe / Kamm
        for x, y, s, h in ((-2.4, .6, 2.0, 3.4), (.2, -.2, 2.5, 4.4), (2.7, .5, 1.8, 2.6), (.9, -2.2, 1.3, 1.3)):
            brocken(N, r, (x, y, h * .32), s, s * .85, h * .7)
    else:             # Schuttfeld
        for x, y in streu(r, 9, 4.6, 3.2, 1.7):
            s = r.uniform(.6, 1.5)
            brocken(N, r, (x, y, s * .3), s, s * .9, s * .75)
    for x, y in streu(r, 34, 6.0, 4.4, .7):
        s = r.uniform(.18, .5)
        brocken_klein(N, r, (x, y, s * .3), s)
    for x, y in streu(r, 6, 5.2, 4.0, 2.0):
        buschel(N, r, (x, y, .3), r.uniform(.5, .85), variiere((110, 112, 58), r, .2, .1), 70, .18, .09, .6, kern=False)

def brocken_klein(N, r, c, s):
    kugel(N, mat(variiere((122, 112, 98), r, .16, .04)), c, s, s * .85, s * .7, r, .45, 1)

# ---------------- Modelle: Name -> (Bauer, Weltmaß je Blender-Einheit) ----------------
MODELLE = {}
def modell(name, fn, mass, n=3, saat=1):
    for v in range(1, n + 1):
        MODELLE['%s_%d' % (name, v)] = (fn, mass, saat * 1000 + v)

modell('eiche', lambda N, r, v: eiche(N, r), .0185, saat=11)
modell('buche', lambda N, r, v: buche(N, r), .0185, saat=12)
modell('birke', lambda N, r, v: birke(N, r), .0185, saat=13)
modell('pinie', lambda N, r, v: pinie(N, r), .0195, saat=14)
modell('zypresse', lambda N, r, v: zypresse(N, r), .0170, saat=15)
modell('tanne', lambda N, r, v: tanne(N, r), .0185, saat=16)
modell('olive', lambda N, r, v: olive(N, r), .0170, saat=17)
modell('busch', lambda N, r, v: busch(N, r), .0170, saat=18)
modell('dattelpalme', lambda N, r, v: dattelpalme(N, r), .0185, saat=19)
modell('hain_med', lambda N, r, v: hain_med(N, r), .0150, saat=21)
modell('hain_laub', lambda N, r, v: hain_laub(N, r), .0150, saat=22)
modell('hain_nadel', lambda N, r, v: hain_nadel(N, r), .0150, saat=23)
modell('fels', lambda N, r, v: fels(N, r, v), .0125, saat=31)

# ---------------- Szene ----------------
def szene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 24
    sc.cycles.max_bounces = 3
    sc.cycles.use_denoising = False
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w')
    sc.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs['Color'].default_value = (.55, .66, .9, 1)
    bg.inputs['Strength'].default_value = .85
    # Sonne wie in der Karte: Karte (x, y, z) -> Blender (x, -z, y)
    sonne = bpy.data.lights.new('s', 'SUN')
    sonne.energy = 5.2
    sonne.color = (1.0, .9, .72)
    sonne.angle = .09
    so = bpy.data.objects.new('s', sonne)
    sc.collection.objects.link(so)
    richtung = Vector((-.72, -.30, .66)).normalized()
    so.rotation_euler = richtung.to_track_quat('Z', 'Y').to_euler()
    return sc

meta = {}
if os.path.exists(os.path.join(AUS, 'meta.json')):
    meta = json.load(open(os.path.join(AUS, 'meta.json')))

for name, (fn, mass, saat) in MODELLE.items():
    if NUR and not any(name == n or name.rsplit('_', 1)[0] == n for n in NUR):
        continue
    sc = szene()
    random.seed(saat)
    r = random.Random(saat)
    N = Netz()
    fn(N, r, int(name.rsplit('_', 1)[1]))
    objs = N.bauen()
    # Blickrichtung der Karte: von vorn (-y) und oben, Neigung PITCH
    vor = Vector((0, math.cos(PITCH), -math.sin(PITCH)))
    rechts = Vector((1, 0, 0))
    oben = rechts.cross(vor)
    xs, ys = [], []
    for o in objs:
        for v in o.data.vertices:
            xs.append(v.co.dot(rechts))
            ys.append(v.co.dot(oben))
    halb = max(-min(xs), max(xs))
    y0, y1 = min(ys), max(ys)
    seite = max(2 * halb, y1 - y0) * 1.04
    mitte_y = (y0 + y1) / 2
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    cam.ortho_scale = seite
    co = bpy.data.objects.new('c', cam)
    sc.collection.objects.link(co)
    co.location = oben * mitte_y - vor * 200
    co.rotation_euler = (math.pi / 2 - PITCH, 0, 0)
    cam.clip_end = 1000
    sc.camera = co
    res = 512 if name.startswith('hain') else 320
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.render.filepath = os.path.join(AUS, name + '.png')
    bpy.ops.render.render(write_still=True)
    # Anker = Fußpunkt (Ursprung): Anteil von unten; Größe = Kantenlänge in Karteneinheiten
    meta[name] = {'anker': (0 - (mitte_y - seite / 2)) / seite, 'groesse': seite * mass}
    json.dump(meta, open(os.path.join(AUS, 'meta.json'), 'w'), indent=1)
    print('fertig', name, flush=True)
