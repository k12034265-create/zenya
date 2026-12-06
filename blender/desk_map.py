# 机の上の水彩の地図を、カメラが止まらずに進む10秒テスト。小物と手書き風の文字を地図の上に置く。
# 使い方: Blender -b -P desk_map.py -- --engine eevee --res 1920x1080 --frames 1-240 --out /path/f_ --render
import bpy, math, sys, random, os
import numpy as np
from mathutils import Vector
argv = sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
def arg(k, d): return argv[argv.index(k)+1] if k in argv else d
ENGINE = arg("--engine", "eevee"); RES = arg("--res", "1920x1080"); FR = arg("--frames", "1-240")
OUT = arg("--out", "/tmp/frames/"); SAMPLES = int(arg("--samples", "32")); TEXRES = int(arg("--texres", "2048"))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.fps = 24
sc.frame_start, sc.frame_end = [int(x) for x in FR.split("-")]
W, H = [int(x) for x in RES.split("x")]; sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.filepath = OUT; sc.render.image_settings.file_format = 'PNG'
sc.view_settings.view_transform = 'Standard'

def lin(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple((x/12.92) if x <= 0.04045 else ((x+0.055)/1.055)**2.4 for x in c)
def mat(name, col, rough=0.8, emit=None, estr=0.0, sss=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(col), 1); b.inputs["Roughness"].default_value = rough
    if emit: b.inputs["Emission Color"].default_value = (*lin(emit), 1); b.inputs["Emission Strength"].default_value = estr
    return m
def rbox(loc, size, m, bevel=0.03, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new("bv", "BEVEL"); md.width = bevel; md.segments = 3; md.limit_method = 'NONE'
    o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o

# ---------- 水彩の紙（numpyで描く。種を固定してどのコマも同じ） ----------
PW, PH = 22.0, 12.0          # 紙の大きさ（机の単位）
TW, TH = TEXRES, int(TEXRES*PH/PW)
rng = np.random.default_rng(5)
yy, xx = np.mgrid[0:TH, 0:TW].astype(np.float32)
U = xx/TW*PW - PW/2; V = (TH-1-yy)/TH*PH - PH/2          # 紙の上の座標（机の単位）
img = np.ones((TH, TW, 3), np.float32) * np.array(lin("#f7f1e6"), np.float32)
def smooth_noise(scale, octaves=4, seed=0):
    r = np.random.default_rng(seed); n = np.zeros_like(U)
    for o in range(octaves):
        f = (2**o)/scale
        for _ in range(3):
            a = r.uniform(0, 6.28); ph = r.uniform(0, 6.28)
            n += np.sin((U*math.cos(a) + V*math.sin(a))*f*6.28 + ph) / (2**o)
    return n / (octaves*1.7)
PASTEL = ["#9fc7e8", "#b9dba0", "#f3d27e", "#e8a7c4", "#c3b1e3", "#a6e0d4", "#f2b994"]
path_x = np.linspace(-11, 11, 4000); path_y = 0.9*np.sin(path_x*0.42) - 0.2
for k in range(26):
    cx = rng.uniform(-PW/2, PW/2); cy = rng.uniform(-PH/2, PH/2); r = rng.uniform(0.9, 2.6)
    col = np.array(lin(PASTEL[k % len(PASTEL)]), np.float32)
    d = np.sqrt((U-cx)**2 + (V-cy)**2)
    n = smooth_noise(r*1.6, 3, seed=100+k)
    re = r*(1 + 0.35*n)
    a = np.clip((re - d)/(0.35*r), 0, 1)**0.8 * rng.uniform(0.55, 0.85)
    edge = np.exp(-((d-re)/(0.045*r))**2) * 0.35 * (re > 0)
    a = np.clip(a + edge*(d < re*1.05), 0, 0.92)
    img = img * (1 - a[..., None]*(1 - col))
gran = rng.normal(0, 1, (TH//4+1, TW//4+1)).astype(np.float32)
gran = np.kron(gran, np.ones((4, 4), np.float32))[:TH, :TW]
for _ in range(2):                                         # 四角い模様にならないようにならす
    gran = (gran + np.roll(gran, 2, 0) + np.roll(gran, -2, 0) + np.roll(gran, 2, 1) + np.roll(gran, -2, 1))/5
img *= (1 - 0.025*gran)[..., None]
img *= (1 - 0.015*rng.normal(0, 1, (TH, TW)).astype(np.float32))[..., None]
# 鉛筆の点線の道（カメラが進む道）
for px, py in zip(path_x, path_y):
    if int((px+11)*5) % 2: continue
    cx_ = (px + PW/2)/PW*TW; cy_ = TH-1-(py + PH/2)/PH*TH; rr = int(0.03/PW*TW) + 2   # 点の周りだけ見る（速い）
    x0, x1 = max(0, int(cx_)-rr), min(TW, int(cx_)+rr+1); y0, y1 = max(0, int(cy_)-rr), min(TH, int(cy_)+rr+1)
    sub = ((U[y0:y1, x0:x1]-px)**2 + (V[y0:y1, x0:x1]-py)**2) < 0.024**2
    img[y0:y1, x0:x1][sub] *= 0.62
img = np.clip(img, 0, 1)
im = bpy.data.images.new("paper", TW, TH, alpha=True, float_buffer=True)
rgba = np.concatenate([img[::-1], np.ones((TH, TW, 1), np.float32)], axis=2)
im.pixels.foreach_set(rgba.ravel()); im.pack()

# 机（木目）
desk = bpy.data.materials.new("desk"); desk.use_nodes = True; nt = desk.node_tree
b = nt.nodes["Principled BSDF"]; b.inputs["Roughness"].default_value = 0.55
wv = nt.nodes.new("ShaderNodeTexWave"); wv.inputs["Scale"].default_value = 0.25; wv.inputs["Distortion"].default_value = 6
wv.inputs["Detail"].default_value = 3; wv.bands_direction = 'X'
cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.elements[0].color = (*lin("#6b4630"), 1); cr.color_ramp.elements[1].color = (*lin("#9a6a47"), 1)
nt.links.new(wv.outputs["Fac"], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs["Base Color"])
bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0, -0.01)); bpy.context.object.data.materials.append(desk)
# 紙
pm = bpy.data.materials.new("paper"); pm.use_nodes = True; nt = pm.node_tree; b = nt.nodes["Principled BSDF"]
b.inputs["Roughness"].default_value = 0.92
tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = im; nt.links.new(tx.outputs[0], b.inputs["Base Color"])
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0.0)); paper = bpy.context.object
paper.scale = (PW, PH, 1); bpy.ops.object.transform_apply(scale=True); paper.data.materials.append(pm)
paper.rotation_euler.z = math.radians(-1.5)

