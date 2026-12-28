import sys;from kit import *
import random
O='./uz/'
TI=math.radians(9)
def res(w,h,sc):
    S.render.resolution_x=w;S.render.resolution_y=h;S.camera.data.ortho_scale=sc
def spl(P,n=90): # гладкий профіль (r,y)
    o=[]
    for i in range(len(P)-1):
        p0,p1,p2,p3=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
        for k in range(n//len(P)+2):
            t=k/(n//len(P)+2);o.append(tuple(.5*(2*p1[a]+(p2[a]-p0[a])*t+(2*p0[a]-5*p1[a]+4*p2[a]-p3[a])*t*t+(3*p1[a]-p0[a]-3*p2[a]+p3[a])*t**3) for a in(0,1)))
    return o+[P[-1]]
def half(prof,m,front,n=192,mod=None):
    a0=0 if front else math.pi;H=n//2+1
    def q(i,j):
        a=a0+j*2*math.pi/n;r,y=prof[i];r=r*(mod(a,y) if mod else 1);return(r*math.cos(a),y,r*math.sin(a))
    v,f=grid(q,len(prof),H,False,False);o=mesh(v,f,m);fix(o);o.rotation_euler=(TI,0,0);return o
def fix(o): # нормалі назовні від осі, інакше скло блищить як попало
    me=o.data;q=sum((p.normal.x*p.center.x+p.normal.z*p.center.z)*p.area for p in me.polygons)
    if q<0:me.flip_normals()
FR=False
def glass(tint='#dfeaff',k=.5):
    m=bpy.data.materials.new('g');m.use_nodes=True;n=m.node_tree;n.nodes.clear();N=n.nodes.new;out=N('ShaderNodeOutputMaterial');tr=N('ShaderNodeBsdfTransparent');gl=N('ShaderNodeBsdfAnisotropic');gl.inputs['Roughness'].default_value=.05;em=N('ShaderNodeEmission');em.inputs[0].default_value=lin(tint);em.inputs[1].default_value=.8
    lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;p=N('ShaderNodeMath');p.operation='POWER';p.inputs[1].default_value=4.2;a=N('ShaderNodeMath');a.operation='MULTIPLY_ADD';a.inputs[1].default_value=k;a.inputs[2].default_value=.02
    n.links.new(lw.outputs['Facing'],p.inputs[0]);n.links.new(p.outputs[0],a.inputs[0]);x=N('ShaderNodeMixShader');n.links.new(a.outputs[0],x.inputs[0]);n.links.new(tr.outputs[0],x.inputs[1]);n.links.new(em.outputs[0],x.inputs[2])
    ad=N('ShaderNodeMixShader');f=N('ShaderNodeFresnel');f.inputs[0].default_value=1.55 if FR else 2.3;n.links.new(f.outputs[0],ad.inputs[0]);n.links.new(x.outputs[0],ad.inputs[1]);n.links.new(gl.outputs[0],ad.inputs[2]);n.links.new(ad.outputs[0],out.inputs[0]);return m
def strips():
    for x,z,w,e in((-6,4.6,1.5,16),(6.5,3.4,.55,9),(-2.2,9,.25,5)):
        m=bpy.data.materials.new('e');m.use_nodes=True;m.node_tree.nodes.clear();q=m.node_tree.nodes.new('ShaderNodeEmission');q.inputs[1].default_value=e;o=m.node_tree.nodes.new('ShaderNodeOutputMaterial');m.node_tree.links.new(q.outputs[0],o.inputs[0])
        d=Vector((x,0,z)).normalized();s=d.cross(Vector((0,1,0)));c=Vector((x,2.4,z));P=[c+s*w*a+Vector((0,b*4.2,0)) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))];o=mesh([tuple(p) for p in P],[(0,1,2,3)],m,smooth=False);o.visible_camera=False;o.visible_diffuse=False;o.visible_shadow=False
CY=2.45
def begin(w=270,h=740):
    reset();setup(300,56);res(w,h,max(w,h)/100);S.camera.location=(0,CY,30);strips()
ring=lambda R,y,r:[(R+r*math.cos(a*math.pi/12),y+r*math.sin(a*math.pi/12)) for a in range(25)]
A=[(.2,-.12),(.42,-.02),(.74,.28),(.92,.8),(1.0,1.7),(1.03,3.2),(1.02,5.5)]
B=[(.02,-.14),(.8,-.14),(1.0,.05),(1.05,.5),(1.05,3.2),(.99,3.95),(.78,4.5),(.52,4.95),(.44,5.3),(.46,5.6),(.62,5.86)]
C=[(.02,-.14),(.84,-.14),(1.01,.02),(1.05,.35),(1.05,4.3),(1.0,4.68),(.86,4.95),(.82,5.1),(.82,5.55)]
def tri(x):return abs((x%1)*2-1)
def cut(a,y):
    if y<.15 or y>2.5:return 1
    e=min(1,(y-.15)*4,(2.5-y)*4);u=a*14/(2*math.pi);v=y/.62;d=max(tri(u+v/1),tri(u-v/1));return 1-.075*e*d
