# Будинки з намальованими тваринами у вікнах. Декор не міняється: переносимо лише пікселі, де нові тварини відрізняються від старих.
# 1) python budynky.py svg <тека>   2) node znimok.js <тека>   3) python budynky.py zshyty <тека>, воно пише готові ../h-*.webp. h-*.png лишаються основою зі старими тваринами, їх не перезаписувати
import sys,os,re,json,base64
from PIL import Image,ImageChops,ImageFilter
OUT=sys.argv[2]; N=('h-company','h-all','h-kids','h-self')
if sys.argv[1]=='svg':
    import a as A,a2,zviri,lib
    from lib import *
    a2.PL[0]=False
    SP=json.loads(re.search(r'const SPRITES = (.*);',open('../sprites.js',encoding='utf8').read()).group(1))
    # назва: (око або середина між очима в старому малюнку), (те саме в новому PNG), масштаб
    M=dict(dog=((0,-32),(543,342),.133),bear=((0,-35),(543,385),.1305),hare=((0,-31),(542,567),.141),owl=((0,-22),(537,507),.118),fox=((0,-34),(518,540),.143),goat=((0,-37),(545,447),.16),goose=((24,-36),(683,314),.124),hedgehog=((41,-2),(803,747),.14),mouse=((0,-31),(537,445),.126),cat=((0,-32),(498,416),.128),kit=((0,-32),(519,418),.112))
    def frame(n): # межі малюнка в оригінальному PNG, без поодиноких цяток
        a=Image.open(f'tvaryny/{n}.png').convert('RGBA').getchannel('A').point(lambda v:255 if v>24 else 0).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5)); b=a.crop((60,40,a.width-60,a.height-40)).getbbox(); return b[0]+60,b[1]+40,b[2]+60,b[3]+40
    def new(k,old):
        n={'hedgehog':'hog'}.get(k,k);(ox,oy),(nx,ny),z=M[k];x0,y0,x1,y1=frame(n);gray=new('kit',old) if k=='cat' else None
        im=f'<image href="{SP[n]}" x="{ox+(x0-nx)*z:.2f}" y="{oy+(y0-ny)*z:.2f}" width="{(x1-x0)*z:.2f}" height="{(y1-y0)*z:.2f}" preserveAspectRatio="none"/>'
        if k=='hedgehog': im+=E(ox-.6,oy-.6,9.4,8.8,'#f4cf9f')+S(f'M{ox-7} {oy-1}q7 7 14 0M{ox-7} {oy-1}l-2.500 2M{ox} {oy+2.8}v2.500M{ox+7} {oy-1}l2.500 2','#3a2018',2) # у вікні їжачок спить
        def f(x,y,s=1,*a,**kw):
            o=old(x,y,s,*a,**kw)
            if k=='cat' and '#e59a55' not in a: return o if '#e9e2dc' in a else gray(x,y,s,*a,**kw) # білий кіт із бандурою лишається старим, для рудого й сірого є нові малюнки
            # стара функція крутить генератор випадкового, тому декор лишається тим самим
            return G(kw.get('arms','')+im,x,y,s,sx=kw.get('sx'))
        return f
    def draw(tag):
        for n,h in zip(N,(A.house_adult,a2.house_all,A.house_kids,a2.house_self)):
            zviri.r_.seed(11);lib._n[0]=0;reset(3);b=G(h(),50,290).replace('opacity="0.42"','opacity="0.13"')
            open(f'{OUT}/{n}-{tag}.html','w',encoding='utf8').write(f'<meta charset="utf-8"><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="540" height="880" viewBox="0 0 540 880" style="display:block"><defs>{lib.FILT}{"".join(lib._defs)}</defs>{b}</svg>')
    draw('old')
    for m in(A,a2):
        for k in M:
            if hasattr(m,k): setattr(m,k,new(k,zviri.NEW[k]))
    draw('new')
else:
    for n in N:
        src,o,w=(Image.open(p).convert('RGBA') for p in(f'{n}.png',f'{OUT}/{n}-old.png',f'{OUT}/{n}-new.png'))
        d=ImageChops.difference(o,w).split();m=d[0]
        for c in d[1:]: m=ImageChops.lighter(m,c)
        m=m.point(lambda v:255 if v>3 else 0);r=Image.composite(w,src,m);r.save(f'{OUT}/{n}.png');r.save(f'../{n}.webp',quality=80,alpha_quality=90,method=6);print(n,src.size,'змінено',round(100*m.histogram()[255]/(m.width*m.height),1),'%')
