# city.py age : Königsberg as a model, after the plan of 1652 (Merian): age = 1735 | 1930 | now. One unit is about 100 m; the houses are a little larger than life, as in a model.
import sys; sys.path.insert(0,'.'); from lib import *
AGE=sys.argv[1] if len(sys.argv)>1 else '1735'; DRY='dry' in sys.argv; NOW=AGE=='now'; rng=np.random.default_rng(11); K=Kit(); WATER=-.15
def smooth(P,r=.28,n=7,closed=True):                       # corners of an outline rounded
    P=[np.array(p,float) for p in P]; O=[]
    for i,p in enumerate(P):
        a,b=P[i-1]-p,P[(i+1)%len(P)]-p; la,lb=np.linalg.norm(a),np.linalg.norm(b); q=min(r,la*.45,lb*.45); A,B=p+a/la*q,p+b/lb*q
        if max(abs(p[0])-6.4,abs(p[1]-.3)-4.6)>0: O.append(p); continue
        for t in np.linspace(0,1,n): O.append((1-t)**2*A+2*t*(1-t)*p+t*t*B)
    return np.array(O)
X0,X1,Z0,Z1=-6.6,6.6,-4.5,5.1                                # the board
LAND=dict(
 K=smooth([(-2.80,-1.05),(1.20,-1.05),(1.20,1.05),(-3.60,1.05)],.22),
 L=smooth([(1.95,-1.05),(X1,-1.05),(X1,2.60),(4.1,2.85),(2.7,2.72),(1.85,2.15),(1.72,1.45),(1.95,.80)],.5),
 N=smooth([(X0,.92),(X0,Z0),(X1,Z0),(X1,-1.75),(-3.35,-1.75),(-4.45,.92)],.35),
 S=smooth([(X0,1.75),(.55,1.75),(.98,2.45),(1.25,3.05),(2.25,3.62),(4.2,3.66),(X1,3.42),(X1,Z1),(X0,Z1)],.6))
def area(p): x,y=p.T; return .5*np.sum(x*np.roll(y,-1)-np.roll(x,-1)*y)
LAND={k:(p if area(p)>0 else p[::-1]) for k,p in LAND.items()}
def inside(P,q):                                            # points q in polygon P
    x,y=q[:,0],q[:,1]; c=np.zeros(len(q),bool); a,b=P,np.roll(P,-1,0)
    for (x0,y0),(x1,y1) in zip(a,b): c^=((y0>y)!=(y1>y))&(x<(x1-x0)*(y-y0)/(y1-y0+1e-12)+x0)
    return c
def dist(P,q):                                              # distance to its border
    a,b=P,np.roll(P,-1,0); d=np.full(len(q),1e9)
    for p0,p1 in zip(a,b): e=p1-p0; t=np.clip(((q-p0)@e)/(e@e+1e-12),0,1); d=np.minimum(d,np.linalg.norm(q-p0-t[:,None]*e,axis=1))
    return d
# ── bridges: name, from, to, ends on the quay ──
BR=[('Kraemer','N','K',(-2.08,-1.75),(-2.08,-1.05)),('Schmiede','N','K',(-.35,-1.75),(-.35,-1.05)),('Gruene','S','K',(-2.35,1.75),(-2.35,1.05)),('Koettel','S','K',(-.80,1.75),(-.80,1.05)),('Honig','K','L',(1.20,.0),(1.95,.0)),('Holz','N','L',(2.45,-1.75),(2.45,-1.05)),('Hohe','S','L',(2.72,3.64),(3.02,2.76))]
if NOW: BR=[b for b in BR if b[0] in ('Honig','Holz','Hohe')]
RISE=.085; BW=.19
def bridge(i,b):
    A,B=np.array(b[3],float),np.array(b[4],float); d=B-A; L=np.linalg.norm(d); d/=L; A=A-d*.05; B=B+d*.05; L+=.10; s=np.array([-d[1],d[0]]); M=np.eye(4); M[:3,0]=(d[0],0,d[1]); M[:3,1]=(0,1,0); M[:3,2]=(s[0],0,s[1]); M[:3,3]=(A[0],0,A[1]); rise=RISE*L/.8; f=lambda x:.012+rise*(1-(2*x/L-1)**2); n=26; X=np.linspace(0,L,n+1); w=BW/2
    for a,c in zip(X,X[1:]):                                 # deck: planks
        m=(a+c)/2; an=np.arctan2(f(c)-f(a),c-a); K.box('plank',M@T(m,f(m)-.010,0,rz=an),((c-a)*.90,.010,BW-.012),.0012,rng.random(),i,8)
    arc=lambda x:-.115+(f(L/2)-.030+.115)*np.sqrt(np.clip(1-((x-L/2)/(L/2-.055))**2,0,1)); XX=np.linspace(.055,L-.055,33)
    for z in (-1,1):                                         # the side plates with the arch, its rim, the handrail, posts and balusters
        out=[(x,arc(x)) for x in XX]+[(x,f(x)-.006) for x in XX[::-1]]; K.extrude('brass',M@T(0,0,z*(w-.006)-.004),out,0,.008,.0012,.5,i,6)
        K.tube('brass',[(x,arc(x)+.002,z*(w-.001)) for x in XX],.0058,7,.5,i,M); K.tube('brass',[(x,f(x)-.004,z*(w-.001)) for x in np.linspace(0,L,25)],.0044,7,.5,i,M)
        K.tube('brass',[(x,f(x)+.070,z*(w-.008)) for x in np.linspace(0,L,25)],.0040,7,.5,i,M); K.tube('brass',[(x,f(x)+.016,z*(w-.008)) for x in np.linspace(0,L,25)],.0022,6,.5,i,M)
        for k in range(5):
            x=.012+(L-.024)*k/4; K.box('brass',M@T(x,f(x)-.008,z*(w-.008)),(.015,.086,.015),.0016,.5,i); K.sphere('brass',M@T(x,f(x)+.088,z*(w-.008)),.0115,14,.5,i); K.lathe('brass',M@T(x,f(x)+.077,z*(w-.008)),[(.0085,0),(.0105,.0016),(.0085,.0034),(.005,.005)],12,.5,i)
            if k<4:
                for q in range(1,9): xx=x+(L-.024)/4*q/9; K.tube('brass',[(xx,f(xx)+.016,z*(w-.008)),(xx,f(xx)+.070,z*(w-.008))],.0015,5,.5,i,M,False)
    for x,g in ((.022,-1),(L-.022,1)):                        # piers of light stone
        for c in range(4): K.box('trim',M@T(x,-.19+c*.046,0),(.085,.0445,BW+.03),.003,rng.random(),i,5)
    return dict(name=b[0],a=b[1],b=b[2],A=A.tolist(),B=B.tolist(),L=float(L),rise=float(rise))
