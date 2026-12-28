from toys import *
S0=[(0,1),(1,2),(2,3),(3,4),(4,5)]
def base(y=-.62):
    lathe([(.02,y),(.13,y-.02),(.16,y-.12),(.12,y-.16),(.17,y-.22),(.27,y-.62),(.3,y-.66),(.27,y-.7),(.02,y-.7)],GOLD(),n=64)
def top(i):
    if i<3:
        a,b=[('#f2ae22','#fff0c0'),('#f2ae22','#c4202c'),('#dfe9ff','#2a63bd')][i];y=.22
        if i==1:
            o=[star(8,1.0,.5,.34,mat(a,.18,.5)),star(8,.62,.3,.3,mat(b,.2,.1),.2,math.pi/8),lathe([(max(.001,.18*math.sin(k*math.pi/24)),.18*math.cos(k*math.pi/24)) for k in range(25)],mat(a,.15,.5),loc=(0,0,.46))]
        else:o=[star(5,1.04,.46,.36,mat(a,.18,.5)),star(5,.5,.22,.28,mat(b,.18,.3),.22)]
        for q in o:q.location.y+=y
        if i==0:
            for k in range(5):
                an=k*2*math.pi/5;lathe(sph(.075,20),mat('#ffffff',.15,.2),loc=(math.sin(an)*1.03,math.cos(an)*1.03+y,.02),n=24)
        lathe([(.02,.0),(.1,-.02),(.1,-.6),(.02,-.62)],GOLD(),n=40);base(-.5)
    else:
        a,b=[('#c81f2e','#ffe2a0'),('#2459b8','#ffffff')][i-3];P=[];c=[(-.42,.46),(.28,.33)]
        for k in range(181):
            y=1.32-k/180*2.3;r=.03+.09*max(0,(1.32-y)/.8 if y>.55 else 1)
            for cy,cr in c:
                if abs(y-cy)<cr:r=max(r,math.sqrt(cr*cr-(y-cy)**2))
            if y<-.8:r=max(r,.2)
            P.append((r,y))
        P[0]=(.004,1.32);lathe(P,[mat(a,.14,.15),mat(b,.2,.2)],lambda y:1 if any(abs(y-q)<w for q,w in[(-.42,.05),(-.2,.025),(-.64,.025),(.28,.04),(.72,.02),(.86,.02)]) else 0,n=96);lathe([(.02,-.84),(.2,-.85),(.24,-1.24),(.28,-1.28),(.02,-1.3)],GOLD(),n=64);tube([(math.cos(q*math.pi/40)*.16,-.05,math.sin(q*math.pi/40)*.16) for q in range(80)],.05,GOLD(),closed=True,n=12);tube([(math.cos(q*math.pi/40)*.12,.6,math.sin(q*math.pi/40)*.12) for q in range(80)],.04,GOLD(),closed=True,n=12)
for i in range(3):reset();setup(210,40,2.75);top(i);shot(f'./out/t{i}.png')

