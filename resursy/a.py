from lib import *
import sys
RED=['#8f1d2c','#c9303a','#ee6a4f','#ffc48a']; BLU=['#1d3f7a','#2f6bb0','#6fb0dc','#d5efff']; YEL=['#b8651b','#e59a2a','#ffcb57','#fff0b8']; WHT=['#b9c9e6','#e6eefb','#ffffff','#ffd9a0']; PNK=['#7d2350','#c04a7a','#ef8fa4','#ffe0d6']
def eyes(x,y,g,r=3,c='#22141c',shut=False):
    if shut: return S(f'M{x-g-5} {y}q5 5 10 0M{x+g-5} {y}q5 5 10 0',c,2.4)
    return ''.join(C(x+s*g,y,r,c)+C(x+s*g+r*.3,y-r*.35,r*.36,'#fff') for s in(-1,1))
def cheeks(x,y,g,c='#e8604f'): return ''.join(E(x+s*g,y,6,4,c,opacity=.45) for s in(-1,1))
def scarf(x,y,w,c1,c2):
    s=Q(x-w/2,y,w,14,c1,7)+P(f'M{x+w*.2} {y+8}l{w*.05} 40h16l-2 -42z',c1)
    for i in range(int(w/9)): s+=Q(x-w/2+4+i*9,y+2,3.4,10,c2,1.5)
    for i in range(3): s+=Q(x+w*.2+3,y+20+i*9,13,3,c2)
    return s
def fox(x,y,s=1,hat=True):
    o='#d9652b';d='#a8431d'
    b=P('M-46 70C-48 20 -30 2 0 2S48 20 46 70Z','#3a4a6b')+P('M-14 6L0 40L14 6Z','#f3e3cf')+P('M-22 4L-6 44L-26 36Z','#53658c')+P('M22 4L6 44L26 36Z','#53658c')
    b+=''.join(C(0,48+i*11,2.6,'#f3c14b') for i in range(2))
    h=P('M-40 -52L-34 -88C-22 -84 -12 -74 -8 -64Z',o)+P('M40 -52L34 -88C22 -84 12 -74 8 -64Z',o)+P('M-34 -62L-31 -80C-24 -76 -19 -70 -16 -64Z','#4a2030')+P('M34 -62L31 -80C24 -76 19 -70 16 -64Z','#4a2030')
    h+=P('M-46 -44C-44 -68 -20 -72 0 -72S44 -68 46 -44C38 -30 16 -4 0 4C-16 -4 -38 -30 -46 -44Z',o)
    h+=P('M-46 -44C-30 -46 -14 -36 -6 -14L0 4C-16 -4 -38 -30 -46 -44Z','#fbeedd')+P('M46 -44C30 -46 14 -36 6 -14L0 4C16 -4 38 -30 46 -44Z','#fbeedd')
    h+=E(0,1,6.5,5,'#2a1620')+eyes(0,-34,17,3.6)+S('M-26 -45q8 -6 14 -1M26 -45q-8 -6 -14 -1',d,2.4)
    if hat: h+=E(0,-66,54,9,'#26304e')+P('M-31 -68C-34 -104 -16 -104 0 -98C16 -104 34 -104 31 -68Z','#33406a')+Q(-32,-78,64,9,'#c9303a')+comma(24,-76,30,9,-62,'#ffcb57')
    return G(b+h,x,y,s)
def cat(x,y,s=1,c='#4b4256',c2='#77697f',shut=False):
    b=P('M-34 70C-40 24 -24 0 0 0S40 24 34 70Z',c)+P('M-14 70C-16 34 -10 16 0 16S16 34 14 70Z','#f2e4d6')
    h=P('M-32 -40L-30 -72L-10 -56Z',c)+P('M32 -40L30 -72L10 -56Z',c)+P('M-26 -50L-25 -63L-16 -56Z','#e79a92')+P('M26 -50L25 -63L16 -56Z','#e79a92')
    h+=E(0,-28,36,31,c)+E(-9,-16,12,9,'#f2e4d6')+E(9,-16,12,9,'#f2e4d6')+P('M-4 -23h8l-4 5z','#e0786e')+eyes(0,-32,15,4.4,shut=shut)
    h+=S('M-16 -17l-22 -3M-16 -13l-21 3M16 -17l22 -3M16 -13l21 3','#f2e4d6',1.1)+S('M-6 -55v9M0 -57v11M6 -55v9',c2,3)
    return G(b+h,x,y,s)
def goose(x,y,s=1,sx=None):
    b=P('M-44 70C-50 34 -20 18 0 14L4 -30C4 -52 34 -54 36 -34C38 -14 30 -4 30 20C44 40 40 60 34 70Z','#f4f1ea')
    b+=P('M33 -38L62 -32L34 -24Z','#ef9130')+S('M36 -31L58 -32','#a8501b',1.5)+C(24,-36,3.4,'#22141c')+C(25,-37,1.2,'#fff')
    for i in range(4): b+=comma(8-i*4,34+i*9,46-i*5,14,168,['#c9d6e8','#e0e8f3'][i%2])
    b+=P('M3 -44C6 -62 32 -64 37 -44C28 -50 12 -50 3 -44Z','#c9303a')+P('M4 -40L-12 -26L6 -30Z','#c9303a')+''.join(C(10+i*7,-52+abs(i-1.5)*1.6,1.7,'#ffcb57') for i in range(4))
    return G(b,x,y,s,sx=sx)
def bear(x,y,s=1,c='#7a4a2c',arms=''):
    b=P('M-44 74C-50 22 -26 0 0 0S50 22 44 74Z',c)+E(0,48,24,28,'#b98254')
    h=C(-28,-52,13,c)+C(28,-52,13,c)+C(-28,-52,6.5,'#b98254')+C(28,-52,6.5,'#b98254')+E(0,-28,39,34,c)+E(0,-16,19,15,'#dcb084')+E(0,-23,7,5,'#2a1620')+S('M0 -18v6M-7 -10q7 6 14 0','#2a1620',2)+eyes(0,-34,16,3.4)+cheeks(0,-20,27)
    return G(b+arms+h,x,y,s)
