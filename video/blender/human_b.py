"""階段テストB案：MPFB（MakeHuman, CC0）の大人に、Universal Animation Library（Quaternius, CC0）の
歩き・立ちを骨の向きで写して glb にする。
使い方:
  BLENDER_USER_EXTENSIONS=<ext> python human_b.py <AnimationLibrary.glb> <出力.glb>
<ext>/user_default/mpfb に MPFB 2.0.18 を、MPFB の user data に makehuman_system_assets_cc0 を展開しておく。
"""
import json, os, sys
import bpy
import bmesh
import addon_utils  # bpy の後でないと見つからない
from mathutils import Quaternion
from mathutils.bvhtree import BVHTree

SRC, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services import HumanService, LocationService, TargetService

DATA = LocationService.get_user_data()
CLIPS = {'Walk_Formal_Loop': 'Walk', 'Idle_Loop': 'Idle'}

# ---- 人 ----
macro = TargetService.get_default_macro_info_dict()
macro.update(gender=1.0, age=0.5, muscle=0.5, weight=0.48, height=0.45, proportions=0.6)
macro['race'] = {'asian': 1.0, 'caucasian': 0.0, 'african': 0.0}
body = HumanService.create_human(macro_detail_dict=macro)
TargetService.bake_targets(body)
rig = HumanService.add_builtin_rig(body, 'game_engine')
HumanService.set_character_skin(f'{DATA}/skins/young_asian_male/young_asian_male.mhmat', body, skin_type='GAMEENGINE')
parts = [('eyes/low-poly/low-poly.mhclo', 'Eyes'), ('eyebrows/eyebrow001/eyebrow001.mhclo', 'Eyebrows'),
         ('hair/short04/short04.mhclo', 'Hair'), ('clothes/male_casualsuit06/male_casualsuit06.mhclo', 'Clothes'),
         ('clothes/shoes01/shoes01.mhclo', 'Clothes')]
for path, kind in parts:
    HumanService.add_mhclo_asset(f'{DATA}/{path}', body, asset_type=kind, subdiv_levels=0, material_type='GAMEENGINE')
meshes = [o for o in bpy.data.objects if o.type == 'MESH']

# 服と靴の下の肌は消す（動くと肌が服から突き出るため）。服の端の内側は少し残す
bpy.context.view_layer.update()
covers = []
for o in meshes:
    if 'casualsuit' in o.name or 'shoes' in o.name:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bm.transform(o.matrix_world)
        covers.append(BVHTree.FromBMesh(bm))
        bm.free()
bm = bmesh.new()
bm.from_mesh(body.data)
bm.normal_update()
hid = set()
for v in bm.verts:
    p, n = body.matrix_world @ v.co, v.normal
    if any(c.ray_cast(p - n * 0.012, n, 0.06)[0] is not None for c in covers):
        hid.add(v.index)
inner = [v for v in bm.verts if v.index in hid and all(e.other_vert(v).index in hid for e in v.link_edges)]
bmesh.ops.delete(bm, geom=inner, context='VERTS')
bm.to_mesh(body.data)
bm.free()

# ---- 動きを写す ----
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=SRC)
new = [o for o in bpy.data.objects if o not in before]
src = next(o for o in new if o.type == 'ARMATURE')
MAP = {'pelvis': 'DEF-hips', 'spine_01': 'DEF-spine.001', 'spine_02': 'DEF-spine.002', 'spine_03': 'DEF-spine.003',
       'neck_01': 'DEF-neck', 'head': 'DEF-head'}
for s, S in (('l', 'L'), ('r', 'R')):
    MAP.update({f'clavicle_{s}': f'DEF-shoulder.{S}', f'upperarm_{s}': f'DEF-upper_arm.{S}', f'lowerarm_{s}': f'DEF-forearm.{S}',
                f'hand_{s}': f'DEF-hand.{S}', f'thigh_{s}': f'DEF-thigh.{S}', f'calf_{s}': f'DEF-shin.{S}',
                f'foot_{s}': f'DEF-foot.{S}', f'ball_{s}': f'DEF-toe.{S}'})
    for f in ('index', 'middle', 'ring', 'pinky', 'thumb'):
        for k in (1, 2, 3):
            MAP[f'{f}_0{k}_{s}'] = f'DEF-{f}.0{k}.{S}' if f == 'thumb' else f'DEF-f_{f}.0{k}.{S}'
MAP = {t: s for t, s in MAP.items() if t in rig.data.bones and s in src.data.bones}


def rest_dir(arm, name):
    b = arm.data.bones[name]
    return (arm.matrix_world.to_3x3() @ (b.tail_local - b.head_local)).normalized()


# 腕と指は休みの姿勢の角度が違うので、向きをそろえてから回転を写す。胴・脚は休みがどちらも直立なのでそのまま。
ALIGN = {}
for t, s in MAP.items():
    limb = any(k in t for k in ('arm', 'hand', 'index', 'middle', 'ring', 'pinky', 'thumb'))
    ALIGN[t] = rest_dir(rig, t).rotation_difference(rest_dir(src, s)) if limb else Quaternion()

