import re
t=open('lib.py').read()
t=t.replace('baseFrequency=".012 .09" numOctaves="4" seed="3"','baseFrequency=".045 .11" numOctaves="5" seed="3"').replace('1.5 0 0 0 -.72','.75 0 0 0 -.33').replace('baseFrequency=".02 .05" numOctaves="4"','baseFrequency=".008 .012" numOctaves="4"').replace('1.8 0 0 0 -.8"','1.3 0 0 0 -.56"')
t=t.replace("def out(name,body,w,h,grain=5,q=84):","def out(name,body,w,h,grain=3,q=74,sc=2):").replace("device_scale_factor=2","device_scale_factor=sc")
open('lib.py','w').write(t)
a=open('a.py').read()
def r(x,y,n=1):
    global a
    assert x in a,x[:60]; a=a.replace(x,y)
r("s+=goose(44,h-54,.9)+cat(w-40,h-46,.88)","s+=goose(46,h-48,.84)+cat(w-40,h-40,.76)")
r("bubble(52,14,66,42","bubble(50,12,62,38"); r("flower(0,0,15,RED,8))\n    s+=bubble(w-44,34,54,36","flower(0,0,14,RED,8))\n    s+=bubble(w-42,18,52,34")
r("x=t*w;yy=14+ (22*sin(t*2*pi*1)**2 if True else 0)+4","x=t*w;u=(t*2)%1;yy=12+u*(1-u)*66")
r("s+=S(f'M0 14Q{w/4} 52 {w/2} 18T{w} 14','#3b6b45',5)","s+=S(f'M0 12Q{w/4} 46 {w/2} 12Q{w*.75} 46 {w} 12','#3b6b45',4)")
r("tree(w*.62,h-14,1.04)","tree(w*.62,h-12,.9)"); r("s+=hare(w*.5,h-50,.86)","s+=hare(w*.5,h-34,.72)")
r("w*.24,-10),(w*.76,10)","w*.25,-8),(w*.75,8)"); r("-3,-4,.85),x,54,1,r)","-3,-4,.85),x,64,.95,r)")
r("w*.2} 0C{w*.16} {h*.3} {w*.09} {h*.42} 0 {h*.5}","w*.15} 0C{w*.12} {h*.24} {w*.07} {h*.34} 0 {h*.4}"); r("M0 0H{w*.2}C{w*.16} {h*.3} {w*.09} {h*.42} 0 {h*.5}Z","M0 0H{w*.15}C{w*.12} {h*.24} {w*.07} {h*.34} 0 {h*.4}Z"); r("w*.15} 0C{w*.12} {h*.25} {w*.06} {h*.36} 0 {h*.42}","w*.11} 0C{w*.09} {h*.2} {w*.05} {h*.28} 0 {h*.33}")
r("C-26 -30 -16 6 0 6S-26 -30 -26 -52Z","C-26 -30 -16 6 0 6S-26 -30 -26 -52Z") if "C-26 -30 -16 6 0 6S" in a else None
r("P('M-26 -52C-26 -72 26 -72 26 -52C26 -30 16 6 0 6S-26 -30 -26 -52Z','#f4eee4')","P('M-32 -50C-32 -74 32 -74 32 -50C32 -30 20 8 0 8S-32 -30 -32 -50Z','#f4eee4')+cheeks(0,-22,18)")
# kids spine before windows
i=a.index("    s+=window(36,64,162,162,sc_tree"); j=a.index("    # painted middle spine"); k=a.index("    # roof: thatched")
a=a[:i]+a[j:k].replace("yy,21,c,9","yy,14,c,9").replace("13,30,'#bfe6d8','#fff',3,48","18,17,'#bfe6d8','#fff',2.4,48").replace("(130,YEL),(470,PNK)","(150,YEL),(430,PNK)")+a[i:j]+a[k:]
r("+G(cat(0,20,.5,'#3b3350','#6a5c78'),220,-88)","+atticcat()")
r("def house_kids():","""def atticcat():
    i=uid('c');D(f'<clipPath id="{i}"><circle cx="220" cy="-92" r="34"/></clipPath>')
    return f'<g clip-path="url(#{i})">{cat(220,-72,.6,"#3b3350","#6a5c78")}</g>'
def house_kids():""")
# baroque banya: wide pear + lantern + small pear
i=a.index("    # dome\n"); j=a.index("    s+=Q(216,-590,8,50")
a=a[:i]+'''    # dome
    gr=lg([(0,'#1a5550'),(.42,'#35988a'),(1,'#15454a')],0,0,1,0)
    s+=P('M104 -300C92 -322 84 -340 88 -362C94 -396 128 -402 150 -424C162 -436 168 -446 172 -460H268C272 -446 278 -436 290 -424C312 -402 346 -396 352 -362C356 -340 348 -322 336 -300Z',gr,filter='url(#gou)')
    for i in(-3,-2,-1,1,2,3): s+=S(f'M{220+i*15} -458C{220+i*18} -424 {220+i*42} -404 {220+i*44} -362C{220+i*45} -338 {220+i*40} -318 {220+i*38} -304','#9adcc8',2,opacity=.45)
    s+=P('M90 -366C96 -396 128 -402 150 -424C162 -436 168 -446 172 -460H268C271 -448 276 -440 282 -432C262 -416 244 -430 222 -414C200 -398 182 -412 160 -392C140 -374 122 -386 108 -368C100 -358 90 -356 90 -366Z','#eef3fb')
    s+=Q(162,-470,116,12,'#f3dfb8',3)+Q(174,-520,92,52,'#e0a04e')+''.join(P(f'M{x} -470V-498C{x} -512 {x+18} -512 {x+18} -498V-470Z','#fff0b0') for x in(182,211,240))+Q(164,-528,112,11,'#f3dfb8',3)
    s+=P('M172 -528C160 -542 168 -558 186 -566C204 -574 212 -584 216 -600H224C228 -584 236 -574 254 -566C272 -558 280 -542 268 -528Z',gr,filter='url(#gou)')+P('M170 -548C174 -560 204 -574 216 -600H224C226 -590 230 -584 236 -577C220 -566 210 -570 198 -556C188 -546 172 -540 170 -548Z','#eef3fb')
'''+a[j:]
r("Q(216,-590,8,50,'#e9b75a')","Q(217,-622,6,26,'#e9b75a')"); r("C(220,-594,34","C(220,-634,34"); r("star(220,-596,24","star(220,-636,22"); r("star(220,-596,13","star(220,-636,12")
# bg banya less onion, roofs
r("C{m-w*.7} {-h-w*.5} {m-6} {-h-w*.6} {m} {-h-w*1.25}C{m+6} {-h-w*.6} {m+w*.7} {-h-w*.5} {m+w*.36} {-h}Z","C{m-w*.5} {-h-w*.4} {m-w*.12} {-h-w*.36} {m-w*.1} {-h-w*.6}V{-h-w*.8}Q{m-3} {-h-w*.86} {m} {-h-w*1.2}Q{m+3} {-h-w*.86} {m+w*.1} {-h-w*.8}V{-h-w*.6}C{m+w*.12} {-h-w*.36} {m+w*.5} {-h-w*.4} {m+w*.36} {-h}Z")
i=a.index("+P(f'M{m-w*.5} {-h-w*.34}C"); j=a.index("+star(m,-h-w*1.3"); a=a[:i]+a[j:]
r("L{xx+w/2} {-h-w*.6}Z","L{xx+w*.68} {-h-w*.3}L{xx+w*.5} {-h-w*.36}L{xx+w*.3} {-h-w*.2}Z")
# sky swirl
i=a.index("def swirl"); j=a.index("def bgtown")
a=a[:i]+'''def swirl(x,y,s,c,op,rot=0,sx=None):
    b=''
    for k in range(4):
        r0=56-k*13; pts=[]
        for i in range(60):
            t=i/59; ang=pi*(1.0+ t*2.15); rr=r0*(1-.62*t); pts.append((cos(ang)*rr+ (0), sin(ang)*rr))
        b+=S('M'+f'{-260+k*34} {62-k*9}C{-190} {70-k*9} {-r0-34} {58-k*14} {pts[0][0]:.1f} {pts[0][1]:.1f}L'+'L'.join(f'{p:.1f} {q:.1f}' for p,q in pts[1:]),c,5.5-k*1.1)
    b+=''.join(C(70+i*13,34+i*7,4-i*.7,c) for i in range(5))
    return G(b,x,y,s,rot,sx=sx,opacity=op)
'''+a[j:]
r("((180,350,1.5,.16,0),(520,120,1.7,.2,-6),(1010,200,1.4,.2,5),(1230,420,1.2,.18,0),(20,120,1.3,.14,8))","((505,470,.95,.3,0),(985,560,.8,.3,4),(1385,520,1.0,.26,0),(1010,90,1.0,.22,3))")
r("((-30,250,1.0,.2,0),(200,120,.95,.2,-6),(230,420,.8,.18,5))","((66,560,.75,.3,0),(360,470,.7,.28,0))")
r("    s+=firs(482,1050,.95)+firs(960,1050,.95)\n","")
r("    s+=firs(38,1010,1.35)","    s+=firs(490,1040,.95)+firs(956,1040,.95)+firs(38,1010,1.35)")
r("out('a_desk',s,w,h)","out('a_desk',s,w,h,sc=1.5)")
i=a.index("def mobile"); j=a.index("if __name__")
a=a[:i]+'''def mobile():
    reset(3);w,h=390,3010;s=sky(w,h,900)
    for v in((86,600,.75,.32,0),(372,520,.62,.3,0),(330,120,.6,.2,0)): s+=swirl(v[0],v[1],v[2],'#cfe0ff',v[3],v[4])
    s+=bgtown(-60,860,.8,5,'#31407c')+bgtown(-90,960,1.0,8,'#25306a')
    k=.82; X=(w-440*k)/2; ys=[1340,2120,2800]
    band=lambda y: drift(w,y-2,7,int(y),h,'#dbe5f6',4)+drift(w,y+70,12,int(y)+3,h,lg([(0,'#9fb5de'),(.12,'#6f86c0'),(.24,'#41579a'),(1,'#25306a')]),4)
    def spr(y,c):
        o=''
        for x in(14,376): o+=fern((x,y),(x-4,y-24),(x+4,y-40),(x,y-58),5,24,'#2f6b6b','#7fb8a8',3)+flower(x,y-12,17,c,9)+berries(x,y,-90+(35 if x<99 else -35),4,34,'#c9303a','#ffc48a','#5d3b2c')
        return o
    s+=Q(0,900,w,h,'#5a6aa8')+drift(w,930,14,4,h,'#7f98cc',4)+firs(12,1080,1.0)+firs(380,1070,1.0)
    s+=G(tower(),X,ys[0]-590*k,k)+band(ys[0])
    s+=''.join(star(R.uniform(0,w),R.uniform(1420,1620),R.choice([3,4,6]),'#ffe9a8',4,.3,opacity=.8) for _ in range(26))
    s+=firs(6,1900,.85)+firs(386,1890,.85)+G(house_kids(),X,ys[1]-590*k,k)+spr(ys[0]+62,RED)+band(ys[1])
    s+=''.join(star(R.uniform(0,w),R.uniform(2200,2330),R.choice([3,4,6]),'#ffe9a8',4,.3,opacity=.8) for _ in range(20))
    s+=firs(6,2600,.85)+firs(386,2590,.85)+G(house_adult(),X,ys[2]-590*k,k)+spr(ys[1]+62,BLU)
    s+=drift(w,ys[2]-2,7,3,h,'#dbe5f6',4)+drift(w,ys[2]+22,6,8,h,'#f6f9fe',4)+spr(ys[2]+54,YEL)
    s+=snowfall(w,h,150)
    out('a_mob',s,w,h)
if __name__=='__main__':
    if 'd' in sys.argv: desktop()
    if 'm' in sys.argv: mobile()
'''
open('a.py','w').write(a)