def hare(x,y,s=1):
    c='#dfe3ee';b=P('M-30 70C-36 28 -20 4 0 4S36 28 30 70Z','#2f6bb0')+S('M-24 30q24 12 48 0','#ffcb57',3)+S('M-28 42q28 12 56 0','#fff',2,stroke_dasharray='1 7')
    h=E(-13,-76,9,30,c,-8)+E(14,-74,9,30,c,14)+E(-13,-74,4.5,22,'#eca6a0',-8)+E(14,-72,4.5,22,'#eca6a0',14)+E(0,-26,31,29,c)+eyes(0,-30,13,3.6)+P('M-4 -21h8l-4 5z','#e0786e')+S('M0 -16v5M-6 -8q6 4 12 0','#5a4a5c',1.8)+cheeks(0,-17,20)
    return G(b+h,x,y,s)
def hedgehog(x,y,s=1):
    b=''
    for ring in range(4):
        for i in range(17):
            a=176+ i*188/16; r=62-ring*13
            b+=comma(cos(radians(a))*r*.32,sin(radians(a))*r*.28,r,11,a,['#3e2b34','#5d4243','#7e5c50','#a57f66'][ring])
    b+=E(20,2,34,22,'#ecc9a0')+P('M40 -10C58 -8 68 2 72 8C60 14 44 16 34 14Z','#ecc9a0')+C(72,7,5,'#2a1620')+S('M36 -2q6 5 12 0','#2a1620',2.4)+E(38,8,6,4,'#e8604f',opacity=.5)+E(8,20,12,6,'#d9ad80')+E(-14,20,12,6,'#d9ad80')
    return G(b,x,y,s)
def candle(x,y,h=34,w=9):
    return Q(x-w/2,y-h,w,h,'#fff3d9',2)+Q(x-w/2,y-h,w*.4,h,'#ffd99a',2)+C(x,y-h-9,24,rg([(0,'#fff3b0',.9),(1,'#ffb640',0)]))+P(f'M{x} {y-h-20}C{x+7} {y-h-10} {x+5} {y-h-2} {x} {y-h-2}S{x-7} {y-h-10} {x} {y-h-20}Z','#ff9d2e')+P(f'M{x} {y-h-13}C{x+3} {y-h-8} {x+2} {y-h-3} {x} {y-h-3}S{x-3} {y-h-8} {x} {y-h-13}Z','#fff6c9')
def bubble(x,y,w,h,fill,tail,inner):
    return P(f'M{x+tail*6-6} {y+h*.8}L{x+tail*w*.3} {y+h+16}L{x+tail*6+12} {y+h*.8}Z',fill)+E(x,y+h/2,w/2,h/2,fill)+G(inner,x,y+h/2)
# scenes: local 0..w, 0..h
def warm(w,h,a='#ffd57a',b='#e8842e',c='#9c3b24'): return Q(0,0,w,h,rg([(0,'#fff0b5'),(.35,a),(.75,b),(1,c)],.5,.45,.75))
def wallpat(w,h,c,op=.22):
    s=''
    for i in range(int(w/26)+1):
        for j in range(int(h/30)+1):
            x=i*26+(13 if j%2 else 0);y=j*30+8
            s+=comma(x,y,9,5,-90,c)+comma(x,y,8,4,-140,c)+comma(x,y,8,4,-40,c)
    return f'<g opacity="{op}">{s}</g>'
def sc_spy(w,h):
    s=warm(w,h)+wallpat(w,h,'#8f1d2c')
    for i,(x,yy) in enumerate([(24,96),(w-24,96)]): s+=P(f'M{x-15} {yy+100}V{yy-6}C{x-15} {yy-34} {x+15} {yy-34} {x+15} {yy-6}V{yy+100}Z','#7b2b2a',opacity=.45)+C(x,yy-34,13,'#7b2b2a',opacity=.45)
    s+=fox(w/2,h-52,.98)
    s+=G(C(0,0,20,'#cfeaf5',opacity=.75)+C(0,0,20,'none',stroke='#e59a2a',stroke_width=6)+taper((14,14),(20,20),(28,30),(32,36),8,10,'#6b3320')+S('M-10 -6q4 -8 12 -8','#fff',3),w/2-36,h-46,1,90)
    return s
def sc_alias(w,h):
    s=warm(w,h,'#ffc98a','#d9684a','#7d2a3c')+wallpat(w,h,'#ffe0b0',.35)
    s+=goose(46,h-48,.84)+cat(w-40,h-40,.76)
    s+=bubble(50,12,62,38,'#fff6e4',1,flower(0,0,14,RED,8))
    s+=bubble(w-42,18,52,34,'#fff6e4',1,G(star(0,0,11,'#2f6bb0')+star(0,0,6,'#ffcb57')))
    return s
def sc_table(w,h):
    s=warm(w,h)+wallpat(w,h,'#8f1d2c',.18)
    # rushnyk garland
    s+=S(f'M0 12Q{w/4} 46 {w/2} 12Q{w*.75} 46 {w} 12','#3b6b45',4)
    for i in range(22):
        t=i/21;x=t*w;u=(t*2)%1;yy=12+u*(1-u)*66
        s+=comma(x,yy,17,7,70+R.uniform(-30,50),['#2d5a3c','#4b8a54'][i%2])
        if i%4==2:s+=C(x,yy+9,5,'#c9303a')+C(x-1.5,yy+7,1.6,'#ffc48a')
    s+=bear(58,h-62,.74)+hare(w-62,h-58,.76)+cat(w*.5+4,h-60,.66,'#e59a55','#c9702f',shut=True)
    y=h-44
    s+=Q(0,y,w,60,'#fbf3e6')+Q(0,y,w,5,'#fffdf6')
    for i in range(int(w/20)+1):
        x=i*20; s+=star(x+10,y+22,8,'#c9303a',4,.35)+star(x,y+22,4,'#22304e',4,.4)
    s+=S(f'M0 {y+10}H{w}M0 {y+34}H{w}','#c9303a',2)
    s+=candle(w*.31,y+4,40)+candle(w*.69,y+4,34)
    s+=E(w*.5,y+3,40,9,'#2f6bb0')+E(w*.5,y,38,7,'#d5efff')
    for i in range(6): s+=G(P('M-13 4C-13 -9 13 -9 13 4C7 8 -7 8 -13 4Z','#fff0cf')+S('M-11 3q4 -5 6 0t6 0t6 -1','#d9a860',1.5),w*.5-25+i*10,y-4-(6 if i in(2,3) else (4 if i in(1,4) else 0)),.9,(-12+5*i))
    s+=P(f'M{w*.14-13} {y+6}c-9 -14 -3 -22 6 -26v-9h16v9c9 4 15 12 6 26z','#8f1d2c')+S(f'M{w*.14+17} {y-18}q12 4 4 17','#8f1d2c',4)+flower(w*.14+1,y-8,8,YEL,7)
    s+=E(w*.86,y+3,22,6,'#b8651b')+P(f'M{w*.86-22} {y}C{w*.86-22} {y-26} {w*.86+22} {y-26} {w*.86+22} {y}Z','#c98033')+''.join(comma(w*.86-14+i*9,y-4,14,5,-70,'#f0bd6a') for i in range(4))
    return s