order = [b.name for b in rig.data.bones if b.name in MAP]  # 親が先
scene = bpy.context.scene
scene.render.fps = 30
rig.animation_data_create()
info = {}
for clip, name in CLIPS.items():
    act = next(a for a in bpy.data.actions if a.name.startswith(clip))
    src.animation_data.action = act
    if hasattr(act, 'slots') and act.slots:
        src.animation_data.action_slot = act.slots[0]
    f0, f1 = act.frame_range
    n = round(f1 - f0)
    out = bpy.data.actions.new(name)
    rig.animation_data.action = out
    feet, prev = [], {}
    for i in range(n + 1):
        scene.frame_set(int(f0) + i)
        world = {}
        for t in order:
            s = MAP[t]
            q_src = (src.matrix_world @ src.pose.bones[s].matrix).to_quaternion()
            q_rest = (src.matrix_world @ src.data.bones[s].matrix_local).to_quaternion()
            q_tgt = (rig.matrix_world @ rig.data.bones[t].matrix_local).to_quaternion()
            world[t] = q_src @ q_rest.inverted() @ ALIGN[t] @ q_tgt
        for t in order:
            b = rig.data.bones[t]
            p = b.parent
            while p and p.name not in world:
                p = p.parent
            rel = b.matrix_local.to_quaternion()
            if p:
                rest = p.matrix_local.to_quaternion().inverted() @ rel
                local = world[p.name].inverted() @ world[t]
            else:
                rest, local = rel, rig.matrix_world.to_quaternion().inverted() @ world[t]
            pb = rig.pose.bones[t]
            pb.rotation_mode = 'QUATERNION'
            q = rest.inverted() @ local
            if t in prev and q.dot(prev[t]) < 0:
                q.negate()
            pb.rotation_quaternion = q
            prev[t] = q.copy()
            pb.keyframe_insert('rotation_quaternion', frame=i)
        # 足が前に出きる瞬間（位相あわせ用）。元の人は -Y 向き
        hip = (src.matrix_world @ src.pose.bones['DEF-hips'].matrix).translation
        feet.append([-((src.matrix_world @ src.pose.bones[f'DEF-foot.{S}'].matrix).translation - hip).y for S in 'LR'])
    info[name] = {'frames': n, 'fps': 30, 'frontL': max(range(n), key=lambda k: feet[k][0]) / n, 'frontR': max(range(n), key=lambda k: feet[k][1]) / n}
    tr = rig.animation_data.nla_tracks.new()
    tr.name = name
    tr.strips.new(name, 0, out)
    rig.animation_data.action = None
for o in new:
    bpy.data.objects.remove(o, do_unlink=True)
for pb in rig.pose.bones:
    pb.rotation_quaternion = Quaternion()
scene.frame_set(0)

# ---- 靴底の寸法（足運びの計画に渡す） ----
bpy.context.view_layer.update()
shoe = next(o for o in meshes if 'shoes' in o.name.lower())
pts = [shoe.matrix_world @ v.co for v in shoe.data.vertices]
pts = [p for p in pts if p.x > 0]
sole = [p for p in pts if p.z < min(q.z for q in pts) + 0.03]
J = {n: rig.matrix_world @ rig.data.bones[n].head_local for n in ('thigh_l', 'calf_l', 'foot_l', 'ball_l', 'pelvis', 'head')}
info['shoe'] = {'heel': max(p.y for p in pts if p.z < min(q.z for q in pts) + 0.006), 'toe': min(p.y for p in sole), 'bottom': min(p.z for p in pts), 'top': max(p.z for p in pts)}
info['joints'] = {k: list(v) for k, v in J.items()}
info['height'] = max((o.matrix_world @ v.co).z for o in meshes for v in o.data.vertices if o is not body)
json.dump(info, open(OUT.replace('.glb', '.json'), 'w'), indent=1)

# 靴は「足」と「つま先」の2つの骨だけで動かす（ほかの骨が混ざると、床に置いた靴底がずれる）
def smooth(a, b, v):
    u = min(1, max(0, (v - a) / (b - a)))
    return u * u * (3 - 2 * u)


for v in shoe.data.vertices:
    p = shoe.matrix_world @ v.co
    s = 'l' if p.x > 0 else 'r'
    keep = smooth(0.09, 0.13, p.z)  # 足首から上は元の重み
    toe = smooth(-0.012, 0.012, J['ball_l'].y - p.y)
    for g in v.groups:
        g.weight *= keep
    for bone, w in ((f'foot_{s}', 1 - toe), (f'ball_{s}', toe)):
        shoe.vertex_groups[bone].add([v.index], w * (1 - keep), 'ADD')

bpy.ops.object.select_all(action='DESELECT')
for o in meshes + [rig]:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=OUT, use_selection=True, export_apply=True, export_animation_mode='NLA_TRACKS',
                          export_yup=True, export_morph=False,
                          export_def_bones=False, export_optimize_animation_size=False)
print(json.dumps(info, indent=1))
