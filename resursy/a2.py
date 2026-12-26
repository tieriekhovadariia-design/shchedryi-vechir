import a as A
from a import *
from lib import *
import sys
PL=[True]
_pl=A.plaque
def plaque(x,y,w,h=44):
    if PL[0]: return _pl(x,y,w,h)
    s=''
    for sg in(-1,1): s+=G(fern((8,0),(w*.15,-9),(w*.28,8),(w*.4,0),7,20,'#ffe3a8',w=2.4),x+w/2,y+20,1,0,sx=sg)
    return s+flower(x+w/2,y+20,12,YEL,8)
A.plaque=plaque
def owl(x,y,s=1):
    c='#8a5a3c';b=P('M-38 66C-46 20 -44 -40 0 -44S46 20 38 66Z',c)+P('M-22 66C-28 26 -20 0 0 0S28 26 22 66Z','#ecd2a6')
    for r_ in range(3):
        for i in range(4-r_%2): b+=comma(-15+i*10+(5 if r_%2 else 0),12+r_*14,11,8,90,c)
    for sg in(-1,1): b+=G(comma(24,-6,62,24,100,'#6a3f2c')+comma(27,2,44,12,100,'#a97a52')+P('M8 -42L34 -62L34 -34Z',c)+C(16,-22,17,'#ecd2a6')+C(16,-22,12.5,'#ffcb57')+C(16,-22,7.5,'#22141c')+C(18.5,-25,2.6,'#fff'),0,0,1,0,sx=sg)
    return G(b+P('M-5 -16H5L0 -3Z','#e07a2b'),x,y,s)
def mouse(x,y,s=1):
    c='#a9a3b8';b=P('M-30 70C-34 28 -20 4 0 4S34 28 30 70Z','#1d5b47')+C(0,28,3,'#ffcb57')+C(0,42,3,'#ffcb57')
    for sg in(-1,1): b+=C(sg*29,-50,20,c)+C(sg*29,-49,12.5,'#eab0a8')
    b+=P('M-31 -32C-31 -60 31 -60 31 -32C31 -10 14 6 0 6S-31 -10 -31 -32Z',c)+eyes(0,-30,13,4)+E(0,-3,6,4.6,'#e0607a')+cheeks(0,-14,19)+S('M-14 -8l-22 -3M-14 -4l-20 5M14 -8l22 -3M14 -4l20 5','#efeaf2',1.2)
    return G(b,x,y,s)
def dog(x,y,s=1):
    c='#d9a05c';d='#8a5430';b=P('M-42 74C-46 24 -26 2 0 2S46 24 42 74Z','#4c3b7a')+''.join(star(-24+i*16,40+(i%2)*14,5,'#ffcb57',4,.35) for i in range(4))
    b+=E(0,-28,36,34,c)+P('M-6 -62C-4 -40 -8 -20 -20 -6C-4 6 4 6 20 -6C8 -20 4 -40 6 -62Z','#fbeedd')
    for sg in(-1,1): b+=G(P('M18 -58C40 -66 54 -40 46 -10C40 0 30 -6 28 -22Z',d),0,0,1,0,sx=sg)
    return G(b+eyes(0,-32,15,4)+E(0,-14,8,6,'#2a1620')+S('M0 -9v5M-8 -2q8 7 16 0','#2a1620',2.2)+cheeks(0,-12,24)+scarf(0,2,50,'#c9303a','#ffcb57'),x,y,s)
def letter(x,y,ch,c,r=0,z=26): return G(Q(-z/2+1,-z/2+3,z,z,'#5d2436',5,opacity=.4)+Q(-z/2,-z/2,z,z,c,5)+f'<text x="0" y="{z*.3:.1f}" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="{z*.78:.0f}" fill="#fff6e4">{ch}</text>',x,y,1,r)
def card(x,y,r,c,suit):
    f={'h':P('M0 10C-16 -2 -9 -14 0 -6C9 -14 16 -2 0 10Z',c),'f':flower(0,0,12,RED,8),'s':star(0,0,12,c,8,.45),'b':flower(0,0,12,BLU,8)}[suit]
    return G(Q(-20,-30,42,62,'#3a1420',6,opacity=.3)+Q(-21,-31,42,62,'#fff8ea',6)+Q(-17,-27,34,54,'none',4,stroke=c,stroke_width=1.4)+f+C(-12,-21,2.4,c)+C(12,21,2.4,c),x,y,1,r)