def tree(x,y,s=1):
    b=Q(-7,-14,14,18,'#5d3524')
    for k,(yy,ww,hh) in enumerate([(-10,62,58),(-48,50,52),(-84,37,46)]):
        for j,c in enumerate(['#123f35','#1d5b47','#2f7f5a']):
            n=9
            for i in range(n):
                a=180*(i/(n-1)); b+=comma(0,yy-hh+6,(hh+10)*(1-.0*j)*(1 if j==0 else .86-.12*j)*(1+.12*abs(cos(radians(a)))),17-j*4,20+a*.78,c) if False else comma((i-(n-1)/2)*3,yy-hh+4,(math.hypot(ww*abs(i/(n-1)*2-1),hh))*(1-.13*j),18-j*5,math.degrees(math.atan2(hh,ww*(i/(n-1)*2-1))),c)
    b+=S('M-30 -34Q0 -14 34 -40M-22 -70Q2 -54 26 -76','#ffcb57',2.4,stroke_dasharray='.5 5')
    for i,(xx,yy,c) in enumerate([(-34,-18,'#c9303a'),(-10,-14,'#6fb0dc'),(20,-20,'#ffcb57'),(38,-14,'#c04a7a'),(-22,-50,'#ffcb57'),(6,-46,'#c9303a'),(26,-58,'#6fb0dc'),(-14,-86,'#c04a7a'),(12,-90,'#ffcb57')]): b+=C(xx,yy,6.4,c)+C(xx-2,yy-2,2,'#fff',opacity=.8)
    b+=C(0,-138,30,rg([(0,'#fff3b0',.8),(1,'#ffcb57',0)]))+star(0,-136,16,'#ffcb57')+star(0,-136,9,'#fff6c9')
    return G(b,x,y,s)
def sc_tree(w,h):
    s=warm(w,h,'#ffdf9a','#ee9a4e','#b04a3a')+wallpat(w,h,'#fff',.3)+tree(w*.62,h-12,.9)
    arm=taper((26,30),(44,16),(52,0),(56,-16),20,15,'#7a4a2c')+C(58,-24,8,'#c9303a')+C(56,-27,2.4,'#fff')
    s+=bear(42,h-54,.82,arms=arm)+scarf(42,h-54,48,'#2f6bb0','#d5efff')
    s+=Q(w-44,h-24,32,26,'#c04a7a',2)+Q(w-31,h-24,6,26,'#ffcb57')+S(f'M{w-28} {h-24}q-14 -12 -10 -2q3 3 10 2q14 -12 10 -2q-3 3 -10 2','#ffcb57',3)
    return s
def mitten(c,o):
    return P('M-15 22V-2C-15 -26 15 -26 15 -2C18 -8 28 -8 26 2C24 10 16 12 15 14V22Z',c)+Q(-17,18,34,10,'#fff8ea',4)+star(0,-1,9,o)+star(0,-1,4,c)
def sc_pair(w,h):
    s=warm(w,h,'#ffe0a0','#e59a55','#8c4460')+wallpat(w,h,'#7d2350',.2)
    for x,r in((w*.25,-8),(w*.75,8)):
        s+=G(Q(-29,-39,58,78,'#7d2350',9,opacity=.35)+Q(-31,-42,58,78,'#fff6e4',9)+Q(-26,-37,48,68,'none',6,stroke='#c9303a',stroke_width=2,stroke_dasharray='4 3')+G(mitten('#2f6bb0','#fff'),-3,-4,.85),x,64,.95,r)
    s+=hare(w*.5,h-34,.72)
    return s
def sc_breathe(w,h):
    s=Q(0,0,w,h,lg([(0,'#27407a'),(.6,'#6a5fa0'),(1,'#e59a6a')]))
    for i in range(16): x,yy=R.uniform(8,w-8),R.uniform(8,h*.5); s+=star(x,yy,R.uniform(2.5,6),'#ffe9a8',4,.3)
    s+=C(w*.77,42,34,rg([(0,'#fff3b0',.7),(1,'#fff3b0',0)]))+P(f'M{w*.77} 22A20 20 0 1 0 {w*.77+18} 50A17 17 0 0 1 {w*.77} 22Z','#ffe9a8')
    s+=S(f'M{w*.5+52} {h-76}q8 -12 0 -20t4 -22','#fff',2.6,opacity=.6)
    s+=P(f'M4 {h-14}C0 {h-48} 40 {h-46} {w/2} {h-44}S{w} {h-48} {w-4} {h-14}Q{w/2} {h+4} 4 {h-14}Z','#c04a7a')+''.join(flower(18+i*26,h-26+(i%2)*4,8,WHT,7) for i in range(6))
    s+=hedgehog(w*.44,h-58,.98)
    s+=P(f'M10 {h-34}C40 {h-54} {w*.5} {h-48} {w*.62} {h-30}V{h}H0Z','#2f6bb0')+''.join(star(24+i*22,h-20-(i%2)*6,5,'#ffcb57') for i in range(4))
    return s