BJ=[bridge(i,b) for i,b in enumerate(BR)]
# ── houses ──
ROWS=[]                                                     # taken ground: middle, half sizes, angle
def free(c,h,a,m=.004):
    for (c2,h2,a2) in ROWS:
        if (c[0]-c2[0])**2+(c[1]-c2[1])**2>(h[0]+h[1]+h2[0]+h2[1])**2: continue
        ok=False
        for an in (a,a2):
            for e in ((np.cos(an),-np.sin(an)),(np.sin(an),np.cos(an))):
                r=lambda hh,aa:hh[0]*abs(e[0]*np.cos(aa)-e[1]*np.sin(aa))+hh[1]*abs(e[0]*np.sin(aa)+e[1]*np.cos(aa))
                if abs((c[0]-c2[0])*e[0]+(c[1]-c2[1])*e[1])>=r(h,a)+r(h2,a2)+m: ok=True; break
            if ok: break
        if not ok: return False
    return True
def corners(c,h,a): ca,sa=np.cos(a),np.sin(a); return np.array([(c[0]+x*h[0]*ca+z*h[1]*sa,c[1]-x*h[0]*sa+z*h[1]*ca) for x in (-1,1) for z in (-1,1)])
WIN=0; LOD=0
HERO=[(1.2,0,1.0),(-2.2,1.05,.55)]                     # near these places every window has its real frame
def window(M,x,y,w,h,z,kind='trim',on=None,arch=False):       # a pane, its stone frame, a sill. The glazing bars are drawn by the shader
    global WIN; WIN+=1; on=rng.random() if on is None else on; f=.0042
    if LOD:                                                  # far away: the shader draws the frame (number + 100000)
        K.quad('pane',[(x-w/2-f,y-f,z+.0014),(x+w/2+f,y-f,z+.0014),(x+w/2+f,y+h+f,z+.0014),(x-w/2-f,y+h+f,z+.0014)],None,on,WIN+(100000 if not arch else 200000)+(300000 if kind=='wood' else 0),M); K.box(kind,M,(w+2*f+.005,f,.0092),0,.6,0,1,(x,y-f,z+.0046)); return
    if arch:
        n=8; pts=[(x-w/2,y),(x+w/2,y),(x+w/2,y+h-w/2)]+[(x+w/2*np.cos(t),y+h-w/2+w/2*np.sin(t)) for t in np.linspace(0,np.pi,n+1)[1:]]; c=np.mean(pts,0); V=[(c[0],c[1],z+.0012)]+[(p[0],p[1],z+.0012) for p in pts]; uv=[((q[0]-x)/w+.5,(q[1]-y)/h) for q in V]; K.add('pane',V,[(0,0,1)]*len(V),[(0,k,k%len(pts)+1) for k in range(1,len(pts)+1)],uv,on,WIN,M)
        o=[(x+(w/2+f)*np.cos(t),y+h-w/2+(w/2+f)*np.sin(t)) for t in np.linspace(0,np.pi,n+1)]; i=[(x+w/2*np.cos(t),y+h-w/2+w/2*np.sin(t)) for t in np.linspace(0,np.pi,n+1)]
        for k in range(n): K.extrude(kind,M@T(0,0,z),[i[k],o[k],o[k+1],i[k+1]],0,.0055,0,.6,0)
        for s in (-1,1): K.box(kind,M,(f,h-w/2,.0055),0,.6,0,1,(x+s*(w/2+f/2),y,z+.00275))
    else:
        K.quad('pane',[(x-w/2,y,z+.0012),(x+w/2,y,z+.0012),(x+w/2,y+h,z+.0012),(x-w/2,y+h,z+.0012)],None,on,WIN,M)
        for s in (-1,1): K.box(kind,M,(f,h,.0055),0,.6,0,1,(x+s*(w/2+f/2),y,z+.00275))
        K.box(kind,M,(w+2*f+.003,f*1.3,.0066),0,.6,0,1,(x,y+h,z+.0033))
    K.box(kind,M,(w+2*f+.005,f,.0092),.0008,.6,0,1,(x,y-f,z+.0046))
def roof(M,w,d,h0,rise,part,ov=.014,along=False):             # ridge along z (gable to the street) or along x
    a=w/2+ov if not along else d/2+ov; l=(d if not along else w)+(0.010 if not along else .012); R=M if not along else M@T(ry=np.pi/2); k=rise/(w/2 if not along else d/2); y0=h0-ov*k; top=h0+rise; sl=np.hypot(a,top-y0); th=.0085
    for s in (-1,1):
        nx,ny=s*(top-y0)/sl,a/sl; P=[(s*a,y0,s*l/2),(s*a,y0,-s*l/2),(0,top,-s*l/2),(0,top,s*l/2)]; Q=[(p[0]+nx*th,p[1]+ny*th,p[2]) for p in P]; o=rng.random(2); uv=[(0,0),(l*3.2,0),(l*3.2,sl*3.2),(0,sl*3.2)]; K.quad(part,Q,np.array(uv)+o,rng.random(),0,R,(2,3))
        K.quad('wood',[P[0],P[1],Q[1],Q[0]],None,.3,0,R)
        for q in (1,-1): i,j=(0,3) if q==s else (1,2); e=[P[i],Q[i],Q[j],P[j]]; nn=np.cross(np.subtract(e[1],e[0]),np.subtract(e[2],e[1])); z=np.sign(P[i][2]); K.quad('wood',e if nn[2]*z>0 else e[::-1],None,.3,0,R)
    K.box(part,R,(.010,.006,l),.002,.5,0,3,(0,top+th*a/sl*1.0,0))
def chimney(M,x,z,y,h=.07):
    K.box('brick',M,(.022,h,.028),0,rng.random()*.4,0,3.2,(x,y-h*.45,z)); K.box('trim',M,(.027,.006,.033),0,.4,0,1,(x,y+h*.55,z)); [K.lathe('tile',M@T(x,y+h*.55+.006,z+q*.008),[(.0052,0),(.0044,.012),(.0052,.013),(.0036,.0131)],6,.5) for q in (-1,1)]