def sc_soli(w,h):
    s=warm(w,h,'#ffd79a','#d98242','#6d2c46')+wallpat(w,h,'#7d2350',.22)+owl(w/2,h-60,.96)
    s+=Q(0,h-20,w,30,'#7a3b28')+Q(0,h-20,w,4,'#b8653b')
    for i,(cc,su) in enumerate([('#c9303a','h'),('#2f6bb0','b'),('#c9303a','f'),('#1d5b47','s')]): s+=card(w/2-36+i*24,h-34+abs(i-1.5)*5,-21+i*14,cc,su)
    return s+candle(17,h-18,34,8)
def sc_word(w,h):
    s=warm(w,h,'#ffe0a0','#e59a55','#8c4460')+wallpat(w,h,'#1d5b47',.2)+mouse(w/2,h-50,.9)
    for i,(ch,c) in enumerate(zip('СНІГ',['#c9303a','#1d5b47','#2f6bb0','#c07a1c'])): s+=letter(w/2-48+i*32,31-abs(i-1.5)*-5,ch,c,-9+i*6,28)
    return s
def sc_quiz(w,h):
    s=warm(w,h,'#ffcf8e','#c9603f','#54233f')+wallpat(w,h,'#ffe0b0',.2)
    # tiled stove (kakhlia)
    s+=Q(16,34,108,h,'#efe6d6')+Q(8,24,124,14,'#fffaf0',3)+Q(26,14,88,12,'#dfd3c0',3)
    for j in range(5):
        for i in range(4): s+=Q(18+i*26.5,42+j*28,25,26,['#fffaf0','#e6f0ee'][(i+j)%2],2)+(flower(30.5+i*26.5,55+j*28,9,[BLU,RED,YEL][(i+2*j)%3],7) if (i+j)%2 else star(30.5+i*26.5,55+j*28,8,'#1f7a5c',4,.35))
    s+=P(f'M38 {h}V{h-62}C38 {h-92} 102 {h-92} 102 {h-62}V{h}Z','#3a1420')+C(70,h-30,52,rg([(0,'#ffd76a',.95),(1,'#ff8a2e',0)]))
    for dx,L,c in((-14,40,'#ff7a2e'),(12,44,'#ff7a2e'),(0,58,'#ff9d2e'),(-6,34,'#ffe08a'),(6,28,'#ffe08a')): s+=comma(70+dx,h-8-L,L,L*.55,90,c)
    s+=Q(44,h-12,52,9,'#7a4327',4)
    # armchair + dog
    s+=P(f'M{w-168} {h}V{h-104}C{w-168} {h-150} {w-44} {h-150} {w-44} {h-104}V{h}Z','#8f1d2c')+''.join(flower(w-152+i*31,h-116+(i%2)*14,8,YEL,7) for i in range(4))
    s+=dog(w-106,h-52,.92)
    for x in(w-186,w-52): s+=Q(x,h-54,28,70,'#a52a3a',13)
    s+=G(P('M0 0C-14 -10 -34 -10 -44 -4V26C-34 20 -14 20 0 30C14 20 34 20 44 26V-4C34 -10 14 -10 0 0Z','#fff8ea')+S('M0 0V30','#c98a6a',2)+f'<text x="-22" y="17" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="20" fill="#c9303a">?</text><text x="22" y="17" text-anchor="middle" font-family="DejaVu Serif" font-weight="bold" font-size="20" fill="#2f6bb0">!</text>',w-106,h-30)
    s+=S(f'M{w-218} {h}V{h-122}','#6b3320',4)+C(w-218,h-118,54,rg([(0,'#fff0a8',.9),(1,'#ffcb57',0)]))+P(f'M{w-242} {h-112}L{w-230} {h-146}H{w-206}L{w-194} {h-112}Z','#1f7a5c')+S(f'M{w-242} {h-112}H{w-194}','#ffcb57',3)
    return s
