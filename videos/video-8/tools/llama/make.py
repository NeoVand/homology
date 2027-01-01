# the llama: a body as a distance field (from our own side view, 1.78 m high), then a skin with bones, lengths of wool and colours. Looks along +z, y up, x = its left (+)
import numpy as np, json, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
import head as HD
def L(a): return np.array(a,float)
def cap(P,a,b,ra,rb,sx=1.0):      # a rod that gets thinner; sx squeezes it in x
    a,b=L(a),L(b); Q=P.copy(); m=(a[0]+b[0])/2; Q=Q-0; Q[...,0]=(Q[...,0]-m)/sx+m; a2,b2=a.copy(),b.copy(); a2[0]=(a[0]-m)/sx+m; b2[0]=(b[0]-m)/sx+m
    d=b2-a2; h=np.clip(((Q-a2)@d)/(d@d),0,1); return (np.linalg.norm(Q-a2-h[...,None]*d,axis=-1)-(ra+(rb-ra)*h))*min(1,sx)
def ell(P,c,r,rot=None):
    Q=P-L(c)
    if rot is not None:
        ax,an=rot; c_,s_=np.cos(an),np.sin(an); i,j=[(1,2),(2,0),(0,1)][ax]; A=Q[...,i]*c_+Q[...,j]*s_; B=-Q[...,i]*s_+Q[...,j]*c_; Q=Q.copy(); Q[...,i],Q[...,j]=A,B
    r=L(r); k0=np.linalg.norm(Q/r,axis=-1); k1=np.linalg.norm(Q/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-9)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
# the bones: name, from, to, parent
J=dict(pelvis=[0,.90,-.42],chest=[0,.92,.34],n0=[0,1.02,.46],n1=[0,1.27,.545],n2=[0,1.475,.585],head=[0,1.56,.615],nose=[0,1.515,.815],earL=[.058,1.632,.557],earLt=[.058,1.787,.625],tail=[0,1.03,-.58],tailt=[0,.90,-.70],
 fh=[.115,.80,.37],fe=[.125,.605,.315],fk=[.115,.345,.325],ff=[.112,.085,.300],ft=[.112,.022,.340],
 hh=[.120,.84,-.42],hs=[.135,.625,-.350],hk=[.118,.395,-.535],hf=[.112,.085,-.520],ht=[.112,.022,-.475])
for k in list(J):
    if k in('earL','earLt'): J[k.replace('L','R')]=[-J[k][0]]+J[k][1:]
    if len(k)==2 and k[0] in 'fh' and k not in('n0',): J[k+'R']=[-J[k][0]]+J[k][1:]
B=[('pelvis','pelvis','chest',None),('chest','chest','n0','pelvis'),('neck1','n0','n1','chest'),('neck2','n1','n2','neck1'),('head','n2','nose','neck2'),('earL','earL','earLt','head'),('earR','earR','earRt','head'),('tail','tail','tailt','pelvis')]
for s in('','R'): B+=[('f1'+s,'fh'+s,'fe'+s,'chest'),('f2'+s,'fe'+s,'fk'+s,'f1'+s),('f3'+s,'fk'+s,'ff'+s,'f2'+s),('f4'+s,'ff'+s,'ft'+s,'f3'+s),('h1'+s,'hh'+s,'hs'+s,'pelvis'),('h2'+s,'hs'+s,'hk'+s,'h1'+s),('h3'+s,'hk'+s,'hf'+s,'h2'+s),('h4'+s,'hf'+s,'ht'+s,'h3'+s)]
def body(P):
    M=np.stack([np.abs(P[...,0]),P[...,1],P[...,2]],-1)
    d=ell(P,[0,.850,-.05],[.215,.245,.50]); d=smin(d,ell(P,[0,.885,-.40],[.205,.230,.225]),.08); d=smin(d,ell(P,[0,.89,.36],[.195,.250,.225]),.09)
    d=smin(d,cap(P,[0,1.00,.44],J['n1'],.150,.098,.90),.12); d=smin(d,cap(P,J['n1'],[0,1.490,.585],.096,.066,.94),.05); d=smin(d,cap(P,[0,1.48,.585],[0,1.575,.570],.066,.058),.03)
    # legs
    fl=cap(M,[.095,.84,.37],J['fe'],.105,.066); fl=smin(fl,cap(M,J['fe'],J['fk'],.060,.036),.03); fl=smin(fl,ell(M,J['fk'],[.034,.044,.038]),.02); fl=smin(fl,cap(M,J['fk'],J['ff'],.031,.025),.015); fl=smin(fl,ell(M,J['ff'],[.029,.032,.031]),.015); fl=smin(fl,cap(M,J['ff'],[.112,.030,.325],.026,.030),.012)
    hl=cap(M,[.10,.86,-.40],J['hs'],.145,.088); hl=smin(hl,cap(M,J['hs'],J['hk'],.078,.036),.045); hl=smin(hl,ell(M,[.118,.402,-.546],[.030,.046,.036]),.02); hl=smin(hl,cap(M,J['hk'],J['hf'],.032,.026),.018); hl=smin(hl,ell(M,J['hf'],[.029,.032,.031]),.015); hl=smin(hl,cap(M,J['hf'],[.112,.030,-.495],.026,.030),.012)
    # two toes each, with a cleft between them
    def toes(z): a=ell(M,[.0975,.020,z],[.0155,.024,.036]); b=ell(M,[.1265,.020,z],[.0155,.024,.036]); return np.minimum(a,b)
    fl=smin(fl,toes(.345),.008); hl=smin(hl,toes(-.473),.008)
    d=smin(d,smin(fl,hl,.01),.055)
    d=smin(d,smin(cap(P,J['tail'],[0,1.02,-.66],.055,.060),cap(P,[0,1.02,-.66],[0,.90,-.69],.060,.040),.03),.04)
    return d