def sc_shadow(w,h):
    s=Q(0,0,w,h,'#8c3b35')+Q(0,0,w,h,rg([(0,'#fff3c2'),(.5,'#ffd57a'),(.62,'#e59347'),(1,'#7d2f35')],.5,.38,.62))
    # bird shadow
    b=comma(4,8,78,30,-38,'#4a1f33',b=-8)+comma(-4,8,78,30,-142,'#4a1f33',b=8)+comma(6,8,62,20,-14,'#4a1f33')+comma(-6,8,62,20,-166,'#4a1f33')+E(0,2,12,17,'#4a1f33')+C(0,-16,9,'#4a1f33')+P('M0 -24L5 -32L8 -18Z','#4a1f33')
    s+=G(b,w/2,72,.93,opacity=.86)
    for sg in(-1,1):
        s+=G(P('M-10 62C-18 30 -12 6 2 2C14 0 20 10 18 24L16 62Z','#c9303a')+Q(-15,30,34,9,'#ffcb57',3)+comma(4,6,28,13,-62,'#e8b98c')+comma(8,8,28,11,-88,'#f2cda4')+comma(0,10,26,10,-28,'#f2cda4'),w/2+sg*22,h-60,1,0,sx=sg)
    return s
def sc_fortune(w,h):
    s=warm(w,h,'#ffe0a0','#e8903e','#8a3a2c')+wallpat(w,h,'#8f1d2c',.2)
    s+=S(f'M{w*.36} 74q-10 -14 0 -26t0 -26M{w*.5} 66q-10 -14 0 -26t0 -26M{w*.64} 74q-10 -14 0 -26t0 -26','#fff6e4',4,opacity=.7)
    y=h-32
    s+=Q(0,y,w,40,'#7a3b28')+Q(0,y,w,5,'#b8653b')
    s+=P(f'M{w*.5-10} {y}h20l12 6h-44z','#1d5b47')+E(w*.5,y-10,64,12,'#1d5b47')+E(w*.5,y-14,60,9,'#d5efff')
    pir=lambda a:P('M-27 8C-30 -14 30 -14 27 8C14 14 -14 14 -27 8Z','#d98a35')+P('M-24 3C-22 -10 22 -10 24 3C12 -5 -12 -5 -24 3Z','#f4bd62')+S('M-18 -3l6 5l6 -6l6 6l6 -6l6 5','#b8651b',1.8)
    for x,yy,r in((-34,-24,-6),(0,-22,0),(34,-24,6),(-18,-43,-8),(18,-43,8),(0,-61,3)): s+=G(pir(0),w*.5+x,y+yy,.92,r)
    s+=G(P('M0 0C12 -10 16 6 30 -4C38 -10 44 2 54 -4L58 14C46 20 40 8 30 14C18 20 12 8 2 16Z','#fffaf0')+S('M10 5q6 -5 10 1t10 -2t12 1','#c9303a',1.8),w*.5+14,y-76,.95,-14)
    return s
def bandura(x,y,s=1,rot=0):
    b=P('M-6 -70L8 -72L14 -24C42 -18 46 26 26 44C8 60 -30 52 -36 24C-42 -4 -20 -22 -8 -26Z','#6b2f1e')+P('M-3 -28C-28 -22 -36 0 -30 22C-24 44 6 50 22 38C38 24 36 -12 12 -18Z','#d98a35')+C(-4,14,9,'#4a1f1c')+C(-4,14,12,'none',stroke='#ffcb57',stroke_width=2)
    b+=''.join(S(f'M{-2+i*3.4} {-66+i*6}L{-14+i*4} 34','#fff0cf',.9) for i in range(9))+P('M-8 -70C-16 -88 14 -92 12 -72Z','#8a4327')+flower(19,22,8,RED,7)
    return G(b,x,y,s,rot)
def sc_music(w,h):
    s=warm(w,h,'#ffcf8e','#cf5a4a','#5d2450')+wallpat(w,h,'#ffe0b0',.28)
    s+=cat(w*.5,h-48,1.02,'#e9e2dc','#c9b8ac',shut=True)
    s+=P(f'M{w*.5-33} {h}C{w*.5-36} {h-34} {w*.5-20} {h-48} {w*.5} {h-46}S{w*.5+36} {h-34} {w*.5+33} {h}Z','#8f1d2c')+''.join(star(w*.5-22+i*11,h-34+abs(i-2)*3,5,'#ffcb57') for i in range(5))
    s+=bandura(w*.5+20,h-32,.86,24)+E(w*.5-6,h-18,12,9,'#e9e2dc',-20)+E(w*.5+44,h-62,10,8,'#e9e2dc',20)
    for x,yy,c in((24,48,'#fff6e4'),(w-30,34,'#ffcb57'),(w-20,86,'#fff6e4')): s+=E(x,yy,7,5.4,c,-20)+S(f'M{x+6} {yy-1}V{yy-26}q10 4 10 14',c,2.6)
    return s
def goat(x,y,s=1):
    h=''
    for sg in(-1,1): h+=G(taper((8,-60),(14,-96),(44,-106),(50,-74),13,3,'#e8c25a')+S('M13 -78l9 5M20 -90l6 9M31 -96l2 10','#a3661d',2),0,0,1,0,sx=sg)
    h+=''.join(comma(sg*20,-50,34,15,90-sg*62,'#d8cdbf')+comma(sg*20,-50,25,7,90-sg*62,'#e79a92') for sg in(-1,1))
    b=P('M-50 84C-52 28 -30 2 0 2S52 28 50 84Z','#fbf3e6')
    b+=P('M-50 84C-52 40 -38 12 -16 6L-12 84Z','#8f1d2c')+P('M50 84C52 40 38 12 16 6L12 84Z','#8f1d2c')
    b+=''.join(star(0,20+i*15,6.5,'#c9303a',4,.4) for i in range(5))+S('M-15 10L-11 84M15 10L11 84','#ffcb57',3)
    b+=flower(-31,52,11,YEL,7)+flower(31,52,11,YEL,7)
    h+=P('M-32 -50C-32 -74 32 -74 32 -50C32 -30 20 8 0 8S-32 -30 -32 -50Z','#f4eee4')+cheeks(0,-22,18)+P('M-10 -70C-6 -50 6 -50 10 -70Z','#d8b98c')+E(0,-6,13,9,'#eab7a4')+S('M-5 -7v2M5 -7v2','#5a2a2a',2.4)+eyes(0,-38,13,3.8)+P('M-7 6L0 30L7 6Z','#d8cdbf')
    for i,c in enumerate(['#c9303a','#2f6bb0','#ffcb57']): 
        for sg in(-1,1): h+=taper((sg*24,-46+i*4),(sg*(44+i*5),-40),(sg*(34+i*6),-8),(sg*(50+i*7),14+i*8),5,4,c)
    return G(b+h,x,y,s)
