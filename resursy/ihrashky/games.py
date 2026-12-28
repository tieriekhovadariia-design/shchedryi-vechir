import sys;sys.path.insert(0,'.');from kit import *
import random
OUT='./kit/'
PAL=['#7c4fd6','#2f86d6','#1f9f78','#f4b52a','#d3202f','#ee7d98'] # фіолет, синє, зелене, золото, червоне, рожеве
sph=lambda r=1,n=64:[(max(.001,r*math.sin(i*math.pi/n)),r*math.cos(i*math.pi/n)) for i in range(n+1)]
def se(w,h,p=5):
    return lambda t:(lambda q:(w*math.copysign(abs(math.cos(q))**(2/p),math.cos(q)),h*math.copysign(abs(math.sin(q))**(2/p),math.sin(q))))(t*2*math.pi)
def even(P,n): # рівний крок уздовж замкненого контуру
    L=[0]
    for i in range(len(P)):a,b=P[i],P[(i+1)%len(P)];L.append(L[-1]+math.dist(a,b))
    o=[];j=0
    for k in range(n):
        d=L[-1]*k/n
        while L[j+1]<d:j+=1
        a,b=P[j],P[(j+1)%len(P)];f=(d-L[j])/max(1e-9,L[j+1]-L[j]);o.append((a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f))
    return o
def res(w,h,sc):
    S.render.resolution_x=w;S.render.resolution_y=h;S.camera.data.ortho_scale=sc
def wood(col,paint=.8,rough=.42,rot=0):
    m=mat(col,rough,0,.35);n=m.node_tree;p=n.nodes['Principled BSDF'];t=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs[3].default_value=(1.1,11,1.1);mp.inputs[2].default_value=(0,0,rot);q=n.nodes.new('ShaderNodeTexNoise');q.inputs['Scale'].default_value=2.4;q.inputs['Detail'].default_value=7;r=n.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.36;r.color_ramp.elements[1].position=.66
    c=lin(col);r.color_ramp.elements[0].color=[*(x*(1-.62*(1-paint)-.18) for x in c[:3]),1];r.color_ramp.elements[1].color=[*(min(1,x*1.12+.02) for x in c[:3]),1];n.links.new(t.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],q.inputs[0]);n.links.new(q.outputs[0],r.inputs[0]);n.links.new(r.outputs[0],p.inputs['Base Color']);b=n.nodes.new('ShaderNodeBump');b.inputs['Distance'].default_value=.03;b.inputs['Strength'].default_value=.55;n.links.new(q.outputs[0],b.inputs['Height']);n.links.new(b.outputs[0],p.inputs['Normal']);return m
def cookie():
    m=mat('#b06a32',.75,0,0,noise=9,bump=.5);return m
ice=lambda c:mat(c,.3,0,.6,sss=.12)
W=lambda:ice('#fffaf2')
def dots(pts,r,m):
    for p in pts:
        o=lathe(sph(r,16),m,loc=p,n=20)
def rose(col,z,s=1,n=6,pl=None):
    for i in range(n):
        a=i*2*math.pi/n;o=puff(lambda t:(lambda q:(.115*s*math.sin(q),.17*s*math.cos(q)))(t*2*math.pi),.05*s,col,n=48,R=12);o.location=(math.sin(a)*.27*s,math.cos(a)*.27*s,z);o.rotation_euler=(0,0,-a)
    lathe(sph(.1*s,20),pl or col,loc=(0,0,z),n=32)
