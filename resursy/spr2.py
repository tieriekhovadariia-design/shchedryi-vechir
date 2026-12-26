# Робить sprites.js: python3 spr2.py
import json,re,lib
from zviri import *
import zviri
old=json.load(open('sprites.json')) if os.path.exists('sprites.json') else {}
S_={}
def sp(n,body,w,h,ox,oy):
    d=''.join(lib._defs);lib._defs.clear()
    d=d.replace(' cx="0.5" cy="0.5" r="0.5" fx="0.5" fy="0.5"','').replace(' stop-opacity="1"','').replace(' x1="0" y1="0" x2="0" y2="1"',' x2="0" y2="1"')
    v=re.sub(r'(\d+\.\d)\d+',r'\1',f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{d}</defs><g transform="translate({ox} {oy})">{body}</g></svg>')
    v=re.sub(r'\.0(?=[^\d])','',v).replace(' transform="translate(0 0) rotate(0) scale(1 1)"','').replace(' rotate(0)','')
    v=re.sub(r' transform="rotate\(0 [^)]*\)"','',v)
    S_[n]=v
lib._defs.clear()
sp('dog',dog(0,0),134,164,62,71);sp('cat',cat(0,0,1,'#e59a55','#c9702f'),134,172,58,80);sp('mouse',mouse(0,0),130,166,62,74);sp('bear',bear(0,0),128,164,64,70)
sp('hare',hare(0,0),104,212,52,118);sp('owl',owl(0,0),112,152,56,70);sp('fox',fox(0,0),138,206,60,111);sp('goat',goat(0,0),146,208,73,108);sp('goose',goose(0,0),140,162,68,68);sp('hog',hedgehog(0,0),162,106,78,72)
sp('kit',cat(0,0),134,172,58,80);sp('rooster',rooster(0,0),90,84,45,81)
def zirka():
    p=lambda R,q:'M'+'L'.join(f'{cos(pi*i/8-pi/2)*(R if i%2==0 else q):.1f} {sin(pi*i/8-pi/2)*(R if i%2==0 else q):.1f}' for i in range(16))+'Z'
    return P(p(28,18),lg([(0,'#ffe08a'),(1,'#f0a83a')]),stroke='#d98a1c',stroke_width=1.4,stroke_linejoin='round')+S(''.join(f'M0 0L{cos(pi*i/4-pi/2)*23:.1f} {sin(pi*i/4-pi/2)*23:.1f}' for i in range(8)),'#fff0b8',1.3)+P(p(14,9),'#fff6e4')+''.join(C(cos(pi*i/4-pi/8)*20,sin(pi*i/4-pi/8)*20*.98,0,'#fff') for i in range(0))+C(0,0,5,'#2f6bb0')+C(0,0,2,'#d5efff')
sp('star',zirka(),60,60,30,30)
sp('pie',pie2(),66,36,33,18);sp('mit',mit2(),62,62,24,29);sp('gift',gift2(),62,64,31,38)
for k in('tree','flower','flowr','note'): S_[k]=old[k]
order=list(old)+[k for k in S_ if k not in old];S_={k:S_[k] for k in order}
if __name__=='__main__':
    json.dump(S_,open('sprites.json','w'),ensure_ascii=False)
    open(sys.argv[1] if len(sys.argv)>1 else '../sprites.js','w').write('// Малюнки. Створено resursy/spr2.py\nconst SPRITES = '+json.dumps(S_,ensure_ascii=False).replace("</","<\\/")+';\n')
    print({k:len(v)//1024 for k,v in S_.items()},sum(map(len,S_.values()))//1024,'KB')