def starpole(x,y,s=1):
    b=Q(-3,0,6,150,'#8a4327')+C(0,0,64,rg([(0,'#fff0a8',.95),(.4,'#ffcb57',.5),(1,'#ffcb57',0)]))+star(0,0,42,'#c9303a')+star(0,0,33,'#ffcb57')+star(0,0,23,'#8f1d2c')+C(0,0,13,'#fff0b8')+flower(0,0,12,RED,8)
    for i in range(8):
        a=i*pi/4-pi/2; b+=C(cos(a)*43,sin(a)*43,4,'#fff6e4')
    return G(b,x,y,s)
def sc_malanka(w,h):
    s=Q(0,0,w,h,lg([(0,'#1c3566'),(.65,'#4a5a94'),(1,'#c98a86')]))
    s+=''.join(star(R.uniform(6,w-6),R.uniform(6,h*.55),R.uniform(2,4.5),'#ffe9a8',4,.3) for _ in range(22))
    s+=drift(w,h-44,10,3,h,'#a9bfe0',4)+drift(w,h-26,8,5,h,'#eef3fb',4)
    s+=starpole(w*.24,60,.95)+bear(w*.24+4,h-46,.82,'#5d3b2c')+scarf(w*.24+4,h-44,50,'#1d5b47','#ffcb57')
    s+=goat(w*.53,h-58,1.0)
    # Malanka girl-goose with wreath
    s+=goose(w*.8,h-46,.95,sx=-.95)
    for i in range(5): s+=flower(w*.8-34+i*8,h-99-6*sin(i/4*pi),7,[RED,YEL,PNK,WHT,RED][i],7)
    return s
_w=[]
def window(x,y,w,h,scene,frame='#f3dfb8',dark='#7a4327',arch=.28,orn=RED,seed=1):
    i=uid('c'); a=h*arch
    d=f'M0 {h}V{a:.0f}C0 {a*.2:.0f} {w*.22:.0f} 0 {w/2} 0S{w} {a*.2:.0f} {w} {a:.0f}V{h}Z'
    D(f'<clipPath id="{i}"><path d="{d}"/></clipPath>')
    s=E(w/2,h*.5,w*.86,h*.75,'#ffb54a',opacity=.42,filter='url(#b25)')
    s+=G(P(d,dark),w/2-(w+34)/2,-15,(h+22)/h,sx=(w+34)/w)+G(P(d,frame),w/2-(w+24)/2,-10,(h+14)/h,sx=(w+24)/w)
    s+=f'<g clip-path="url(#{i})">{scene(w,h)}'
    s+=P(d,'none',stroke='#3a1420',stroke_width=16,opacity=.35,filter='url(#b8)')
    # curtains
    for sg in(0,1):
        cur=P(f'M0 0H{w*.15}C{w*.12} {h*.24} {w*.07} {h*.34} 0 {h*.4}Z','#fff6e4',opacity=.9)+S(f'M{w*.15} 0C{w*.12} {h*.24} {w*.07} {h*.34} 0 {h*.4}','#c9303a',3)+S(f'M{w*.11} 0C{w*.09} {h*.2} {w*.05} {h*.28} 0 {h*.33}','#c9303a',1.6,stroke_dasharray='3 4')
        s+=G(cur,w if sg else 0,0,1,0,sx=-1 if sg else 1)
    s+='</g>'+P(d,'none',stroke=dark,stroke_width=3.5)
    for sg in(-1,1):
        s+=G(fern((0,0),(14,-12),(34,-16),(54,-6),5,17,orn[1],w=2),w/2,-14,1,-0,sx=sg)
    s+=flower(w/2,-15,15,orn,9)
    s+=Q(-20,h+1,w+40,11,dark,3)+Q(-20,h,w+40,7,frame,3)+snowcap(-18,h+2,w+36,11,seed=seed)
    return G(s,x,y)
def plaque(x,y,w,h=44):
    s=Q(x+2,y+5,w,h,'#0b1024',9,opacity=.4,filter='url(#b3)')+Q(x,y,w,h,'#23264a',9)+Q(x+3.5,y+3.5,w-7,h-7,'none',6,stroke='#e9b75a',stroke_width=1.4)
    return s+snowcap(x+6,y+2,w-12,9,seed=int(x+y))
def bricks(w,h,c,seed):
    r=random.Random(seed);s=''
    for _ in range(int(w*h/2600)):
        x,y=r.uniform(6,w-30),r.uniform(10,h-10); s+=Q(x,y,r.uniform(14,24),7,c,2,opacity=r.uniform(.25,.6))
    return s