def vessel(k,front):
    global FR;FR=front
    begin();g=glass();G=GOLD();T=lambda R,y,r,m=None:half(ring(R,y,r),m or G,front)
    if k=='A':
        half(spl(A,150),g,front,280,cut);T(1.02,5.52,.05);T(1.03,5.18,.02);T(1.03,2.62,.022)
        for i in range(24):
            a=(i+.5)*2*math.pi/24
            if (math.sin(a)>0)==front:
                p=Vector((1.035*math.cos(a),5.34,1.035*math.sin(a)));p.rotate(__import__('mathutils').Euler((TI,0,0)));lathe([(max(.001,.05*math.sin(i*math.pi/12)),.05*math.cos(i*math.pi/12)) for i in range(13)],G,loc=tuple(p),n=16)
        half(spl([(.3,-.08),(.16,-.2),(.13,-.36),(.24,-.48),(.13,-.6),(.2,-.74),(.62,-.86),(.8,-.93),(.8,-1.0),(.02,-1.0)],120),G,front)
    if k=='B':
        half(spl(B,150),g,front,240,lambda a,y:1+(.028*abs(math.cos(a*8)) *min(1,max(0,(3.6-y)*1.2),max(0,(y-.3)*3)) if .3<y<3.6 else 0));T(.62,5.88,.05);T(.47,5.32,.075);T(.99,-.06,.075);T(1.075,3.62,.024)
    if k=='C':
        half(spl(C,150),g,front,240);T(.84,5.56,.055);T(.85,5.36,.03);T(.88,5.17,.022);T(.88,4.97,.022);T(1.0,-.06,.05)
        half([(.85+.05*math.sin(q*math.pi/20),4.98+q*.0085) for q in range(21)],mat('#c9182c',.35,0,.5),front)
    shot(O+k+('f' if front else 'b')+'.png')
sph=lambda r,n=32:[(max(.001,r*math.sin(i*math.pi/n)),r*math.cos(i*math.pi/n)) for i in range(n+1)]
def S_(r,m,x,y,z=0,sc=(1,1,1),n=40):
    o=lathe(sph(r),m,loc=(x,y,z),n=n);o.scale=sc;return o
def leaf(x,y,z,a,l,w,m):
    o=puff(lambda t:(w*math.sin(t*2*math.pi)*(1+.12*math.sin(t*2*math.pi*9)),l*math.cos(t*2*math.pi)),.12,m,n=96,R=16);o.location=(x+math.sin(a)*l,y+math.cos(a)*l,z);o.rotation_euler=(0,0,-a);v=tube([(0,-l*.9,.13),(0,0,.17),(0,l*.8,.1)],.022,mat('#c9f5cf',.4),n=8);v.location=o.location;v.rotation_euler=o.rotation_euler