def head(P): return HD.field(P)
def field(P,hq=False): return smin(body(P),head(P),.016)
def grid(lo,hi,h): return [np.arange(a,b+h,h) for a,b in zip(lo,hi)]
def mesh(f,lo,hi,h,cut=None):
    X=grid(lo,hi,h); V=np.empty([len(x) for x in X],np.float32)
    for i,x in enumerate(X[0]): P=np.stack(np.meshgrid([x],X[1],X[2],indexing='ij'),-1); V[i]=f(P)[0]
    v,fa,_,_=marching_cubes(V,0,spacing=(h,h,h)); return v+np.array([x[0] for x in X]),fa
Ycut=1.47
lo=[-.31,-.006,-.86]; hi=[.31,1.60,.70]
fb=lambda P:np.maximum(field(P),0*P[...,0]+(-1))  # all
A=mesh(field,[-.31,-.006,-.86],[.31,1.84,.90],float(sys.argv[1]) if len(sys.argv)>1 else .008); print('body',len(A[0]),len(A[1]))
v,f=A
# finer head: cut both at a slanted plane and use the fine one above it: simply mesh the head box finely and take the triangles on either side
plane=lambda p:(p[:,1]-1.44)+.35*(p[:,2]-.56)
from concurrent.futures import ProcessPoolExecutor
def slab_(a): i,h,lo,hi=a; X=grid(lo,hi,h); return field(np.stack(np.meshgrid([i*h],X[1],X[2],indexing='ij'),-1))[0].astype(np.float32)
def half(lo,hi,h):   # one half, and its mirror picture: exactly symmetrical
    n=int(np.ceil(hi[0]/h))+1
    with ProcessPoolExecutor(4) as ex: A_=np.stack(list(ex.map(slab_,[(i,h,lo,hi) for i in range(n)],chunksize=6)))
    A_=np.concatenate([A_[:0:-1],A_]); v,fa,_,_=marching_cubes(A_,0,spacing=(h,h,h)); return v+np.array([-(n-1)*h,lo[1],lo[2]]),fa
H=half([0,1.37,.42],[.125,1.81,.86],.00125); print('head',len(H[0]))
def keep(v,f,m): k=m[f].all(1); f=f[k]; u,i=np.unique(f,return_inverse=True); return v[u],i.reshape(f.shape)
vb,fb_=keep(v,f,plane(v)<.012); vh,fh=keep(*H,plane(H[0])>-.004)   # they overlap by a little; wool covers it
vb=vb.astype(np.float32); vh=vh.astype(np.float32)
tb=int(sys.argv[2]) if len(sys.argv)>2 else 46000
if len(fb_)>tb: vb,fb_=fs.simplify(vb,fb_.astype(np.int32),target_count=tb)
vh,fh=fs.simplify(vh,fh.astype(np.int32),target_count=int(sys.argv[3]) if len(sys.argv)>3 else 76000)
V=np.concatenate([vb,vh]); F=np.concatenate([fb_,fh+len(vb)]); print('all',len(V),len(F))
# put the points back on the surface, normals from the field
def grad(P,e=.0015):
    g=np.stack([field(P+e*np.eye(3)[i])-field(P-e*np.eye(3)[i]) for i in range(3)],-1); return g/np.maximum(np.linalg.norm(g,axis=-1,keepdims=True),1e-9)
