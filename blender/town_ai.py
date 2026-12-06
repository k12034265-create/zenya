# 映画風の冒頭テスト：角の丸い雪の町とアカツキ（点と線の球）。Blender 4.2+/5.x
# 使い方: Blender -b -P town_ai.py -- --engine eevee --res 1920x1080 --frames 1-240 --out /path/frames/
import bpy, math, sys, random
from mathutils import Vector
argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
def arg(k, d):
    return argv[argv.index(k)+1] if k in argv else d
ENGINE = arg("--engine", "eevee"); RES = arg("--res", "1920x1080"); FR = arg("--frames", "1-240")
OUT = arg("--out", "/tmp/frames/"); SAMPLES = int(arg("--samples", "32")); VOL = arg("--fog", "1") == "1"
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 24; sc.frame_start, sc.frame_end = [int(x) for x in FR.split("-")]
W, H = [int(x) for x in RES.split("x")]; sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.filepath = OUT; sc.render.image_settings.file_format = 'PNG'
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast' if 'AgX - Medium High Contrast' in [l.name for l in []] else 'None'

def hexc(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(((x/12.92) if x <= 0.04045 else ((x+0.055)/1.055)**2.4) for x in c) + (a,)
def mat(name, col, rough=0.75, emit=None, estr=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(col); b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = hexc(emit); b.inputs["Emission Strength"].default_value = estr
    return m
def emis(name, col, s):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs[0].default_value = hexc(col); e.inputs[1].default_value = s
    o = nt.nodes.new("ShaderNodeOutputMaterial"); nt.links.new(e.outputs[0], o.inputs[0]); return m, e
def rbox(loc, size, m, bevel=0.1, name="box"):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = 4; md.limit_method = 'NONE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

# 地面（雪）
snow = mat("snow", "#e9eef5", 0.9)
bpy.ops.mesh.primitive_plane_add(size=200); bpy.context.object.data.materials.append(snow)
road = mat("road", "#9aa3b2", 0.95)
rbox((0, 0, 0.01), (60, 3.2, 0.04), road, 0.01, "road")

WALLS = ["#f2e2c9", "#f4c9b4", "#cfe3d2", "#d9d4ec", "#f6ecb8", "#e8d0c4"]
ROOFS = ["#b9524a", "#4f6d8f", "#7a5a48", "#5f7f5e", "#8b4f6e"]
FRAME = mat("frame", "#5b4a40", 0.8)
win_mats = []  # (material, emission node, building x)
def house(x, y, w, d, h, rot=0):
    wall = mat(f"wall{x}{y}", random.choice(WALLS), 0.85)
    b = rbox((x, y, h/2), (w, d, h), wall, 0.12, "house")
    roof = mat(f"roof{x}{y}", random.choice(ROOFS), 0.7)
    # 三角の屋根（三角柱を手で作って角を丸める）
    hw = w/2 + 0.28; rh = w*0.36; hl = d/2 + 0.2; z0 = h - 0.05
    vs = [(x-hw, y-hl, z0), (x+hw, y-hl, z0), (x, y-hl, z0+rh), (x-hw, y+hl, z0), (x+hw, y+hl, z0), (x, y+hl, z0+rh)]
    fs = [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    rm = bpy.data.meshes.new("roof"); rm.from_pydata(vs, [], fs); rm.update()
    r = bpy.data.objects.new("roof", rm); bpy.context.collection.objects.link(r)
    md = r.modifiers.new("bv", "BEVEL"); md.width = 0.08; md.segments = 3; r.data.materials.append(roof)
    # 窓（道に向いた面）
    m, e = emis(f"win{x}{y}", "#ffc27a", 0.0); win_mats.append((m, e, x, y))
    face = -1 if y > 0 else 1
    cols = max(1, int(w/1.1)); rows = max(1, int(h/1.3))
    for i in range(cols):
        for j in range(rows):
            wx = x - w/2 + (i+0.5)*w/cols; wz = 0.9 + j*1.25
            if wz > h-0.4: continue
            bpy.ops.mesh.primitive_plane_add(size=1, location=(wx, y + face*(d/2+0.035), wz),
                                             rotation=(math.radians(90), 0, 0))
            p = bpy.context.object; p.scale = (0.48, 0.62, 1); p.data.materials.append(m)
            fr = rbox((wx, y + face*(d/2+0.01), wz), (0.62, 0.04, 0.76), FRAME, 0.02, "frame")
    return b
xs = [-15, -10.5, -6, -1.5, 3, 7.5, 12, 16.5]
for k, x in enumerate(xs):
    house(x + random.uniform(-0.4, 0.4), 4.2 + random.uniform(-0.3, 0.6), random.uniform(2.8, 3.8), 3.0, random.uniform(2.6, 4.2))
    house(x + 2 + random.uniform(-0.4, 0.4), -4.4 - random.uniform(0, 0.6), random.uniform(2.8, 3.6), 3.0, random.uniform(2.4, 3.8))
# 木（丸い円すい）
tree = mat("tree", "#3f5f55", 0.9); trunk = mat("trunk", "#5a4636")
for k in range(26):
    tx = random.uniform(-22, 22); ty = random.choice([1, -1])*random.uniform(7.5, 14)
    s = random.uniform(0.8, 1.6)
    bpy.ops.mesh.primitive_cone_add(radius1=1.0*s, depth=2.6*s, location=(tx, ty, 1.5*s + 0.4)); t = bpy.context.object
    t.data.materials.append(tree); bpy.ops.object.shade_smooth()
    md = t.modifiers.new("ss", "SUBSURF"); md.levels = 1; md.render_levels = 1
    bpy.ops.mesh.primitive_cone_add(radius1=0.7*s, depth=0.5*s, location=(tx, ty, 2.85*s + 0.4)); c = bpy.context.object
    c.data.materials.append(snow); bpy.ops.object.shade_smooth()
# 街灯
post = mat("post", "#2d3340", 0.5); lampm, _ = emis("lamp", "#ffd29a", 6.0)
for x in [-13, -4, 5, 14]:
    for y in [-2.2, 2.2]:
        rbox((x, y, 1.4), (0.12, 0.12, 2.8), post, 0.03, "post")
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.2, location=(x, y, 2.95)); bpy.context.object.data.materials.append(lampm)
        bpy.ops.object.light_add(type='POINT', location=(x, y, 2.7)); L = bpy.context.object.data
        L.energy = 120; L.color = hexc("#ffcf96")[:3]; L.shadow_soft_size = 0.4

# アカツキ（点と線の球）— AIDesign.tsx の AiNet と同じ作り（46点のフィボナッチ球）
AI_POS = Vector((1.5, 0.0, 7.0)); N = 46
pts = []
for i in range(N):
    u = (i+0.5)/N*2-1; t = i*2.399963; q = math.sqrt(1-u*u)
    pts.append(Vector((q*math.cos(t), u, q*math.sin(t))))
thr = 1.19*math.sqrt(4*math.pi/N)
edges = [(i, j) for i in range(N) for j in range(i+1, N) if (pts[i]-pts[j]).length < thr]
ai = bpy.data.objects.new("ai", None); bpy.context.collection.objects.link(ai); ai.location = AI_POS; ai.scale = (1.5,)*3
cv = bpy.data.curves.new("ailines", "CURVE"); cv.dimensions = '3D'; cv.bevel_depth = 0.012; cv.bevel_resolution = 2
for i, j in edges:
    sp = cv.splines.new('POLY'); sp.points.add(1)
    sp.points[0].co = (*pts[i], 1); sp.points[1].co = (*pts[j], 1)
lines = bpy.data.objects.new("ailines", cv); bpy.context.collection.objects.link(lines); lines.parent = ai
lm, lnode = emis("ailine", "#8fe0ff", 2.2); cv.materials.append(lm)
dm, _ = emis("aidot", "#bfeaff", 5.0); dw, _ = emis("aidotw", "#ffffff", 7.0)
for i, p in enumerate(pts):
    r = 0.042 + 0.014*((i*7) % 3)/2
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=p, segments=12, ring_count=8); d = bpy.context.object
    d.data.materials.append(dw if i % 5 == 0 else dm); d.parent = lines
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.16, location=(0, 0, 0)); core = bpy.context.object
cm, _ = emis("aicore", "#eaffff", 9.0); core.data.materials.append(cm); core.parent = ai
bpy.ops.object.light_add(type='POINT', location=AI_POS); al = bpy.context.object.data
al.energy = 2500; al.color = hexc("#7fd4ff")[:3]; al.shadow_soft_size = 1.2
# 回転（毎コマ同じ速さ）
lines.rotation_euler = (0.3, 0, 0)
lines.keyframe_insert("rotation_euler", index=2, frame=1)
lines.rotation_euler = (0.3, 0, 0.012*24*10)
lines.keyframe_insert("rotation_euler", index=2, frame=241)
for fc in lines.animation_data.action.fcurves if hasattr(lines.animation_data.action, "fcurves") else []:
    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'

