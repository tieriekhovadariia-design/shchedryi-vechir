import math, random, subprocess, os
from math import sin,cos,pi,radians
R=random.Random(7)
_defs=[];_n=[0]
def uid(p='g'):
    _n[0]+=1; return f'{p}{_n[0]}'
def D(s): _defs.append(s)
def reset(seed=7):
    _defs.clear(); R.seed(seed)
def lg(stops,x1=0,y1=0,x2=0,y2=1):
    i=uid(); D(f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a[0] if a else 1}"/>' for o,c,*a in stops)+'</linearGradient>'); return f'url(#{i})'
def rg(stops,cx=.5,cy=.5,r=.5,fx=None,fy=None):
    i=uid(); D(f'<radialGradient id="{i}" cx="{cx}" cy="{cy}" r="{r}" fx="{fx if fx is not None else cx}" fy="{fy if fy is not None else cy}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{a[0] if a else 1}"/>' for o,c,*a in stops)+'</radialGradient>'); return f'url(#{i})'
def P(d,fill='none',**k):
    return f'<path d="{d}" fill="{fill}"'+''.join(f' {a.replace("_","-")}="{v}"' for a,v in k.items())+'/>'
def C(x,y,r,fill,**k):
    return f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}"'+''.join(f' {a.replace("_","-")}="{v}"' for a,v in k.items())+'/>'
def E(x,y,rx,ry,fill,rot=0,**k):
    return f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" transform="rotate({rot} {x:.1f} {y:.1f})"'+''.join(f' {a.replace("_","-")}="{v}"' for a,v in k.items())+'/>'
def Q(x,y,w,h,fill,rx=0,**k):
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fill}"'+''.join(f' {a.replace("_","-")}="{v}"' for a,v in k.items())+'/>'
def S(d,col,w=2,**k): return P(d,'none',stroke=col,stroke_width=w,stroke_linecap='round',stroke_linejoin='round',**k)
def G(s,x=0,y=0,sc=1,rot=0,sx=None,**k):
    sx=sc if sx is None else sx
    return f'<g transform="translate({x:.2f} {y:.2f}) rotate({rot:.2f}) scale({sx} {sc})"'+''.join(f' {a.replace("_","-")}="{v}"' for a,v in k.items())+f'>{s}</g>'
def comma(x,y,L,W,ang,fill,b=0,**k):
    d=(f'M0 0C{.3*L:.1f} {-.12*W+b*.6:.1f} {.6*L:.1f} {-.62*W+b:.1f} {.86*L:.1f} {-.46*W+b*.7:.1f}'
       f'C{1.06*L:.1f} {-.28*W+b*.5:.1f} {1.05*L:.1f} {.3*W+b*.5:.1f} {.85*L:.1f} {.46*W+b*.7:.1f}C{.6*L:.1f} {.6*W+b:.1f} {.3*L:.1f} {.16*W+b*.6:.1f} 0 0Z')
    return f'<path d="{d}" fill="{fill}" transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f})"'+''.join(f' {a.replace("_","-")}="{v}"' for a,v in k.items())+'/>'
def flower(x,y,r,cols,n=9,rot=0,center='#f3c14b'):
    """petrykivka: cols dark->light"""
    s=''
    for ring,(c,rr) in enumerate(zip(cols,[1,.74,.5,.32])):
        m=n if ring<2 else max(5,n-2)
        for i in range(m):
            a=rot+360/m*i+(180/m if ring%2 else 0)
            s+=comma(x,y,r*rr,r*rr*(4.6/m),a,c)
    s+=C(x,y,r*.16,center)
    for i in range(8):
        a=i*pi/4; s+=C(x+cos(a)*r*.24,y+sin(a)*r*.24,r*.032,center)
    return s
def bz(p0,p1,p2,p3,t):
    u=1-t; f=lambda i:u**3*p0[i]+3*u*u*t*p1[i]+3*u*t*t*p2[i]+t**3*p3[i]
    g=lambda i:3*u*u*(p1[i]-p0[i])+6*u*t*(p2[i]-p1[i])+3*t*t*(p3[i]-p2[i])
    return f(0),f(1),math.degrees(math.atan2(g(1),g(0)))
def taper(p0,p1,p2,p3,w0,w1,fill,n=24,**k):
    A=[];B=[]
    for i in range(n+1):
        t=i/n;x,y,a=bz(p0,p1,p2,p3,t);w=(w0+(w1-w0)*t)/2;a=radians(a+90)
        A.append((x+cos(a)*w,y+sin(a)*w));B.append((x-cos(a)*w,y-sin(a)*w))
    pts=A+B[::-1]
    return P('M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z',fill,**k)
def fern(p0,p1,p2,p3,n,L,col,col2=None,w=2.5,spread=52,tip=True,fat=.3):
    s=taper(p0,p1,p2,p3,w,w*.4,col)
    for i in range(n):
        t=.12+.86*i/n; x,y,a=bz(p0,p1,p2,p3,t); l=L*(1-.62*t)*(.75+.25*min(1,i/2))
        for sg in(-1,1):
            s+=comma(x,y,l,l*fat,a+sg*(spread-12*t),col,b=-sg*l*.06)
            if col2: s+=comma(x,y,l*.72,l*fat*.34,a+sg*(spread-12*t-3),col2,b=-sg*l*.06)
    if tip:
        x,y,a=bz(p0,p1,p2,p3,1); s+=comma(x,y,L*.42,L*.15,a,col)
    return s
