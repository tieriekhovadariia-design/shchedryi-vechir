from games import *
def icecube(i):
    c=['#bfe6fb','#7cbdf0','#3f86d8'][i];res(160,160,2.12);m=mat(c,.12,0,1);p=m.node_tree.nodes['Principled BSDF'];p.inputs['Transmission Weight'].default_value=.35;p.inputs['IOR'].default_value=1.2
    puff(se(1,1,7),.44,m,k=.24);puff(se(.74,.74,6),.16,mat(['#e6f6ff','#a9d6f7','#6aa8ea'][i],.25,0,.8),(0,0,.4),k=.3)
    q=mat('#ffffff',.6,0,.3)
    for x,y,r in[(-.78,.78,.17),(-.56,.84,.12),(-.84,.55,.11),(.8,-.8,.13),(.62,-.86,.09)]:o=lathe(sph(r,20),q,loc=(x,y,.38),n=24);o.scale=(1,1,.45)
def plate(i):
    c=['#2b66c9','#c9303a','#f0b02c'][i];res(480,192,5.2);puff(se(2.52,.98,12),.4,GOLD(),k=.12,n=320);puff(se(2.36,.82,12),.3,mat(c,.13,.1,1),(0,0,.24),k=.13,n=320)
def sled(i):
    c=[PAL[4],PAL[1],PAL[2],'#e08a1c',PAL[0]][i];res(256,112,5.0);g=GOLD()
    for s in(-1,1):
        P=[(-2.05+k*.05,s*.78,0) for k in range(75)];x=P[-1][0];P+=[(x+.55*math.sin(a*math.pi/2/20),s*(.78-.42*(1-math.cos(a*math.pi/2/20))),0) for a in range(1,21)];tube(P,lambda u:.1*min(1,(min(u,1-u)*30+.05)**.5),g,n=20)
    for x in(-1.3,.7):tube([(x,-.78+k*.1,.02) for k in range(17)],.07,g,n=16)
    puff(se(1.72,.62,7),.34,mat(c,.13,.1,1),(-.22,0,.25),k=.2,n=300)
    w=mat('#fff6e0',.3,0,.6);P=[(.95,0),(.25,.4),(.25,.15),(-1.35,.15),(-1.35,-.15),(.25,-.15),(.25,-.4)];E=even(P,280);puff(lambda t:E[int(t*280)%280],.1,w,(-.1,0,.6),k=.2,n=280)
def tileq():
    res(176,176,2.1);puff(se(1,1,6),.42,GOLD(),k=.22);puff(se(.91,.91,6),.3,mat('#fff8ea',.3,0,.8),(0,0,.26),k=.2)
def bowl():
    res(360,170,4.4);L=[(max(.02,1.95*math.sin(i*math.pi/2/50)**.72),-.92+1.7*(1-math.cos(i*math.pi/2/50))) for i in range(51)];lathe(L,mat('#2456b8',.13,.1,1,'#fff3d6','band',1.0),n=160);tube([(math.cos(a*math.pi/90)*1.95,.78,math.sin(a*math.pi/90)*1.95) for a in range(180)],.11,GOLD(),closed=True);lathe([(.02,-1.0),(.7,-1.0),(.74,-.93),(.6,-.86),(.02,-.86)],GOLD())
import os
def go(n,f,*a):reset();setup(200,28);f(*a);shot(OUT+n+'.png')
for i in range(3):go(f'ice{i}',icecube,i);go(f'plate{i}',plate,i)
for i in range(5):go(f'sled{i}',sled,i)
go('tile',tileq);go('bowl',bowl)
