# the cap of the rower was cut off flat at the back (z = -345): a dome that goes on with the slope of the cloth closes it. Reads v9b/tmpj/rower-open.bin (or the file in place the first time)
import numpy as np,struct,sys; sys.path.insert(0,'ep9b'); import holes as H
k='rower'; p,q,ix,w,s,_=H.load(k); u,first,L=H.loops(p,ix); assert len(L)==1,'already closed'; l=np.array(L[0]); V=first[l]; n0=len(p); n=len(l)
c=np.array([0,317.,-345.]); P=p[V].astype(float); c[:2]=P[:,:2].mean(0); d=P[:,:2]-c[:2]; r=np.linalg.norm(d,axis=1); rad=d/r[:,None]
# normals in place: mean over all doubles of a corner
N=q[V].astype(float)/32767; nr=(N[:,:2]*rad).sum(1); nz=-N[:,2]; sl=np.clip(nr/np.maximum(nz,.15),0,2.2)
for _ in range(12): sl=(np.roll(sl,1)+2*sl+np.roll(sl,-1))/4
h=float(np.mean(sl*r)*.5); print('slope',sl.min().round(2),sl.max().round(2),'height',round(h,1))
K=16; R=[1-(i+1)/K for i in range(K-1)]; pts=[P]; 
def z(t):
    a=-sl*r; t2=t*t;t3=t2*t; return (2*t3-3*t2+1)*h+(t3-t2)*a*1.0+0*t
for t in R: pts.append(np.column_stack([c[0]+d[:,0]*t,c[1]+d[:,1]*t,-345-z(t)]))
new=np.concatenate(pts[1:]+[np.array([[c[0],c[1],-345-h]])]); idr=[V]+[n0+i*n+np.arange(n) for i in range(K-1)]; mid=n0+(K-1)*n
tri=[]
for a,b in zip(idr[:-1],idr[1:]):
    a2,b2=np.roll(a,-1),np.roll(b,-1); tri+= [np.column_stack([a2,a,b]),np.column_stack([a2,b,b2])]
a=idr[-1]; tri.append(np.column_stack([np.roll(a,-1),a,np.full(n,mid)])); tri=np.concatenate(tri)
PP=np.concatenate([p,new]).astype('<f4'); fn=np.cross(PP[tri[:,1]]-PP[tri[:,0]],PP[tri[:,2]]-PP[tri[:,0]]); NN=np.zeros((len(PP),3)); [np.add.at(NN,tri[:,j],fn) for j in range(3)]; NN=NN[n0:]; NN/=np.linalg.norm(NN,axis=1)[:,None]
old=np.cross(p[ix[:,1]]-p[ix[:,0]],p[ix[:,2]]-p[ix[:,0]]); sg=np.sign((old*(q[ix[:,0]])).sum(1)).mean(); print('outward',sg, 'dome nz',NN[:,2].mean().round(2)); 
if NN[:,2].mean()>0: tri=tri[:,::-1]; NN=-NN
if sg<0: tri=tri[:,::-1]
# soft form (for the light) and weights go over from the rim to the middle
S=s[V].astype(float); f=np.concatenate([np.full(n,1-t) for t in R]+[[1.]]); S0=np.concatenate([S]*(K-1)+[S.mean(0)[None]]); nn=NN*127; SS=S0*(1-f[:,None])+nn*f[:,None]; SS=SS/np.linalg.norm(SS,axis=1)[:,None]*127; W=np.concatenate([w[V]]*(K-1)+[np.zeros((1,2),'u1')]); print('weights at the rim',w[V].max(0))
p2=PP; q2=np.concatenate([q,(NN*32767).astype('<i2')]); i2=np.concatenate([ix,tri]).astype('<u4'); w2=np.concatenate([w,W]).astype('u1'); s2=np.concatenate([s,np.round(SS).astype('i1')]); m=len(p2)
open(H.D+k+'.bin','wb').write(struct.pack('<2I',m,i2.size)+p2.tobytes()+q2.astype('<i2').tobytes()+(b'\0\0' if m%2 else b'')+i2.tobytes()+w2.tobytes()+s2.tobytes()); print(m,len(i2))