def berries(x,y,ang,n,L,col,hi,stem):
    s=''
    for i in range(n):
        a=radians(ang-32+64*i/max(1,n-1)); l=L*(.75+.25*sin(i*2.1+1)); ex,ey=x+cos(a)*l,y+sin(a)*l
        s+=S(f'M{x:.1f} {y:.1f}Q{(x+ex)/2+3:.1f} {(y+ey)/2:.1f} {ex:.1f} {ey:.1f}',stem,1.4)+C(ex,ey,L*.13,col)+C(ex-L*.04,ey-L*.045,L*.04,hi)
    return s
def star(x,y,r,fill,n=8,inner=.45,rot=0,**k):
    p=[]
    for i in range(2*n):
        a=pi*i/n-pi/2+radians(rot); q=r if i%2==0 else r*inner; p.append(f'{x+cos(a)*q:.1f} {y+sin(a)*q:.1f}')
    return P('M'+'L'.join(p)+'Z',fill,**k)
def flake(x,y,r,col,w=1.5):
    s=''
    for i in range(6):
        t=f'M0 0V{-r:.1f}M0 {-r*.55:.1f}L{r*.24:.1f} {-r*.8:.1f}M0 {-r*.55:.1f}L{-r*.24:.1f} {-r*.8:.1f}M0 {-r*.3:.1f}L{r*.16:.1f} {-r*.47:.1f}M0 {-r*.3:.1f}L{-r*.16:.1f} {-r*.47:.1f}'
        s+=f'<g transform="translate({x:.1f} {y:.1f}) rotate({60*i})">'+S(t,col,w)+'</g>'
    return s
def drift(w,y,amp,seed,H,fill,n=6,x0=0,**k):
    r=random.Random(seed); xs=[x0+w*i/n for i in range(n+1)]; ys=[y+r.uniform(-amp,amp) for _ in xs]
    d=f'M{xs[0]:.0f} {ys[0]:.0f}'
    for i in range(n):
        m=(xs[i]+xs[i+1])/2; d+=f'C{m:.0f} {ys[i]:.0f} {m:.0f} {ys[i+1]:.0f} {xs[i+1]:.0f} {ys[i+1]:.0f}'
    return P(d+f'V{H}H{x0}Z',fill,**k)
def snowcap(x,y,w,h,fill='#eef3fb',shade='#a9bfe0',seed=1):
    """snow lying on ledge at y"""
    r=random.Random(seed); n=max(3,int(w/22)); st=w/n
    d=f'M{x-4:.1f} {y:.1f}C{x-6:.1f} {y-h*.8:.1f} {x+w*.15:.1f} {y-h:.1f} {x+w*.35:.1f} {y-h*.92:.1f}S{x+w*.8:.1f} {y-h*1.15:.1f} {x+w+4:.1f} {y:.1f}'
    for i in range(n):
        q=r.uniform(.15,.75)*h; xx=x+w-st*i
        d+=f'q{-st*.1:.1f} {q:.1f} {-st*.5:.1f} {q:.1f}t{-st*.5:.1f} {-q:.1f}'
    return G(P(d+'Z',shade),0,2.5)+P(d+'Z',fill)
FILT='''
<filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="gou" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="s"/>
<feTurbulence type="fractalNoise" baseFrequency=".045 .11" numOctaves="5" seed="3" result="b"/><feColorMatrix in="b" type="matrix" values="0 0 0 0 1  0 0 0 0 .93  0 0 0 0 .8  .5 0 0 0 -.23" result="l"/><feComposite in="l" in2="s" operator="in" result="l2"/>
<feTurbulence type="fractalNoise" baseFrequency=".008 .012" numOctaves="4" seed="21" result="b2"/><feColorMatrix in="b2" type="matrix" values="0 0 0 0 .05  0 0 0 0 .03  0 0 0 0 .15  1.0 0 0 0 -.43" result="d"/><feComposite in="d" in2="s" operator="in" result="d2"/>
<feMerge><feMergeNode in="s"/><feMergeNode in="l2"/><feMergeNode in="d2"/></feMerge></filter>
<filter id="b3" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="b8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="b25" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="25"/></filter>
<filter id="pap" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="2" stdDeviation="1.5" flood-color="#000" flood-opacity=".45"/><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#000" flood-opacity=".42"/></filter>
<filter id="paps" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="1.5" stdDeviation="1.2" flood-color="#000" flood-opacity=".5"/><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".3"/></filter>
'''
def out(name,body,w,h,grain=3,q=74,sc=2):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{FILT}{"".join(_defs)}</defs>{body}</svg>'
    open(name+'.svg','w').write(svg)
    open(name+'.html','w').write(f'<meta charset="utf-8"><body style="margin:0;background:#000">{svg}')
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(); pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=sc)
        pg.goto('file://'+os.path.abspath(name+'.html')); pg.screenshot(path=name+'.png',timeout=180000); b.close()
    import cv2,numpy as np
    im=cv2.imread(name+'.png'); rs=np.random.RandomState(1)
    H,W=im.shape[:2]; g=rs.normal(128,grain*1.0,(H//2+1,W//2+1)).clip(0,255).astype('uint8')
    g=cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC); g3=cv2.merge([g]*3)
    im=cv2.addWeighted(im,1,g3,1,-128)
    cv2.imwrite(name+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q])
    print(name,im.shape,os.path.getsize(name+'.webp')//1024,'KB')