def house(cx,cz,a,w,d,h,style=None,along=None,lod=0):
    global LOD; LOD=0 if min(np.hypot(cx-x,cz-z)-q for x,z,q in HERO)<0 else 1; BV=0 if LOD else 1
    M=T(cx,0,cz,ry=a); st=style or rng.choice(['step','step','bell','plain','timber'],p=[.30,.15,.20,.20,.15]); mat='brick' if st in('step','bell') and rng.random()<.8 else 'plaster' if st!='timber' else 'plaster'; tone=rng.random(); u=5.6 if mat=='brick' else 3.2; along=bool(rng.random()<.35) if along is None and st in('plain','timber') else bool(along); rise=(w/2 if not along else d/2)*rng.uniform(1.05,1.35); rp='slate' if rng.random()<.62 else 'tile'; fl=max(2,round(h/.082)); fh=h/fl
    # walls: four sides in strips, gables
    for (ax,bx,nz) in (((-w/2,d/2),(w/2,d/2),0),((w/2,d/2),(w/2,-d/2),1),((w/2,-d/2),(-w/2,-d/2),2),((-w/2,-d/2),(-w/2,d/2),3)):
        l=np.hypot(bx[0]-ax[0],bx[1]-ax[1]); o=rng.random(); K.quad(mat,[(ax[0],0,ax[1]),(bx[0],0,bx[1]),(bx[0],h,bx[1]),(ax[0],h,ax[1])],[(o,0),(o+l*u,0),(o+l*u,h*u),(o,h*u)],tone,0,M,(1,3))
    g=w/2 if not along else d/2; R=M if not along else M@T(ry=np.pi/2); e=(d if not along else w)/2
    for s in (1,-1): K.poly(mat,[(-s*g,h,s*e),(s*g,h,s*e),(0,h+rise,s*e)],(0,0,s),[(0,h*u),(2*g*u,h*u),(g*u,(h+rise)*u)],tone,0,R)
    roof(M,w,d,h,rise,rp,.012,along)
    K.box('trim',M,(w+.008,.012,d+.008),.0015,.3*rng.random(),0,4)                          # plinth
    z=d/2; nw=max(2,round(w/.062)); ww=min(.030,w/nw*.52); xs=(np.arange(nw)-(nw-1)/2)*w/nw*.94; lit=.45+.55*rng.random()
    if st=='timber':                                                                         # beams
        for x in np.r_[-w/2+.004,(xs[:-1]+xs[1:])/2,w/2-.004]: K.box('wood',M,(.0075,h,.005),.0008*BV,rng.random(),0,6,(x,0,z+.0015))
        for k in range(1,fl+1): K.box('wood',M,(w+.002,.0075,.006),.0008*BV,rng.random(),0,6,(0,k*fh-.006,z+.002))
        for k in range(1,fl):
            for s in (-1,1): K.box('wood',M@T(s*(w/2-.014),k*fh+.004,z+.0008,rz=s*.42),(.006,fh*.84,.004),.0006*BV,rng.random(),0,6)
    elif rng.random()<.45 and st in('step','bell'):                                            # corner stones
        for s in (-1,1):
            for k in range(int(h/.019)): K.box('trim',M,(.014 if k%2 else .009,.0165,.006),.0012*BV,rng.random(),0,4,(s*(w/2-(.007 if k%2 else .0045)+.0015),.012+k*.019,z+.0008))
    door=rng.integers(nw)
    for k in range(fl):
        y=k*fh+(.026 if k else .016); wh=min(.046,fh*.58) if k else fh*.66
        for i,x in enumerate(xs):
            if k==0 and i==door:
                K.quad('wood',[(x-.0135,.004,z+.0016),(x+.0135,.004,z+.0016),(x+.0135,.050,z+.0016),(x-.0135,.050,z+.0016)],[(0,0),(.1,0),(.1,.3),(0,.3)],.15+.3*rng.random(),0,M); K.box('trim',M,(.041,.006,.010),.001,.6,0,1,(x,.055,z+.004)); [K.box('trim',M,(.005,.052,.007),.0008*BV,.6,0,1,(x+s*.0165,.003,z+.003)) for s in (-1,1)]; K.box('trim',M,(.040,.006,.020),.0012,.5,0,1,(x,0,z+.010))
            else: window(M,x,y,ww,wh,z,'trim' if st!='timber' else 'wood',lit*rng.random()**.5,arch=(k==0 and st in('step','bell') and w>.15))
    # sides and back: fewer windows
    for an,ww2,dd in ((np.pi/2,d,w/2),(-np.pi/2,d,w/2),(np.pi,w,d/2)):
        Q=M@T(ry=an); m=max(1,round(ww2/.10)); 
        for k in range(fl):
            for i in range(m):
                if rng.random()<.62: window(Q,(i-(m-1)/2)*ww2/m*.9,k*fh+.026,.022,min(.040,fh*.52),dd,'trim' if st!='timber' else 'wood',lit*rng.random())
    if not along:                                                                            # the gable
        k=rise/(w/2)
        if st=='step':
            n=5 if w>.15 else 4; t=.016; sw=w/2/(n-.25); pts=[]; y=h
            for i in range(n): x=w/2-i*sw+.004; yy=h+(i+.62)*rise/n*1.10+.006; pts+=[(x,y),(x,yy)]; y=yy
            P=[(p[0],p[1]) for p in pts]+[(-p[0],p[1]) for p in pts[::-1]]; P=[q for i,q in enumerate(P) if i==0 or np.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1])>1e-6]; K.extrude(mat,M@T(0,0,z-t*.6),P,0,t,0,tone,0,u)
            for i in range(n):
                x1=w/2-i*sw+.004; x0=x1-sw if i<n-1 else 0; yy=pts[2*i+1][1]
                if i<n-1: [K.box('trim',M,(sw+.007,.0085,t+.008),.0016*BV,.45+.5*rng.random(),0,4,(s*(x1+x0)/2+s*.001,yy-.001,z-t*.1)) for s in (-1,1)]
                else: K.box('trim',M,(2*x1+.007,.0085,t+.008),.0016*BV,.7,0,4,(0,yy-.001,z-t*.1)); K.box('trim',M,(.016,.020,.016),.002,.8,0,4,(0,yy+.0075,z-t*.1)); K.sphere('trim',M@T(0,yy+.033,z-t*.1),.0075,7 if LOD else 12,.8)
        elif st=='bell':
            c=[(w/2+.003,h),(w/2+.003,h+.012),(w/2*.80,h+.016)]+[(w/2*(.80-.42*np.sin(t)),h+.016+(rise*.72)*(1-np.cos(t))) for t in np.linspace(.15,np.pi/2,8)]+[(w/2*.30,h+rise*.80+.010),(w/2*.30,h+rise*.93)]+[(w/2*.30*np.cos(t),h+rise*.93+w/2*.34*np.sin(t)) for t in np.linspace(.25,np.pi/2,5)]; P=c+[(-x,y) for x,y in c[::-1][1:]]; K.extrude(mat,M@T(0,0,z-.010),P,0,.016,0,tone,0,u); K.tube('trim',[(x,y+.0015,z-.002) for x,y in P],.0058,5 if LOD else 6,.7,0,M)
        m=max(1,min(3,int(w/.07)))
        for i in range(m): window(M,(i-(m-1)/2)*.040,h+rise*.16,.022,min(.040,rise*.30),z+(.006 if st in('step','bell') else 0),'trim' if st!='timber' else 'wood',lit*rng.random())
        if rise>.13: window(M,0,h+rise*.58,.018,.026,z+(.006 if st in('step','bell') else 0),'trim' if st!='timber' else 'wood',lit*rng.random())
    else:                                                                                    # dormers
        m=max(1,int(w/.085)); sl=rise/(d/2)
        for i in range(m):
            x=(i-(m-1)/2)*w/m*.86; zz=d/2*.60; y=h+rise*.40-.012; D=M@T(x,y,zz-.014); K.box('plaster',D,(.040,.040,.070),0,tone,0,u); window(D,0,.009,.022,.024,.035,'wood',lit*rng.random()); roof(D,.040,.074,.040,.024,rp,.005)
    chimney(M,(w*.26 if not along else w*.33)*rng.choice([-1,1]),-d*rng.uniform(.05,.28) if not along else 0,h+(rise*.52 if not along else rise))
