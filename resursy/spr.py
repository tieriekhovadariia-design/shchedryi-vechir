from a2 import *
import json,re
S_={}
def sp(n,body,w,h,ox,oy,s=1):
    _d=''.join(A.__dict__['_defs'] if '_defs' in A.__dict__ else [])
    import lib
    d=''.join(lib._defs); lib._defs.clear()
    v=re.sub(r'(\d+\.\d)\d+',r'\1',f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>{d}</defs><g transform="translate({ox} {oy}) scale({s})">{body}</g></svg>')
    S_[n]=v
import lib; lib._defs.clear()
sp('dog',dog(0,0),110,150,55,75); sp('cat',cat(0,0,1,'#e59a55','#c9702f'),110,150,55,76); sp('mouse',mouse(0,0),110,146,55,74); sp('bear',bear(0,0),110,150,55,74)
sp('hare',hare(0,0),100,184,50,112); sp('owl',owl(0,0),110,140,55,72); sp('fox',fox(0,0),120,180,60,108); sp('goat',goat(0,0),130,200,65,114); sp('goose',goose(0,0),130,140,60,68); sp('hog',hedgehog(0,0),150,100,72,68)
pie=P('M-27 8C-30 -14 30 -14 27 8C14 14 -14 14 -27 8Z','#d98a35')+P('M-24 3C-22 -10 22 -10 24 3C12 -5 -12 -5 -24 3Z','#f4bd62')+S('M-18 -3l6 5l6 -6l6 6l6 -6l6 5','#b8651b',1.8)
sp('pie',pie,64,40,32,20)
sp('mit',mitten('#c9303a','#fff6e4'),60,60,27,34); sp('star',star(0,0,26,'#c9303a')+star(0,0,19,'#ffcb57')+star(0,0,10,'#fff0b8'),60,60,30,30)
sp('tree',firs(0,0,.3),60,66,30,64); sp('flower',flower(0,0,26,BLU,9),60,60,30,30); sp('flowr',flower(0,0,26,RED,9),60,60,30,30)
sp('gift',Q(-22,-14,44,36,'#1f7a5c',5)+Q(-26,-22,52,14,'#2c9a76',4)+Q(-5,-22,10,44,'#ffcb57')+S('M0 -22q-16 -14 -12 -3q3 4 12 3q16 -14 12 -3q-3 4 -12 3','#ffcb57',4),60,60,30,34)
sp('note',E(-10,16,11,8,'#7a4fc0',-20)+S('M0 14V-20q16 5 16 20','#7a4fc0',5),60,60,28,32)
json.dump(S_,open('sprites.json','w'),ensure_ascii=False); print({k:len(v) for k,v in S_.items()})
reset(3);w,h=390,844;A.quiet=lambda x,y,W:False
s=sky(w,h,700)+ridge(w,560,40,4,h,'#2b3f7e')+ridge(w,640,26,9,h,'#24356f')+firs(14,760,.7)+firs(376,766,.8)+drift(w,752,6,4,h,'#8fa9d8',3)+drift(w,784,5,6,h,'#cfdcf2',3)
out('g_bg',s,w,h,q=60,sc=1.5)