def clock(cx,cy,k):
    s=C(0,0,112,'#ffb54a',opacity=.5,filter='url(#b25)')+C(0,0,88,'#7a4327')+C(0,0,83,'#f3c96a')+C(0,0,72,rg([(0,'#fffbe8'),(.8,'#ffeebc'),(1,'#f3cf83')]))
    for i in range(12):
        a=i*30-90; s+=C(cos(radians(a))*77.5,sin(radians(a))*77.5,3.4,'#8f1d2c')+comma(cos(radians(a))*46,sin(radians(a))*46,20,7 if i%3 else 11,a,'#8f1d2c' if i%3==0 else '#2f6bb0')
    s+=flower(0,0,34,BLU,12)+taper((0,0),(-10,-18),(-16,-34),(-25,-60),8,3,'#23264a')+taper((0,0),(-3,-14),(-4,-26),(-6,-42),11,5,'#23264a')+C(0,0,7,'#c9303a')
    return G(s,cx,cy,k)
def rooster(x,y,s=1):
    b=S('M0 0V-34M-24 -22H24','#e9b75a',3.4)+P('M-30 -44C-28 -30 -10 -26 4 -28C18 -30 24 -42 24 -58L34 -62L25 -67C24 -76 10 -76 8 -64C6 -54 -4 -50 -12 -52Z','#c9303a')
    for i,c in enumerate(['#e9b75a','#1d8a72','#e9b75a','#1d8a72']): b+=comma(-14,-46,36-i*2,10,196+i*19,c)
    b+=comma(8,-46,26,13,168,'#ffcb57')+P('M9 -74q0 -10 5 -5q3 -8 6 0q6 -4 4 6Z','#ffcb57')+C(20,-64,2.2,'#22141c')+comma(27,-60,10,6,95,'#ffcb57')
    return G(b,x,y,s)
def house_all():
    w,h=440,590;L=lg([(0,'#c9803a'),(.5,'#dd9a4a'),(1,'#a8602f')])
    out_='M-14 -14H58C60 -50 96 -56 100 -92V-150H128C134 -192 180 -206 220 -206S306 -192 312 -150H340V-92C344 -56 380 -50 382 -14H454'
    s='' # півник тепер окремий малюнок, він рухається
    s+=P(f'M0 0H{w}V{h}H0Z'+out_+'V6H-14Z',L,filter='url(#gou)')+S(out_[8:] and 'M58 -14C60 -50 96 -56 100 -92V-150H128C134 -192 180 -206 220 -206S306 -192 312 -150H340V-92C344 -56 380 -50 382 -14','#fff1d0',7)
    for sg in(-1,1):
        s+=G(P('M112 -150L119 -186L126 -150Z','#fff1d0')+C(119,-190,6,'#e9b75a')+P('M186 -14L195 -58L204 -14Z','#fff1d0')+C(195,-63,7,'#e9b75a')+S('M150 -28C112 -26 116 -62 140 -58C156 -54 146 -36 138 -44','#fff1d0',4),220,0,1,0,sx=sg)
        s+=G(fern((74,0),(86,-20),(92,-40),(84,-62),5,20,'#fff1d0',w=2.4),220,-88,1,0,sx=sg)
    s+=clock(220,-116,.76)
    s+=Q(-14,-14,468,20,'#fff1d0',3)+''.join(Q(-8+i*20,6,10,8,'#d9b98a',2) for i in range(23))
    if PL[0]: s+=_pl(104,-44,232,44)
    s+=snowcap(168,-200,104,22,seed=5)+snowcap(96,-146,34,14,seed=8)+snowcap(310,-146,34,14,seed=9)+snowcap(-14,-12,112,16,seed=6)+snowcap(342,-12,112,16,seed=7)
    for sx in(0,420): s+=Q(sx,18,20,572,'#fff1d0',opacity=.9)+S(f'M{sx+6} 24V586M{sx+14} 24V586','#c9985c',1.5)
    s+=window(38,66,160,160,sc_fortune,'#fff1d0','#7a3b28',seed=9)+window(242,66,160,160,sc_music,'#fff1d0','#7a3b28',seed=10,orn=BLU)
    s+=Q(-6,290,452,9,'#fff1d0',2)+window(42,334,356,186,sc_malanka,'#fff1d0','#7a3b28',arch=.24,seed=11)
    return s+plaque(22,240,192)+plaque(226,240,192)+plaque(100,532,240)
