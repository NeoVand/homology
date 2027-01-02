# machine.py : Euclid's machine, after art/machine1.png: a walnut tray with rails of brass, a rack for the number tiles, a funnel, a glass drum with wheels and a crank, a table of slate for the stones.
# Units: the tray is 10 long. Groups that move: base | drum (turns about its axis, y = DY, z = 0) | crank (turns about the vertical at CX) | gear2
import sys; sys.path.insert(0,'.'); from lib import *
K=Kit(); rng=np.random.default_rng(2); pi=np.pi
def B(p,x,y,z,w,h,d,b=.02,v=.5,**k): K.box('base|'+p,T(),(w,h,d),b,v,0,k.get('uvs',.35),(x,y,z))
# tray: outline with round corners
B('walnut',0,0,0,10,.42,3.6,.05); B('walnut',0,.42,1.72,10,.10,.16,.03); B('walnut',0,.42,-1.72,10,.10,.16,.03); [B('walnut',s*4.92,.42,0,.16,.10,3.3,.03) for s in (-1,1)]; B('slate',2.72,.42,0,4.15,.05,3.24,.015); B('brassb',2.72,.418,0,4.25,.035,3.32,.01)
for x in (-4.3,4.3):
    for z in (-1.35,1.35): K.lathe('base|brass',T(x,-.34,z),[(.0,0),(.25,0),(.27,.03),(.24,.07),(.13,.11),(.11,.16),(.17,.20),(.20,.24),(.20,.34)],32)
P=[(-4.86,-1.66),(-.1,-1.66),(4.86,-1.66),(4.86,1.66),(-.1,1.66),(-4.86,1.66)]
for i,(x,z) in enumerate(P):                                # posts and rails
    K.lathe('base|brass',T(x,.52,z),[(.105,0),(.105,.05),(.07,.07),(.07,.30),(.09,.32),(.09,.44),(.06,.46),(.085,.50),(.085,.54),(.03,.59),(.001,.60)],28)
    x2,z2=P[(i+1)%6]; K.tube('base|brass',[(x,.90,z),(x2,.90,z2)],.038,14)
# the rack for the tiles: two walnut cheeks, a brass floor, a stop
for s in (-1,1): K.extrude('base|walnut',T(-3.75+s*.47,.52,0),[(-.0,0),(.001,0)],0,1) if False else K.box('base|walnut',T(),(.10,.62,2.55),.02,.5,0,.35,(-3.75+s*.47,.44,.06))
B('brassb',-3.75,.44,.06,.84,.06,2.5,.008); B('brass',-3.75,.44,1.33,.84,.46,.05,.01); [B('brass',-3.75+s*.42,1.04,.06,.12,.03,2.55,.008) for s in (-1,1)]
# funnel over the rear end of the rack, on two columns
fy=1.32; K.lathe('base|brass',T(-3.75,fy,-.92),[(.20,0),(.20,.36),(.235,.37),(.235,.43),(.205,.44),(.26,.55),(.98,1.42),(1.015,1.43),(1.03,1.46),(1.015,1.49),(.985,1.48),(.95,1.44),(.225,.56),(.17,.44),(.17,0)],72,.5,0,.5)
for s in (-1,1): K.lathe('base|brass',T(-3.75+s*.66,.44,-.92),[(.16,0),(.16,.05),(.085,.08),(.075,.1),(.075,.98),(.12,1.0),(.12,1.10),(.06,1.12),(.06,1.62),(.09,1.64),(.06,1.70),(.001,1.71)],24); K.tube('base|brass',[(-3.75+s*.66,1.50,-.92),(-3.75+s*.20,1.50,-.92)],.045,12)
# drum: two rings of brass, glass, an axle with ten wheels
DX0,DX1,DY,DR=-2.52,.02,1.62,.92
for x in (DX0,DX1):
    M=T(x,DY,0,rz=-pi/2); K.lathe('base|brass',M@T(0,-.09,0),[(DR-.02,0),(DR+.10,0),(DR+.125,.02),(DR+.125,.16),(DR+.10,.18),(DR-.02,.18),(DR-.04,.16),(DR-.04,.02),(DR-.02,0)],96,.5,0,.5)
    for a in np.linspace(0,2*pi,9)[:-1]+.2: K.sphere('base|brass',T(x,DY+(DR+.125)*np.cos(a),(DR+.125)*np.sin(a)),.035,12)
    for z in (-.62,.62): B('brass',x,.42,z,.20,.50,.26,.02); K.sphere('base|brass',T(x+.105,.62,z),.045,12)
