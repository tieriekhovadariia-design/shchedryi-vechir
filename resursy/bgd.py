import a as A
from a2 import *
reset(5);w,h=1600,900;A.quiet=lambda x,y,W:False
s=sky(w,h,740)+ridge(w,560,60,4,h,'#2b3f7e')+ridge(w,650,40,9,h,'#24356f')
for x,z in((60,1.1),(170,.8),(330,.95),(1270,.95),(1430,.8),(1545,1.15)): s+=firs(x,800,z)
s+=drift(w,790,10,4,h,'#8fa9d8',7)+drift(w,832,8,6,h,'#cfdcf2',7)
out('g_bgd',s,w,h,q=62,sc=1.2)