def house_adult():
    w,h=440,590
    base=lg([(0,'#7d2c3f'),(.6,'#96384a'),(1,'#6a2440')]); 
    gable=f'M-14 6V-16H22C24 -58 52 -66 78 -64C82 -104 116 -118 146 -112C152 -158 184 -176 220 -176S288 -158 294 -112C324 -118 358 -104 362 -64C388 -66 416 -58 418 -16H454V6Z'
    s=P(f'M0 0H{w}V{h}H0Z'+gable,base,filter='url(#gou)')+bricks(w,h,'#b8505a',2)
    s+=S('M22 -16C24 -58 52 -66 78 -64C82 -104 116 -118 146 -112C152 -158 184 -176 220 -176S288 -158 294 -112C324 -118 358 -104 362 -64C388 -66 416 -58 418 -16','#f3dfb8',7)
    s+=G(flower(0,0,40,YEL,10)+''.join(G(fern((34,6),(60,-10),(84,12),(116,34),7,30,'#f3dfb8',w=4)+berries(48,-14,-60,4,34,'#ffcb57','#fff','#f3dfb8'),0,0,1,0,sx=sg) for sg in(-1,1)),220,-84)
    s+=Q(-14,-14,468,20,'#f3dfb8',3)+''.join(Q(-8+i*20,6,10,8,'#d9b98a',2) for i in range(23))
    s+=Q(-6,282,452,9,'#f3dfb8',2)
    for sx in(0,426): s+=''.join(Q(sx,30+i*46,14,30,'#c98a6a',3,opacity=.75) for i in range(12))
    s+=window(36,58,162,168,sc_spy,seed=2)+window(242,58,162,168,sc_alias,seed=3)+window(44,330,352,186,sc_table,arch=.2,seed=4,orn=YEL)
    s+=snowcap(76,-62,72,22,seed=3)+snowcap(292,-62,72,22,seed=4)+snowcap(150,-116,30,18,seed=8)+snowcap(172,-168,96,26,seed=5)+snowcap(262,-116,30,18,seed=9)+snowcap(-14,-14,96,16,seed=6)+snowcap(360,-14,94,16,seed=7)
    s+=plaque(24,240,186)+plaque(230,240,186)+plaque(110,530,220)
    return s
def atticcat():
    i=uid('c');D(f'<clipPath id="{i}"><circle cx="220" cy="-92" r="34"/></clipPath>')
    return f'<g clip-path="url(#{i})">{cat(220,-72,.6,"#3b3350","#6a5c78")}</g>'
def house_kids():
    w,h=440,590
    s=Q(330,-190,46,120,'#6a2440')+snowcap(326,-188,54,16,seed=4)
    s+=Q(0,0,w,h,lg([(0,'#1f6f7d'),(.55,'#2c8a8e'),(1,'#1b5a70')]),filter='url(#gou)')
    # painted middle spine petrykivka
    s+=fern((220,570),(214,430),(226,240),(220,60),18,17,'#bfe6d8','#fff',2.4,48)
    for i,(yy,c) in enumerate([(300,RED),(150,YEL),(430,PNK)]): s+=flower(220,yy,14,c,9)
    s+=window(36,64,162,162,sc_tree,'#fff1d0','#0f4552',seed=5,orn=YEL)+window(242,64,162,162,sc_pair,'#fff1d0','#0f4552',seed=6,orn=PNK)+window(36,336,162,176,sc_breathe,'#fff1d0','#0f4552',seed=7,orn=WHT)+window(242,336,162,176,sc_shadow,'#fff1d0','#0f4552',seed=8,orn=RED)
    # roof: thatched-like steep
    d='M-44 34C20 -30 90 -170 130 -232C160 -250 280 -250 310 -232C350 -170 420 -30 484 34C470 50 450 44 440 30H0C-10 44 -30 50 -44 34Z'
    s+=G(P(d,'#0b1530',opacity=.45,filter='url(#b8)'),0,14)+P(d,lg([(0,'#dfe8f7'),(.5,'#f7f9fd'),(1,'#b8c9e6')]),filter='url(#rough)')
    for i in range(9):
        s+=S(f'M{130+i*22} -222C{110+i*27} -130 {60+i*39} -50 {-10+i*57} 26','#9db5da',2.2,opacity=.45)
    s+=S('M-36 38Q0 56 6 34H434Q440 56 476 38','#8aa5d1',5,opacity=.8)
    for i in range(16):
        x=8+i*28; s+=P(f'M{x-5} 32L{x} {48+R.uniform(4,20):.0f}L{x+5} 32Z','#dff0fb',opacity=.9)
    # attic round window
    s+=C(220,-92,62,'#ffb54a',opacity=.5,filter='url(#b25)')+C(220,-92,47,'#0f4552')+C(220,-92,42,'#fff1d0')+C(220,-92,34,rg([(0,'#fff3b0'),(1,'#f0a040')]))+atticcat()+S('M220 -126V-58M186 -92H254','#fff1d0',0)
    s+=snowcap(186,-58,68,12,seed=9)
    for sg in(-1,1): s+=G(fern((52,0),(76,-6),(92,14),(112,38),6,24,'#2c8a8e',w=3)+flower(60,30,14,BLU,8),220,-92,1,0,sx=sg)
    s+=S('M130 -232L108 -262M310 -232L332 -262','#6b4a34',7)
    s+=plaque(18,240,198)+plaque(224,240,198)+plaque(18,526,198)+plaque(224,526,198)
    return s
