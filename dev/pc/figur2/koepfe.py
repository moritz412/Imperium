"""Koepfe der Einwohner (28.12.2026): eigene Grundnetze je Person aus MakeHuman (CC0) mit Formzielen fuer Kopf, Nase, Kiefer, Mund, Ohren.
python3 koepfe.py <koerperordner>   -> koerper_k_<name>.npz (nur P, J; figur.py verpflanzt den Kopf auf den Spielkoerper)"""
import bpy, sys, os, numpy as np, addon_utils
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services import HumanService, TargetService, LocationService
OUT = sys.argv[-1]
ZIELE = os.path.join(os.path.dirname(LocationService.__module__ and sys.modules[LocationService.__module__].__file__), '..', 'data', 'targets')
def T(*s):   # 'gruppe/ziel:staerke'; 'x-' steht fuer l- und r-
    out = []
    for e in s:
        p, w = e.split(':'); g, n = p.split('/')
        for n_ in ([n.replace('x-', 'l-'), n.replace('x-', 'r-')] if n.startswith('x-') else [n]): out.append((g, n_, float(w)))
    return out
def P(gender, age, weight, muscle, eu, af, as_, *z): return dict(macro=dict(gender=gender, age=age, weight=weight, muscle=muscle, height=.52), race=dict(african=af, asian=as_, caucasian=eu), ziele=T(*z))
KOEPFE = {
 # Maenner
 'jung':   P(1, .47, .42, .6, .85, .15, 0, 'head/head-oval:.7', 'nose/nose-hump-incr:.35', 'chin/chin-prominent-incr:.2', 'mouth/mouth-scale-horiz-decr:.2'),
 'breit':  P(1, .56, .62, .8, .9, .05, .05, 'head/head-square:.8', 'chin/chin-width-incr:.6', 'nose/nose-scale-horiz-incr:.45', 'nose/nose-hump-decr:.3', 'forehead/forehead-scale-vert-decr:.4', 'eyes/x-eye-scale-decr:.2'),
 'hager':  P(1, .66, .26, .55, 1, 0, 0, 'head/head-rectangular:.6', 'cheek/x-cheek-volume-decr:.8', 'cheek/x-cheek-bones-incr:.6', 'nose/nose-hump-incr:.9', 'nose/nose-scale-depth-incr:.35', 'nose/nose-point-down:.5', 'chin/chin-height-incr:.3'),
 'rund':   P(1, .58, .92, .45, .9, .1, 0, 'head/head-round:.8', 'nose/nose-point-width-incr:.6', 'chin/chin-height-decr:.4', 'mouth/mouth-lowerlip-volume-incr:.4', 'ears/x-ear-scale-incr:.3'),
 'greis':  P(1, .92, .34, .35, 1, 0, 0, 'head/head-oval:.4', 'nose/nose-scale-vert-incr:.5', 'nose/nose-hump-incr:.4', 'ears/x-ear-scale-incr:.55', 'ears/x-ear-lobe-incr:.6', 'mouth/mouth-scale-vert-decr:.5', 'cheek/x-cheek-volume-decr:.5'),
 'alt':    P(1, .78, .6, .5, .9, .05, .05, 'head/head-square:.35', 'nose/nose-scale-horiz-incr:.3', 'nose/nose-greek-incr:.6', 'chin/chin-prominent-incr:.4', 'forehead/forehead-trans-forward:.3'),
 'kraeftig': P(1, .50, .52, .95, .55, .45, 0, 'head/head-square:.3', 'nose/nose-flaring-incr:.55', 'nose/nose-scale-depth-decr:.3', 'mouth/mouth-upperlip-volume-incr:.45', 'mouth/mouth-lowerlip-volume-incr:.45'),
 'kantig': P(1, .54, .40, .8, .8, .2, 0, 'head/head-diamond:.7', 'chin/chin-cleft-incr:.6', 'chin/chin-bones-incr:.7', 'nose/nose-curve-convex:.7', 'eyes/x-eye-trans-in:.25', 'forehead/forehead-scale-vert-incr:.3'),
 'schmal': P(1, .42, .34, .45, .75, .1, .15, 'head/head-invertedtriangular:.6', 'nose/nose-scale-horiz-decr:.5', 'nose/nose-point-up:.35', 'eyes/x-eye-scale-incr:.2', 'ears/x-ear-rot-forward:.35'),
 'wuchtig': P(1, .64, .74, .85, .95, .05, 0, 'head/head-triangular:.5', 'nose/nose-volume-incr:.6', 'chin/chin-width-incr:.4', 'mouth/mouth-scale-horiz-incr:.4', 'forehead/forehead-nubian-incr:.3'),
 # Frauen
 'f_jung': P(0, .45, .46, .35, .85, .15, 0, 'head/head-oval:.7', 'nose/nose-scale-horiz-decr:.25', 'mouth/mouth-upperlip-volume-incr:.3'),
 'f_rund': P(0, .52, .66, .35, .9, .05, .05, 'head/head-round:.6', 'cheek/x-cheek-volume-incr:.4', 'nose/nose-point-up:.2'),
 'f_reif': P(0, .68, .45, .4, 1, 0, 0, 'head/head-rectangular:.3', 'nose/nose-hump-incr:.55', 'cheek/x-cheek-bones-incr:.5', 'chin/chin-height-incr:.2'),
 'f_alt':  P(0, .86, .55, .3, .85, .15, 0, 'head/head-square:.3', 'nose/nose-scale-depth-incr:.3', 'mouth/mouth-scale-vert-decr:.4', 'cheek/x-cheek-volume-decr:.4'),
}
def mensch(k):
    m = TargetService.get_default_macro_info_dict(); m.update(k['macro']); m['race'] = k['race']
    b = HumanService.create_human(scale=.1, macro_detail_dict=m)
    for g, n, w in k['ziele']:
        p = os.path.join(ZIELE, g, n + '.target.gz')
        if os.path.exists(p): TargetService.load_target(b, p, weight=w, name=n)
        else: print('  Ziel fehlt', g, n)
    a = HumanService.add_builtin_rig(b, 'cmu_mb', import_weights=True)
    for md in b.modifiers:
        if md.type == 'MASK': md.show_viewport = False
    bpy.context.view_layer.update(); return b, a
for name, k in KOEPFE.items():
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('bl_ext.user_default.mpfb')
    b, a = mensch(k); e = b.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = e.to_mesh()
    Pn = np.array([(b.matrix_world @ v.co)[:] for v in me.vertices]); e.to_mesh_clear()
    J = np.array([(a.matrix_world @ x.head_local)[:] for x in a.data.bones])
    np.savez_compressed(os.path.join(OUT, 'koerper_k_%s.npz' % name), P=Pn, J=J); print(name, len(Pn), round(Pn[:, 2].max(), 3))
