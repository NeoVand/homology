# shade.py : shade (ao) and light of lamps and windows (gl) for a whole model, by casting rays (embree), four processes. Points that lie close together and look the same way share one measurement.
import numpy as np, time, multiprocessing as mp
def _dirs(n,rng): u=rng.random((n,2)); r=np.sqrt(u[:,0]); a=6.28318*u[:,1]; return np.c_[r*np.cos(a),r*np.sin(a),np.sqrt(1-u[:,0])]           # cosine-weighted
def _work(a):
    from embreex import rtcore_scene as R; from embreex.mesh_construction import TriangleMesh
    i0,i1,seed,rays,use=a; sc=getattr(_work,'sc',None)
    if sc is None: sc=R.EmbreeScene(); TriangleMesh(sc,G['tri']); _work.sc=sc
    P,N=G['P'][i0:i1],G['N'][i0:i1]; n=len(P); rng=np.random.default_rng(seed); t=np.where(np.abs(N[:,:1])<.9,[[1.,0,0]],[[0,1.,0]]); u=np.cross(N,t); u/=np.linalg.norm(u,axis=1)[:,None]; v=np.cross(N,u); d=_dirs(n*rays,rng).reshape(n,rays,3)
    D=(d[...,:1]*u[:,None]+d[...,1:2]*v[:,None]+d[...,2:]*N[:,None]).reshape(-1,3).astype('f4'); O=np.repeat(P+N*G['eps'],rays,0).astype('f4'); h=sc.run(O,D,output=1); pr=h['primID']; tf=h['tfar']; hit=pr>=0
    oc=np.where(hit,np.clip(1-tf/G['dist'],0,1)**.6,0).reshape(n,rays).mean(1); em=np.zeros(n*rays); em[hit]=G['emit'][pr[hit]]
    if use is not None: em[hit]+=G['alb']*np.frombuffer(use,'f8')[pr[hit]]
    L=np.minimum(em,G['top']).reshape(n,rays).mean(1)
    for (lx,ly,lz,pw,rad) in G.get('lamps') or ():           # small lamps: measured straight, with a soft edge of their shadows
        v=np.array([lx,ly,lz])-P; r=np.linalg.norm(v,axis=1); c=(N*v).sum(1)/r; k=np.flatnonzero((c>0)&(r<G['reach']))
        if not len(k): continue
        m=12; j=rng.normal(size=(len(k)*m,3)); j/=np.linalg.norm(j,axis=1)[:,None]; o=np.repeat(P[k]+N[k]*G['eps']*3,m,0); q=np.array([lx,ly,lz])+j*rad-o; l=np.linalg.norm(q,axis=1); h=sc.run(o.astype('f4'),(q/l[:,None]).astype('f4'),output=1); p=h['primID']; free=(p<0)|(h['tfar']>l*.985)|((p>=0)&(G['emit'][np.maximum(p,0)]>0))|(h['tfar']>l-rad*2.2); L[k]+=free.reshape(-1,m).mean(1)*pw*c[k]/(r[k]**2+rad**2)
    return i0,1-oc,L
G={}
def shade(V,N,F,emit,dist=.45,rays=128,grid=.012,albedo=.42,bounces=1,fine=None,eps=4e-4,top=8.,procs=4,log=True,key_off=None,lamps=None,reach=3.):
    """V,N corners; F triangles; emit: light of every triangle; fine: corners that keep a measurement of their own. Gives ao, gl for every corner"""
    t0=time.time(); fine=np.zeros(len(V),bool) if fine is None else fine; q=np.round(V/grid).astype('i8'); nq=np.round(N*1.6).astype('i8')+2; key=((q[:,0]+5000)*10000+(q[:,1]+5000))*10000+(q[:,2]+5000); key=key*125+nq[:,0]*25+nq[:,1]*5+nq[:,2]; key[fine]=-1-np.arange(len(V))[fine]; key=key if key_off is None else np.where(np.isin(np.arange(len(V)),key_off),-10**12,key); _,first,inv=np.unique(key,return_index=True,return_inverse=True); inv=inv.ravel(); m=len(first); c=np.bincount(inv,minlength=m); nn=np.stack([np.bincount(inv,N[:,k],m) for k in range(3)],1); nn/=np.maximum(1e-9,np.linalg.norm(nn,axis=1))[:,None]
    G.update(P=V[first],N=nn,tri=V[F].astype('f4'),emit=np.asarray(emit,float),dist=dist,alb=albedo,eps=eps,top=top,lamps=lamps,reach=reach); ch=max(1,int(300000/rays)); J=[(i,min(m,i+ch),i) for i in range(0,m,ch)]; use=None
    for b in range(bounces+1):
        ao=np.zeros(m); gl=np.zeros(m)
        with mp.get_context('fork').Pool(procs) as pool:
            for i,a,g in pool.imap_unordered(_work,[(i,j,s+7919*b,rays if b else max(32,rays//2) if bounces else rays,use) for i,j,s in J]): ao[i:i+len(a)]=a; gl[i:i+len(g)]=g
        if log: print(f'  {m} places of {len(V)} corners, round {b+1}: {time.time()-t0:.0f}s',flush=True)
        if b<bounces: use=(gl[inv][F].mean(1)*(G['emit']<=0)).tobytes()
    return ao[inv],gl[inv]
def soften(x,F,n=1):                                        # a little smoothing along the edges of a fine net
    for _ in range(n):
        s=x.copy(); c=np.ones(len(x)); 
        for a,b in ((0,1),(1,2),(2,0)): np.add.at(s,F[:,a],x[F[:,b]]); np.add.at(c,F[:,a],1); np.add.at(s,F[:,b],x[F[:,a]]); np.add.at(c,F[:,b],1)
        x=s/c
    return x

def shade_part(V,N,F,emit,idx,dist,rays,grid,fine,bounces,lamps=None,reach=3.):   # like shade, but corners outside idx are not measured (ao 1, no light)
    mp_=np.zeros(len(V),bool); mp_[idx]=True; N2=N.copy(); V2=V.copy(); W=np.flatnonzero(~mp_); V2[W]=V[W[0]]; N2[W]=N[W[0]]
    a,g=shade(V,N,F,emit,dist,rays,grid,bounces=bounces,fine=fine&mp_,key_off=W,lamps=lamps,reach=reach); a[W]=1; g[W]=0; return a,g
