import re
a=open('b.py').read()
def r(x,y):
    global a
    assert x in a,x[:70]; a=a.replace(x,y)
i=a.index("def spyI");j=a.index("def birdI")
a=a[:i]+'''def spyI(c):
    s=P('M-32 -8C-36 -46 -15 -44 0 -36C15 -44 36 -46 32 -8Z',M)+Q(-33,-19,66,8,c)+E(0,-7,52,8,M)+comma(24,-20,30,10,-60,GL)
    s+=P('M-42 14C-40 4 -14 6 0 12C14 6 40 4 42 14C44 34 22 42 8 28C4 24 -4 24 -8 28C-22 42 -44 34 -42 14Z',M)+E(-20,21,10,6.5,c,12)+E(20,21,10,6.5,c,-12)+C(-18,21,3.4,GL)+C(22,21,3.4,GL)
    return s
'''+a[j:]
i=a.index("def hedgI");j=a.index("def handI")
a=a[:i]+'''def hedgI(c):
    s=''
    for ring,(L,W) in enumerate([(26,10),(20,8),(14,6)]):
        for i in range(12-ring):
            a=170+i*(168+ring*4)/(11-ring); q=(30-ring*11); s+=comma(cos(radians(a))*q-6,14+sin(radians(a))*q*.9,L,W,a,[M,c,M][ring])
    s+=C(-6,12,9,M)+P('M-40 20C-30 10 0 10 8 2C18 -8 34 0 38 10C46 10 50 14 52 19C48 27 38 30 24 30H-30C-38 30 -42 26 -40 20Z',M)
    return s+C(51,19,3.6,c)+S('M24 13q5 5 10 0',c,2.8)+C(22,21,3,GL)+star(26,-32,10,GL,4,.35)+star(42,-16,6,GL,4,.35)+star(-44,-30,7,GL,4,.35)
'''+a[j:]
r("P('M-7 26L0 48L7 26Z',M)","P('M-10 20L0 46L10 20Z',M)")
r("P('M-15 -8q5 -6 9 0q-4 5 -9 0ZM15 -8q-5 -6 -9 0q4 5 9 0Z',c)","C(-10,-7,3.4,c)+C(10,-7,3.4,c)+S('M-5 22q5 4 10 0',c,1.8)")
r("+star(0,-46,12,GL)+star(0,3,6,c,4,.4)\n    return s\ndef bandI","+flower(0,-34,12,[GL,c,M],8,center=GL)+flower(-14,-29,7,[M,GL],7,center=c)+flower(14,-29,7,[M,GL],7,center=c)\n    return s\ndef bandI")
r("s=taper(p0,p1,p2,p3,w0,w1,col)\n    b=''","s=taper(p0,p1,p2,p3,w0,w1,col)+C(p0[0],p0[1],w0*.62,col)\n    b=''")
r("x,y=r.uniform(0,w),r.uniform(0,h);a=","x,y=r.uniform(0,w),r.uniform(0,h)\n        if abs(x-w/2)<330 and w>800 and 300<y<760: continue\n        if w<800 and y<240: continue\n        a=")
r("        t+=branch((X(300),1000),(X(400),1060),(X(500),1040),(X(560),960),9,3,5,54,seed=11)\n","")
r("c-sg*190,1098,.86,sx=sg*.86","c-sg*330,1096,.98,sx=sg*.98")
f="    s+=frame(w,h,44,L_[2],5,66,48,8)+frame(w,h,14,L_[3],7,42,40,12)\n"; r(f,"")
r("    s+=t\n","    s+=t\n"+f)
f="    s+=frame(w,h,2,L_[3],7,26,36,16)\n"; r(f,""); r("    s+=f'<g filter=\"url(#pap)\">{star(c,350",f+"    s+=f'<g filter=\"url(#pap)\">{star(c,350")
r("c+sg*132,590","c+sg*138,540"); r("bird(c+sg*134,1800,.5,sx=-sg*.5)","bird(c+sg*132,1770,.42,sx=-sg*.42)")
r("    for sg in(-1,1): s+=goatfull(c-sg*104","    s+=G(f'<g filter=\"url(#pap)\">'+P('M-34 -60H34C32 -44 52 -26 48 6C44 36 26 46 26 60H-26C-26 46 -44 36 -48 6C-52 -26 -32 -44 -34 -60Z',M)+Q(-40,-68,80,13,M,5)+'</g>'+flower(0,-2,28,[RD,GL,RD,M],10,center=GL)+S('M-36 -49H36M-24 48H24',RD,3,stroke_dasharray='.1 7')+''.join(comma(sg*30,6,18,8,a,BL) for sg in(-1,1) for a in(-90,90)),c,2090,.92)\n    for sg in(-1,1): s+=goatfull(c-sg*104")
r("c-sg*104,2010,.62,sx=sg*.62","c-sg*118,2090,.62,sx=sg*.62"); r("(c,2210)","(c,2050)")
r("'#fffaf0',opacity=.7) for _ in range(80))","'#fffaf0',opacity=.55) for _ in range(40))")
open('b.py','w').write(a)
