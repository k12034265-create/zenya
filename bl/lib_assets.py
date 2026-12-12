# 共通アセット：アカツキ（AIの球）・人形・地球儀 を glTF にする。 Blender -b -P lib_assets.py
import bpy, bmesh, os, math
from mathutils import Vector, Matrix
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'glb'); os.makedirs(OUT,exist_ok=True)
PUB=os.path.join(HERE,'..','video','public')

def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x/12.92) if x<=0.04045 else ((x+0.055)/1.055)**2.4) for x in c)+(1.0,)
def mat(name,hexc,rough=0.6,metal=0.0,emit=None,es=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=srgb(hexc); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=srgb(emit); b.inputs['Emission Strength'].default_value=es
    return m
def obj(name,bm,mats,loc=(0,0,0),parent=None):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m in mats: me.materials.append(m)
    ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob); ob.location=loc
    if parent: ob.parent=parent
    return ob
def empty(name,loc=(0,0,0),parent=None,rot=(0,0,0)):
    e=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(e); e.location=loc; e.rotation_euler=rot
    if parent: e.parent=parent
    return e
def export(root,name):
    bpy.ops.object.select_all(action='DESELECT')
    def sel(o):
        o.select_set(True)
        for c in o.children: sel(c)
    sel(root); bpy.context.view_layer.objects.active=root
    bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+'.glb'),export_format='GLB',use_selection=True,export_yup=True,export_apply=True)
    print('exported',name)
def cyl(bm,r1,r2,h,loc,seg=24,slot=0):
    n0=set(bm.faces)
    bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r1,radius2=r2,depth=h,matrix=Matrix.Translation(loc))
    for f in bm.faces:
        if f not in n0: f.material_index=slot
def sph(bm,r,loc,slot=0,sub=3):
    n0=set(bm.faces)
    bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r,matrix=Matrix.Translation(loc))
    for f in bm.faces:
        if f not in n0: f.material_index=slot; f.smooth=True
def box(bm,c,s,slot=0):
    n0=set(bm.faces)
    bmesh.ops.create_cube(bm,size=1.0,matrix=Matrix.Translation(c)@Matrix.Diagonal((s[0],s[1],s[2],1)))
    for f in bm.faces:
        if f not in n0: f.material_index=slot

# ---------- アカツキ（点と線の球） ----------
def net(name,r,thick,node_r,node_big,slotE,slotN,slotB,parent):
    bm=bmesh.new(); ico=bmesh.new(); bmesh.ops.create_icosphere(ico,subdivisions=2,radius=r)
    verts=[v.co.copy() for v in ico.verts]; edges=[(e.verts[0].index,e.verts[1].index) for e in ico.edges]; ico.free()
    for a,b in edges:
        A=verts[a];B=verts[b];d=B-A;L=d.length;mid=(A+B)/2
        M=Matrix.Translation(mid)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
        n0=set(bm.faces); bmesh.ops.create_cone(bm,cap_ends=False,segments=6,radius1=thick,radius2=thick,depth=L,matrix=M)
        for f in bm.faces:
            if f not in n0: f.material_index=slotE
    for i,v in enumerate(verts):
        big=(i%5==0); sph(bm,node_big if big else node_r,v,slotB if big else slotN,sub=1)
    return obj(name,bm,[mat('net_edge','#4aa3f0',0.5,0,'#4aa3f0',0.45),mat('net_node','#7fc0ff',0.4,0,'#7fc0ff',0.5),mat('net_big','#1d5fae',0.4)],parent=parent)
def orb():
    root=empty('ai_orb')
    o=net('net_outer',1.0,0.011,0.034,0.054,0,1,2,root)
    i=net('net_inner',0.56,0.008,0.03,0.03,0,1,1,root)
    bm=bmesh.new(); sph(bm,0.22,(0,0,0),0,3)
    obj('core',bm,[mat('core','#58aef2',0.3,0,'#58aef2',0.9)],parent=root)
    export(root,'ai_orb')

