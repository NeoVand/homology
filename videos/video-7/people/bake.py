# bake.py : from a pose to a small file: surface, one connected piece, normals, soft shadow between the fingers, nails and creases as frames
import numpy as np,time
from scipy.ndimage import gaussian_filter,map_coordinates,label
from skimage.measure import marching_cubes
import fast_simplification as fs
from model import *
OUT='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v6/'
def surface(H,pose,h=.10,obj=None,soft=.05,sig=.6):
    """obj(points in the hand's own frame, cm) -> distance (cm) of the thing that is held; the skin gives way to it"""
    pr,J=parts(H,pose); P=[np.zeros(3),pr['Wm'][:3]+pr['Wm'][3:6]*pr['Wm'][12]]; P+=[s[0:3]+s[3:6]*s[12] for F in [*pr['Fg'],pr['Th']] for s in F]; P=np.array(P); lo=P.min(0)-2.9; hi=P.max(0)+2.9; ax=[np.arange(a,b,h) for a,b in zip(lo,hi)]
    D=field(*ax,pr['Fg'],pr['Th'],pr['Pt'],pr['Pl'],pr['arch'],pr['Wt'],pr['Wm'],pr['El'],pr['Ek'],pr['Tr'],pr['Tk'],pr['Ca'],pr['Cr'],pr['bk'])
    if sig: D=gaussian_filter(D,sig*.1/h)
    # the wrist and the back of the hand run on without a seam
    X,Y=ax[0][:,None,None],ax[1][None,:,None]; w=ss(-7,-3.,X)*(1-ss(2.2,4.6,X)); w2=ss(1.,3.,X)*(1-ss(4.8,6.6,X))*ss(-.3,.6,Y); G=gaussian_filter(D,.55/h); D=D*(1-w)+G*w; G=gaussian_filter(D,(.34 if not H['bone'] else .08)/h); D=(D*(1-w2)+G*w2).astype('f4')
    if obj is not None:
        m=D<.5; G=np.stack(np.meshgrid(*ax,indexing='ij'),-1)[m]; o=-obj(G); d=D[m]; k=soft; q=np.maximum(k-np.abs(d-o),0)/k; D[m]=np.maximum(d,o)+q**3*k/6
    return D,ax,pr,J