HS=[]
def put(c,a,w,d,h,**k):
    c=np.array(c); 
    if not free(c,(w/2,d/2),a,.0015): return False
    q=corners(c,(w/2+.012,d/2+.012),a)
    if (np.abs(q[:,0]).max()>X1-.10) or q[:,1].min()<Z0+.10 or q[:,1].max()>Z1-.10: return False
    for nm,p in LAND.items():
        if inside(p,q).all():
            if dist(p,q).min()<k.pop('quay',.17): return False
            break
    else: return False
    ROWS.append((c,(w/2,d/2),a)); HS.append((c[0],c[1],a,w,d,h,k)); return True
def warp(p): x,z=p; k=np.clip((abs(z)-1.95)/.5,0,1); return (x+k*(.13*np.sin(z*1.7+x*.6)+.06*np.sin(x*2.3)),z+k*(.11*np.sin(x*.9+.5)+.05*np.sin(x*2.1+z)))
def block(q,hmax=.36,hmin=.20,dens=1.,inner=True,**kw):       # a block of houses around a yard: q four corners, anticlockwise seen from above
    q=np.array([warp(p) for p in q],float)
    if area(q)<0: q=q[::-1]
    for i in range(4):
        A,B=q[i],q[(i+1)%4]; e=B-A; L=np.linalg.norm(e); e/=L; n=np.array([-e[1],e[0]]); a=np.arctan2(-n[0],-n[1]); x=.004                    # n points into the block; the front looks the other way
        while x<L-.10:
            w=rng.uniform(.125,.20); w=min(w,L-x-.002)
            if w<.10: break
            d=rng.uniform(.20,.27); h=rng.uniform(hmin,hmax); c=A+e*(x+w/2)+n*(d/2+.003)
            if rng.random()<dens: 
                ok=False
                for t in range(4):
                    if put(c,a,w,d,h,**kw): ok=True; break
                    d*=.82
            x+=w+.003
TREES=[]
def tree(x,z,s=1.):
    q=np.array([[x,z]])
    for (c,h,a) in ROWS:
        u=q[0]-c; X=u[0]*np.cos(a)-u[1]*np.sin(a); Z=u[0]*np.sin(a)+u[1]*np.cos(a)
        if abs(X)<h[0]+.05*s and abs(Z)<h[1]+.05*s: return False
    for p in LAND.values():
        if inside(p,q)[0] and dist(p,q)[0]>.07: TREES.append((x,z,s)); return True
    return False
# keep free: streets to the bridges, the ways of the walkers
def way(P,w=.20):
    P=np.array(P,float)
    for a,b in zip(P,P[1:]): d=b-a; L=np.linalg.norm(d); ROWS.append(((a+b)/2,(L/2,w/2),np.arctan2(-d[1],d[0])))
E={b['name']:(np.array(b['A']),np.array(b['B'])) for b in BJ}
WAYS=dict(
 K1=[(-2.08,-1.0),(-2.20,0)],K2=[(-2.20,0),(-2.35,1.0)],K3=[(-.35,-1.0),(-.57,0)],K4=[(-.57,0),(-.80,1.0)],K5=[(-2.20,0),(-.57,0)],K6=[(-.57,0),(1.15,0)],
 N1=[(-2.08,-1.80),(-2.08,-1.93),(-.35,-1.93),(-.35,-1.80)],N2=[(-.35,-1.93),(2.45,-1.93),(2.45,-1.80)],
 S1=[(-2.35,1.80),(-2.35,1.94),(-.80,1.94),(-.80,1.80)],S2=[(-.80,1.94),(.42,1.94),(.80,2.52),(1.08,3.14),(2.12,3.78),(2.68,3.82),(2.71,3.70)],
 L1=[(2.0,0),(2.45,-.08),(2.45,-1.0)],L2=[(2.45,-.08),(2.62,1.1),(3.05,2.70)])
if not NOW:
    for P in WAYS.values(): way(P,.21)
    for x in (-2.08,-.35,2.45): way([(x,-1.9),(x+(.12 if x>2 else -.1),-4.5)],.22)
    for x in (-2.35,-.80): way([(x,1.9),(x-.15,5.1)],.22)
    way([(2.68,3.8),(2.5,5.1)],.22)
