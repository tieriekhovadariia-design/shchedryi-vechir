import a as A
from a2 import *
def sled(cx,gy,k):
    PL[0]=False;W=440*k;g=W*.1;tw=4*W+3*g;x0=cx-tw/2;s=''
    s+=E(cx,gy+4,tw*.62,12*k*3,'#7f98cc',opacity=.55,filter='url(#b3)')
    dy=gy-90*k
    for i,f in enumerate((house_adult,house_all,house_kids,house_self)): s+=G(f(),x0+i*(W+g),dy-590*k,k)
    q=k*3; a,b=x0-24*q,x0+tw+18*q
    s+=Q(a,dy-3*q,b-a,9*q,'#b8653b',3*q)+Q(a,dy+4*q,b-a,3*q,'#7a3b28')+snowcap(a+4,dy-1*q,b-a-8,9*q,seed=6)
    for i in range(5): s+=S(f'M{a+26*q+i*(b-a-60*q)/4} {dy+6*q}V{gy-3*q}','#8a4327',5*q)
    s+=S(f'M{a-4*q} {gy-2*q}H{b-6*q}C{b+34*q} {gy-2*q} {b+44*q} {gy-34*q} {b+16*q} {gy-36*q}','#c9303a',6*q)
    for i in range(7): s+=flower(a+30*q+i*(b-a-60*q)/6,dy+2*q,6.5*q,[YEL,BLU,WHT][i%3],7)
    PL[0]=True
    return s,b,dy
def take_d():
    reset(12);w,h=1920,1080;A.quiet=lambda x,y,W:x<990
    s=sky(w,h,800)+moon(1690,150,46)+ridge(w,600,70,4,h,'#36467f')+ridge(w,700,50,9,h,'#2b3a75')+town(1000,820,.8,5,'#2f3f7c',1200)
    s+=P('M0 1080V900C300 900 700 880 960 850S1600 800 1920 830V1080Z','#8fa9d8')+snowfall(w,h,150)
    for x,z in((1040,.9),(1880,1.2)): s+=firs(x,850,z)
    q,b,dy=sled(1370,900,.315)
    s+=S(f'M{b+16} 868Q{b+60} 880 {b+96} 858','#fff1d0',4)+q+dog(b+118,832,1.0)+P(f'M0 1080V955C400 965 800 950 1100 938S1700 914 1920 926V1080Z','#dbe5f6')+P('M0 1080V990C500 1000 1100 960 1920 965V1080Z','#f6f9fe')
    s+=mouse(1088,934,.62)+E(1088,980,30,9,'#f6f9fe')+sprig(1240,1016,RED,.9)+sprig(1860,1010,YEL,.9)+sprig(1540,1030,BLU,.7)
    s+=Q(0,0,1000,h,lg([(0,'#0d1b40',.0),(.45,'#14265a',.75),(1,'#14265a',.96)]),0) if 0 else ''
    out('n_take_d',s,w,h,sc=1.5,q=74)
def take_m():
    reset(12);w,h=390,844;A.quiet=lambda x,y,W:y<100
    s=sky(w,h,330)+ridge(w,190,20,4,h,'#36467f')+town(-10,250,.36,5,'#2b3a75',1200)+snowfall(w,260,30)+firs(16,262,.36)+firs(376,262,.4)
    q,b,dy=sled(178,272,.128)
    s+=drift(w,262,3,4,h,'#8fa9d8',3)+S(f'M{b+7} 259Q{b+20} 264 {b+34} 254','#fff1d0',2)+q+dog(b+40,246,.4)+drift(w,277,3,9,h,'#dbe5f6',3)
    s+=P('M0 844V300Q195 290 390 302V844Z',lg([(0,'#33468a'),(.2,'#24316c'),(1,'#1a2352')]))
    out('n_take_m',s,w,h,q=78)
def solo():
    reset(6);w,h=1920,1080
    s=Q(0,0,w,h,lg([(0,'#6d3350'),(.5,'#4a2142'),(1,'#2c1430')]))+wallpat(w,h,'#ffb98a',.1)+E(960,120,1000,160,'#ffb04a',opacity=.3,filter='url(#b25)')
    s+=lights(-6,30,1926,30,60,34)+Q(0,238,w,12,'#b8653b')+Q(0,250,w,7,'#6d2f22')+owl(1500,176,.95)+mouse(1640,180,.86)+candle(1400,239,46,13)+candle(1760,239,34,13)
    for i,(hh,c) in enumerate([(70,'#1d5b47'),(84,'#c9303a'),(76,'#2f6bb0'),(64,'#c07a1c')]): s+=Q(1290+i*21,239-hh,20,hh,c,2)+Q(1290+i*21,239-hh+13,20,5,'#ffe3a8')
    out('n_solo',s,w,h,sc=1.2,q=74)
take_d();take_m();solo()