def house_self():
    w,h=440,590;s=Q(318,-190,44,110,'#6a2440')+snowcap(313,-188,54,15,seed=4)
    for i,(x,y,r_) in enumerate([(342,-216,9),(350,-238,12),(340,-264,15),(352,-296,19)][:0]): s+=C(x,y,r_,'#cfd9f2',opacity=.42-.07*i)
    s+=Q(0,0,w,h,lg([(0,'#5a3350'),(.6,'#75435c'),(1,'#4a2847')]),filter='url(#gou)')
    for i in range(20): s+=S(f'M0 {i*30+4}H{w}','#3a1c38',2.6,opacity=.6)+S(f'M0 {i*30+8}H{w}','#b07a90',1.4,opacity=.4)
    for sx in(-8,430): s+=''.join(C(sx+9,i*30+19,12,'#8a5468')+C(sx+9,i*30+19,7,'#5a3350') +C(sx+9,i*30+19,3,'#b98a98') for i in range(19))
    s+=P('M0 6L220 -186L440 6Z',lg([(0,'#75435c'),(1,'#5a3350')]),filter='url(#gou)')+''.join(S(f'M{220+i*24} {-178+abs(i)*21}V4','#3a1c38',2.2,opacity=.55) for i in range(-8,9))
    # carpathian rosette + owl window
    i=uid('c');D(f'<clipPath id="{i}"><circle cx="220" cy="-66" r="38"/></clipPath>')
    s+=C(220,-66,64,'#ffb54a',opacity=.5,filter='url(#b25)')+C(220,-66,50,'#3a1c38')+C(220,-66,45,'#fff1d0')+C(220,-66,38,rg([(0,'#fff3b0'),(1,'#f0a040')]))+f'<g clip-path="url(#{i})">{owl(220,-46,.68)}</g>'+snowcap(184,-34,72,12,seed=9)
    for sg in(-1,1): s+=G(fern((56,8),(84,2),(108,24),(140,50),7,26,'#ffcf9a',w=3)+flower(70,34,14,PNK,8)+star(116,50,9,'#ffcb57'),220,-66,1,0,sx=sg)
    s+=P('M-44 34L-34 8L220 -222L474 8L484 34L454 34L220 -174L-14 34Z',lg([(0,'#f7f9fd'),(1,'#c3d2ec')]),filter='url(#rough)')+S('M-14 36L220 -171L454 36','#8aa5d1',4,opacity=.8)
    s+=S('M220 -222L204 -250M220 -222L236 -250','#6b4a34',7)
    s+=Q(-14,-2,468,12,'#fff1d0',3)+''.join(P(f'M{-10+i*24} 10h20l-10 13z','#fff1d0')+C(i*24,15,2.2,'#c9303a') for i in range(20))
    s+=Q(-4,286,448,9,'#fff1d0',2)
    s+=window(38,66,160,160,sc_soli,'#fff1d0','#3a1c38',seed=9,orn=PNK)+window(242,66,160,160,sc_word,'#fff1d0','#3a1c38',seed=10,orn=YEL)+window(42,334,356,186,sc_quiz,'#fff1d0','#3a1c38',arch=.24,seed=11,orn=RED)
    return s+plaque(22,240,192)+plaque(226,240,192)+plaque(110,532,220)
def town(x,y,s,seed,c,W=900):
    r=random.Random(seed);b='';xx=0
    while xx<W:
        w=r.uniform(50,96);h=r.uniform(50,140);p=r.uniform(.45,.85)
        b+=Q(xx,-h,w,h+90,c)+Q(xx+w*.68,-h-w*p*.75,w*.13,w*.6,c)+P(f'M{xx-6} {-h}L{xx+w/2} {-h-w*p}L{xx+w+6} {-h}Z',c)+P(f'M{xx-7} {-h+2}L{xx+w/2} {-h-w*p-3}L{xx+w+7} {-h+2}L{xx+w*.8} {-h-w*p*.24}L{xx+w*.62} {-h-w*p*.42}L{xx+w*.5} {-h-w*p*.5}L{xx+w*.34} {-h-w*p*.36}L{xx+w*.2} {-h-w*p*.26}Z','#a9bce0',opacity=.7)
        for i in range(int(h/34)):
            for j in range(2):
                if r.random()<.62: b+=Q(xx+w*(.2+.38*j),-h+14+i*32,w*.17,15,'#ffc766',3)
        xx+=w*.94
    return G(b,x,y,s)
def ridge(w,y,amp,seed,H,c,cap=None):
    r=random.Random(seed);n=int(w/130)+2;pts=[(i*w/(n-1),y+r.uniform(-amp,amp)) for i in range(n)]
    d=f'M0 {H}L'+'L'.join(f'{x:.0f} {yy:.0f}' for x,yy in [q for i,p in enumerate(pts) for q in ([p]+([((p[0]+pts[i+1][0])/2,max(p[1],pts[i+1][1])+amp*.55)] if i<n-1 else []))])+f'L{w} {H}Z'
    return P(d,c,filter='url(#rough)')