# ── the cathedral: brick Gothic, the tower in the west, its spire with eight sides ──
def cathedral(cx,cz,a=0.,sc=1.,tw=.86,sp=.50):
    M=T(cx,0,cz,ry=a,s=sc); L,w,h,rise=1.02,.36,.38,.34; u=5.6; ROWS.append(((cx,cz),((L/2+.24)*sc,(w/2+.10)*sc),a))
    K.box('brick',M,(L,h,w),0,.35,0,u); R=M@T(ry=np.pi/2)
    for s in (1,-1): K.poly('brick',[(-s*w/2,h,s*L/2),(s*w/2,h,s*L/2),(0,h+rise,s*L/2)],(0,0,s),[(0,0),(w*u,0),(w/2*u,rise*u)],.35,0,R)
    roof(M,L,w,h,rise,'slate',.014,True)
    for s in (-1,1):                                             # tall windows between buttresses
        Q=M@T(ry=0 if s>0 else np.pi); n=8
        for i in range(n): window(Q,(i-(n-1)/2)*L/n,.075,.056,.245,w/2,'trim',.75+.2*rng.random(),True)
        for i in range(n+1):
            x=(i-n/2)*L/n*.985; K.box('brick',Q,(.026,.27,.045),0,.3,0,u,(x,0,w/2+.0225)); K.box('trim',Q@T(x,.27,w/2+.0225,rx=.35),(.030,.007,.052),.001,.5); K.box('brick',Q,(.022,.09,.022),0,.3,0,u,(x,.27,w/2+.011)); K.box('trim',Q@T(x,.36,w/2+.011,rx=.35),(.026,.006,.028),.001,.5)
        K.box('trim',Q,(L+.01,.008,.010),.001,.5,0,1,(0,h-.012,w/2+.004)); K.box('trim',Q,(L+.014,.020,.012),.0015,.4,0,1,(0,0,w/2+.004))
    # choir in the east, with seven sides
    C=M@T(L/2,0,0); r=w/2*.92; th=np.linspace(-np.pi/2,np.pi/2,6)
    for t0,t1 in zip(th,th[1:]):
        p0,p1=np.array([r*np.cos(t0),r*np.sin(t0)]),np.array([r*np.cos(t1),r*np.sin(t1)]); m=(t0+t1)/2; K.quad('brick',[(p1[0],0,p1[1]),(p0[0],0,p0[1]),(p0[0],h*.86,p0[1]),(p1[0],h*.86,p1[1])],[(0,0),(.35,0),(.35,1.05),(0,1.05)],.35,0,C,(1,3)); ap=r*np.cos((t1-t0)/2); window(C@T(ry=np.pi/2-m),0,.075,.048,.20,ap,'trim',.8,True); tip=(-.02,h*.86+rise*.70,0); A3=[(p1[0]*1.05,h*.86-.004,p1[1]*1.05),(p0[0]*1.05,h*.86-.004,p0[1]*1.05),tip]; nn=np.cross(np.subtract(A3[1],A3[0]),np.subtract(A3[2],A3[0])); K.poly('slate',A3,nn if nn[1]>0 else -nn,[(0,0),(.35,0),(.17,.9)],.5,0,C)
    # tower
    W=M@T(-L/2-.10,0,0); t=.27; H=tw; K.box('brick',W,(t,H,t*1.12),0,.30,0,u)
    for k,y in enumerate((.0,.26,.50,.70,tw-.005)): K.box('trim',W,(t+.016,.012 if k else .03,t*1.12+.016),.002,.55,0,1,(0,y,0))
    for an in (0,np.pi/2,np.pi,-np.pi/2):
        Q=W@T(ry=an); dd=t*1.12/2 if an in (0,np.pi) else t/2
        if an==-np.pi/2:                                        # west front: the portal and a great window
            window(Q,0,.30,.085,.17,dd,'trim',.9,True); K.extrude('wood',Q@T(0,.004,dd),[(-.035,0),(.035,0),(.035,.085)]+[(.035*np.cos(x),.085+.045*np.sin(x)) for x in np.linspace(.2,np.pi-.2,7)]+[(-.035,.085)],0,.003,0,.2)
            for k in (0,1): K.tube('trim',[(-.040-k*.010,.0,dd+.003-k*.001)]+[(-.040-k*.010,.088,dd+.003-k*.001)]+[((.040+k*.010)*np.cos(x),.088+(.052+k*.010)*np.sin(x),dd+.003-k*.001) for x in np.linspace(np.pi,0,13)[1:-1]]+[(.040+k*.010,.088,dd+.003-k*.001),(.040+k*.010,0,dd+.003-k*.001)],.0040,6,.6,0,Q)
        else: [window(Q,x,.31,.030,.14,dd,'trim',.5*rng.random(),True) for x in (-.06,.06)]
        [window(Q,x,.545,.034,.125,dd,'trim',.35,True) for x in (-.065,0,.065)]; [window(Q,x,.735,.040,.095,dd,'trim',.25,True) for x in (-.05,.05)]
        for s in (-1,1): K.box('trim',Q,(.016,.012,.016),.002,.6,0,1,(s*t*.47,H+.008,dd*.94)); K.lathe('copper',Q@T(s*t*.47,H+.02,dd*.94),[(.009,0),(.0005,.055)],8,.5)
    o=t*.60; n=8; th=np.linspace(0,2*np.pi,n+1)+np.pi/8; HT=sp       # the spire
    for a0,a1 in zip(th,th[1:]):
        p0,p1=(o*np.cos(a0),o*np.sin(a0)),(o*np.cos(a1),o*np.sin(a1)); m=(a0+a1)/2; A3=[(p1[0],0,p1[1]),(p0[0],0,p0[1]),(0,HT,0)]; nn=np.array([np.cos(m)*HT,o*.92,np.sin(m)*HT]); K.poly('copper',A3,nn,[(0,0),(.25,0),(.12,1.4)],.5,0,W@T(0,H+.012,0))
    K.lathe('brass',W@T(0,H+HT-.004,0),[(.0035,0),(.0035,.02),(.0085,.026),(.0085,.034),(.0025,.040),(.0022,.085),(0.0001,.086)],10); K.box('brass',W,(.034,.0035,.0035),.0006,.5,0,1,(0,H+HT+.058,0))
    K.box('brick',M,(.05,.10,.05),0,.3,0,u,(L*.18,h+rise-.02,0)); K.lathe('copper',M@T(L*.18,h+rise+.08,0),[(.036,0),(.016,.05),(.001,.17)],8,.5,0,.1)                                # ridge turret