def ball(st,i):
    c=PAL[i];res(220,220,2.12)
    if st=='sklo':lathe(sph(),mat(c,.14,.12,1,'#fff3d6',['band','flower','heart','zig','flower','band'][i],1))
    if st=='derevo':lathe(sph(),wood(c,.82));q=mat('#fff0d2',.5,0,.2);o=bpy.context.scene.objects;rose(q,1.0 if 0 else .98,1.15,6+(i%3)*2,mat('#e9ae3c',.4,0,.4));dots([(math.sin(k*math.pi/8)*.66,math.cos(k*math.pi/8)*.66,.75) for k in range(16)],.045,q)
    if st=='pryanyk':
        puff(lambda t:(math.cos(t*2*math.pi),math.sin(t*2*math.pi)),.34,cookie(),k=.32);puff(lambda t:(lambda r,q:(r*math.cos(q),r*math.sin(q)))(.8+.025*math.sin(t*2*math.pi*7+i),t*2*math.pi),.2,ice(c),(0,0,.24),k=.3);rose(W(),.46,1.1,5+i%3,ice('#ffd36a'));dots([(math.sin(k*math.pi/9)*.66,math.cos(k*math.pi/9)*.66,.42) for k in range(18)],.05,W())
def block(st,i):
    c=PAL[i];res(140,140,2.1);o=se(1,1,6)
    if st=='sklo':
        puff(o,.42,mat(c,.13,.1,1),k=.3);puff(se(.7,.7,5),.2,mat(c,.1,.25,1),(0,0,.36),k=.35)
    if st=='derevo':puff(o,.42,wood(c,.8),k=.26);rose(mat('#fff0d2',.5,0,.2),.44,1.35,4+(i%3)*2,mat('#e9ae3c',.4,0,.4))
    if st=='pryanyk':
        puff(o,.34,cookie(),k=.28);puff(se(.8,.8,5),.2,ice(c),(0,0,.24),k=.28);w=W();P=[(*(x*.86 for x in se(1,1,5)(k/160)),.43) for k in range(160)];tube(P,.05,w,closed=True,n=12);dots([(sx*.36,sy*.36,.44) for sx in(-1,1) for sy in(-1,1)],.075,w)
def gift(st,i): # тіло без стрічки, 480x112
    c=[PAL[4],PAL[1],PAL[2],PAL[3],PAL[0]][i];res(480,112,8.6);o=se(4.25,.96,14)
    if st=='sklo':puff(o,.5,mat(c,.16,.1,1),k=.16,n=320);dots([(x*.62,y*.45+(.0),.5) for x in range(-6,7) for y in(-1,1)],.06,mat('#fff3d6',.3,0,.5));puff(se(4.27,.17,14),.56,mat(c,.12,.25,1),(0,.76,0),k=.2,n=320)
    if st=='derevo':
        puff(o,.5,wood(c,.8),k=.14,n=320);q=mat('#fff0d2',.5,0,.2)
        for x in(-3,-2,-1,1,2,3):
            for a in range(4):
                b=a*math.pi/2+math.pi/4;s=puff(lambda t:(.09*math.sin(t*2*math.pi),.2*math.cos(t*2*math.pi)),.05,q,n=40,R=10);s.location=(x*1.18+math.sin(b)*.25,math.cos(b)*.25,.5);s.rotation_euler=(0,0,-b)
    if st=='pryanyk':
        puff(o,.45,cookie(),k=.14,n=320)
        m=ice(c);q=puff(se(4.12,.42,10),.2,m,(0,.44,.32),k=.12,n=320);random.seed(i+3)
        for k in range(17):
            x=-3.85+k*7.7/16;h=.2+.34*abs(math.sin(k*1.9+i))
            o=lathe(sph(1,28),m,loc=(x,.08,.33),n=32);o.scale=(.3,h,.17);dots([(x*.55+(.1*math.sin(x*7)),.42+.2*math.sin(x*3),.6) for x in range(-7,8)],.06,W())
def ribbon(st): # 96x128 бант і вертикальна стрічка
    res(112,112,2.15)
    if st=='pryanyk':m=W()
    else:m=mat('#f0b02c',.25,.75 if st=='sklo' else 0,.5)
    puff(se(.34,1.05,20),.2,m,k=.15)