def snowman(x,y,s=1):
    g=rg([(0,'#ffffff'),(.6,'#e6eefb'),(1,'#9fb5de')],.5,.5,.6,.35,.3)
    b=E(0,4,52,9,'#7f98cc',opacity=.6)+S('M-26 -66L-58 -88M-50 -82l-12 2M-50 -82l-4 -12M26 -66L56 -84M48 -79l12 1M48 -79l2 -12','#6b4a34',4)+C(0,-32,37,g)+C(0,-82,27,g)+C(0,-121,21,g)+scarf(0,-106,40,'#c9303a','#ffcb57')+C(-7,-126,2.8,'#22141c')+C(8,-126,2.8,'#22141c')+P('M0 -121L26 -114L1 -113Z','#ef8a2e')+S('M-7 -111q6 5 12 2','#22141c',1.8)+''.join(C(0,-90+i*18,3,'#22141c') for i in range(3))
    b+=P('M-22 -134C-20 -160 20 -160 22 -134Z','#1d5b47')+Q(-25,-139,50,9,'#ffcb57',4)+C(0,-157,7,'#fff')
    return G(b,x,y,s)
def lights(x1,y1,x2,y2,sag,n):
    s=S(f'M{x1} {y1}Q{(x1+x2)/2} {max(y1,y2)+sag} {x2} {y2}','#17224d',2.4)
    for i in range(1,n):
        t=i/n;x=x1*(1-t)**2+(x1+x2)*t*(1-t)+x2*t*t;y=y1*(1-t)**2+2*(max(y1,y2)+sag)*t*(1-t)+y2*t*t;c=['#ffcb57','#ff8f6a','#9be0c8','#ffcb57','#f2a0b8'][i%5]
        s+=C(x,y+7,15,c,opacity=.28,filter='url(#b3)')+E(x,y+7,4.4,6.4,c)
    return s
def moon(x,y,r):
    s=C(x,y,r*2.6,rg([(0,'#ffeeb0',.55),(.4,'#ffe9a8',.2),(1,'#ffe9a8',0)]))+P(f'M{x} {y-r}A{r} {r} 0 1 0 {x+r*.95} {y+r*.35}A{r*.86} {r*.86} 0 0 1 {x} {y-r}Z','#ffe9a8')
    return s
def sprig(x,y,c,s=1): return G(fern((0,26),(-8,-14),(6,-44),(-2,-70),6,32,'#2f6b6b','#7fb8a8',3)+flower(0,-2,23,c,9)+berries(16,16,-40,5,44,'#c9303a','#ffc48a','#5d3b2c')+berries(-16,16,-140,5,44,'#c9303a','#ffc48a','#5d3b2c'),x,y,s)
QZ=lambda x,y,w:False
def desktop():
    reset(3);w,h=1920,1080
    A.quiet=lambda x,y,W:(70<x<760 and 40<y<215) or (1480<x<1860 and 50<y<210) or math.hypot(x-1120,y-120)<75
    s=sky(w,h,800)+moon(1120,120,46)
    s+=ridge(w,600,70,4,h,'#36467f')+ridge(w,690,50,9,h,'#2b3a75')+town(-20,850,1.0,5,'#2f3f7c',2000)+drift(w,880,16,4,h,'#6f88c0',8)
    s+=snowfall(w,h,190)
    k=.88;gy=986;gap=(w-4*440*k)/5;X=[gap+i*(440*k+gap) for i in range(4)]
    for x,z in((30,1.0),(1892,1.05)): s+=firs(x,940,z)
    for i in(1,2,3): s+=firs(X[i]-gap/2,944,.82)
    for x,f in zip(X,(house_adult,house_all,house_kids,house_self)): s+=G(f(),x,gy-590*k,k)
    top=gy-590*k
    for i in range(3): s+=lights(X[i]+440*k+4,top+30,X[i+1]-4,top+30,50,6)
    s+=''.join(E(x+194,1004,290,40,'#ffc766',opacity=.5,filter='url(#b25)') for x in X)
    s+=drift(w,992,7,9,h,'#cfdcf2',11)+drift(w,1014,7,2,h,'#f6f9fe',9)
    for x in X: s+=E(x+194,1034,150,14,'#ffd98a',opacity=.45,filter='url(#b8)')
    s+=sprig(34,1044,RED,.8)+snowman(X[1]-gap/2,1052,.86)+sprig(X[2]-gap/2,1048,BLU,.8)+sprig(X[3]-gap/2,1048,RED,.8)+sprig(1886,1044,YEL,.8)
    print('X',X,'top',top)
    out('n_desk',s,w,h,sc=1.5,q=74)
