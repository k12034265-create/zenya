# Blenderでビル・木・車を作り、glTF(GLB)で書き出す。 使い方: Blender -b -P make_assets.py
import bpy, bmesh, os, random, math
from mathutils import Vector, Matrix
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'glb'); TEX=os.path.join(HERE,'tex')
os.makedirs(OUT,exist_ok=True)
BAY=0.6; FLOOR=0.4

def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x/12.92) if x<=0.04045 else ((x+0.055)/1.055)**2.4) for x in c)+(1.0,)
def mat_color(name,hexc,rough=0.7,metal=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=srgb(hexc); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; return m
def mat_tex(name,png,rough=0.32,metal=0.05):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.join(TEX,png)); t.image.colorspace_settings.name='sRGB'
    nt.links.new(t.outputs['Color'],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    ep=os.path.join(TEX,png.replace('.png','_emit.png'))
    if os.path.exists(ep):
        e=nt.nodes.new('ShaderNodeTexImage'); e.image=bpy.data.images.load(ep); e.image.colorspace_settings.name='sRGB'
        nt.links.new(e.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=1.0
    return m

def add_box(bm,x0,y0,z0,x1,y1,z1,side_slot,top_slot,uvoff=(0,0)):
    r=bmesh.ops.create_cube(bm,size=1.0)
    vs=r['verts']
    for v in vs:
        v.co.x=x0 if v.co.x<0 else x1; v.co.y=y0 if v.co.y<0 else y1; v.co.z=z0 if v.co.z<0 else z1
    uvl=bm.loops.layers.uv.verify()
    faces=set(f for v in vs for f in v.link_faces)
    bm.normal_update()
    for f in faces:
        n=f.normal
        if abs(n.z)>0.5:
            f.material_index=top_slot
            for l in f.loops: l[uvl].uv=(0.0,0.0)
        else:
            f.material_index=side_slot
            for l in f.loops:
                p=l.vert.co; u=(p.y if abs(n.x)>0.5 else p.x)/(BAY*8); v=p.z/(FLOOR*8)
                l[uvl].uv=(u+uvoff[0],v+uvoff[1])

def new_obj(name,bm,mats):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); return ob

def export(ob,name):
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active=ob
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+'.glb'),export_format='GLB',use_selection=True,export_yup=True,export_apply=True)
    print('exported',name)

def building(name,tex,nx,ny,floors,seed,setback=False,roof='#8d939c',trim='#d9dde2'):
    random.seed(seed)
    mats=[mat_tex(name+'_fac',tex),mat_color(name+'_roof',roof,0.85),mat_tex(name+'_shop','fac_shop.png',0.4),mat_color(name+'_trim',trim,0.6)]
    bm=bmesh.new(); hx=nx*BAY/2; hy=ny*BAY/2; off=(random.random(),random.random())
    pod=2*FLOOR
    add_box(bm,-hx-0.25,-hy-0.25,0,hx+0.25,hy+0.25,pod,2,1)                      # 1〜2階の店舗部分
    add_box(bm,-hx-0.28,-hy-0.28,pod-0.03,hx+0.28,hy+0.28,pod+0.05,3,3)          # 帯
    top=floors*FLOOR
    if setback:
        mid=int(floors*0.68)*FLOOR
        add_box(bm,-hx,-hy,pod,hx,hy,mid,0,1,off)
        add_box(bm,-hx-0.04,-hy-0.04,mid-0.02,hx+0.04,hy+0.04,mid+0.05,3,3)
        sx=max(BAY,hx-BAY); sy=max(BAY,hy-BAY)
        add_box(bm,-sx,-sy,mid+0.05,sx,sy,top,0,1,off)
        rx,ry=sx,sy
    else:
        add_box(bm,-hx,-hy,pod,hx,hy,top,0,1,off); rx,ry=hx,hy
    add_box(bm,-rx-0.05,-ry-0.05,top,rx+0.05,ry+0.05,top+0.07,3,3)               # 屋上のふち
    for i in range(random.randint(2,4)):                                          # 室外機・塔屋
        w=random.uniform(0.25,0.55); d=random.uniform(0.25,0.55); h=random.uniform(0.15,0.4)
        cx=random.uniform(-rx+w,rx-w); cy=random.uniform(-ry+d,ry-d)
        add_box(bm,cx-w/2,cy-d/2,top+0.07,cx+w/2,cy+d/2,top+0.07+h,1,1)
    ob=new_obj(name,bm,mats); return ob

def tree():
    mats=[mat_color('trunk','#7a5638',0.9),mat_color('leaf1','#5fa361',0.8),mat_color('leaf2','#7cbc6c',0.8)]
    bm=bmesh.new()
    bmesh.ops.create_cone(bm,cap_ends=True,segments=8,radius1=0.07,radius2=0.05,depth=0.5,matrix=Matrix.Translation((0,0,0.25)))
    for f in bm.faces: f.material_index=0
    n0=len(bm.faces)
    for (x,y,z,r,s) in [(0,0,0.75,0.34,1),(0.14,0.06,0.98,0.26,2),(-0.12,-0.08,1.0,0.24,1)]:
        before=set(bm.faces)
        bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r,matrix=Matrix.Translation((x,y,z)))
        for f in bm.faces:
            if f not in before: f.material_index=s
    return new_obj('tree',bm,mats)

def car():
    mats=[mat_color('paint','#f2f2f2',0.35,0.2),mat_color('glass','#26323f',0.15,0.3),mat_color('tire','#202225',0.9)]
    bm=bmesh.new(); L=0.95;W=0.46
    add_box(bm,-L/2,-W/2,0.07,L/2,W/2,0.27,0,0)
    add_box(bm,-0.24,-W/2+0.03,0.27,0.22,W/2-0.03,0.43,1,0)
    for (x,y) in [(-0.3,-W/2),(0.3,-W/2),(-0.3,W/2),(0.3,W/2)]:
        before=set(bm.faces)
        bmesh.ops.create_cone(bm,cap_ends=True,segments=12,radius1=0.09,radius2=0.09,depth=0.07,matrix=Matrix.Translation((x,y,0.09))@Matrix.Rotation(math.radians(90),4,'X'))
        for f in bm.faces:
            if f not in before: f.material_index=2
    return new_obj('car',bm,mats)

bpy.ops.wm.read_factory_settings(use_empty=True)
specs=[('bld_a','fac_a.png',8,8,26,11,False,'#8d939c'),
       ('bld_b','fac_b.png',10,8,15,22,True,'#9a948a'),
       ('bld_c','fac_c.png',6,6,34,33,True,'#7d8890'),
       ('bld_d','fac_d.png',8,10,20,44,False,'#a3a8ae'),
       ('bld_e','fac_a.png',6,6,18,55,True,'#8d939c')]
for n,t,nx,ny,fl,sd,sb,rf in specs:
    export(building(n,t,nx,ny,fl,sd,sb,rf),n)
export(tree(),'tree'); export(car(),'car')
print('DONE')