def fruit(i):
    reset();setup(140,40,2.3);res(140,140,2.3)
    if i==0:
        m=mat('#c30d22',.12,0,1,sss=.1);S_(.56,m,-.42,-.38);S_(.56,m,.5,-.25,.1);st=mat('#5d8f2e',.4)
        for x,y in((-.42,.1),(.5,.24)):tube([(x,y,.2),(x*.6,y+.5,.2),(.12,1.0,.1)],.05,st,n=10)
        leaf(.12,.86,.2,1.5,.36,.2,mat('#3f9a3a',.35))
    if i==1:
        for r,z,c in((1,0,'#ff9d1c'),(.9,.05,'#fff0cf')):puff(lambda t:(r*math.cos(t*2*math.pi),r*math.sin(t*2*math.pi)),.14,mat(c,.35),(0,0,z),k=.2)
        m=mat('#ffa31f',.15,0,1,noise=14,bump=.5,sss=.25)
        for k in range(9):
            a=k*2*math.pi/9
            def out(t):
                q=(t*2-.5)*math.pi if t<.5 else 0
                p=t*3
                if p<1:return(-.27*p,.76*p)
                if p<2:
                    w=(p-1.5)*.68;return(.8*math.sin(w),.8*math.cos(w))
                return(.27*(3-p),.76*(3-p))
            o=puff(lambda t:(out(t)[0]*.92,out(t)[1]-.36),.1,m,n=90,R=14,k=.35);o.location=(math.sin(a)*.42,math.cos(a)*.42,.17);o.rotation_euler=(0,0,-a)
    if i==2:
        m=mat('#2f9d4c',.3,0,.6,sss=.1);m2=mat('#55c56a',.3,0,.6)
        for a,l,z in((2.3,.42,0),(-2.3,.42,0),(1.15,.45,.08),(-1.15,.45,.08)):leaf(0,-.1,z,a,l,.3,m)
        leaf(0,-.1,.2,0,.5,.32,m2);leaf(0,-.1,.32,2.0,.2,.14,m2);leaf(0,-.1,.32,-2.0,.2,.14,m2)
    if i==3:
        m=mat('#6a2fc0',.16,0,1,sss=.15);
        for x,y,z in((-.6,.35,0),(0,.42,.05),(.6,.35,0),(-.32,-.08,.25),(.32,-.08,.25),(0,-.55,.2)):S_(.4,m,x,y,z)
        tube([(0,.6,0),(.05,1.05,0)],.06,mat('#6f8f3a',.5),n=10);leaf(.04,.85,.1,-1.3,.3,.2,mat('#3f9a3a',.35))
    if i==4:
        m=mat('#2f62c8',.32,0,.5)
        for x,y,z,r in((-.44,-.36,0,.56),(.5,-.3,.05,.52),(.04,.46,.15,.55)):
            S_(r,m,x,y,z);d=mat('#152c70',.5)
            for k in range(5):
                a=k*2*math.pi/5;S_(.1,d,x+math.sin(a)*.16,y+.08+math.cos(a)*.16,z+r*.93,(1,1,.6),16)
            S_(.12,mat('#0d1c4c',.6),x,y+.08,z+r*.9,(1,1,.4),16)
    if i==5:
        m=mat('#ee3f78',.2,0,1,sss=.25);S_(.72,m,0,-.12,0,(.95,1.05,.8))
        for r in range(6):
            y=.42-r*.27;R=[.5,.68,.68,.56,.38,.1][r]
            for k in range(max(1,int(R*13))):
                a=k*2*math.pi/max(1,int(R*13))+r*.4;S_(.17,m,R*math.cos(a),y,R*math.sin(a),n=20)
        g=mat('#4fa83f',.35)
        for a in(-1.9,-1.0,0,1.0,1.9):leaf(0,.55,.3,a,.24,.1,g)
    if i==6:
        m=mat('#8a4318',.4,0,.5,noise=6,bump=.4)
        for k in range(8):
            a=k*math.pi/4+.2;o=puff(lambda t:(.19*math.sin(t*2*math.pi)*(1-.45*math.cos(t*2*math.pi)),.44*math.cos(t*2*math.pi)),.16,m,n=60,R=14);o.location=(math.sin(a)*.52,math.cos(a)*.52,0);o.rotation_euler=(0,0,-a);S_(.12,mat('#e08a34',.1),math.sin(a)*.5,math.cos(a)*.5,.15,(1,1,.6),20)
        S_(.16,m,0,0,.08)
    shot(O+f'f{i}.png')
def top(k): # чим завершується повна посудина
    reset();setup(300,48);res(270,200,2.7);strips();G=GOLD();R=mat('#c9182c',.3,0,.6)
    if k=='A': # скибка апельсина й паличка кориці на вінцях
        m=mat('#8f4a1d',.6,noise=5,bump=.5)
        for d in(0,.13):o=tube([(.1+d,-.9,-.1),(.62+d,.85,-.1)],.09,m,n=20)
        for r,z,c in((.52,0,'#ff9d1c'),(.46,.04,'#fff0cf')):puff(lambda t:(r*math.cos(t*2*math.pi),r*math.sin(t*2*math.pi)),.09,mat(c,.35),(-.45,-.15,z),k=.2)
        q=mat('#ffa31f',.15,0,1,sss=.25)
        for i in range(8):
            a=i*math.pi/4;o=puff(lambda t:(.125*math.sin(t*2*math.pi)*(1+.4*math.cos(t*2*math.pi)),.18*math.cos(t*2*math.pi)),.06,q,n=40,R=12);o.location=(-.45+math.sin(a)*.23,-.15+math.cos(a)*.23,.13);o.rotation_euler=(0,0,-a)
    if k=='B': # скляний корок
        lathe(spl([(.36,-.95),(.4,-.62),(.6,-.55),(.6,-.44),(.2,-.36)],60),G);lathe(sph(.46,48),mat('#d3202f',.12,.1,1,'#fff3d6','band',.46),loc=(0,.05,0));lathe(ring(.1,.52,.06),G)
    if k=='C': # золота кришка з бантом
        o=lathe(spl([(.92,-.8),(.95,-.72),(.95,-.42),(.88,-.32),(.02,-.3)],70),G);o.rotation_euler=(TI,0,0)
        for s in(-1,1):
            o=puff(lambda t:(lambda q:(s*(.36+.36*math.cos(q)),(.12+.2*(.5+.5*math.cos(q)))*math.sin(q)))(t*2*math.pi),.16,R,n=80,R=24);o.location=(0,-.05,.4);o.rotation_euler=(0,0,s*.25)
        S_(.15,G,0,-.05,.55)
    shot(O+'t'+k+'.png')
if __name__=='__main__':
    for a in sys.argv[1:]:
        if a[0]=='f':fruit(int(a[1]))
        elif a[0]=='t':top(a[1])
        else:vessel(a[0],a[1]=='f')
