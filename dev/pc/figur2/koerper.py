"""Figuren v2, Schritt 1: nackter Koerper (MakeHuman-Grundnetz, CC0) in der Ruhelage der vorhandenen Bewegungspakete,
mit zugreifenden Haenden. Ausgabe: koerper_<name>.npz. Aufruf: python3 koerper.py <ausgabeordner>   (pip: bpy; MPFB als Erweiterung)"""
import bpy, sys, os, numpy as np, addon_utils
from mathutils import Matrix, Vector, Quaternion
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services import HumanService, TargetService
OUT = sys.argv[-1]
VAR = {  # Rasse-Anteile nur als Formwerte des Grundnetzes
 'eu': dict(muscle=.72, weight=.5, race=dict(african=0, asian=0, caucasian=1)),
 'af': dict(muscle=.66, weight=.45, race=dict(african=1, asian=0, caucasian=0)),
 'as': dict(muscle=.66, weight=.5, race=dict(african=0, asian=1, caucasian=0)),
}
WAFFE = Vector((-.53, -.72, -.46)).normalized()       # Werkzeugachse rechte Hand (alle alten Pakete)
SN = Vector((.66, -.57, -.49)).normalized()           # Schild: Aussenseite
SL = Vector((.14, -.54, .83)).normalized()            # Schild: oben
SH = SN.cross(SL).normalized()                        # Schildgriff quer
BOGEN = Vector((-.23, -.55, .80)).normalized()

def mensch(rig, race, **kw):
    m = TargetService.get_default_macro_info_dict(); m.update(dict(gender=1., age=.5, height=.52)); m.update(kw); m['race'] = race
    b = HumanService.create_human(scale=.1, macro_detail_dict=m)
    a = HumanService.add_builtin_rig(b, rig, import_weights=True)
    for md in b.modifiers:
        if md.type == 'MASK': md.show_viewport = False
    bpy.context.view_layer.update(); return b, a
def ev(o):
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh()
    P = np.array([(o.matrix_world @ v.co)[:] for v in me.vertices]); e.to_mesh_clear(); return P
def dreh(a, n, axis, ang):
    """Knochen n um Weltachse durch seinen Kopf drehen."""
    pb = a.pose.bones[n]; M = a.matrix_world @ pb.matrix; h = M.to_translation()
    R = Matrix.Translation(h) @ Matrix.Rotation(ang, 4, axis) @ Matrix.Translation(-h)
    pb.matrix = a.matrix_world.inverted() @ (R @ M); bpy.context.view_layer.update()
def kopf(a, n): return a.matrix_world @ a.pose.bones[n].head
def hand(a, s, ziel, anteil, kipp=0, roll=0.):
    """Hand so drehen, dass die Griffachse (Kleinfinger->Zeigefinger) Richtung 'ziel' zeigt, dann Finger schliessen."""
    for pb in a.pose.bones: pb.rotation_mode = 'QUATERNION'
    K = (kopf(a, 'finger2-1.'+s) - kopf(a, 'finger5-1.'+s)).normalized()
    if roll: dreh(a, 'wrist.'+s, (kopf(a,'finger3-1.'+s)-kopf(a,'wrist.'+s)).normalized(), roll); K = (kopf(a, 'finger2-1.'+s) - kopf(a, 'finger5-1.'+s)).normalized()
    if ziel.dot(K) < 0 and not kipp: ziel = -ziel
    q = K.rotation_difference(ziel); ax, an = q.to_axis_angle(); print('  Hand', s, 'Drehung', round(np.degrees(an)), 'Grad, davon', anteil)
    dreh(a, 'wrist.'+s, ax, an * anteil)
    K = (kopf(a, 'finger2-1.'+s) - kopf(a, 'finger5-1.'+s)).normalized()
    F = (kopf(a, 'finger3-2.'+s) - kopf(a, 'finger3-1.'+s)).normalized()
    # Handflaeche: Daumen liegt auf der Beugeseite
    D = (kopf(a, 'finger1-3.'+s) - kopf(a, 'finger2-1.'+s)); pal = K.cross(F).normalized()
    if pal.dot(D - K * D.dot(K) - F * D.dot(F)) < 0: pal = -pal
    ax = F.cross(pal).normalized()          # Drehung F -> Handflaeche
    for f, w in (('2', (72, 88, 42)), ('3', (76, 92, 45)), ('4', (80, 94, 46)), ('5', (84, 94, 46))):
        for k, g in enumerate(w): dreh(a, f'finger{f}-{k+1}.{s}', ax, np.radians(g))
    for n, g in (('finger1-1.', 26), ('finger1-2.', 34), ('finger1-3.', 40)):
        d = (kopf(a, 'finger3-2.'+s) - kopf(a, n+s)); t = (kopf(a, 'finger1-3.'+s) - kopf(a, 'finger1-2.'+s)).normalized()
        x = t.cross(d.normalized()); 
        if x.length > .05: dreh(a, n+s, x.normalized(), np.radians(g))
    c = sum((kopf(a, 'finger3-%d.%s' % (k, s)) for k in (1, 2, 3)), Vector()) / 3
    c = c * .8 + (kopf(a, 'wrist.'+s) * .35 + kopf(a, 'finger3-1.'+s) * .65) * .2 + pal * .004
    K = (kopf(a, 'finger2-1.'+s) - kopf(a, 'finger5-1.'+s)).normalized()
    return np.array(c), np.array(K), np.array(pal)

