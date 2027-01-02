# lib.py : a kit for models. Parts are collected as arrays (place, normal, uv, tint, number), Blender only works out the shade (ao) and the light of lamps and windows (gl, colour) at every corner.
# K = Kit(); K.box('stone', M, (w,h,d), …); K.save('city', lit=['pane'])
import numpy as np, json, os
OUT='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v9b/'
def T(x=0,y=0,z=0,ry=0,rx=0,rz=0,s=1.):
    cy,sy,cx,sx,cz,sz=np.cos(ry),np.sin(ry),np.cos(rx),np.sin(rx),np.cos(rz),np.sin(rz)
    R=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])@np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]]); M=np.eye(4); M[:3,:3]=R*s; M[:3,3]=(x,y,z); return M
def frame(p,ex,ey,ez): M=np.eye(4); M[:3,0]=ex; M[:3,1]=ey; M[:3,2]=ez; M[:3,3]=p; return M
SG=np.array([(x,y,z) for x in (-1,1) for y in (-1,1) for z in (-1,1)],float)
def _cbox():                                               # a box with a narrow bevel: 24 corners, each has the normal of its own side, the bevel turns from one to the other
    idx={}; n=0; V=[]
    for c in range(8):
        for a in range(3): idx[c,a]=n; V.append((c,a)); n+=1
    F=[]
    for a in range(3):
        for s in (-1,1):
            c=[i for i in range(8) if SG[i][a]==s]; u,v=[k for k in range(3) if k!=a]; c.sort(key=lambda i:np.arctan2(SG[i][v],SG[i][u])); q=[idx[i,a] for i in c]; nrm=np.cross(SG[c[1]]-SG[c[0]],SG[c[2]]-SG[c[1]])[a]; F.append(q if nrm*s>0 else q[::-1])
    for i in range(8):
        for j in range(i+1,8):
            d=np.flatnonzero(SG[i]!=SG[j])
            if len(d)==1:
                u,v=[k for k in range(3) if k!=d[0]]; q=[idx[i,u],idx[j,u],idx[j,v],idx[i,v]]; m=np.zeros(3); m[u]=SG[i][u]; m[v]=SG[i][v]; p=lambda k:SG[V[k][0]]+.0*0; P=[SG[c]-np.array([0 if a==b else .2*SG[c][b] for b in range(3)]) for c,a in (V[k] for k in q)]; nn=np.cross(P[1]-P[0],P[2]-P[1]); F.append(q if nn@m>0 else q[::-1])
        q=[idx[i,0],idx[i,1],idx[i,2]]; P=[SG[i]-np.array([0 if a==b else .2*SG[i][b] for b in range(3)]) for a in range(3)]; nn=np.cross(P[1]-P[0],P[2]-P[1]); F.append(q if nn@SG[i]>0 else q[::-1])
    T3=[]; [T3.extend([(q[0],q[k],q[k+1]) for k in range(1,len(q)-1)]) for q in F]; return np.array(V),np.array(T3)
