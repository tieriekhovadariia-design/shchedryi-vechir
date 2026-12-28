import sys;sys.path.insert(0,'.');from kit import *
C=[('#d3202f','#ffd98a'),('#1d5fb8','#ffffff'),('#f2ae22','#b9202c'),('#7c4fd6','#ffe3f0'),('#1c9a78','#fff3d2')]
sph=lambda r=1,n=64:[(max(.001,r*math.sin(i*math.pi/n)),r*math.cos(i*math.pi/n)) for i in range(n+1)]
def star(n,R,r,h,m,z=0,rot=0):
    k=2*n;v=[(0,0,z+h)]+[(math.sin(i*math.pi/n+rot)*(R if i%2==0 else r),math.cos(i*math.pi/n+rot)*(R if i%2==0 else r),z) for i in range(k)]+[(0,0,z-h)];f=[(0,1+i,1+(i+1)%k) for i in range(k)]+[(k+1,1+(i+1)%k,1+i) for i in range(k)]
    o=mesh(v,f,m,smooth=False);b=o.modifiers.new('b','BEVEL');b.width=.035;b.segments=3;return o
def make(k,a,b):
    if k==0:lathe(sph(),mat(a,.16,.15,1,b,'flower',1));cap()
    if k==1:lathe(sph(),mat(a,.16,.15,1,b,'band',1));cap()
    if k==2:star(5,1.16,.52,.42,mat(a,.2,.35));star(5,.56,.25,.3,mat(b,.2,.3),.24);cap(1.02)
    if k==3:star(8,1.18,.62,.34,mat(a,.2,.35));star(8,.7,.34,.3,mat(b,.25,.1),.2,math.pi/8);lathe([(max(.001,.2*math.sin(i*math.pi/24)),.2*math.cos(i*math.pi/24)) for i in range(25)],mat(a,.15,.4),loc=(0,0,.46));cap(1.02)
    if k==4:
        h=lambda t:(lambda q:(math.sin(q)**3*1.12,(13*math.cos(q)-5*math.cos(2*q)-2*math.cos(3*q)-math.cos(4*q))/16*1.06+.04))(t*2*math.pi)
        puff(h,.46,mat(a,.18,.15,1,b,'heart',1));cap(.5)
    if k==5:
        def pr():
            L=[]
            for i in range(121):
                y=1.05-i/120*2.35
                if y>.15:r=.62*math.sin(math.acos(max(-1,min(1,(y-.42)/.66)))) if abs((y-.42)/.66)<1 else .02
                else:r=.6*(max(0,(y+1.3)/1.45))**1.55+.012
                L.append((max(.012,r),y))
            return L
        s=lathe(pr(),[mat(a,.16,.2),mat(b,.25,.25)],lambda y:1 if any(abs(y-q)<.045 for q in(.12,.72,-.32,-.58)) else 0);cap(1.02)
    if k==6:
        m=mat(a,.36,.05,.35,sss=0);lo=lambda s:(lambda t:(lambda q:(s*(.1+.98*(math.sin(q/2)**1.1)*(1 if 1 else 0)*(.55+.45*math.sin(q/2))),.62*math.sin(q)*math.sin(q/2)**.6+.18*math.sin(q/2)))(t*2*math.pi))
        for s in(-1,1):
            puff(lo(s),.26,m,(0,.2,0),pl=.05)
            puff(lambda t,s=s:(lambda q:(s*(.36+.2*math.cos(q)+.16*(1-math.sin(q))/2*1.6),-.42+.62*math.sin(q)))(t*2*math.pi),.12,m,(0,-.08,-.12),pl=.04)
        o=lathe(sph(.27),mat(b,.3,.1,.6),loc=(0,.22,.16));o.scale=(1,1.1,.8)
    if k==7:
        P=[(.42,-1.18+i*.03,0) for i in range(56)];P=[(.42,-1.18+i*.0075,0) for i in range(224)];y=P[-1][1];P+=[(-.02+.44*math.cos(q*math.pi/170),y+.44*math.sin(q*math.pi/170),0) for q in range(1,190)]
        o=tube(P,lambda u:.215*min(1,(min(u,1-u)*28+.02)**.5),[mat(a,.18,0),mat(b,.18,0)],lambda u,w:int(((u*7+w)%1)>.5),n=96)
    if k==8:
        m=mat(a,.12,.25)
        for i in range(6):
            q=i*math.pi/3;R=lambda x,y:(x*math.cos(q)-y*math.sin(q),x*math.sin(q)+y*math.cos(q),0);cp=lambda r:(lambda u:r*min(1,(min(u,1-u)*24+.03)**.5));L=lambda p,z,r:tube([R(p[0]+(z[0]-p[0])*t/20,p[1]+(z[1]-p[1])*t/20) for t in range(21)],cp(r),m)
            L((0,0),(0,1.12),.085)
            for s in(-1,1):L((0,.5),(s*.3,.8),.07);L((0,.82),(s*.2,1.03),.055)
        for i in range(6):q=i*math.pi/3;lathe(sph(.1,24),mat(b,.2,.1),loc=(-math.sin(q)*1.14,math.cos(q)*1.14,0),n=32)
        lathe(sph(.22,32),mat(b,.2,.1),loc=(0,0,.05))
    if k==9:
        O=[(-.42,.62),(.3,.62),(.34,.1),(.4,-.22),(.86,-.42),(1.02,-.72),(.86,-1.0),(.4,-1.04),(-.1,-1.02),(-.42,-.86),(-.5,-.45),(-.46,.1)]
        def o9(t):
            N=len(O);u=t*N;i=int(u)%N;f=u-int(u);p=[O[(i+d)%N] for d in(-1,0,1,2)];return tuple(.5*(2*p[1][q]+(p[2][q]-p[0][q])*f+(2*p[0][q]-5*p[1][q]+4*p[2][q]-p[3][q])*f*f+(3*p[1][q]-p[0][q]-3*p[2][q]+p[3][q])*f**3)+(.02 if q==0 else .3) for q in(0,1))
        oo=lambda t:(lambda x,y:(x,y))(*o9(t));m=mat(a,.5,0,.3,b,'zig',1.0)
        puff(oo,.36,m,(-.12,-.18,0));sq=lambda t:(lambda q:(.56*math.copysign(abs(math.cos(q))**.45,math.cos(q)),.24*math.copysign(abs(math.sin(q))**.6,math.sin(q))))(t*2*math.pi)
        puff(sq,.44,mat('#fff6e8',.9,0,0,sss=.2,noise=16,bump=1),(-.16,.78,0));tube([(-.5+math.cos(i*math.pi/20)*.1,1.1+math.sin(i*math.pi/20)*.13,0) for i in range(40)],.035,GOLD(),closed=True,n=12)
if __name__=='__main__':
    L=[int(x) for x in sys.argv[1].split(',')];px=int(sys.argv[2]);sm=int(sys.argv[3])
    for i in L:
        reset();setup(px,sm,2.75);make(i%10,*(('#fff1d2','#2a63bd') if i==2 else C[i//10]));shot(f'./out/{i:02d}.png')
