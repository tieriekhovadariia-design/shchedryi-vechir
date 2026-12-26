# Фони з двома різними ялинками: python fony.py svg <тека> -> node znimok.js <тека> -> python fony.py webp <тека>
# Небо, гори й сніг беремо з g_bg.svg та g_bgd.svg, ялинки tree і tree2 з tvaryny/ чергуються й віддзеркалюються
import sys,re,base64,io
import numpy as np
from PIL import Image,ImageFilter
OUT=sys.argv[2]
# x, низ стовбура, висота, малюнок, дзеркально; координати як у SVG, далекі ялинки першими
T={'g_bgd':(1.2,'bg-wide',[(172,800,158,'tree2',0),(1428,810,162,'tree',1),(330,803,192,'tree',0),(1270,812,190,'tree2',1),(62,812,226,'tree',1),(1540,822,236,'tree2',0)]),
   'g_bg':(1.5,'bg',[(24,768,142,'tree2',0),(366,772,168,'tree',0)])}
def tree(n):
    im=Image.open(f'tvaryny/{n}.png').convert('RGBA');a=im.getchannel('A').point(lambda v:255 if v>24 else 0).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5));im=im.crop(a.getbbox());im.thumbnail((700,700));f=io.BytesIO();im.save(f,'png');return im.width/im.height,base64.b64encode(f.getvalue()).decode()
if sys.argv[1]=='svg':
    P={n:tree(n) for n in('tree','tree2')}
    for f,(sc,name,L) in T.items():
        s=re.sub(r'<metadata.*?</metadata>','',open(f+'.svg',encoding='utf8').read(),flags=re.S);s,k=re.subn(r'<g transform[^>]*>.*?</g>','',s,flags=re.S);assert k==len(L),k
        t=''.join(f'<g transform="translate({x} {y}) scale({-1 if m else 1} 1)"><image href="data:image/png;base64,{P[n][1]}" x="{-h*P[n][0]/2:.1f}" y="{-h}" width="{h*P[n][0]:.1f}" height="{h}"/></g>' for x,y,h,n,m in L)
        i=s.index('<path d="M0 ',s.rindex('fill="#8fa9d8"'));s=s[:i]+t+s[i:] # на першому заметі, перед другим
        w,h=map(int,re.search(r'width="(\d+)" height="(\d+)"',s).groups());open(f'{OUT}/{name}.html','w',encoding='utf8').write(f'<meta charset="utf-8"><meta name="shot" content="{w} {h} {sc}"><body style="margin:0">{s}')
else:
    for sc,n,L in T.values():
        im=np.asarray(Image.open(f'{OUT}/{n}.png').convert('RGB')).astype(float);H,W=im.shape[:2] # дрібне зерно, як у lib.out
        g=np.random.RandomState(1).normal(128,3,(H//2+1,W//2+1)).clip(0,255).astype('uint8');g=np.asarray(Image.fromarray(g).resize((W,H),Image.BICUBIC)).astype(float)-128
        Image.fromarray((im+g[...,None]).clip(0,255).astype('uint8')).save(f'../{n}.webp',quality=72,method=6);print(n,W,H)
