# rooms.py : a row of rooms with doors, open in front like a doll's house (after art/rooms1.png). Room k reaches from x = k*W to k*W + W; the wall with the door stands at its right end
import sys; sys.path.insert(0,'.'); from lib import *
K=Kit(); rng=np.random.default_rng(5); N=7; W,H,D,TH=2.1,1.22,1.25,.17; DW,DH=.50,.56; X0=-.0
def blocks(part,M,w,h,d,wid,lw=.30,lh=.153):                # ashlar: the wall behind is flat, its stones are drawn by the shader (uv in units)
    pass
arch=[(DW/2*np.cos(t),DH+DW/2*np.sin(t)) for t in np.linspace(0,np.pi,25)]
def wall(x,wid,door=True):                                   # a dividing wall: two faces with the opening, the soffit, the front edge
    for s,wi in ((1,wid+1),(-1,wid)):
        M=T(x+s*TH/2,0,0,ry=s*np.pi/2); out=[(-D/2*1,0),(D/2,0),(D/2,H),(-D/2,H)]
        if door: o=[(-D/2,0),(-DW/2,0)]+[(-a,b) for a,b in arch]+[(DW/2,0),(D/2,0),(D/2,H),(-D/2,H)]; flat(K,'lime',M,o,.045,1.,.5,np.clip(wi,0,N-1))
        else: flat(K,'lime',M,out,.045,1.,.5,np.clip(wi,0,N-1))
    if door:
        P=[(DW/2,0)]+arch+[(-DW/2,0)]; n=6
        for a,b in zip(P,P[1:]):
            for k in range(n):
                x0,x1=-TH/2+TH*k/n,-TH/2+TH*(k+1)/n; nn=(0,-(b[0]-a[0])*-1*-1,0); e=np.array([b[0]-a[0],b[1]-a[1]]); nr=np.array([-e[1],e[0]])/np.linalg.norm(e); V=[(x+x0,a[1],-a[0]),(x+x1,a[1],-a[0]),(x+x1,b[1],-b[0]),(x+x0,b[1],-b[0])]; K.add('lime',V,[(0,nr[1],-nr[0])]*4,_face(V,(0,nr[1],-nr[0])),[(v[2],v[1]) for v in V],.5,wid)
        for s in (-1,1):                                     # the frame of brass around the opening
            K.tube('brass',[(x+s*(TH/2+.004),b,-a) for a,b in [(DW/2+.016,0)]+[((DW/2+.016)*np.cos(t),DH+(DW/2+.016)*np.sin(t)) for t in np.linspace(0,np.pi,49)]+[(-DW/2-.016,0)]],.0125,10,.5,wid); K.tube('brass',[(x+s*(TH/2+.002),b,-a) for a,b in [(DW/2+.036,0)]+[((DW/2+.036)*np.cos(t),DH+(DW/2+.036)*np.sin(t)) for t in np.linspace(0,np.pi,49)]+[(-DW/2-.036,0)]],.0055,8,.5,wid)
    flat(K,'lime',T(x,0,D/2+.0),[(-TH/2,0),(TH/2,0),(TH/2,H),(-TH/2,H)],.045,1.,.5,wid)
