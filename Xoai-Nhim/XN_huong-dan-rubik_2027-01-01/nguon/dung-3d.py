# Dựng ảnh khối Rubik giống ảnh chụp bằng Blender (pip install bpy).  python dung-3d.py frames.json thu_muc_ra [id ...]
import bpy,json,sys,math,os
from mathutils import Matrix,Vector
from bpy_extras.object_utils import world_to_camera_view as w2c
src,out,only=sys.argv[1],sys.argv[2],sys.argv[3:]
COL={'Y':(1,.62,.0),'W':(.86,.86,.84),'G':(.0,.30,.055),'B':(.004,.07,.45),'R':(.52,.006,.008),'O':(1,.17,.004)}
B=lambda v:Vector((v[0],-v[2],v[1]))  # x phải, y lên, z ra trước -> Blender
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=44;sc.cycles.use_denoising=True;sc.cycles.max_bounces=6
sc.view_settings.view_transform='Standard';sc.view_settings.look='None'
sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=93
def mat(n,c,r=.3,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r
    for a,v in k.items():p.inputs[a.replace('_',' ')].default_value=v
    return m
BLK=mat('blk',(.008,.008,.009),.28);ST={k:mat('s'+k,c,.27) for k,c in COL.items()}
def box(name,loc,dim,bev,m,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.scale=dim
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='NONE';o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    return o
# mặt bàn gỗ
w=mat('wood',(.5,.3,.15),.42);nt=w.node_tree;N=nt.nodes;L=nt.links
tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.16,2.2,1)
n1=N.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=1.6;n1.inputs['Detail'].default_value=9;n1.inputs['Distortion'].default_value=.5
r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[0].color=(.33,.175,.075,1);r.color_ramp.elements[1].position=.66;r.color_ramp.elements[1].color=(.64,.42,.23,1)
L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],n1.inputs['Vector']);L.new(n1.outputs[0],r.inputs[0]);L.new(r.outputs[0],N['Principled BSDF'].inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-2.0));table=bpy.context.object;table.data.materials.append(w)
deco=[]
# bao lì xì + hoa mai, hoa đào để nền (nhoè nhẹ)
red=mat('red',(.55,.008,.012),.5);gold=mat('gold',(.9,.5,.06),.3,Metallic=.8);pk=mat('pk',(.9,.25,.33),.5);yl=mat('yl',(1,.58,.02),.5)
def env(x,y,a):
    o=box('env',(x,y,-1.95),(2.3,3.6,.08),.05,red);o.rotation_euler[2]=a
    bpy.ops.mesh.primitive_cylinder_add(radius=.62,depth=.04,location=(x,y,-1.89));bpy.context.object.data.materials.append(gold);deco.extend([o,bpy.context.object])
def flower(x,y,m,s=.42):
    for i in range(5):
        a=i*math.tau/5+x;bpy.ops.mesh.primitive_uv_sphere_add(radius=s,location=(x+math.cos(a)*s*1.05,y+math.sin(a)*s*1.05,-1.9));o=bpy.context.object;o.scale=(1,1,.25);o.data.materials.append(m);deco.append(o)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=s*.4,location=(x,y,-1.78));bpy.context.object.data.materials.append(gold);deco.append(bpy.context.object)
env(-4.7,4.6,.45);env(-7.6,2.2,.9);flower(1.2,6.6,yl);flower(-.6,7.4,pk);flower(2.6,7.6,yl,.34);flower(-3.9,.6,pk,.34)
def light(loc,e,size,c):
    d=bpy.data.lights.new('l','AREA');d.energy=e;d.size=size;d.color=c;o=bpy.data.objects.new('l',d);sc.collection.objects.link(o);o.location=loc
    o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
