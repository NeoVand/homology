# facade.py : one bay of the house with a million rooms (after art/house1.png): an arched door, a number plate, pilasters, the gallery with its railing. near: everything; far: the same with few triangles
import sys; sys.path.insert(0,'.'); from lib import *
K=Kit(); rng=np.random.default_rng(3); W,H=1.6,1.95; DW,DH=.62,.86; pi=np.pi; arch=lambda r,n:[(r*np.cos(t),DH+r*np.sin(t)) for t in np.linspace(0,pi,n)]
def bay(pre,M,n,bv,full):
    hole=[(DW/2,.0)]+arch(DW/2,n)+[(-DW/2,.0)]; flat(K,pre+'lime',M,[(-W/2,0),(-DW/2,0)]+[(-a,b) for a,b in arch(DW/2,n)]+[(DW/2,0),(W/2,0),(W/2,H),(-W/2,H)],.09 if full else .5,1.,.5,0)
    row=lambda x,y: y if y<=DH+1e-6 else DH+.837*DW/2*min(np.arctan2(y-DH,x),pi-np.arctan2(y-DH,x))      # whole stones through the thickness, their rows run on around the arch up to a keystone
    P=[(DW/2,0)]+arch(DW/2,n)+[(-DW/2,0)]                       # the soffit
    for a,b in zip(P,P[1:]): e=np.array([b[0]-a[0],b[1]-a[1]]); nr=np.array([-e[1],e[0]])/np.linalg.norm(e); V=[(a[0],a[1],0),(b[0],b[1],0),(b[0],b[1],-.16),(a[0],a[1],-.16)]; c=np.cross(np.subtract(V[1],V[0]),np.subtract(V[2],V[0])); K.add(pre+'lime',V,[(*nr,0)]*4,[(0,1,2),(0,2,3)] if c[:2]@nr>0 else [(0,2,1),(0,3,2)],[(.02-v[2],row(v[0],v[1])) for v in V],.5,0,M)
    K.extrude(pre+'door',M@T(0,0,-.16),[(DW/2,0)]+arch(DW/2,n)+[(-DW/2,0)],-.03,0,0,.5,0,1.)
    if full:
        for s in (-1,1):
            for (y0,y1) in ((.07,.40),(.47,.80)): K.box(pre+'door',M,(.20,y1-y0,.022),.008,.8,0,1,(s*.145,y0,-.150))
        K.box(pre+'door',M,(.014,DH+.29,.018),0,.1,0,1,(0,0,-.152)); K.sphere(pre+'brass',M@T(.055,.46,-.125),.020,12); K.sphere(pre+'brass',M@T(-.055,.46,-.125),.020,12)
    for k in range(13 if full else 7):                          # the stones of the arch
        m=13 if full else 7; t0,t1=pi*k/m+.012,pi*(k+1)/m-.012; r0,r1=DW/2+.006,DW/2+(.150 if k==m//2 else .115); K.extrude(pre+'lime2',M,[(r0*np.cos(t0),DH+r0*np.sin(t0)),(r1*np.cos(t0),DH+r1*np.sin(t0)),(r1*np.cos(t1),DH+r1*np.sin(t1)),(r0*np.cos(t1),DH+r0*np.sin(t1))],0,.045 if k!=m//2 else .065,bv,.3+.5*rng.random())
    for s in (-1,1): K.box(pre+'lime2',M,(.115,DH-.02,.04),bv,.6,0,1,(s*(DW/2+.063),0,.02)); K.box(pre+'lime2',M,(.150,.045,.06),bv,.8,0,1,(s*(DW/2+.063),DH-.03,.03))
    [K.box(pre+'lime2',M,(.17,.238,.07),bv,.25+.6*rng.random(),0,1,(-W/2,.07+k*.2425,.040)) for k in range(7)]; K.box(pre+'lime2',M,(.22,.08,.10),bv,.8,0,1,(-W/2,H-.28,.05)); K.box(pre+'lime2',M,(.21,.07,.09),bv,.8,0,1,(-W/2,0,.045))
    K.box(pre+'lime2',M,(W+.002,.055,.10),bv,.6,0,1,(0,H-.19,.05)); K.box(pre+'lime2',M,(W+.002,.055,.16),bv,.8,0,1,(0,H-.135,.08))
    K.box(pre+'lime2',M,(W+.002,.08,.66),bv,.7,0,1,(0,-.08,.33))                                   # the floor of the gallery, on brackets
    if full:                                                        # the bracket: a plate, under it a console in an S, rolled in at its foot
        B=M@T(-W/2-.05,-.08,0,ry=pi/2); K.box(pre+'lime2',M,(.15,.030,.50),.005,.8,0,1,(-W/2,-.110,.25))
        bz=lambda a,b,c,d,n:[tuple((1-t)**3*np.array(a)+3*(1-t)**2*t*np.array(b)+3*(1-t)*t*t*np.array(c)+t**3*np.array(d)) for t in np.linspace(0,1,n)]
        foot=[(-.070+.036*np.cos(t),-.325+.036*np.sin(t)) for t in np.linspace(-.5*pi,-1.28*pi,14)]
        C=[(0,-.030),(0,-.361)]+foot+bz(foot[-1],(-.085,-.235),(-.20,-.185),(-.315,-.155),14)[1:]+bz((-.315,-.155),(-.405,-.130),(-.455,-.095),(-.452,-.030),12)[1:]; K.extrude(pre+'lime2',B,C,0,.10,.006,.6,0,1.,tuple(range(3,len(C)-1)))
    else: K.box(pre+'lime2',M,(.10,.2,.3),0,.5,0,1,(-W/2,-.28,.15))
    ry=.40; z=.60; K.tube(pre+'brass',[(-W/2,ry,z),(W/2,ry,z)],.020,10 if full else 5,.5,0,M,False); K.tube(pre+'brass',[(-W/2,.05,z),(W/2,.05,z)],.011,8 if full else 4,.5,0,M,False)
    for k in range(10): K.tube(pre+'brass',[(-W/2+W*(k+.5)/10,.05,z),(-W/2+W*(k+.5)/10,ry,z)],.0085,8 if full else 3,.5,0,M,False)
    K.box(pre+'brass',M,(.05,.46,.05),.004 if full else 0,.5,0,1,(-W/2,0,z)); K.sphere(pre+'brass',M@T(-W/2,.50,z),.040,16 if full else 6)
    K.box(pre+'plateb',M,(.34,.125,.018),.005 if full else 0,.5,0,1,(0,DH+DW/2+.155,.009))
bay('near|',T(0,0,0),25,.005,True); bay('far|',T(40,0,0),7,0,False)
for dx in (-1,1):
    for dy in (-1,0,1): pass
K.save('facade',rays=256,grid=.012,dist=.9,fine=('near|lime',),meta=dict(w=W,h=H,dw=DW,dh=DH,off=40,plate=[0,DH+DW/2+.155+.0625,.0195]))