# ---------- 人形（白いマネキン調。body は paint 材質なので色を変えられる） ----------
def doll():
    root=empty('doll'); wood=mat('wood','#d7b48a',0.8); paint=mat('paint','#f4f2ec',0.7); skin=mat('skin','#f3dcc2',0.6); hair=mat('hair','#7a5132',0.8); dark=mat('shoe','#5a4636',0.8)
    bm=bmesh.new(); cyl(bm,0.42,0.42,0.06,(0,0,0.03),48,0); obj('base',bm,[wood],parent=root)
    bm=bmesh.new(); cyl(bm,0.30,0.17,0.72,(0,0,0.74),32,0)
    for k in (-1,1):
        cyl(bm,0.058,0.05,0.36,(k*0.09,0,0.24),16,1); box(bm,(k*0.09,0.03,0.08),(0.11,0.2,0.07),2)
    obj('body',bm,[paint,skin,dark],parent=root)
    bm=bmesh.new(); sph(bm,0.21,(0,0,0.2),0,3)
    n0=set(bm.faces); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=0.218,matrix=Matrix.Translation((0,0.03,0.235)))
    for f in bm.faces:
        if f not in n0: f.material_index=1; f.smooth=True
    for x in (-0.075,0.075): sph(bm,0.024,(x,-0.19,0.2),2,2)
    sph(bm,0.03,(-0.12,-0.16,0.14),3,2); sph(bm,0.03,(0.12,-0.16,0.14),3,2)
    h=obj('head',bm,[skin,hair,mat('eye','#2b2b33',0.5),mat('cheek','#f2a3a3',0.7)],loc=(0,0,1.2),parent=root)
    for nm,x in (('arm_l',-0.27),('arm_r',0.27)):
        bm=bmesh.new(); cyl(bm,0.058,0.05,0.42,(0,0,-0.2),16,0); sph(bm,0.062,(0,0,-0.44),1,2)
        obj(nm,bm,[paint,skin],loc=(x,0,1.07),parent=root)
    export(root,'doll')

# ---------- 地球儀（夜の地球。public/earth_night.jpg を貼る） ----------
def globe():
    root=empty('globe'); wood=mat('wood','#d4a879',0.8); wd=mat('wood_d','#b0804f',0.8); gold=mat('gold','#d9b04a',0.35,0.6)
    bm=bmesh.new(); cyl(bm,0.62,0.55,0.1,(0,0,0.05),48,0); cyl(bm,0.06,0.06,0.45,(0,0,0.325),20,1); obj('stand',bm,[wood,wd],parent=root)
    # 金のふち（半円リング）
    bm=bmesh.new(); N=48; R=1.16; t=0.035; ring=[]
    for k in range(N+1):
        a=math.pi*k/N; c=Vector((math.cos(a)*R,0,math.sin(a)*R)); ring.append(c)
    for k in range(N):
        A=ring[k];B=ring[k+1];d=B-A;M=Matrix.Translation((A+B)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4()
        bmesh.ops.create_cone(bm,cap_ends=True,segments=8,radius1=t,radius2=t,depth=d.length*1.02,matrix=M)
    tilt=empty('globe_tilt',(0,0,1.6),root,rot=(0,0.4,0))
    obj('ring',bm,[gold],parent=tilt)
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=64,v_segments=40,radius=1.05)
    for f in bm.faces: f.smooth=True
    m=bpy.data.materials.new('earth'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(os.path.join(PUB,'earth_night.jpg')))
    nt.links.new(t.outputs['Color'],b.inputs['Base Color']); nt.links.new(t.outputs['Color'],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=2.5; b.inputs['Roughness'].default_value=0.7
    obj('globe_spin',bm,[m],parent=tilt)
    export(root,'globe')

bpy.ops.wm.read_factory_settings(use_empty=True)
orb(); doll(); globe()
print('LIB DONE')