def _face(V,n): V=np.array(V); c=np.cross(V[1]-V[0],V[2]-V[0]); return [(0,1,2),(0,2,3)] if c@np.array(n)>0 else [(0,2,1),(0,3,2)]
for k in range(N):
    a,b=k*W+TH/2,(k+1)*W-TH/2; cx=(a+b)/2; w=.17; y0,y1=.42,.80; win=[]
    for s in (-1,1): win.append([(cx+s*.48-w,y0),(cx+s*.48+w,y0)]+[(cx+s*.48+w*np.cos(t),y1+w*np.sin(t)) for t in np.linspace(0,np.pi,19)])
    flat(K,'lime',T(0,0,-D/2),[(a,0),(b,0),(b,H),(a,H)],.045,1.,.5,k,win)                  # back wall with two windows
    for q in win:
        q=np.array(q)
        for p0,p1 in zip(q,np.roll(q,-1,0)): e=p1-p0; n=np.array([-e[1],e[0]])/max(1e-9,np.linalg.norm(e)); V=[(p0[0],p0[1],-D/2),(p1[0],p1[1],-D/2),(p1[0],p1[1],-D/2-.10),(p0[0],p0[1],-D/2-.10)]; K.add('lime',V,[(n[0],n[1],0)]*4,_face(V,(n[0],n[1],0)),[(v[0],v[1]) for v in V],.5,k)
        c=q.mean(0); K.add('glass',[(c[0],c[1],-D/2-.095)]+[(p[0],p[1],-D/2-.095) for p in q],[(0,0,1)]*(len(q)+1),[(0,1+i,1+(i+1)%len(q)) for i in range(len(q))],[((p[0]-c[0])/.34+.5,(p[1]-y0)/.55) for p in [c,*q]],.5,k); K.box('lime2',T(0,0,0),(.42,.022,.07),.004,.8,k,1,(c[0],y0-.022,-D/2+.02))
        for y in (.55,.68,.80): K.box('iron',T(0,0,0),(.34,.006,.006),0,.5,k,1,(c[0],y,-D/2-.085))
        K.box('iron',T(0,0,0),(.006,.55,.006),0,.5,k,1,(c[0],y0,-D/2-.085))
    flat(K,'floor',T(0,0,0,rx=-np.pi/2),[(a-TH/2,-D/2),(b+TH/2,-D/2),(b+TH/2,D/2),(a-TH/2,D/2)],.05,1.,.5,k)
    flat(K,'ceil',T(0,H,0,rx=np.pi/2),[(a,-D/2),(b,-D/2),(b,D/2),(a,D/2)],.07,1.,.5,k); K.box('wood',T(0,0,0),(b-a,.05,.05),.005,.5,k,1,(cx,H-.05,-D/2+.025)); [K.box('wood',T(0,0,0),(.05,.05,D),.005,.5,k,1,(cx+s*.48,H-.05,0)) for s in (-1,0,1)]
    K.box('lime2',T(0,0,0),(b-a,.05,.018),.003,.7,k,1,(cx,0,-D/2+.009))
    M=T(cx-.0,0,-D/2+.16); K.lathe('brass',M,[(.0,0),(.070,0),(.070,.010),(.045,.018),(.016,.030),(.010,.05),(.0085,.34),(.016,.35),(.0085,.36),(.0085,.56),(.022,.575),(.040,.58),(.040,.588)],20,.5,k); K.box('pane',M,(.058,.095,.058),0,2.,k,1,(0,.59,0)); [K.box('brass',M,(.006,.100,.006),0,.5,k,1,(sx*.030,.588,sz*.030)) for sx in (-1,1) for sz in (-1,1)]; K.lathe('brass',M@T(0,.685,0),[(.046,0),(.048,.006),(.020,.034),(.014,.038),(.006,.052),(.0001,.060)],16,.5,k)
    wall((k+1)*W,k)
wall(0,-1+0,False if False else True)
L=N*W
for part,y,h,d,z in (('walnut',-.16,.16,D+.16,0),('walnut',H,.09,D+.12,0)): K.box(part,T(0,0,0),(L+.34,h,d),.012,.5,0,1,(L/2,y,z))
K.box('brass',T(0,0,0),(L+.30,.010,.012),.002,.5,0,1,(L/2,-.045,D/2+.078)); K.box('brass',T(0,0,0),(L+.30,.010,.012),.002,.5,0,1,(L/2,H+.03,D/2+.058))
K.save('rooms',lit=['pane'],power=1.5,bounces=2,lamps=[((k+.5)*W,.637,-D/2+.16,.16,.035) for k in range(N)],reach=3.2,rays=256,grid=.02,dist=.5,fine=('lime','floor','ceil'),soft=3,meta=dict(W=W,H=H,D=D,N=N,TH=TH))