LOD=0; cathedral(.56,-.53)
if not NOW: LOD=1; cathedral(-1.15,-3.18,.06,.78,.98,.62); cathedral(4.35,-3.05,-.05,.70,.90,.55); cathedral(-3.6,3.35,-.08,.66,.86,.70); cathedral(5.0,4.45,.1,.52,.86,.5); LOD=0
else: LOD=1
if not NOW:
    # the western island: dense, in blocks
    block([(-2.72,-.90),(-2.24,-.90),(-2.36,-.13),(-2.98,-.13)]); block([(-3.02,.13),(-2.36,.13),(-2.50,.90),(-3.34,.90)]); block([(-1.92,-.90),(-.50,-.90),(-.72,-.13),(-2.04,-.13)]); block([(-2.06,.13),(-.72,.13),(-.95,.90),(-2.20,.90)]); block([(-.42,.13),(1.04,.13),(1.04,.90),(-.62,.90)]); block([(-.20,-.90),(.98,-.90),(.98,-.80),(-.20,-.80)],.30)
    for z in (-4.02,-3.34,-2.66,-2.24):                            # the northern bank
        for x in np.arange(-6.45,6.3,1.02): block([(x,z-.27),(x+.87,z-.27),(x+.87,z+.27),(x,z+.27)],.38,.20)
    for x in np.arange(-6.45,-4.6,.95):
        for z in (-1.72,-.98,-.24): block([(x,z-.27),(x+.78,z-.27),(x+.78,z+.33),(x,z+.33)],.34,.19)
    block([(-4.5,-1.95),(-3.62,-1.95),(-3.62,-1.4),(-4.5,-1.4)],.3); block([(-4.5,-1.2),(-4.0,-1.2),(-4.25,-.5),(-4.5,-.5)],.3)
    for z in (2.34,2.98,3.66,4.34,4.80):                          # the southern bank
        for x in np.arange(-6.45,6.3,1.02): block([(x,z-.27),(x+.87,z-.27),(x+.87,z+.27),(x,z+.27)],.33,.18,quay=.27 if x>0 else .17)
    for x,z,a,w,d,h,st in ((3.3,-.45,.0,.52,.30,.30,'plain'),(4.55,.15,.3,.46,.28,.26,'plain'),(3.5,.9,-.5,.24,.34,.22,'timber'),(5.3,-.55,0,.24,.24,.20,'timber'),(5.65,-.55,0,.20,.22,.22,'step'),(2.15,1.55,1.2,.20,.22,.20,'timber'),(3.95,1.95,.2,.46,.24,.18,'timber'),(5.4,1.45,-.3,.42,.26,.24,'plain'),(2.85,-.62,0,.16,.22,.22,'step'),(4.05,-.62,0,.18,.22,.24,'bell'),(4.27,-.62,0,.16,.22,.22,'step'),(5.9,.5,1.57,.3,.24,.2,'timber'),(4.75,2.35,.12,.18,.22,.2,'step'),(4.97,2.32,.12,.16,.22,.22,'bell')): put((x,z),a,w,d,h,style=st,along=w>.28)   # the eastern island: gardens, a few houses
    for (c0,c1,a,w,d,h,k) in HS: house(c0,c1,a,w,d,h,**k)
    for k in range(5):
        for i in range(7): tree(3.55+i*.24+rng.normal(0,.015),.42+k*.0+rng.normal(0,.01)+(.0 if k==0 else 9),1.0)
    for i in range(6):
        for k in range(3): tree(5.05+i*.25+rng.normal(0,.02),.78+k*.22+rng.normal(0,.02),.95+.2*rng.random())
    for _ in range(1400):
        if len(TREES)>=120: break
        tree(rng.uniform(2.05,6.45),rng.uniform(-.95,2.75),rng.uniform(1.25,2.1))
    for (x,z,a,nx,nz) in ((3.05,.25,.05,5,2),(2.95,1.25,-.15,3,3),(4.5,1.55,.1,4,2),(4.45,-.35,0,3,1),(5.95,2.1,.1,2,2)):   # beds
        for i in range(nx):
            for k in range(nz):
                c=np.array([x+(i*.15)*np.cos(a)+(k*.20)*np.sin(a),z-(i*.15)*np.sin(a)+(k*.20)*np.cos(a)])
                if not free(c,(.06,.085),a,.01): continue
                ROWS.append((c,(.06,.085),a)); M=T(c[0],0,c[1],ry=a); K.box('bark',M,(.118,.006,.168),0,.5); 
                for q in range(-2,3): n=26; zz=rng.uniform(-.075,.075,n); xx=q*.021+rng.normal(0,.0035,n); [K.box('leaf',M@T(u,.004,v,ry=w_),(.0075,.010+.008*h_,.0075),0,h_) for u,v,w_,h_ in zip(xx,zz,rng.uniform(0,3,n),rng.random(n))]
    for _ in range(700): x,z=rng.uniform((X0,Z0),(X1,Z1)); tree(x,z,rng.uniform(.8,1.5)) if not inside(LAND['L'],np.array([[x,z]]))[0] and len(TREES)<300 else None
if NOW:                                                     # today: a park around the cathedral, the long bridge of the highway on its piers, blocks of flats
    way([(-2.08,-4.5),(-2.08,5.1)],.52)
    for P in (WAYS['L1'],WAYS['L2']): way(P,.21)
    def slab(x,z,a,w,d,h):
        M=T(x,0,z,ry=a); 
        if not put((x,z),a,w,d,h,quay=.22): return
        tone=rng.random(); K.box('concrete',M,(w,h,d),.002,tone,0,2.2); K.box('concrete',M,(w+.008,.012,d+.008),.002,.2,0,2.2,(0,h,0)); n=round(h/.052); m=round(w/.062)
        for s in (0,np.pi):
            Q=M@T(ry=s)
            for k in range(n):
                for i in range(m):
                    window(Q,(i-(m-1)/2)*w/m,.014+k*.052,.036,.028,d/2,'concrete',rng.random()**1.6)
                    if i%3==1 and k: K.box('concrete',Q,(.050,.016,.016),.001,rng.random(),0,2,(((i-(m-1)/2)*w/m),.008+k*.052,d/2+.008))
    for z in (-2.35,-3.15,-3.95): [slab(x,z,rng.choice([0,0,np.pi/2])*1.,rng.uniform(.62,.95),.17,rng.choice([.27,.27,.48,.53])) for x in np.arange(-6.0,6.3,1.12)]
    for z in (2.35,3.15,3.95,4.7): [slab(x,z,rng.choice([0,0,np.pi/2])*1.,rng.uniform(.62,.95),.17,rng.choice([.27,.27,.48])) for x in np.arange(-6.0,6.3,1.12)]
    for z in (-1.3,-.4): [slab(x,z,0,.7,.17,.27) for x in (-6.0,-5.1)]
    for x,z in ((3.5,-.4),(4.6,-.4),(5.7,-.4),(3.6,1.0),(4.8,1.2),(5.9,1.0)): slab(x,z,rng.choice([0,.2]),.75,.17,.27)
    # the highway bridge: one long deck with a gentle bow, from bank to bank, and steps to the island
    hy=lambda z:.03+.24*np.clip(1-(z/2.75)**2,0,1); ZZ=np.linspace(-3.0,3.0,61)
    for a,b in zip(ZZ,ZZ[1:]): m=(a+b)/2; an=-np.arctan2(hy(b)-hy(a),b-a); M=T(-2.08,hy(m)-.032,m,rx=an); l=np.hypot(b-a,hy(b)-hy(a)); K.box('concrete',M,(.42,.030,l+.001),0,.5,7,2); K.box('asphalt',M,(.34,.0325,l+.001),0,.5,7,2); [K.box('concrete',M,(.030,.040,l+.001),0,.6,7,2,(s*.19,0,0)) for s in (-1,1)]
    for s in (-1,1): K.tube('brass',[(-2.08+s*.20,hy(z)+.052,z) for z in ZZ],.0030,6,.5,7); [K.tube('brass',[(-2.08+s*.20,hy(z)+.005,z),(-2.08+s*.20,hy(z)+.052,z)],.0016,5,.5,7) for z in np.linspace(-3,3,121)]
    for z in (-1.9,-1.02,-.35,.35,1.02,1.9): [K.box('concrete',T(-2.08+s*.11,-.19,z),(.05,hy(z)+.16,.09),.004,.4,7,2) for s in (-1,1)]
    for k in range(15): K.box('concrete',T(-1.84+k*.026,0,.0),(.026,hy(0)*(1-(k+1)/16),.12),.001,.5,7,2)                                   # steps
    for _ in range(600):
        if len(TREES)>=95: break
        tree(rng.uniform(-3.4,1.15),rng.uniform(-.98,.98),rng.uniform(.9,1.4))
    for _ in range(500): x,z=rng.uniform((X0,Z0),(X1,Z1)); len(TREES)<260 and tree(x,z,rng.uniform(.7,1.2))
