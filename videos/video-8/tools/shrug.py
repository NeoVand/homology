# shrug.py gp|kid : five drawn moments and what lies between → static/v8/shrug.webp, turnkid.webp (tiles), as pieces of the picture room_a
import cv2,numpy as np,sys
V='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/'; w0=sys.argv[1]; A,B=[cv2.imread(f'art/{n}.png') for n in('room_a','room_b')]
x0,y0,x1,y1=(2880,608,3840,1888) if w0=='gp' else (416,576,992,1680); a,b=A[y0:y1,x0:x1],B[y0:y1,x0:x1]; h,w=a.shape[:2]; cut=lambda f,i:cv2.imread(f'art/mid-{f}.png')[:,(x1-x0)*i:(x1-x0)*(i+1)]; P=[cut(*z) for z in([('gq3',0),('gq4',0),('gq4',1),('gq1',1),('gq4',2),('gq3',2)] if w0=='gp' else [('kid',0),('kid',1),('kid',2)])]
def reg(p):
    S=cv2.SIFT_create(6000); g=lambda i:cv2.cvtColor(i,cv2.COLOR_BGR2GRAY); k1,d1=S.detectAndCompute(g(p),None)
    k2,d2=S.detectAndCompute(g(a),None); m=[x for x,y in cv2.BFMatcher().knnMatch(d1,d2,k=2) if x.distance<.72*y.distance]; T,inl=cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in m]),np.float32([k2[x.trainIdx].pt for x in m]),ransacReprojThreshold=4); print('fit',int(inl.sum()),'of',len(m),np.round(T,3).tolist()); q=cv2.warpAffine(p,T,(w,h),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0)); v=cv2.warpAffine(np.ones(p.shape[:2],'f4'),T,(w,h)); v=np.clip((cv2.GaussianBlur(cv2.erode(v,np.ones((25,25))),(0,0),8)),0,1)[...,None]; lum=q.astype('f4'); s=(v[...,0]>.9); gain=np.median(a[s].astype('f4'),0)/np.maximum(np.median(lum[s],0),1); ex=np.clip(np.minimum(lum[...,0],lum[...,2])-lum[...,1]-34,0,255); lum[...,0]-=ex*.95; lum[...,2]-=ex*.6; return lum*v+a.astype('f4')*(1-v)
R=[a.astype('f4')]+[reg(p) for p in P]+([b.astype('f4')] if w0=='kid' else []); sb=(np.median(a.reshape(-1,3).astype('f4'),0)/np.median(b.reshape(-1,3).astype('f4'),0)); print('light of the last',sb)
gx,gy=np.meshgrid(np.arange(w,dtype='f4'),np.arange(h,dtype='f4')); G=lambda i:cv2.cvtColor(i.astype('u1'),cv2.COLOR_BGR2GRAY); D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(1); D.setPatchSize(14); D.setPatchStride(5); D.setVariationalRefinementIterations(10)
ed=np.minimum(np.minimum(gx,w-1-gx if w0=='kid' else gx),np.minimum(gy,h-1-gy)); e=np.clip(ed/50,0,1)[...,None]; out=[]; N=3 if w0=='kid' else 2
for i in range(len(R)-1):
    p,q=R[i],R[i+1]; F,K=[cv2.GaussianBlur(z,(0,0),3) for z in(D.calc(G(p),G(q),None),D.calc(G(q),G(p),None))]
    for j in range(N):
        t=j/N; u,v=F.copy(),K.copy()
        for _ in range(3): u=cv2.remap(F,gx-t*u[...,0],gy-t*u[...,1],cv2.INTER_LINEAR); v=cv2.remap(K,gx-(1-t)*v[...,0],gy-(1-t)*v[...,1],cv2.INTER_LINEAR)
        s=np.clip((t-.5)*1.8+.5,0,1); out.append((1-s)*cv2.remap(p,gx-t*u[...,0],gy-t*u[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)+s*cv2.remap(q,gx-(1-t)*v[...,0],gy-(1-t)*v[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE))
out.append(R[-1]); RA=cv2.imread(V+'room_a.webp',-1)[y0:y1,x0:x1]; al=RA[...,3]; T=[]
for f in out: f=np.clip(f,0,255)*e+a.astype('f4')*(1-e); f=f.copy(); f[al<250]=RA[...,:3][al<250]; T.append(np.dstack([(f+.5).clip(0,255).astype('u1'),al]))
cols=7; T+=[T[-1]]*(-len(T)%cols); S=np.vstack([np.hstack(T[r:r+cols]) for r in range(0,len(T),cols)]); nm='shrug' if w0=='gp' else 'turnkid'; cv2.imwrite(V+nm+'.webp',S,[cv2.IMWRITE_WEBP_QUALITY,91]); print(nm,S.shape,len(out),'pictures'); cv2.imwrite(f'look/w/{nm}.jpg',cv2.resize(S[...,:3],None,fx=.33 if w0=='gp' else .45,fy=.33 if w0=='gp' else .45,interpolation=cv2.INTER_AREA))
