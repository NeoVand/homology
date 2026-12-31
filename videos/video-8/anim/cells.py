# cells.py sheet out [ref x0 y0 x1 y1] : cuts a sheet of 4 × 2 poses into cells, cleans the edges, brings the body in every cell to exactly the same place and the same brightness, and lays them out again → static/v8/<out>.webp and a preview strip
import sys,cv2,numpy as np
n,out,*r=[a for a in sys.argv[1:] if a!='-air']; S=cv2.imread(n+'.png',-1).astype('f4')/255; H,W=1080,960
F=[S[H*(k//4):H*(k//4)+H,W*(k%4):W*(k%4)+W].copy() for k in range(8)]
for f in F:
    a=np.clip((f[...,3]-.10)/.86,0,1); m=(a>.02).astype('u1'); c,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); k=1+int(np.argmax(st[1:,4])); keep=cv2.dilate((l==k).astype('u1'),np.ones((3,3))); dt=cv2.distanceTransform((a<.55).astype('u1'),cv2.DIST_L2,5); f[...,3]=a*keep*np.clip((11-dt)/5,0,1) # haze that hangs in the air away from the coat goes
x0,y0,x1,y1=map(int,r) if r else (150,400,620,600); L=lambda f:(f[...,:3].mean(2)*f[...,3]).astype('f4')
def shift(f,d): 
    p=f.copy(); p[...,:3]*=p[...,3:]; p=cv2.warpAffine(p,np.float32([[1,0,d[0]],[0,1,d[1]]]),(W,H),flags=cv2.INTER_LANCZOS4); p=np.clip(p,0,1); a=np.maximum(p[...,3:],1e-4); p[...,:3]=np.clip(p[...,:3]/a,0,1); return p
def edge(f): return (f[...,3])
B=F[0]; out_=[B]
for k in range(1,8):
    # the outline of the back and the rump, and the wool in it
    best=None; A0=np.dstack([B[...,3],L(B)])[y0:y1,x0:x1]
    M=np.eye(2,3,dtype='f4'); cc,M=cv2.findTransformECC(cv2.GaussianBlur(A0.sum(2),(0,0),4),cv2.GaussianBlur((F[k][...,3]+L(F[k])),(0,0),4)[y0:y1,x0:x1],M,cv2.MOTION_TRANSLATION,(3,300,1e-7),None,5); d=[-M[0,2],-M[1,2]]; bot=lambda f:np.where((f[...,3]>.5).sum(1)>8)[0].max(); d[1]=float(bot(B)-bot(F[k])) if '-air' not in sys.argv else d[1]; g=shift(F[k],d); w=g[y0:y1,x0:x1,3:]>.9; ga=(B[y0:y1,x0:x1,:3]*w).sum((0,1))/(g[y0:y1,x0:x1,:3]*w).sum((0,1)); g[...,:3]=np.clip(g[...,:3]*ga,0,1); print(k+1,'moved',round(float(d[0]),1),round(float(d[1]),1),'like',round(float(cc),3),'colour',np.round(ga,3)); out_.append(g)
T=np.zeros_like(S)
for k,f in enumerate(out_): T[H*(k//4):H*(k//4)+H,W*(k%4):W*(k%4)+W]=f; ys,xs=np.where(f[...,3]>.05); print(k+1,'box',xs.min(),ys.min(),xs.max(),ys.max(),end=' | ')
print(); cv2.imwrite(f'/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/{out}.webp',(T*255+.5).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,93]); cv2.imwrite(out+'-c.png',(T*255+.5).astype('u1'))