for _ in range(2): V=V-grad(V)*field(V)[:,None]*.9
N=grad(V,.003); hd=V[:,1]>1.47; N[hd]=grad(V[hd],.0011)
# bones
idx={b[0]:i for i,b in enumerate(B)}; D=np.zeros((len(V),len(B)))
rad=dict(pelvis=.22,chest=.20,neck1=.12,neck2=.09,head=.06,earL=.02,earR=.02,tail=.07,f1=.09,f2=.045,f3=.03,f4=.03,h1=.11,h2=.05,h3=.03,h4=.03)
for i,(n,a,b,_) in enumerate(B):
    a_,b_=L(J[a]),L(J[b]); d=b_-a_; h=np.clip(((V-a_)@d)/(d@d),0,1); D[:,i]=np.linalg.norm(V-a_-h[:,None]*d,axis=-1)-rad.get(n,rad.get(n.replace('R',''),.05))
leg=np.array([b[0][0] in 'fh' and b[0][1:2].isdigit() for b in B]); right=np.array([b[0].endswith('R') for b in B])
D[:,leg&right]+=np.where(V[:,0]>0.0,9,0)[:,None]; D[:,leg&~right]+=np.where(V[:,0]<0.0,9,0)[:,None]
front=np.array([b[0][0]=='f' for b in B]); D[:,leg&front]+=np.where(V[:,2]<-.02,9,0)[:,None]; D[:,leg&~front]+=np.where(V[:,2]>-.02,9,0)[:,None]
for s in('earL','earR'): D[:,idx[s]]+=np.where((V[:,1]<1.615)|((V[:,0]>0)!=(s=='earL')),9,0)
bl=np.where(V[:,1]<.5,.022,np.where(V[:,1]>1.45,.030,.075))
m=D.min(1,keepdims=True); W=np.maximum(0,1-(D-m)/bl[:,None])**2; 
o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True)
# how long the wool is, and what is skin
y,z,x=V[:,1],V[:,2],np.abs(V[:,0]); st=lambda a,b,u:np.clip((u-a)/(b-a),0,1)**2*(3-2*np.clip((u-a)/(b-a),0,1))
T=.080*np.ones(len(V)); T*=st(.24,.66,y)*.84+.16; T=np.where(y<.20,.007+.006*st(.05,.2,y),T)
Q=HD.topx(V); qx,qy,qz=Q[:,0],Q[:,1],Q[:,2]
# the short hair of the face ends in a line from the base of the ear along the jaw to the throat
edge=np.interp(qy,[300,430,520,620,700,760,800,830],[640,652,648,645,612,545,440,330]); face=st(22,-22,qz-edge)*st(1.425,1.455,y) if False else (1-st(-22,26,qz-edge))*st(850,812,qy) if False else (1-st(-22,26,qz-edge))*(1-st(806,836,qy))
T=np.where(y>1.25,T*(1-.62*st(1.25,1.47,y)),T); top=(1-st(392,425,qy))*st(440,520,qz)*(1-st(95,125,qx)); ear=(1-st(405,440,qy))*(HD.ear(Q)*HD.S<.004); hair=.0040+.0030*st(300,560,qz)+.0085*top; muz=1-st(150,215,qz); hair=hair*(1-muz)+.0022*muz; lidr=1-st(1.18,1.50,np.linalg.norm(Q-HD.EYE,axis=-1)/HD.ER); hair=hair*(1-lidr)+.0009*lidr
T=T*(1-face)+hair*face; T=T*(1-ear)+.0046*ear; hoof=1-st(.034,.046,y); T=T*(1-hoof)+.0004*hoof; photo=(1-st(800,905,qy))*(1-st(700,790,qz))
tail=st(-.56,-.64,-(-z)) if False else (z<-.60)*(y>.80)*st(.60,.66,-z); T=T*(1-tail)+.080*tail
# shading in the folds: how deep below its neighbours (a few steps along the normal)
ao=np.ones(len(V))
for s_,a in((.03,.5),(.07,.35),(.14,.25)): ao-=a*np.clip(1-field(V+N*s_)/s_,0,1)
ah=np.ones(len(V))
for s_,a in((.003,.34),(.008,.34),(.02,.25)): ah-=a*np.clip(1-field(V+N*s_)/s_,0,1)
ao=np.where(hd,np.clip(ah,.04,1),ao)
ao=np.clip(ao,.12,1)
out=dict(n=len(V),f=len(F),bones=[dict(name=b[0],a=J[b[1]],b=J[b[2]],parent=(idx[b[3]] if b[3] else -1)) for b in B],joints=J)
NAME=sys.argv[4] if len(sys.argv)>4 else 'llama3'
with open(NAME+'.bin','wb') as g:
    for a,t in((V,'<f4'),(N,'<f4'),(np.stack([T,ao,hoof,photo],-1),'<f4'),(o,'u1'),(np.round(w*255),'u1'),(F,'<u4')): g.write(a.astype(t).tobytes())
json.dump(out,open(NAME+'.json','w')); import os; print(os.path.getsize(NAME+'.bin')/1e6,'MB')
