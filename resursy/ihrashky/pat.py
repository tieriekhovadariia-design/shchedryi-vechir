# візерунки розпису (планарна проєкція спереду): біле = колір b
import cairocffi as C, math
def surf(n,f):
    s=C.ImageSurface(C.FORMAT_ARGB32,1024,1024);c=C.Context(s);c.set_source_rgb(0,0,0);c.paint();c.translate(512,512);c.scale(512,512);c.set_source_rgb(1,1,1);c.set_line_cap(1);c.set_line_join(1);f(c);s.write_to_png(f'{n}.png')
def petal(c,a,r0,r1,w):
    c.save();c.rotate(a);c.move_to(0,-r0);c.curve_to(w,-r0-(r1-r0)*.35,w*.9,-r1,0,-r1);c.curve_to(-w*.9,-r1,-w,-r0-(r1-r0)*.35,0,-r0);c.fill();c.restore()
def flower(c):
    for i in range(8):petal(c,i*math.pi/4,.13,.42,.11)
    c.arc(0,0,.085,0,7);c.fill()
    for i in range(8):
        a=i*math.pi/4+math.pi/8;c.save();c.rotate(a);petal(c,0,.4,.66,.05);petal(c,.16,.42,.58,.03);petal(c,-.16,.42,.58,.03);c.arc(0,-.73,.03,0,7);c.fill();c.restore()
def band(c):
    for y in(-.36,.36):c.rectangle(-1.2,y-.022,2.4,.044);c.fill()
    for i in range(-5,6):
        x=i*.29
        c.move_to(x,-.25);c.line_to(x+.13,0);c.line_to(x,.25);c.line_to(x-.13,0);c.close_path();c.fill()
        c.set_source_rgb(0,0,0);c.move_to(x,-.11);c.line_to(x+.058,0);c.line_to(x,.11);c.line_to(x-.058,0);c.close_path();c.fill();c.set_source_rgb(1,1,1)
        for y in(-.23,.23):c.arc(x+.145,y,.03,0,7);c.fill()
    for i in range(-9,10):
        for y in(-.47,.47):c.arc(i*.13,y,.022,0,7);c.fill()
def heart(c):
    c.translate(0,-.03)
    for i in range(6):petal(c,i*math.pi/3,.08,.27,.085)
    c.arc(0,0,.055,0,7);c.fill()
    for s in(-1,1):
        for k,(x,y,a) in enumerate([(.42,-.14,.9),(.36,.14,1.7),(.2,.38,2.4)]):
            c.save();c.translate(s*x,y);c.rotate(s*a);petal(c,0,-.02,.16,.05);c.restore()
def zig(c):
    c.set_line_width(.04)
    for y in(-.05,.32):
        for i in range(-12,13):c.line_to(i*.1,y+(.05 if i%2 else -.05))
        c.stroke()
    for i in range(-6,7):
        x=i*.2;c.move_to(x,.07);c.line_to(x+.06,.135);c.line_to(x,.2);c.line_to(x-.06,.135);c.close_path();c.fill()
for n,f in dict(flower=flower,band=band,heart=heart,zig=zig).items():surf(n,f)