for (x,z,s) in TREES:                                       # a trunk and a crown of many small leaves
    M=T(x,0,z,ry=rng.uniform(0,6.28)); h=.085*s; K.tube('bark',[(0,-.01,0),(.003*s,h*.5,0),(.0,h*1.1,.004*s)],[.0095*s,.0065*s,.0045*s],7,.4,0,M,False); tone=rng.random(); B=[(rng.normal(0,.026*s),h+rng.uniform(.0,.065)*s,rng.normal(0,.026*s),rng.uniform(.030,.046)*s) for _ in range(6)]+[(0,h+.03*s,0,.05*s)]
    for a in rng.uniform(0,6.28,4): K.tube('bark',[(0,h*.75,0),(.03*s*np.cos(a),h*1.2,.03*s*np.sin(a))],[.004*s,.0018*s],5,.4,0,M,False)
    C=np.array(B); V=[];N=[];F=[];A=[];n=0; c0=C[:,:3].mean(0)
    for bx,by,bz,r in B:
        m=int(46*(r/.04)**2); d=rng.normal(size=(m,3)); d/=np.linalg.norm(d,axis=1)[:,None]; p=np.array([bx,by,bz])+d*r*rng.uniform(.72,1.05,(m,1)); t1=np.cross(d,rng.normal(size=(m,3))); t1/=np.linalg.norm(t1,axis=1)[:,None]; t2=np.cross(d,t1)+d*.5; sz=.0118*s*rng.uniform(.6,1.2,(m,1)); o=p-c0; o/=np.linalg.norm(o,axis=1)[:,None]; nn=o*.75+d*.45; q=np.stack([p-t1*sz*.55,p+t2*sz*.75-t1*0,p+t1*sz*.55,p-t2*sz*.75],1); V.append(q.reshape(-1,3)); N.append(np.repeat(nn,4,0)); k=n+4*np.arange(m); F+=np.c_[k,k+1,k+2].tolist()+np.c_[k,k+2,k+3].tolist(); n+=4*m; A.append(np.repeat(np.clip(.5*tone+.5*rng.random(m),0,1),4))
    K.add('leaf',np.concatenate(V),np.concatenate(N),F,None,np.concatenate(A),0,M)
# ── ground: streets of cobbles, gardens; quays of stone ──
ST=.030; gx=np.arange(X0,X1+ST/2,ST); gz=np.arange(Z0,Z1+ST/2,ST)
import bpy, mathutils.geometry as G
from mathutils import Vector
for nm,p in LAND.items():
    q=np.array([(x,z) for x in gx for z in gz]); q=q[inside(p,q)]; q=q[dist(p,q)>ST*.55]; dense=[]
    for a,b in zip(p,np.roll(p,-1,0)): m=max(1,int(np.linalg.norm(b-a)/ST)); dense+=[a+(b-a)*t for t in np.arange(m)/m]
    dense=np.array(dense); n=len(dense); pts=[Vector(v) for v in np.concatenate([dense,q])]; r=G.delaunay_2d_cdt(pts,[(i,(i+1)%n) for i in range(n)],[list(range(n))],1,1e-6); V2=np.array([tuple(v) for v in r[0]]); F2=np.array(r[2]); cr=(V2[F2[:,1]]-V2[F2[:,0]])[:,0]*(V2[F2[:,2]]-V2[F2[:,0]])[:,1]-(V2[F2[:,1]]-V2[F2[:,0]])[:,1]*(V2[F2[:,2]]-V2[F2[:,0]])[:,0]; F2[cr>0]=F2[cr>0][:,::-1]
    V=np.c_[V2[:,0],np.zeros(len(V2)),V2[:,1]]; green=np.zeros(len(V2))
    if nm=='L' or (NOW and nm=='K'):                        # paths through the gardens
        W=[w for k,w in WAYS.items() if k[0]==nm] if nm=='L' else [[(-3.3,0),(1.15,0)],[(-.5,-.95),(-.5,.95)]]; W=W+([[(2.45,-.1),(6.5,.35)],[(3.0,1.5),(6.5,1.0)]] if nm=='L' else []); d=np.full(len(V2),9.)
        for w in W:
            for a,b in zip(w,w[1:]): a,b=np.array(a),np.array(b); e=b-a; t=np.clip(((V2-a)@e)/(e@e),0,1); d=np.minimum(d,np.linalg.norm(V2-a-t[:,None]*e,axis=1))
        green=np.clip((d-.075)/.03,0,1)*np.clip((dist(p,V2)-.10)/.03,0,1)
    elif NOW: green=np.clip((dist(p,V2)-.2)/.05,0,1)*(np.sin(V2[:,0]*2.1+1)*np.sin(V2[:,1]*2.7)>-.35)
    else:
        mi=np.full(len(V2),9.)                              # yards behind the houses
        green=np.zeros(len(V2))
    K.add('ground',V,np.tile((0,1,0),(len(V),1)),F2,V2*1.9,green,'KLNS'.index(nm)); 
    a=p; b=np.roll(p,-1,0); L=0                              # quay: three courses and a coping of stones
    for A,B in zip(a,b):
        l=np.linalg.norm(B-A)
        edge=abs(A[0]-B[0])<1e-6 and abs(abs(A[0])-X1)<1e-6 or abs(A[1]-B[1])<1e-6 and (abs(A[1]-Z0)<1e-6 or abs(A[1]-Z1)<1e-6)
        K.quad('quay' if not edge else 'concrete',[(B[0],-.24,B[1]),(A[0],-.24,A[1]),(A[0],0,A[1]),(B[0],0,B[1])],[(L+l,0),(L,0),(L,.24),(L+l,.24)],.5,0,None,(max(1,int(l/.06)),4)); L+=l
    P=np.concatenate([a,a[:1]]); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; n=int(s[-1]/.105); at=lambda x:np.array([np.interp(x,s,P[:,0]),np.interp(x,s,P[:,1])])
    for i in range(n):
        A,B=at(i/n*s[-1]),at((i+1)/n*s[-1]); m=(A+B)/2; l=np.linalg.norm(B-A)
        if abs(m[0])>X1-.02 or m[1]<Z0+.02 or m[1]>Z1-.02: continue
        K.box('trim',T(m[0],-.012,m[1],ry=np.arctan2(-(B-A)[1],(B-A)[0])),(l*.975,.024,.050),.003,rng.random(),0,4)