def bake(D,ax,pr,J,tris=11000,occ=None,name=None,left=False,s=1.,P=(0,0,0),R=np.eye(3),hold=(0,0,0),turn=0.,sleeve=None):
    h=ax[0][1]-ax[0][0]; lo=np.array([a[0] for a in ax]); v,t,_,_=marching_cubes(D,0.); 
    # only the largest piece
    g=np.zeros(len(v),int); from_=__import__('scipy.sparse',fromlist=['x']); import scipy.sparse.csgraph as cg; n=len(v); A=from_.coo_matrix((np.ones(len(t)*3),(t.ravel(),np.roll(t,1,1).ravel())),(n,n)); nc,lab=cg.connected_components(A,False); big=np.bincount(lab).argmax(); pieces=nc; keep=lab==big; 
    if nc>1: idx=np.cumsum(keep)-1; t=idx[t[keep[t[:,0]]]]; v=v[keep]
    full=len(t); v2,t2=fs.simplify(v.astype('f4'),t.astype('i4'),target_count=min(tris,full),agg=7.0); v=v2.astype(float); t=t2
    # the points go back onto the surface
    Gs=[np.asarray(g_) for g_ in np.gradient(D)]; at=lambda f,q,o=1: map_coordinates(f,q.T,order=o,mode='nearest')
    for _ in range(3): d=at(D,v); g_=np.stack([at(g_,v) for g_ in Gs],1); v-=np.clip(d/(np.sum(g_*g_,1)+1e-9),-.7,.7)[:,None]*g_
    Ds=gaussian_filter(D,.9*.1/h); Gs=np.gradient(Ds); N=np.stack([at(g_,v) for g_ in Gs],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; p=v*h+lo
    if np.sum(np.einsum('ij,ij->i',np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),N[t[:,0]]))<0: t=t[:,::-1]
    # soft shadow: 48 directions, how far the way is free
    rng=np.random.default_rng(3); k=np.arange(48)+.5; ph=np.pi*(1+5**.5)*k; zz=1-2*k/48; dirs=np.stack([np.sqrt(1-zz*zz)*np.cos(ph),np.sqrt(1-zz*zz)*np.sin(ph),zz],1); ao=np.zeros(len(p)); W=np.zeros(len(p))
    for d in dirs:
        c=N@d; w=np.maximum(c,0); free=np.ones(len(p))
        for r in (.18,.35,.6,1.0,1.6,2.4):
            q=p+N*.06+d*r; f=at(D,(q-lo)/h); 
            if occ is not None: f=np.where(q[:,0]>1.,np.minimum(f,occ(q)),f)
            free=np.minimum(free,np.clip(.5+f/(r*.55),0,1)*(1 if r<1.7 else 1)+ (0 if r<1.0 else .25*(r-.6)))
        ao+=w*np.minimum(free,1); W+=w
    ao/=W+1e-9
    if sleeve is not None: e=(p-sleeve[0])@sleeve[1]; ao*=.22+.78*ss(-3.2,1.0,e)       # it gets dark inside the sleeve
    # rosy: fingertips and knuckles; palm side
    blush=np.zeros(len(p)); palm=np.zeros(len(p))
    for i,js in enumerate(J):
        a,F,L=js[2][:3]; tip=a+F[0]*L; blush=np.maximum(blush,.9*np.exp(-np.sum((p-tip)**2,1)/1.3))
        for (a,F,L,w,up),amp in zip(js[1:],(.75,.55)): q=p-a; blush=np.maximum(blush,amp*np.exp(-np.sum((q-F[1]*w[0]*.8)**2,1)/.55))
        a,F,L,w,up=js[0]
        if i<4: blush=np.maximum(blush,.7*np.exp(-np.sum((p-a-F[1]*w[0])**2,1)/.9))
    nails=[]; cr=[]
    for i,js in enumerate(J):
        a,F,L,w,up=js[2]; tl=L; c=.56 if i<4 else .55; hl=(.60 if i<4 else .74)*(w[1]/.66 if i<4 else 1); hw=w[1]*(.80 if i<4 else .80); C=a+F[0]*(L*c+.12)+F[1]*np.interp(c,[0,1/3,2/3,1],up); nails.append(np.r_[C,F[0],F[1],hl,hw])
        for j in (1,2):
            a,F,L,w,up=js[j]; F0=js[j-1][1]; T=unit(F[0]+F0[0]); U=unit(F[1]+F0[1]); cr.append(np.r_[a,T,U,w[0]])
    nails=np.array(nails); cr=np.array(cr)
    info=dict(pieces=pieces,full=full,tris=len(t),verts=len(p))
    if left:
        M=np.array([1,1,-1.]); p=p*M; N=N*M; t=t[:,::-1]
        for A_ in (nails,cr):
            for o in (0,3,6): A_[:,o:o+3]*=M
    if name:
        arm=pr['Wm'][3:6]*([1,1,-1] if left else [1,1,1])
        p=p*s; nl=nails.copy(); nl[:,:3]*=s; nl[:,9:]*=s; c2=cr.copy(); c2[:,:3]*=s; c2[:,9]*=s; mn=p.min(0); sc=(p.max(0)-mn).max()/65535; q=np.round((p-mn)/sc).astype('u2')
        ed=np.lexsort((t[:,0],)); t=t[ed]; b=np.array([len(p),t.size],'u4').tobytes()+np.r_[mn,sc,P,R.T.ravel(),s,nl.ravel(),c2.ravel(),hold,turn,arm,pr['Wm'][12]*s,pr['Wt'][8,0]*s,pr['Wt'][8,1:3].mean()*s].astype('f4').tobytes()+q.tobytes()+(N*32767).astype('i2').tobytes()+(np.stack([ao,blush],1)*255).clip(0,255).astype('u1').tobytes()+t.astype('u2').tobytes()
        open(OUT+f'hand_{name}.bin','wb').write(b); info['KB']=len(b)//1024
    return info