def pin(st): # 640x92, кільце праворуч
    res(640,92,14)
    if st=='pryanyk':
        P=[(-6.7+i*.02,0,0) for i in range(551)];tube(P,lambda u:.3*min(1,(min(u,1-u)*60+.02)**.5),[mat('#d3202f',.16),mat('#fff6e8',.16)],lambda u,w:int(((u*15+w)%1)>.5),n=64);R=[(5.4+math.cos(a*math.pi/120)*.72,math.sin(a*math.pi/120)*.72,0) for a in range(240)];tube(R,.2,[mat('#d3202f',.16),mat('#fff6e8',.16)],lambda u,w:int(((u*9+w)%1)>.5),n=48,closed=True);return
    m=GOLD() if st=='sklo' else wood('#ecc88f',.7);T=GOLD() if st=='sklo' else wood('#b3282f',.8)
    tube([(-6.7+i*.1,0,0) for i in range(113)],lambda u:.27*min(1,(min(u,1-u)*30+.03)**.5)+(.05*math.sin(u*240) if st=='sklo' and .03<u<.97 else 0),m,n=32)
    for x in(-5.9,3.9,4.35):o=lathe([(max(.001,.36*math.sin(i*math.pi/20)),.2*math.cos(i*math.pi/20)) for i in range(21)],T,loc=(x,0,0));o.rotation_euler=(0,0,math.pi/2)
    tube([(5.45+math.cos(a*math.pi/40)*.7,math.sin(a*math.pi/40)*.7,0) for a in range(80)],.2,T,closed=True)
def frame(st):
    res(480,480,2.6);P=[(*se(1.12,1.12,14)(k/480),0) for k in range(480)]
    if st=='sklo':tube(P,.085,GOLD(),closed=True);tube([(x*.905,y*.905,.05) for x,y,_ in P],.028,mat('#fff3d6',.2,.3),closed=True)
    if st=='derevo':tube(P,.125,wood('#b8303a',.8),closed=True);tube([(x*1.0,y*1.0,.115) for x,y,_ in P],.026,mat('#fff0d2',.5),closed=True);tube([(x*.915,y*.915,.06) for x,y,_ in P],.02,mat('#e9ae3c',.4),closed=True)
    if st=='pryanyk':
        tube(P,.125,mat('#fffaf2',.45,0,.3,sss=.2),closed=True);Q=even([se(1.12,1.12,14)(k/4000) for k in range(4000)],56)
        for k,(x,y) in enumerate(Q):lathe(sph(.052,16),ice([PAL[4],PAL[3],PAL[2],PAL[1]][k%4]),loc=(x,y,.1),n=20)
def snow():
    res(520,120,9.2);random.seed(4);m=mat('#eef4ff',.9,0,0,sss=.3)
    for k in range(46):
        x=-4.1+k*8.2/45;e=min(1,(4.45-abs(x))*1.1);h=(.3+.16*math.sin(x*1.3+1)+.1*math.sin(x*3.1))*e**.5+.05;o=lathe(sph(1,24),m,loc=(x,-.12+h*.35-(.18 if k%5==2 else 0)*e,random.uniform(-.1,.1)),n=32);o.scale=(.34,h+.12,.4)
if __name__=='__main__':
    import os;os.makedirs(OUT,exist_ok=True);sm=int(sys.argv[2])
    def go(n,f,*a):reset();setup(200,sm);f(*a);shot(OUT+n+'.png')
    if sys.argv[1]=='fix':
        pass
        go('pryanyk-frame',frame,'pryanyk');go('derevo-frame',frame,'derevo');go('derevo-pin',pin,'derevo');sys.exit()
    for st in sys.argv[1].split(','):
        if st=='snow':go('snow',snow);continue
        for i in range(6):go(f'{st}-ball{i}',ball,st,i);go(f'{st}-block{i}',block,st,i)
        for i in range(5):go(f'{st}-gift{i}',gift,st,i)
        go(st+'-ribbon',ribbon,st);go(st+'-pin',pin,st);go(st+'-frame',frame,st)