def tower():
    w=440;s=''
    # dome
    gr=lg([(0,'#1a5550'),(.42,'#35988a'),(1,'#15454a')],0,0,1,0)
    s+=P('M104 -300C92 -322 84 -340 88 -362C94 -396 128 -402 150 -424C162 -436 168 -446 172 -460H268C272 -446 278 -436 290 -424C312 -402 346 -396 352 -362C356 -340 348 -322 336 -300Z',gr,filter='url(#gou)')
    for i in(-3,-2,-1,1,2,3): s+=S(f'M{220+i*15} -458C{220+i*18} -424 {220+i*42} -404 {220+i*44} -362C{220+i*45} -338 {220+i*40} -318 {220+i*38} -304','#9adcc8',2,opacity=.45)
    s+=P('M90 -366C96 -396 128 -402 150 -424C162 -436 168 -446 172 -460H268C271 -448 276 -440 282 -432C262 -416 244 -430 222 -414C200 -398 182 -412 160 -392C140 -374 122 -386 108 -368C100 -358 90 -356 90 -366Z','#eef3fb')
    s+=Q(162,-470,116,12,'#f3dfb8',3)+Q(174,-520,92,52,'#e0a04e')+''.join(P(f'M{x} -470V-498C{x} -512 {x+18} -512 {x+18} -498V-470Z','#fff0b0') for x in(182,211,240))+Q(164,-528,112,11,'#f3dfb8',3)
    s+=P('M172 -528C160 -542 168 -558 186 -566C204 -574 212 -584 216 -600H224C228 -584 236 -574 254 -566C272 -558 280 -542 268 -528Z',gr,filter='url(#gou)')+P('M170 -548C174 -560 204 -574 216 -600H224C226 -590 230 -584 236 -577C220 -566 210 -570 198 -556C188 -546 172 -540 170 -548Z','#eef3fb')
    s+=Q(217,-622,6,26,'#e9b75a')+C(220,-634,34,rg([(0,'#fff0a8',.9),(1,'#ffcb57',0)]))+star(220,-636,22,'#ffcb57')+star(220,-636,12,'#fff6c9')
    s+=Q(112,-304,216,18,'#f3dfb8',3)+snowcap(110,-302,220,16,seed=3)
    # clock stage
    s+=Q(96,-286,248,292,lg([(0,'#d08a3c'),(1,'#e8ac57')]),filter='url(#gou)')
    s+=''.join(Q(x,-286,20,292,'#f3dfb8',2)+S(f'M{x+6} -276V-6M{x+14} -276V-6','#c9985c',1.6) for x in(96,324))
    cx,cy=220,-176
    s+=C(cx,cy,112,'#ffb54a',opacity=.6,filter='url(#b25)')+C(cx,cy,88,'#7a4327')+C(cx,cy,83,'#f3c96a')+C(cx,cy,72,rg([(0,'#fffbe8'),(.8,'#ffeebc'),(1,'#f3cf83')]))
    for i in range(12):
        a=i*30-90; x,y=cx+cos(radians(a))*77.5,cy+sin(radians(a))*77.5; s+=C(x,y,3.4,'#8f1d2c')
        s+=comma(cx+cos(radians(a))*46,cy+sin(radians(a))*46,20,7 if i%3 else 11,a,'#8f1d2c' if i%3==0 else '#2f6bb0')
    s+=flower(cx,cy,34,BLU,12)+taper((cx,cy),(cx-10,cy-18),(cx-16,cy-34),(cx-25,cy-60),8,3,'#23264a')+taper((cx,cy),(cx-3,cy-14),(cx-4,cy-26),(cx-6,cy-42),11,5,'#23264a')+C(cx,cy,7,'#c9303a')
    s+=Q(104,-70,232,60,'#23264a',10)+Q(108,-66,224,52,'none',7,stroke='#e9b75a',stroke_width=1.5)
    # body
    s+=P('M-10 6L96 -30V6ZM450 6L344 -30V6Z','#eef3fb')
    s+=Q(0,6,w,584,lg([(0,'#c9803a'),(.5,'#dd9a4a'),(1,'#a8602f')]),filter='url(#gou)')+Q(-14,0,468,18,'#f3dfb8',3)+snowcap(-14,2,468,16,seed=12)
    for sx in(0,420): s+=Q(sx,18,20,572,'#f3dfb8',opacity=.9)+S(f'M{sx+6} 24V586M{sx+14} 24V586','#c9985c',1.5)
    s+=window(38,66,160,160,sc_fortune,'#fff1d0','#7a3b28',seed=9)+window(242,66,160,160,sc_music,'#fff1d0','#7a3b28',seed=10,orn=BLU)
    s+=Q(-6,290,452,9,'#f3dfb8',2)+window(42,334,356,186,sc_malanka,'#fff1d0','#7a3b28',arch=.24,seed=11)
    s+=plaque(22,240,192)+plaque(226,240,192)+plaque(100,532,240)
    return s
def swirl(x,y,s,c,op,rot=0,sx=None):
    b=''
    for k in range(4):
        r0=56-k*13; pts=[]
        for i in range(60):
            t=i/59; ang=pi*(1.0+ t*2.15); rr=r0*(1-.62*t); pts.append((cos(ang)*rr+ (0), sin(ang)*rr))
        b+=S('M'+f'{-260+k*34} {62-k*9}C{-190} {70-k*9} {-r0-34} {58-k*14} {pts[0][0]:.1f} {pts[0][1]:.1f}L'+'L'.join(f'{p:.1f} {q:.1f}' for p,q in pts[1:]),c,5.5-k*1.1)
    b+=''.join(C(70+i*13,34+i*7,4-i*.7,c) for i in range(5))
    return G(b,x,y,s,rot,sx=sx,opacity=op)
def bgtown(x,y,s,seed,c,win='#ffc766'):
    r=random.Random(seed);b='';xx=0
    while xx<900:
        w=r.uniform(46,92);h=r.uniform(50,150);k=r.random()
        b+=Q(xx,-h,w,h+80,c)
        if k<.55: b+=P(f'M{xx-6} {-h}L{xx+w/2} {-h-w*.75}L{xx+w+6} {-h}Z',c)+P(f'M{xx-6} {-h}L{xx+w/2} {-h-w*.75}L{xx+w+6} {-h}L{xx+w*.68} {-h-w*.3}L{xx+w*.5} {-h-w*.36}L{xx+w*.3} {-h-w*.2}Z','#b9cbe8',opacity=.75)
        elif k<.8:
            m=xx+w/2; b+=P(f'M{m-w*.36} {-h}C{m-w*.5} {-h-w*.4} {m-w*.12} {-h-w*.36} {m-w*.1} {-h-w*.6}V{-h-w*.8}Q{m-3} {-h-w*.86} {m} {-h-w*1.2}Q{m+3} {-h-w*.86} {m+w*.1} {-h-w*.8}V{-h-w*.6}C{m+w*.12} {-h-w*.36} {m+w*.5} {-h-w*.4} {m+w*.36} {-h}Z',c)+star(m,-h-w*1.3,7,'#ffcb57')
        else: b+=''.join(P(f'M{xx+i*w/3} {-h}v-10h{w/6}v10z',c) for i in range(3))
        for i in range(int(h/34)):
            for j in range(2):
                if r.random()<.62: b+=Q(xx+w*(.2+.38*j),-h+14+i*32,w*.17,15,win,3)
        xx+=w*.92
    return G(b,x,y,s)