K.lathe('base|glass',T(DX0+.09,DY,0,rz=-pi/2),[(DR,0),(DR,DX1-DX0-.18)],128)
for a in np.linspace(0,2*pi,5)[:-1]+pi/4: K.tube('base|brass',[(DX0,DY+(DR+.03)*np.cos(a),(DR+.03)*np.sin(a)),(DX1,DY+(DR+.03)*np.cos(a),(DR+.03)*np.sin(a))],.026,10)
K.lathe('drum|brass',T(DX0-.62,DY,0,rz=-pi/2),[(.001,0),(.06,0),(.06,DX1-DX0+.78),(.09,DX1-DX0+.79),(.09,DX1-DX0+.90),(.001,DX1-DX0+.92)],20)
def cog(part,x,r,n,w,y=0.,z=0.,spokes=5,teeth=.07):         # a wheel with teeth, seen along the axle
    pts=[]
    for i in range(n):
        for da,rr in ((-.28,r),(-.18,r+teeth),(.18,r+teeth),(.28,r)): a=(i+da)/n*2*pi; pts.append((rr*np.cos(a),rr*np.sin(a)))
    M=T(x-w/2,y,z,ry=pi/2); K.lathe(part,T(x-w/2,y,z,rz=-pi/2),[(r-.13,0),(r-.01,0),(r-.01,w),(r-.13,w),(r-.13,0)],64,.5,0,.5); K.lathe(part,T(x-w/2-.02,y,z,rz=-pi/2),[(.06,0),(.16,0),(.16,w+.04),(.06,w+.04)],24)
    for i in range(n): a=i/n*2*pi; K.box(part,T(x,y+(r+teeth*.3)*np.cos(a),z+(r+teeth*.3)*np.sin(a),rx=a),(w,teeth*1.3,2*pi*r/n*.52),.006,.5,0,1,(0,-teeth*.4,0))
    for i in range(spokes): a=i/spokes*2*pi; K.box(part,T(x,y+r*.45*np.cos(a),z+r*.45*np.sin(a),rx=a),(w*.62,r*.78,.075),.01,.5,0,1,(0,-r*.39,0))
for i in range(8): cog('drum|brass',DX0+.28+i*.285,.60,[10,12,14,16,18,20,24,28][i],.05,DY,0,5,.08)
cog('drum|brass',DX0-.24,.74,48,.10,DY,0,6,.06)                                       # the big wheel outside
GZ=.0; gy=DY-.74-.34; cog('gear2|brass',DX0-.24,.24,16,.10,gy,0,4,.06); K.lathe('gear2|brass',T(DX0-.62,gy,0,rz=-pi/2),[(.001,0),(.05,0),(.05,.62),(.001,.62)],16)
for x in (DX0-.50,): B('brass',x,.42,0,.14,DY-.42+.18,.30,.02); K.lathe('base|brass',T(x-.08,DY,0,rz=-pi/2),[(.0,0),(.13,0),(.15,.02),(.15,.14),(.13,.16),(0,.16)],28)
# crank on top
CX=(DX0+DX1)/2+.0; cy=DY+DR; K.lathe('base|brass',T(CX,cy-.02,0),[(.34,0),(.34,.04),(.27,.07),(.27,.12),(.17,.14),(.15,.30),(.001,.30)],48); K.lathe('crank|brass',T(CX,cy+.26,0),[(.11,0),(.16,.02),(.16,.16),(.11,.18),(.09,.20),(.09,.25),(.04,.29),(.001,.295)],36)
K.tube('crank|brass',[(CX,cy+.36,0),(CX+.55,cy+.36,0),(CX+.78,cy+.38,0),(CX+.88,cy+.48,0),(CX+.90,cy+.62,0),(CX+.90,cy+.74,0)],[.055,.05,.05,.05,.05,.05],14); K.lathe('crank|brass',T(CX+.90,cy+.72,0),[(.075,0),(.09,.02),(.09,.07),(.06,.09)],24); K.lathe('crank|wood',T(CX+.90,cy+.80,0),[(.055,0),(.07,.02),(.085,.10),(.125,.26),(.13,.36),(.105,.46),(.085,.50),(.001,.505)],28); K.sphere('crank|brass',T(CX+.90,cy+1.31,0),.045,14)
# a small gate between drum and table: the stones come out here
B('brass',.44,.44,0,.06,.50,1.0,.012); 
K.save('machine',rays=256,grid=.03,dist=1.1,fine=(),meta=dict(DX0=DX0,DX1=DX1,DY=DY,DR=DR,CX=CX,gy=gy,table=[.66,4.78,-1.6,1.6],top=.47,rack=[-3.75,.50,.06]))