# lamps along the quays (from 1930 on electric) – small lights with a warm pool
LM=[]
for nm,p in LAND.items():
    P=np.concatenate([p,p[:1]]); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    for x in np.arange(.2,s[-1],.62 if AGE!='1735' else .95):
        q=np.array([np.interp(x,s,P[:,0]),np.interp(x,s,P[:,1])]); i=np.searchsorted(s,x)-1; e=P[i+1]-P[i]; e/=np.linalg.norm(e); n=np.array([-e[1],e[0]]); q=q+n*.055
        if abs(q[0])>X1-.15 or q[1]<Z0+.15 or q[1]>Z1-.15 or not inside(p,q[None])[0]: continue
        if min([np.linalg.norm(q-np.array(b[k])) for b in BJ for k in ('A','B')])<.14: continue
        M=T(q[0],0,q[1]); K.lathe('iron',M,[(.0065,0),(.0065,.006),(.0035,.012),(.0024,.016),(.0020,.110),(.0060,.113),(.0060,.116)],8); K.box('pane',M,(.0105,.0165,.0105),0,2.,0,1,(0,.116,0)); K.lathe('iron',M@T(0,.1325,0),[(.0098,0),(.0090,.002),(.0015,.0095),(.0015,.014)],8); LM.append([float(q[0]),.124,float(q[1])])
def boat(x,z,a,l=.42,sail=True):
    M=T(x,WATER-.008,z,ry=a); n=15; X=np.linspace(-l/2,l/2,n); W=.062*(1-np.abs(2*X/l)**3.2)**.75+.002; B=np.where(X>0,.040+.030*(2*X/l)**3,.040+.014*(-2*X/l)**2); P=[]
    for x0,w,b in zip(X,W,B): P.append([(x0,b,w),(x0,b*.45,w*.94),(x0,.0,w*.55),(x0,-.012,0),(x0,.0,-w*.55),(x0,b*.45,-w*.94),(x0,b,-w)])
    P=np.array(P); 
    for side,f in ((1.,1),(.90,-1)):
        Q=P*np.array([.985 if side<1 else 1,1,side])+np.array([0,.004 if side<1 else 0,0]); N=np.zeros_like(Q); du=np.gradient(Q,axis=0); dv=np.gradient(Q,axis=1); N=np.cross(du,dv); N/=np.maximum(1e-9,np.linalg.norm(N,axis=2))[...,None]; c=Q.mean((0,1)); g=np.sign((N*(Q-c-np.array([0,.03,0]))).sum(-1).mean()); N=N*g*f; F=[]
        for i in range(n-1):
            for k in range(6): a0=i*7+k; F+=[(a0,a0+7,a0+8),(a0,a0+8,a0+1)]
        F=np.array(F); q=Q.reshape(-1,3); m=N.reshape(-1,3); d=(np.cross(q[F[:,1]]-q[F[:,0]],q[F[:,2]]-q[F[:,0]])*m[F].mean(1)).sum(1); F[d<0]=F[d<0][:,::-1]; K.add('plank',q,m,F,np.c_[q[:,0],q[:,1]+q[:,2]],.25+.3*rng.random(),0,M)
    for s in (0,6): K.tube('plank',[tuple(p[s]) for p in P],.0032,6,.9,0,M)
    for x0 in (-l*.28,0,l*.22): K.box('plank',M,(.018,.004,.108),0,.8,0,1,(x0,.030,0))
    if sail: K.tube('bark',[(l*.06,.0,0),(l*.06,.30,0)],[.0042,.0022],7,.5,0,M); K.tube('bark',[(l*.06,.055,0),(-l*.34,.070,0)],.0026,6,.5,0,M); K.tube('plaster',[(l*.05,.066,0),(-l*.10,.072,0),(-l*.33,.078,0)],[.006,.0095,.005],8,.1,0,M); [K.tube('bark',[(l*.06,.29,0),(x1,.045,z1)],.0006,4,.5,0,M,False) for x1,z1 in ((l*.46,0),(-l*.10,.058),(-l*.10,-.058),(-l*.46,0))]
if not NOW: [boat(*b) for b in ((-5.35,1.05,.03,.46),(-4.9,1.62,3.1,.40),(-5.85,1.60,.02,.44),(.45,1.16,.0,.40),(-1.55,-1.64,3.14,.40),(5.2,-1.16,.0,.44),(4.55,2.96,.05,.46),(5.25,3.42,3.2,.40),(1.30,2.30,1.15,.40))]
# the board: walnut with a brass line
for z,w in ((Z0-.14,1),(Z1+.14,1)): K.box('walnut',T(0,-.52,z),(X1-X0+.56,.60,.28),.02,.5,0,1.2); K.box('brass',T(0,.078,z+(.11 if z<0 else -.11)),(X1-X0+.10,.012,.022),.003)
for x in (X0-.14,X1+.14): K.box('walnut',T(x,-.52,(Z0+Z1)/2,ry=np.pi/2),(Z1-Z0,.60,.28),.02,.5,0,1.2); K.box('brass',T(x+(.11 if x<0 else -.11),.078,(Z0+Z1)/2),(.022,.012,Z1-Z0+.02),.003)
print({k:len(a['F'])//1000 for k,a in K.arrays().items()}); print(AGE,'houses',len(HS),'windows',WIN,'trees',len(TREES),'triangles',sum(len(a['F']) for a in K.arrays().values())//1000,'k')
if not DRY: K.save('city'+AGE,lit=['pane'],power=3.2,rays=128,dist=.40,skip=('leaf',),emit=lambda v:np.where(v>1.5,9.,np.clip((v-.16)/.26,0,1)*(.35+v*v)),meta=dict(bridges=BJ,ways={k:v for k,v in WAYS.items()},lamps=LM,land={k:np.round(p,4).tolist() for k,p in LAND.items()},board=[X0,X1,Z0,Z1],water=WATER))