# 窓の明かり：最初は暖色で点いていて、3カット目（169コマ〜）で家ごとに水色へ変わる（AIが家々に入る）
order = sorted(win_mats, key=lambda t: t[2])
for k, (m, e, x, y) in enumerate(order):
    lit = random.random() < 0.8
    e.inputs[1].default_value = 3.0 if lit else 0.15; e.inputs[1].keyframe_insert("default_value", frame=1)
    sw = 172 + int((x + 16) / 34 * 50)
    e.inputs[0].default_value = hexc("#ffc27a"); e.inputs[0].keyframe_insert("default_value", frame=sw)
    e.inputs[1].keyframe_insert("default_value", frame=sw)
    e.inputs[0].default_value = hexc("#9fe6ff"); e.inputs[0].keyframe_insert("default_value", frame=sw+6)
    e.inputs[1].default_value = 3.4; e.inputs[1].keyframe_insert("default_value", frame=sw+6)


# 降る雪：コマ番号だけで位置を決める（どのコマから書いても同じ絵になる）
NS = 2600; rs = random.Random(11)
FLAKES = [(rs.uniform(-30, 30), rs.uniform(-22, 18), rs.uniform(0, 14), rs.uniform(0.6, 1.2), rs.uniform(0, 6.28)) for _ in range(NS)]
sm = bpy.data.meshes.new("snowpts"); sm.from_pydata([(0, 0, 0)]*NS, [], []); 
sp_obj = bpy.data.objects.new("snowpts", sm); bpy.context.collection.objects.link(sp_obj); sp_obj.instance_type = 'VERTS'
bpy.ops.mesh.primitive_ico_sphere_add(radius=0.035, subdivisions=1, location=(0, 0, -50)); flake = bpy.context.object
flake.data.materials.append(mat("flake", "#ffffff", 0.9, emit="#ffffff", estr=0.6)); flake.parent = sp_obj; flake.location = (0, 0, 0)
def place_snow(scene, *a):
    t = scene.frame_current / 24.0
    co = []
    for x, y, z, sp, ph in FLAKES:
        zz = (z - t*sp) % 14
        co += [x + 0.25*math.sin(t*1.3 + ph), y + 0.2*math.cos(t*1.1 + ph), zz]
    sm.vertices.foreach_set("co", co); sm.update()