CV,CF=_cbox(); AX=np.eye(3)
class Kit:
    def __init__(s): s.P={}; s.meta={}
    def add(s,part,V,N,F,uv=None,val=.5,wid=0,M=None):
        V=np.asarray(V,float); N=np.asarray(N,float); n=len(V)
        if M is not None: V=V@M[:3,:3].T+M[:3,3]; N=N@M[:3,:3].T
        N=N/np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None]; uv=np.zeros((n,2)) if uv is None else np.asarray(uv,float); F=np.asarray(F,int).reshape(-1,3)
        if M is not None and np.linalg.det(M[:3,:3])<0: F=F[:,::-1]
        L=s.P.setdefault(part,dict(V=[],N=[],F=[],U=[],A=[],I=[],n=0)); L['V'].append(V); L['N'].append(N); L['F'].append(F+L['n']); L['U'].append(uv); L['A'].append(np.broadcast_to(np.asarray(val,float),(n,))); L['I'].append(np.broadcast_to(np.asarray(wid,float),(n,))); L['n']+=n
    def box(s,part,M,size,bev=0.,val=.5,wid=0,uvs=1.,at=(0,0,0),skip=()):
        """size w,h,d; at: middle of the bottom. bev: bevel (0: sharp edges)"""
        w,h,d=size; H=np.array([w,h,d])/2; c=SG[CV[:,0]]; b=min(bev,H.min()*.8); q=np.array([[0 if a==k else b for k in range(3)] for a in CV[:,1]]); V=c*(H-q)+np.array([at[0],at[1]+h/2,at[2]]); N=c*AX[CV[:,1]]
        uv=np.array([(V[i][2]*-np.sign(c[i][0]) if a==0 else V[i][0],V[i][1] if a!=1 else V[i][2]) for i,a in enumerate(CV[:,1])])*uvs; F=CF if b>0 else CF[:12]; s.add(part,V,N,F,uv,val,wid,M)
    def quad(s,part,P,uv=None,val=.5,wid=0,M=None,n=(1,1)):
        """four corners, seen from outside anticlockwise; n: divided"""
        P=np.asarray(P,float); a=np.linspace(0,1,n[0]+1); b=np.linspace(0,1,n[1]+1); uv=np.array(uv if uv is not None else [(0,0),(1,0),(1,1),(0,1)],float); f=lambda Q:np.array([(1-v)*((1-u)*Q[0]+u*Q[1])+v*((1-u)*Q[3]+u*Q[2]) for v in b for u in a]); V=f(P); nn=np.cross(P[1]-P[0],P[3]-P[0]); m=n[0]+1; F=[]
        for j in range(n[1]):
            for i in range(n[0]): k=j*m+i; F+=[(k,k+1,k+m+1),(k,k+m+1,k+m)]
        s.add(part,V,np.tile(nn,(len(V),1)),F,f(uv),val,wid,M)
    def poly(s,part,P,nrm,uv,val=.5,wid=0,M=None):            # a flat convex polygon
        P=np.asarray(P,float); s.add(part,P,np.tile(nrm,(len(P),1)),[(0,k,k+1) for k in range(1,len(P)-1)],uv,val,wid,M)
    def lathe(s,part,M,prof,n=20,val=.5,wid=0,crease=.6):
        """prof: (radius, height) from bottom to top; sharp where it bends more than crease"""
        p=np.asarray(prof,float); d=np.diff(p,axis=0); nn=np.c_[d[:,1],-d[:,0]]; nn/=np.maximum(1e-9,np.linalg.norm(nn,axis=1))[:,None]; th=np.linspace(0,2*np.pi,n+1); c,q=np.cos(th),np.sin(th); R=[]; NN=[]; seg=[]
        for i in range(len(d)):
            a=nn[i] if i==0 or nn[i]@nn[i-1]<np.cos(crease) else nn[i]+nn[i-1]; b=nn[i] if i==len(d)-1 or nn[i]@nn[i+1]<np.cos(crease) else nn[i]+nn[i+1]; R+=[p[i],p[i+1]]; NN+=[a/np.linalg.norm(a),b/np.linalg.norm(b)]
        V=[];N=[];U=[];F=[]; m=n+1
        for (r,y),(a,b) in zip(R,NN): V.append(np.c_[r*c,np.full(m,y),-r*q]); N.append(np.c_[a*c,np.full(m,b),-a*q]); U.append(np.c_[th/6.2832,np.full(m,y)])
        for i in range(len(d)):
            k=2*i*m
            for j in range(n): F+=[(k+j,k+j+1,k+m+j+1),(k+j,k+m+j+1,k+m+j)]
        s.add(part,np.concatenate(V),np.concatenate(N),F,np.concatenate(U),val,wid,M)
    def tube(s,part,P,r,n=8,val=.5,wid=0,M=None,caps=True):
        P=np.asarray(P,float); t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]; up=np.array([0,1.,0]) if abs(t[0][1])<.9 else np.array([1.,0,0]); u=np.cross(t[0],up); u/=np.linalg.norm(u); V=[];N=[];U=[]; r=np.broadcast_to(r,(len(P),)); th=np.linspace(0,2*np.pi,n+1); L=0
        for i in range(len(P)):
            u=u-t[i]*(u@t[i]); u/=np.linalg.norm(u); v=np.cross(t[i],u); q=np.cos(th)[:,None]*u+np.sin(th)[:,None]*v; V.append(P[i]+r[i]*q); N.append(q); L+=0 if i==0 else np.linalg.norm(P[i]-P[i-1]); U.append(np.c_[th/6.2832,np.full(n+1,L)])
        m=n+1; F=[]
        for i in range(len(P)-1):
            for j in range(n): k=i*m+j; F+=[(k,k+m+1,k+1),(k,k+m,k+m+1)]
        F=np.array(F)[:,::-1]; s.add(part,np.concatenate(V),np.concatenate(N),F,np.concatenate(U),val,wid,M)
        if caps:
            for i,g in ((0,-1),(-1,1)): c=P[i]; W=np.concatenate([[c],V[i][:-1]]); F2=[(0,1+j,1+(j+1)%n) for j in range(n)]; s.add(part,W,np.tile(t[i]*g,(len(W),1)),F2 if g>0 else [f[::-1] for f in F2],None,val,wid,M)
    def sphere(s,part,M,r,n=14,val=.5,wid=0): a=np.linspace(-np.pi/2,np.pi/2,n//2+2); s.lathe(part,M,[(max(1e-5,r*np.cos(t)),r*np.sin(t)) for t in a],n,val,wid,crease=3.)
    def extrude(s,part,M,pts,z0,z1,bev=0.,val=.5,wid=0,uvs=1.,smooth=()):
        """a flat outline (x,y), anticlockwise, given thickness from z0 to z1; any shape without holes. bev: bevelled rim. smooth: numbers of the corners that are round"""
        import bpy, mathutils.geometry as G
        p=np.asarray(pts,float); n=len(p); e=np.roll(p,-1,0)-p; en=np.c_[e[:,1],-e[:,0]]; en/=np.maximum(1e-9,np.linalg.norm(en,axis=1))[:,None]; vn=en+np.roll(en,1,0); vn/=np.maximum(.35,(vn*en).sum(1))[:,None]; tri=np.array(G.tessellate_polygon([[(a,b,0) for a,b in p]])); ar=[(p[t[1]]-p[t[0]])[0]*(p[t[2]]-p[t[0]])[1]-(p[t[1]]-p[t[0]])[1]*(p[t[2]]-p[t[0]])[0] for t in tri]; tri=np.array([t if a>0 else t[::-1] for t,a in zip(tri,ar)]); q=p-vn*bev
        for z,g in ((z1,1),(z0,-1)): s.add(part,np.c_[q,np.full(n,z)],np.tile((0,0,g),(n,1)),tri if g>0 else tri[:,::-1],q*uvs,val,wid,M)
        sm=set(smooth); L=0
        for i in range(n):
            j=(i+1)%n; l=np.linalg.norm(e[i]); na=en[i] if i not in sm else en[i]+en[i-1]; nb=en[i] if j not in sm else en[i]+en[j]; na=na/np.linalg.norm(na); nb=nb/np.linalg.norm(nb); uv=np.array([(L,z0),(L+l,z0),(L+l,z1),(L,z1)])*uvs; L+=l
            V=[(*p[i],z0+bev),(*p[j],z0+bev),(*p[j],z1-bev),(*p[i],z1-bev)]; s.add(part,V,[(*na,0),(*nb,0),(*nb,0),(*na,0)],[(0,1,2),(0,2,3)],uv,val,wid,M)
            if bev: 
                for z,zz,g in ((z1-bev,z1,1),(z0+bev,z0,-1)): V=[(*p[i],z),(*p[j],z),(*q[j],zz),(*q[i],zz)]; s.add(part,V,[(*na,0),(*nb,0),(0,0,g),(0,0,g)],[(0,1,2),(0,2,3)] if g>0 else [(0,2,1),(0,3,2)],uv,val,wid,M)
    def arrays(s):
        R={}
        for k,L in s.P.items(): R[k]=dict(V=np.concatenate(L['V']),N=np.concatenate(L['N']),F=np.concatenate(L['F']),U=np.concatenate(L['U']),A=np.concatenate(L['A']),I=np.concatenate(L['I']))
        return R
    def save(s,name,lit=(),power=1.,dist=.45,rays=128,grid=.012,fine=('ground',),skip=(),colour=(1,.62,.28),meta=None,emit=None,bounces=1,soft=2,lamps=None,reach=3.):
        """lit: parts that give light (emit(val) → strength); fine: parts whose corners keep a measurement of their own; skip: parts that are not measured but still throw shade"""
        import time; from shade import shade,soften; t0=time.time(); R=s.arrays(); V=[];N=[];F=[];E=[];fi=[];n=0
        for k,a in R.items():
            f=a['F']; z=np.linalg.norm(np.cross(a['V'][f[:,1]]-a['V'][f[:,0]],a['V'][f[:,2]]-a['V'][f[:,0]]),axis=1)>1e-12; a['F']=f=f[z]; V.append(a['V']); N.append(a['N']); F.append(f+n); n+=len(a['V']); fi.append(np.full(len(a['V']),k in fine)); val=a['A'][f].mean(1); E.append(power*(emit(val) if emit else np.ones(len(f))) if k in lit else np.zeros(len(f)))
        keep=np.concatenate([np.full(len(a['V']),k not in skip) for k,a in R.items()]); V=np.concatenate(V); N=np.concatenate(N); F=np.concatenate(F); E=np.concatenate(E); fi=np.concatenate(fi); ao=np.ones(len(V)); gl=np.zeros(len(V))
        import shade as S; idx=np.flatnonzero(keep); mp_=np.full(len(V),-1); mp_[idx]=np.arange(len(idx))
        # all triangles stand in the way, only the kept corners are measured
        full=F; A,Gl=S.shade(V,N,full,E,dist,rays,grid,fine=fi,bounces=bounces if lit else 0,lamps=lamps,reach=reach) if len(idx)==len(V) else S.shade_part(V,N,full,E,idx,dist,rays,grid,fi,bounces if lit else 0,lamps,reach)
        blob=bytearray(); meta_={}; o=0
        for k,a in R.items():
            m=len(a['V']); ak,gk=A[o:o+m],Gl[o:o+m]; o+=m
            if k in fine: ak=soften(ak,a['F'],1); gk=soften(gk,a['F'],soft)
            G3=np.clip(gk,0,4)[:,None]*np.array(colour); e=dict(position=a['V'].astype('f4'),normal=np.round(a['N']*32767).astype('i2'),uv=a['U'].astype('f4'),ao=np.round(np.clip(ak,0,1)*255).astype('u1'),gl=np.round(np.clip(np.sqrt(G3/4),0,1)*255).astype('u1'),val=a['A'].astype('f4'),wid=a['I'].astype('f4'),index=a['F'].astype('u4')); meta_[k]={}
            for q,x in e.items():
                blob+=b'\0'*(-len(blob)%4); meta_[k][q]=[len(blob),int(x.size),x.dtype.str]; blob+=x.tobytes()
            print(f"  {k}: {m} corners, {len(a['F'])} triangles, shade {ak.mean():.2f}, light {gk.mean():.3f}",flush=True)
        os.makedirs(OUT,exist_ok=True); json.dump(dict(parts=meta_,**(meta or {})),open(OUT+name+'.json','w')); open(OUT+name+'.bin','wb').write(bytes(blob)); print(name,len(blob)>>10,'KiB',f'{time.time()-t0:.0f}s',flush=True)
def _inside(P,q):
    c=np.zeros(len(q),bool)
    for (x0,y0),(x1,y1) in zip(P,np.roll(P,-1,0)): c^=((y0>q[:,1])!=(y1>q[:,1]))&(q[:,0]<(x1-x0)*(q[:,1]-y0)/(y1-y0+1e-12)+x0)
    return c
def _dist(P,q):
    d=np.full(len(q),1e9)
    for a,b in zip(P,np.roll(P,-1,0)): e=b-a; t=np.clip(((q-a)@e)/(e@e+1e-12),0,1); d=np.minimum(d,np.linalg.norm(q-a-t[:,None]*e,axis=1))
    return d
def flat(K,part,M,pts,step,uvs=1.,val=.5,wid=0,holes=()):
    """a flat outline (x,y), seen from +z, filled with a fine net (for the baked light); holes: outlines that are left out"""
    import bpy, mathutils.geometry as G; from mathutils import Vector
    def dense(p):
        p=np.asarray(p,float); o=[]
        for a,b in zip(p,np.roll(p,-1,0)): m=max(1,int(round(np.linalg.norm(b-a)/step))); o+=[a+(b-a)*t/m for t in range(m)]
        return np.array(o)
    p=dense(pts); H=[dense(h) for h in holes]; lo,hi=p.min(0),p.max(0); q=np.array([(x,y) for x in np.arange(lo[0]+step/2,hi[0],step) for y in np.arange(lo[1]+step/2,hi[1],step)]); q=q[_inside(p,q)]; q=q[_dist(p,q)>step*.5]
    for h in H: q=q[~_inside(h,q)]; q=q[_dist(h,q)>step*.5]
    al=[p]+H; e=[];o=0
    for c in al: n=len(c); e+=[(o+i,o+(i+1)%n) for i in range(n)]; o+=n
    P=np.concatenate(al+[q]); r=G.delaunay_2d_cdt([Vector(v) for v in P],e,[],0,1e-7); V=np.array([tuple(v) for v in r[0]]); F=np.array(r[2]); c=V[F].mean(1); k=_inside(p,c)
    for h in H: k&=~_inside(h,c)
    F=F[k]; cr=(V[F[:,1]]-V[F[:,0]])[:,0]*(V[F[:,2]]-V[F[:,0]])[:,1]-(V[F[:,1]]-V[F[:,0]])[:,1]*(V[F[:,2]]-V[F[:,0]])[:,0]; F[cr<0]=F[cr<0][:,::-1]; K.add(part,np.c_[V,np.zeros(len(V))],np.tile((0,0,1),(len(V),1)),F,V*uvs,val,wid,M)