# ---------- 文字（紙に印刷したように平らに置く） ----------
FONT_CANDS = ["/System/Library/Fonts/ヒラギノ丸ゴ ProN W4.ttc", "/System/Library/Fonts/ヒラギノ角ゴシック W6.ttc",
              os.path.join(os.path.dirname(os.path.abspath(__file__)) if "__file__" in dir() else ".", "../video/public/fonts/NotoSansJP-VF.ttf"),
              arg("--font", "")]
FONT = None
for fp in FONT_CANDS:
    if fp and os.path.exists(fp):
        try: FONT = bpy.data.fonts.load(fp); break
        except Exception: pass
FS = float(arg("--fontscale", "1.0"))   # 字の幅は字体で違うので合わせる
INK = mat("ink", "#27325a", 0.9); RED = mat("red", "#c0443a", 0.9); GREY = mat("grey", "#5d6478", 0.9)
def label(txt, loc, size, m=INK, rotz=0.0, align='CENTER'):
    cu = bpy.data.curves.new("t", "FONT"); cu.body = txt; cu.size = size*FS; cu.align_x = align; cu.align_y = 'CENTER'
    cu.extrude = 0.0015
    if FONT: cu.font = FONT
    o = bpy.data.objects.new("t", cu); bpy.context.collection.objects.link(o)
    o.location = (loc[0], loc[1], 0.002); o.rotation_euler = (0, 0, rotz); cu.materials.append(m); return o
def py(x): return 0.9*math.sin(x*0.42) - 0.2

# ---------- 小物 ----------
ST = [(-7.6, "これから起きる 3つのこと", None), (-3.6, "① 世界の仕事", "AIが働きはじめる"),
      (0.6, "② あなたの家", "AIが暮らしに入る"), (4.8, "③ 超知能の誕生", "人間より賢いAI")]