# Reife Köpfe (25.12.2026, Moritz: Gesichter zu kindlich): gleiche Grundnetze, älter, markanter, weniger Fett; figur.py nimmt nur den Kopf daraus
VAR.update({'eu_reif': dict(muscle=.90, weight=.36, age=.70, race=dict(african=0, asian=0, caucasian=1)),
            'af_reif': dict(muscle=.86, weight=.36, age=.66, race=dict(african=1, asian=0, caucasian=0)),
            'as_reif': dict(muscle=.86, weight=.38, age=.68, race=dict(african=0, asian=1, caucasian=0))})
VAR['eu_frau'] = dict(gender=0., muscle=.35, weight=.48, age=.5, height=.42, race=dict(african=0, asian=0, caucasian=1))   # 28.12.: Einwohnerinnen der Besuchsstadt
NUR = os.environ.get('NUR'); VAR = {k: v for k, v in VAR.items() if not NUR or k in NUR.split(',')}

for name, v in VAR.items():
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('bl_ext.user_default.mpfb')
    v = dict(v); race = v.pop('race')
    b, a = mensch('cmu_mb', race, **v); P = ev(b); me = b.data
    names = [g.name for g in b.vertex_groups]; W = np.zeros((len(P), len(names)), 'f4')
    for x in me.vertices:
        for g in x.groups: W[x.index, g.group] = g.weight
    F = np.array([list(p.vertices) if len(p.vertices) == 4 else list(p.vertices) + [p.vertices[-1]] for p in me.polygons])
    bn = [x.name for x in a.data.bones]; J = np.array([(a.matrix_world @ x.head_local)[:] for x in a.data.bones])
    out = dict(P=P, F=F, W=W, names=np.array(names), bones=np.array(bn), J=J)
    schwert = (WAFFE * np.cos(np.radians(32)) + Vector((-.25, -.35, .9)).normalized() * np.sin(np.radians(32))).normalized()
    for hn, s, z, an in (('faust', 'R', 'eigen', 0), ('faustl', 'L', 'eigen', 0), ('schwert', 'R', schwert, .8), ('speer', 'R', WAFFE, .7), ('bogen', 'R', BOGEN, .85), ('schild', 'L', SH, .8), ('leer', 'L', None, 0)):
        b2, a2 = mensch('default', race, **v)
        if z is None:
            for f in '2345':
                K = (kopf(a2, 'finger2-1.L') - kopf(a2, 'finger5-1.L')).normalized(); F_ = (kopf(a2, 'finger3-2.L') - kopf(a2, 'finger3-1.L')).normalized()
                pal = K.cross(F_); D = kopf(a2, 'finger1-3.L') - kopf(a2, 'finger2-1.L'); pal = pal if pal.dot(D) > 0 else -pal
                for k in (1, 2, 3): dreh(a2, f'finger{f}-{k}.L', F_.cross(pal).normalized(), np.radians(18))
            c = K = pal = np.zeros(3)
        else:
            if z == 'eigen': z = (kopf(a2, 'finger2-1.'+s) - kopf(a2, 'finger5-1.'+s)).normalized()   # 26.12.: Faust ohne geknicktes Handgelenk (griff.py richtet Waffe und Arm danach)
            c, K, pal = hand(a2, s, z, an)
        Q = ev(b2); out['H_'+hn] = Q; out['G_'+hn] = np.array([c, K, pal]); print(name, hn, 'Griff', np.round(c, 3), 'Achse', np.round(K, 2), 'verschoben', int((np.abs(Q-P).max(1) > 1e-4).sum()))
        bpy.data.objects.remove(b2); bpy.data.objects.remove(a2)
    out['A_schwert'] = np.array(schwert); np.savez_compressed(os.path.join(OUT, 'koerper_%s.npz' % name), **out)