bpy.app.handlers.frame_change_pre.append(place_snow)

# 空と霧（夕暮れの紺）
w = bpy.data.worlds.new("w"); w.use_nodes = True; sc.world = w; nt = w.node_tree
bg = nt.nodes["Background"]; bg.inputs[0].default_value = hexc("#1b2740"); bg.inputs[1].default_value = 0.9
if VOL:
    vs = nt.nodes.new("ShaderNodeVolumeScatter"); vs.inputs["Density"].default_value = 0.012
    vs.inputs["Color"].default_value = hexc("#9db4d8")
    nt.links.new(vs.outputs[0], nt.nodes["World Output"].inputs["Volume"])
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(62), 0, math.radians(-35)))
sun = bpy.context.object.data; sun.energy = 0.6; sun.color = hexc("#a9c4ff")[:3]; sun.angle = math.radians(10)

# カメラ3つ（3.5秒ごとに切り替え）
def cam(name, a, b, look_a, look_b, f0, f1, lens=35, focus=None, fstop=4.0):
    cd = bpy.data.cameras.new(name); cd.lens = lens
    o = bpy.data.objects.new(name, cd); bpy.context.collection.objects.link(o)
    tgt = bpy.data.objects.new(name+"_t", None); bpy.context.collection.objects.link(tgt)
    c = o.constraints.new("TRACK_TO"); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
    for fr, p, l in ((f0, a, look_a), (f1, b, look_b)):
        o.location = p; o.keyframe_insert("location", frame=fr); tgt.location = l; tgt.keyframe_insert("location", frame=fr)
    cd.dof.use_dof = True; cd.dof.focus_object = focus or tgt; cd.dof.aperture_fstop = fstop
    m = sc.timeline_markers.new(name, frame=f0); m.camera = o
    return o
cam("c1", (-20, -16, 9), (-16, -13, 7.6), (0, 2, 3), (0, 1, 3.6), 1, 84, 30, fstop=8)
cam("c2", (6.2, -7.4, 7.9), (5.4, -6.6, 7.5), AI_POS, AI_POS, 85, 168, 50, focus=ai, fstop=2.0)
cam("c3", (-14, -1.0, 1.4), (-10, -0.6, 1.6), (6, 0.5, 4.2), (6, 0.5, 4.8), 169, 241, 28, fstop=5.6)
sc.camera = bpy.data.objects["c1"]

if ENGINE == "eevee":
    for name in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try: sc.render.engine = name; break
        except TypeError: pass
    ee = sc.eevee
    for k, v in (("taa_render_samples", SAMPLES), ("use_shadows", True), ("use_raytracing", True),
                 ("volumetric_tile_size", '8'), ("use_gtao", True)):
        try: setattr(ee, k, v)
        except Exception: pass
else:
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = "METAL"; prefs.get_devices()
        for d in prefs.devices: d.use = True
        sc.cycles.device = 'GPU'
    except Exception: pass
if "--save" in argv: bpy.ops.wm.save_as_mainfile(filepath=arg("--save", "/tmp/town.blend"))
if "--render" in argv: bpy.ops.render.render(animation=True)