TA = math.atan(0.9*0.42*math.cos(ST[0][0]*0.42))      # 道の傾きに合わせて、道の下に置く
label(ST[0][1], (ST[0][0], py(ST[0][0]) - 0.6), 0.5, INK, TA)
rbox((ST[0][0] + 0.15*math.sin(TA), py(ST[0][0]) - 1.0, 0.002), (3.3, 0.035, 0.003), RED, 0.01, rot=(0, 0, TA))
# ① 地球儀
gx = ST[1][0]; gy = py(gx) + 0.6
gm = bpy.data.materials.new("globe"); gm.use_nodes = True; nt = gm.node_tree; b = nt.nodes["Principled BSDF"]
b.inputs["Roughness"].default_value = 0.7
nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 2.2; nz.inputs["Detail"].default_value = 4
cr = nt.nodes.new("ShaderNodeValToRGB"); cr.color_ramp.interpolation = 'CONSTANT'
cr.color_ramp.elements[0].color = (*lin("#8fc3e6"), 1); cr.color_ramp.elements[1].position = 0.55; cr.color_ramp.elements[1].color = (*lin("#a9d38f"), 1)
nt.links.new(nz.outputs["Fac"], cr.inputs[0]); nt.links.new(cr.outputs[0], b.inputs["Base Color"])
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.42, location=(gx, gy, 0.78), segments=48, ring_count=24); globe = bpy.context.object
bpy.ops.object.shade_smooth(); globe.data.materials.append(gm); globe.rotation_euler = (0, math.radians(23), 0)
wood = mat("wood", "#a8754d", 0.6); brass = mat("brass", "#c9a45a", 0.35)
bpy.ops.mesh.primitive_torus_add(major_radius=0.5, minor_radius=0.018, location=(gx, gy, 0.78), rotation=(math.radians(90), 0, math.radians(20)))
bpy.context.object.data.materials.append(brass)
rbox((gx, gy, 0.2), (0.07, 0.07, 0.36), wood, 0.02)
bpy.ops.mesh.primitive_cylinder_add(radius=0.32, depth=0.07, location=(gx, gy, 0.035)); c = bpy.context.object
c.data.materials.append(wood); md = c.modifiers.new("bv", "BEVEL"); md.width = 0.02; md.segments = 3
globe.keyframe_insert("rotation_euler", index=2, frame=1); globe.rotation_euler.z = math.radians(160); globe.keyframe_insert("rotation_euler", index=2, frame=241)
# ② 家
hx = ST[2][0]; hy = py(hx) + 0.6
rbox((hx, hy, 0.32), (0.8, 0.62, 0.64), mat("hw", "#f2dcc0", 0.85), 0.03)
hw_, hl, z0, rh = 0.48, 0.38, 0.62, 0.36
vs = [(hx-hw_, hy-hl, z0), (hx+hw_, hy-hl, z0), (hx, hy-hl, z0+rh), (hx-hw_, hy+hl, z0), (hx+hw_, hy+hl, z0), (hx, hy+hl, z0+rh)]
rm = bpy.data.meshes.new("roof"); rm.from_pydata(vs, [], [(0, 1, 2), (3, 5, 4), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]); rm.update()
r = bpy.data.objects.new("roof", rm); bpy.context.collection.objects.link(r); r.data.materials.append(mat("rf", "#c4574c", 0.7))
md = r.modifiers.new("bv", "BEVEL"); md.width = 0.025; md.segments = 3
winm = mat("hwin", "#ffe2a8", 0.5, emit="#ffc77a", estr=1.2)
for dx in (-0.2, 0.2): rbox((hx+dx, hy-0.315, 0.36), (0.18, 0.02, 0.2), winm, 0.01)
rbox((hx, hy-0.315, 0.13), (0.16, 0.02, 0.26), mat("door", "#6f8fb0", 0.7), 0.01)
for tx_, s in ((hx+0.75, 1.0), (hx-0.7, 0.8)):
    bpy.ops.mesh.primitive_cone_add(radius1=0.2*s, depth=0.55*s, location=(tx_, hy+0.1, 0.32*s)); bpy.ops.object.shade_smooth()
    bpy.context.object.data.materials.append(mat("tr", "#6aa37a", 0.85))
# ③ アカツキ（点と線の球）— 昼なので光は控えめ
ax = ST[3][0]; ay = py(ax) + 0.6; AI = Vector((ax, ay, 0.9)); N = 46
pts = []
for i in range(N):
    u = (i+0.5)/N*2-1; t = i*2.399963; q = math.sqrt(1-u*u); pts.append(Vector((q*math.cos(t), u, q*math.sin(t))))
thr = 1.19*math.sqrt(4*math.pi/N); edges = [(i, j) for i in range(N) for j in range(i+1, N) if (pts[i]-pts[j]).length < thr]
ai = bpy.data.objects.new("ai", None); bpy.context.collection.objects.link(ai); ai.location = AI; ai.scale = (0.55,)*3
cv = bpy.data.curves.new("ail", "CURVE"); cv.dimensions = '3D'; cv.bevel_depth = 0.02; cv.bevel_resolution = 2
for i, j in edges:
    sp = cv.splines.new('POLY'); sp.points.add(1); sp.points[0].co = (*pts[i], 1); sp.points[1].co = (*pts[j], 1)