def home():
    reset(4);w,h=390,844;PL[0]=False
    A.quiet=lambda x,y,W:y<118
    s=sky(w,h,430)+moon(338,140,0) 
    s+=ridge(w,300,26,4,h,'#36467f')+town(-20,400,.5,5,'#2b3a75',900)+drift(w,408,5,4,h,'#6f88c0',3)+snowfall(w,h,60)
    k=.345;W=440*k;X=[(w/2-W)/2+6,w/2+(w/2-W)/2-6];g1,g2=412,738
    band=lambda y:drift(w,y,3,int(y),h,'#dbe5f6',3)
    s+=firs(195,398,.42)
    s+=G(house_adult(),X[0],g1-590*k,k)+G(house_all(),X[1],g1-590*k,k)+lights(X[0]+W,g1-190,X[1],g1-190,22,4)+band(g1)
    s+=P(f'M0 {g1+44}Q195 {g1+34} 390 {g1+46}V{h}H0Z',lg([(0,'#8aa2d4'),(.35,'#4a60a4'),(1,'#25306a')]))
    s+=''.join(C(R.uniform(0,w),R.uniform(470,740),R.uniform(1,2),'#fff',opacity=.7) for _ in range(40))+firs(195,724,.42)+firs(0,730,.4)+firs(390,730,.4)
    s+=G(house_kids(),X[0],g2-590*k,k)+G(house_self(),X[1],g2-590*k,k)+lights(X[0]+W,g2-190,X[1],g2-190,22,4)+band(g2)+drift(w,g2+40,3,8,h,'#f6f9fe',3)
    s+=snowman(195,g1+38,.36)+sprig(195,g2+22,RED,.42)
    print('home',X,W); PL[0]=True
    out('n_home',s,w,h,q=78)
def inside(name,f,c,seed):
    reset(seed);w,h=390,844;A.quiet=lambda x,y,W:y<66
    s=sky(w,h,560)+ridge(w,470,40,seed,h,'#36467f')+town(-30,640,.8,seed,'#2b3a75',600)+drift(w,700,8,4,h,'#6f88c0',3)+snowfall(w,h,60)
    k=.82;s+=firs(6,744,.8)+firs(386,744,.8)+G(f(),(w-440*k)/2,768-590*k,k)+E(195,778,200,26,'#ffc766',opacity=.5,filter='url(#b8)')+drift(w,772,3,seed,h,'#dbe5f6',3)+drift(w,790,3,seed+1,h,'#f6f9fe',3)
    out(name,s,w,h,q=76)
def room():
    reset(6);w,h=390,844
    s=Q(0,0,w,h,lg([(0,'#6d3350'),(.5,'#4a2142'),(1,'#2c1430')]))+wallpat(w,h,'#ffb98a',.12)+E(195,110,240,120,'#ffb04a',opacity=.35,filter='url(#b25)')
    s+=lights(-6,50,396,50,14,12)
    s+=mouse(195,104,.62)+scarf(195,106,32,'#c9303a','#ffcb57')
    s+=Q(0,142,w,9,'#b8653b')+Q(0,151,w,5,'#6d2f22')+candle(66,143,30,9)+candle(324,143,22,9)
    for i,(x,hh,c) in enumerate([(98,34,'#1d5b47'),(110,42,'#c9303a'),(123,37,'#2f6bb0'),(260,40,'#c07a1c'),(273,33,'#c9303a'),(285,44,'#1d5b47')]): s+=Q(x,143-hh,11,hh,c,2)+Q(x,143-hh+7,11,3,'#ffe3a8')
    out('n_room',s,w,h,q=78)
if __name__=='__main__':
    v=sys.argv
    if 'd' in v: desktop()
    if 'h' in v: home()
    if 'i' in v:
        for n,f,c,sd in(('n_adult',house_adult,0,3),('n_all',house_all,0,5),('n_kids',house_kids,0,7),('n_self',house_self,0,9)): inside(n,f,c,sd)
        room()
