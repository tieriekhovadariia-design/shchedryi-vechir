from PIL import Image
import json
K='./kit/';N=[f'sklo-ball{i}' for i in range(6)]+[f'sklo-block{i}' for i in range(6)]+['ice0','ice1','ice2','tile','sklo-ribbon']+[f'sklo-gift{i}' for i in range(5)]+['sklo-pin','plate0','plate1','plate2']+[f'sled{i}' for i in range(5)]+['bowl','sklo-frame']
W=1024;x=y=h=0;R={};P=[]
for n in sorted(N,key=lambda n:-Image.open(K+n+'.png').height):
    m=Image.open(K+n+'.png')
    if x+m.width>W:x=0;y+=h+4;h=0
    R[n.replace('sklo-','')]=[x,y,m.width,m.height];P.append((m,x,y));h=max(h,m.height);x+=m.width+4
o=Image.new('RGBA',(W,y+h));[o.paste(m,(a,b)) for m,a,b in P];o.save('../../kit.webp',quality=84,method=6)
s=open('skin-zrazok.js').read().replace('/*RECT*/',json.dumps(R,separators=(',',':')));open('../../skin.js','w').write(s);print(o.size)