ln = bpy.data.objects.new("ail", cv); bpy.context.collection.objects.link(ln); ln.parent = ai
cv.materials.append(mat("ailm", "#5fb8e6", 0.4, emit="#8fe0ff", estr=0.8))
dm = mat("aid", "#dff6ff", 0.3, emit="#bfeaff", estr=1.5)
for i, p in enumerate(pts):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.06 + 0.02*((i*7) % 3)/2, location=p, segments=12, ring_count=8)
    d = bpy.context.object; d.data.materials.append(dm); d.parent = ln
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.2, location=(0, 0, 0)); core = bpy.context.object
core.data.materials.append(mat("aic", "#ffffff", 0.2, emit="#eaffff", estr=3.0)); core.parent = ai
ln.rotation_euler = (0.3, 0, 0); ln.keyframe_insert("rotation_euler", index=2, frame=1)
ln.rotation_euler.z = 0.012*240; ln.keyframe_insert("rotation_euler", index=2, frame=241)
ai.keyframe_insert("location", index=2, frame=1)
for f in range(1, 242, 24):
    ai.location.z = 0.9 + 0.05*math.sin(f/24*2.2); ai.keyframe_insert("location", index=2, frame=f)
# 台座（紙を折った台）
rbox((ax, ay, 0.06), (0.5, 0.5, 0.12), mat("stand", "#ece4d6", 0.9), 0.02)
# 各駅の文字
for x, t1, t2 in ST[1:]:
    label(t1, (x, py(x) - 0.5), 0.42, INK, math.radians(3))
    label(t2, (x, py(x) - 0.98), 0.28, GREY, math.radians(3))
# 散らばった小物（鉛筆・消しゴム）
rbox((-5.6, -2.6, 0.03), (1.4, 0.06, 0.06), mat("pencil", "#e9b949", 0.6), 0.02, rot=(0, 0, math.radians(25)))
rbox((2.6, 2.4, 0.06), (0.4, 0.22, 0.12), mat("eraser", "#f0a3a8", 0.85), 0.03, rot=(0, 0, math.radians(-15)))

# ---------- 光（窓からの昼の光＋柔らかい空） ----------
w = bpy.data.worlds.new("w"); w.use_nodes = True; sc.world = w
bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (*lin("#dfe8f2"), 1); bg.inputs[1].default_value = 0.45
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(48), math.radians(8), math.radians(-40)))
s = bpy.context.object.data; s.energy = 2.4; s.color = lin("#fff1dc"); s.angle = math.radians(6)
bpy.ops.object.light_add(type='AREA', location=(-2, -6, 5)); a = bpy.context.object.data; a.energy = 120; a.size = 6
bpy.context.object.rotation_euler = (math.radians(50), 0, 0)

# ---------- カメラ：止まらずに道を進む ----------
cd = bpy.data.cameras.new("cam"); cd.lens = 32
cam = bpy.data.objects.new("cam", cd); bpy.context.collection.objects.link(cam); sc.camera = cam
tgt = bpy.data.objects.new("tgt", None); bpy.context.collection.objects.link(tgt)
c = cam.constraints.new("TRACK_TO"); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
cd.dof.use_dof = True; cd.dof.focus_object = tgt; cd.dof.aperture_fstop = 3.2
def ease(t): return t*t*(3-2*t)
X0, X1 = ST[0][0] - 0.2, ST[3][0] - 0.45
for f in range(1, 242, 4):
    t = (f-1)/240.0
    u = min(1.0, 0.8*t + 0.2*ease(t))             # ほぼ一定の速さで進み、最後だけゆるむ
    x = X0 + (X1 - X0)*u
    e2 = ease(max(0, (t-0.8)/0.2)); cam.location = (x - 0.35, py(x) - 3.2 - 0.5*e2, 3.3 + 0.45*e2); cam.keyframe_insert("location", frame=f)
    tgt.location = (x + 0.45, py(x + 0.45) - 0.1, 0.4 + 0.12*ease(max(0, (t-0.75)/0.25))); tgt.keyframe_insert("location", frame=f)
cd.lens = 35
if ENGINE == "eevee":
    for name in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        try: sc.render.engine = name; break
        except TypeError: pass
    for k, v in (("taa_render_samples", SAMPLES), ("use_shadows", True), ("use_raytracing", True), ("use_gtao", True)):
        try: setattr(sc.eevee, k, v)
        except Exception: pass
else:
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
if "--render" in argv: bpy.ops.render.render(animation=True)
