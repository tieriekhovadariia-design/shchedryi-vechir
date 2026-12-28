import bpy,bmesh,math,sys
from mathutils import Vector
S=bpy.context.scene
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in(1,3,5)];return[*((x/12.92 if x<.04045 else((x+.055)/1.055)**2.4)for x in v),1]
def reset():
    for o in list(bpy.data.objects):bpy.data.objects.remove(o,do_unlink=True)
def setup(px,samples=48,scale=2.75):
    S.render.engine='CYCLES';S.cycles.samples=samples;S.cycles.use_denoising=True;S.cycles.max_bounces=6;S.render.film_transparent=True;S.render.resolution_x=S.render.resolution_y=px;S.render.resolution_percentage=100;S.view_settings.view_transform='Standard';S.render.image_settings.color_mode='RGBA'
    w=S.world or bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;n=w.node_tree;n.nodes.clear();o=n.nodes.new('ShaderNodeOutputWorld');b=n.nodes.new('ShaderNodeBackground');r=n.nodes.new('ShaderNodeValToRGB');t=n.nodes.new('ShaderNodeTexCoord');s=n.nodes.new('ShaderNodeSeparateXYZ');m=n.nodes.new('ShaderNodeMapRange');m.inputs[1].default_value=-1
    r.color_ramp.elements[0].color=lin('#3a4a86');r.color_ramp.elements[1].color=lin('#fff0dc');n.links.new(t.outputs['Generated'],s.inputs[0]);n.links.new(s.outputs['Y'],m.inputs[0]);n.links.new(m.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],b.inputs[0]);b.inputs[1].default_value=.62;n.links.new(b.outputs[0],o.inputs[0])
    lamps()
    cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=scale;c=bpy.data.objects.new('c',cam);S.collection.objects.link(c);c.location=(0,0,10);S.camera=c
def lamps():
    for loc,size,e,col in[((-3.2,4,5),2.6,330,'#fff4e2'),((4,1,4),1.4,90,'#ffe0b0'),((0,-4,2.5),3,55,'#9db8ff')]:
        l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=e;l.color=lin(col)[:3];o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.visible_glossy=loc[1]>0;o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def mat(col,rough=.22,metal=0,coat=1,b=None,img=None,sc=1,bump=0,sss=0,noise=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree;p=n.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=lin(col);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Coat Weight'].default_value=coat;p.inputs['Coat Roughness'].default_value=.06
    if sss:p.inputs['Subsurface Weight'].default_value=sss;p.inputs['Subsurface Radius'].default_value=(.3,.2,.15)
    if img:
        t=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs[1].default_value=(.5,.5,0);mp.inputs[3].default_value=(.5/sc,.5/sc,1);i=n.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(f'./{img}.png',check_existing=True);i.image.colorspace_settings.name='Non-Color';i.extension='EXTEND';x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=lin(col);x.inputs[7].default_value=lin(b)
        n.links.new(t.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],i.inputs[0]);n.links.new(i.outputs[0],x.inputs[0]);n.links.new(x.outputs[2],p.inputs['Base Color']);bp=n.nodes.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.03;bp.inputs['Strength'].default_value=.5;n.links.new(i.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],p.inputs['Normal'])
    if noise:
        q=n.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=noise;bp=n.nodes.new('ShaderNodeBump');bp.inputs['Distance'].default_value=.05;bp.inputs['Strength'].default_value=bump;n.links.new(q.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],p.inputs['Normal'])
    return m
def mesh(v,f,ms,idx=None,smooth=True,loc=(0,0,0)):
    me=bpy.data.meshes.new('m');me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new('o',me);S.collection.objects.link(o);o.location=loc
    for m in(ms if isinstance(ms,list) else[ms]):me.materials.append(m)
    for i,p in enumerate(me.polygons):p.use_smooth=smooth;p.material_index=idx[i] if idx else 0
    b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free();return o
def grid(P,A,B,ca=False,cb=True):
    v=[P(i,j) for i in range(A) for j in range(B)];f=[]
    for i in range(A if ca else A-1):
        for j in range(B if cb else B-1):f.append((i*B+j,i*B+(j+1)%B,((i+1)%A)*B+(j+1)%B,((i+1)%A)*B+j))
    return v,f
def lathe(prof,ms,sel=None,n=96,loc=(0,0,0)): # prof: [(r,y)], вісь Y
    v,f=grid(lambda i,j:(prof[i][0]*math.cos(j*2*math.pi/n),prof[i][1],prof[i][0]*math.sin(j*2*math.pi/n)),len(prof),n)
    return mesh(v,f,ms,[sel((prof[k//n][1]+prof[k//n+1][1])/2) for k in range(len(f))] if sel else None,loc=loc)
def tube(pts,r,ms,sel=None,n=24,closed=False):
    P=[Vector(p) for p in pts];A=len(P);T=[(P[(i+1)%A if closed else min(i+1,A-1)]-P[(i-1)%A if closed else max(i-1,0)]).normalized() for i in range(A)]
    def q(i,j):
        t=T[i];a=t.cross(Vector((0,0,1)));a=a.normalized() if a.length>1e-4 else Vector((1,0,0));b=a.cross(t);k=r(i/(A-1)) if callable(r) else r;w=j*2*math.pi/n;x=P[i]+a*k*math.cos(w)+b*k*math.sin(w);return tuple(x)
    v,f=grid(q,A,n,closed);return mesh(v,f,ms,[sel(k//n/A,k%n/n) for k in range(len(f))] if sel else None)
def puff(out,z,ms,loc=(0,0,0),n=160,R=40,pl=0,k=.5): # надутий контур
    def q(i,j):
        a=i/(R-1)*math.pi;s=math.sin(a)**k;x,y=out(j/n);return(x*s,y*s,(z+pl*math.cos(j/n*2*math.pi*9)*s*(1-s)*4)*math.cos(a))
    v,f=grid(q,R,n);return mesh(v,f,ms,loc=loc)
GOLD=lambda:mat('#e9ae3c',.18,1,0)
def cap(y=1.0):
    g=GOLD();n=48
    v,f=grid(lambda i,j:((.21+(.014 if j%4<2 else 0))*(1 if i<4 else .72 if i<5 else .01)*math.cos(j*2*math.pi/n),y-.04+[0,.05,.1,.15,.17,.18][i],(.21+(.014 if j%4<2 else 0))*(1 if i<4 else .72 if i<5 else .01)*math.sin(j*2*math.pi/n)),6,n);mesh(v,f,g)
    tube([(math.cos(a*math.pi/20)*.1,y+.22+math.sin(a*math.pi/20)*.1,0) for a in range(40)],.026,g,closed=True,n=12)
def shot(p):S.render.filepath=p;bpy.ops.render.render(write_still=True)