def firs(x,y,s):
    b=''
    for k in range(5):
        yy=-k*34;ww=62-k*10
        for i in range(9):
            t=i/8*2-1; b+=comma(t*6,yy-52,math.hypot(ww*t,56),19,math.degrees(math.atan2(56,ww*t)),['#153f45','#1f5a58'][i%2])
        for i in(1,3,5,7):
            t=i/8*2-1; b+=comma(t*8,yy-46,math.hypot(ww*t,50)*.8,10,math.degrees(math.atan2(50,ww*t)),'#e6eefb')
    return G(b,x,y,s)
def sky(w,h,hor):
    s=Q(0,0,w,h,lg([(0,'#0d1b40'),(hor*.45/h,'#1b3a72'),(hor*.8/h,'#4c5fa0'),(hor/h,'#b58aa8'),(1,'#dfe8f7')]))
    for _ in range(int(w*hor/5200)):
        x,y=R.uniform(0,w),R.uniform(0,hor*.85)**1; r_=R.choice([1.2,1.6,2,4,6])
        if quiet(x,y,w): continue
        s+=star(x,y,r_,'#ffe9a8' if r_>3 else '#dfe8ff',4,.32,opacity=.9) if r_>3 else C(x,y,r_*.8,'#dfe8ff',opacity=.8)
    return s
def quiet(x,y,w):
    return (55<x<500 and 60<y<330) or (1000<x<1370 and 85<y<230) if w>800 else 30<y<240
def snowfall(w,h,n):
    s=''
    for _ in range(n):
        x,y=R.uniform(0,w),R.uniform(0,h)
        if not quiet(x,y,w): s+=C(x,y,R.choice([1.3,1.8,2.4,3.2]),'#fff',opacity=round(R.uniform(.45,.9),2))
    return s
def desktop():
    reset(3);w,h=1440,1180;s=sky(w,h,860)
    s+=bgtown(-30,840,1.05,5,'#31407c')+bgtown(800,850,1.0,12,'#31407c')+bgtown(-40,930,1.25,8,'#25306a')+bgtown(760,940,1.2,3,'#25306a')
    s+=drift(w,960,26,4,h,'#8fa9d8',7)
    H=1070
    s+=snowfall(w,h,190)
    s+=firs(490,1040,.95)+firs(956,1040,.95)+firs(38,1010,1.35)+firs(1412,1010,1.45)
    s+=G(house_adult(),66,H-590*.86,.86)+G(house_kids(),996,H-590*.86,.86)
    s+=G(tower(),720-220*.845,H-590*.845-4,.845)
    for x,ww in((250,260),(722,330),(1190,300)): s+=E(x,1092,ww,40,'#ffc766',opacity=.5,filter='url(#b25)')
    s+=drift(w,1078,12,9,h,'#cfdcf2',9)+drift(w,1108,12,2,h,'#f6f9fe',7)
    for x in(250,722,1190): s+=E(x,1120,150,16,'#ffd98a',opacity=.5,filter='url(#b8)')
    # foreground sprigs
    for x,c in((60,RED),(490,BLU),(955,RED),(1385,YEL)):
        s+=fern((x,1150),(x-8,1110),(x+6,1080),(x-2,1050),6,34,'#2f6b6b','#7fb8a8',3)+flower(x,1120,24,c,9)+berries(x+16,1140,-40,5,46,'#c9303a','#ffc48a','#5d3b2c')+berries(x-16,1140,-140,5,46,'#c9303a','#ffc48a','#5d3b2c')
    out('a_desk',s,w,h,sc=1.5)
def mobile():
    reset(3);w,h=390,3010;s=sky(w,h,900)
    s+=bgtown(-60,860,.8,5,'#31407c')+bgtown(-90,960,1.0,8,'#25306a')
    k=.82; X=(w-440*k)/2; ys=[1340,2120,2800]
    band=lambda y: drift(w,y-2,7,int(y),h,'#dbe5f6',4)+drift(w,y+70,12,int(y)+3,h,lg([(0,'#9fb5de'),(.12,'#6f86c0'),(.24,'#41579a'),(1,'#25306a')]),4)
    def spr(y,c):
        o=''
        for x in(14,376): o+=fern((x,y),(x-4,y-24),(x+4,y-40),(x,y-58),5,24,'#2f6b6b','#7fb8a8',3)+flower(x,y-12,17,c,9)+berries(x,y,-90+(35 if x<99 else -35),4,34,'#c9303a','#ffc48a','#5d3b2c')
        return o
    s+=snowfall(w,900,90)+Q(0,900,w,h,'#5a6aa8')+drift(w,930,14,4,h,'#7f98cc',4)+firs(12,1080,1.0)+firs(380,1070,1.0)
    s+=G(tower(),X,ys[0]-590*k,k)+band(ys[0])
    s+=''.join(star(R.uniform(0,w),R.uniform(1420,1620),R.choice([3,4,6]),'#ffe9a8',4,.3,opacity=.8) for _ in range(26))
    s+=firs(6,1900,.85)+firs(386,1890,.85)+G(house_kids(),X,ys[1]-590*k,k)+spr(ys[0]+62,RED)+band(ys[1])
    s+=''.join(star(R.uniform(0,w),R.uniform(2200,2330),R.choice([3,4,6]),'#ffe9a8',4,.3,opacity=.8) for _ in range(20))
    s+=firs(6,2600,.85)+firs(386,2590,.85)+G(house_adult(),X,ys[2]-590*k,k)+spr(ys[1]+62,BLU)
    s+=drift(w,ys[2]-2,7,3,h,'#dbe5f6',4)+drift(w,ys[2]+22,6,8,h,'#f6f9fe',4)+spr(ys[2]+54,YEL)
    out('a_mob',s,w,h)
if __name__=='__main__':
    if 'd' in sys.argv: desktop()
    if 'm' in sys.argv: mobile()
