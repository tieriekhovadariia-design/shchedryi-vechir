import a as A
from a2 import *
import zviri
import lib,os,cv2,json
from playwright.sync_api import sync_playwright
PL[0]=False
def alpha(name,body,w,h,sc,q):
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{lib.FILT}{"".join(lib._defs)}</defs>{body}</svg>'
    open('t.html','w').write(f'<meta charset="utf-8"><body style="margin:0">{svg}')
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':w,'height':h},device_scale_factor=sc);g.goto('file://'+os.path.abspath('t.html'));g.screenshot(path=name+'.png',omit_background=True,timeout=120000);b.close()
    im=cv2.imread(name+'.png',-1);cv2.imwrite('../'+name+'.webp',im,[cv2.IMWRITE_WEBP_QUALITY,q]);print(name,im.shape,os.path.getsize('../'+name+'.webp')//1024)
for n,f in (('h-company',house_adult),('h-all',house_all),('h-kids',house_kids),('h-self',house_self)):
    reset(3);b=G(f(),50,290).replace('opacity="0.42"','opacity="0.13"');alpha(n,b,540,880,1.25,76)
reset(3);b=snowman(80,190,1.05);alpha('snowman',b,160,200,1.5,80)
# іконка застосунку
reset(3);s=Q(0,0,512,512,lg([(0,'#14265a'),(1,'#4c5fa0')]))+drift(512,430,8,3,512,'#f6f9fe',3)+G(house_kids(),256-220*.5,430-590*.5+4,.5)+moon(420,90,34)
open('ic.svg','w').write('')
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><defs>{lib.FILT}{"".join(lib._defs)}</defs>{s}</svg>';open('t.html','w').write(f'<meta charset="utf-8"><body style="margin:0">{svg}')
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':512,'height':512});g.goto('file://'+os.path.abspath('t.html'));g.screenshot(path='../icon-512.png');b.close()
im=cv2.imread('../icon-512.png');cv2.imwrite('../icon-192.png',cv2.resize(im,(192,192),interpolation=cv2.INTER_AREA));cv2.imwrite('../icon-180.png',cv2.resize(im,(180,180),interpolation=cv2.INTER_AREA))