light((-5,-5,9),800,4,(1,.95,.88));light((8,-5,5),430,5,(1,.9,.78));light((2,8,7),330,4,(1,.82,.62));light((0,-10,1),130,6,(1,1,1))
FL=light((3,-8,-8),420,6,(1,1,1))
sc.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.9,.93,1,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.38
cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);sc.collection.objects.link(cam);sc.camera=cam;cd.lens=70
cd.dof.use_dof=True;cd.dof.aperture_fstop=.35
tgt=bpy.data.objects.new('t',None);tgt.location=B((.7,.6,.9));sc.collection.objects.link(tgt);cd.dof.focus_object=tgt
MV={'R':(0,1,-1),'L':(0,-1,1),'U':(1,1,-1),'D':(1,-1,1),'F':(2,1,-1)}
def arrow(m):
    b=m.endswith("'");f=m[0];P=[]
    for i in range(41):
        t=i/40
        if f=='R':P.append((1,-1.35+2.7*t,1.95))
        if f=='L':P.append((-1,1.35-2.7*t,1.95))
        if f=='U':P.append((1.35-2.7*t,1,1.95))
        if f=='F':
            a=math.radians(215-250*t);P.append((1.05*math.cos(a),1.05*math.sin(a),1.75))
    return P[::-1] if b else P
meta={}
mp_=os.path.join(out,'mui-ten.json')
if os.path.exists(mp_):meta=json.load(open(mp_))
for fr in json.load(open(src)):
    if only and fr['id'] not in only:continue
    obs=[];mv=fr.get('move');hero=fr.get('hero');below=fr.get('below');R=Matrix.Identity(4);ax=None
    if mv:
        ax,lay,d=MV[mv[0]];th=.42*d*(-1 if mv.endswith("'") else 1);v=[0,0,0];v[ax]=1;R=Matrix.Rotation(th,4,B(v))
    for q in fr['cube']:
        p=B(q['p']);M=R if mv and q['p'][ax]==lay else Matrix.Identity(4);new=[box('q',p,(.985,)*3,.085,BLK)]
        for s in q['st']:
            n=B(s['n']);dim=[.05 if abs(n[i])>.5 else .84 for i in range(3)];new.append(box('s',p+n*.493,dim,.024,ST[s['c']],3))
            # bo góc ô màu
            o=new[-1];o.modifiers.clear();o.data.materials.clear();bm=__import__('bmesh').new();bm.from_mesh(o.data)
            k=[i for i in range(3) if abs(n[i])>.5][0]
            e=[e for e in bm.edges if abs((e.verts[0].co-e.verts[1].co)[k])>.01];__import__('bmesh').ops.bevel(bm,geom=e,offset=.13,segments=6,affect='EDGES',profile=.5)
            bm.to_mesh(o.data);bm.free();b=o.modifiers.new('b','BEVEL');b.width=.018;b.segments=3;b.limit_method='ANGLE';o.data.materials.append(ST[s['c']])
        for o in new:
            bpy.context.view_layer.update();o.matrix_world=M@o.matrix_world;obs.append(o)
    sc.render.resolution_x,sc.render.resolution_y=(620,620) if hero else (580,475)
    yaw,pit=.52,(-.5 if below else .52);dist=13.2 if hero else 12.9
    if fr.get('wide'):sc.render.resolution_x,sc.render.resolution_y,dist=984,540,19.3
    dr=B((math.sin(yaw)*math.cos(pit),math.sin(pit),math.cos(yaw)*math.cos(pit)))
    at=Vector((0,0,0));cam.location=at+dr*dist;cam.rotation_euler=(at-cam.location).to_track_quat('-Z','Y').to_euler()
    for o in [table]+deco:o.hide_render=bool(below or hero)
    hi=bool(below or hero);sc.render.film_transparent=hi;sc.render.image_settings.file_format='PNG' if hi else 'JPEG'
    if hi:sc.render.image_settings.color_mode='RGBA'
    else:sc.render.image_settings.color_mode='RGB'
    FL.data.energy=420 if below else 0
    bpy.context.view_layer.update()
    pr=lambda P:[[c.x,1-c.y] for c in (w2c(sc,cam,B(q)) for q in P)]
    if mv:meta[fr['id']]=pr(arrow(mv))
    if fr.get('mark'):meta[fr['id']]=pr(fr['mark'])
    sc.render.filepath=os.path.join(out,fr['id']+('.png' if hi else '.jpg'));bpy.ops.render.render(write_still=True)
    for o in obs:bpy.data.objects.remove(o)
    json.dump(meta,open(mp_,'w'))
