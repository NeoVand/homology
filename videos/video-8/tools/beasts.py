# beasts.py : cat, tortoise, owl, fox: clean sheets of 4 × 2 pictures, every one brought to the same place → static/v8/*.webp; prints where their feet are
import cv2,numpy as np
V='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/'
for n in('cat8','tort8','owl8','fox8'):
    S=cv2.imread(f'art/{n}.png',-1).astype('f4')/255; C=[S[1080*(k//4):1080*(k//4)+1080,960*(k%4):960*(k%4)+960].copy() for k in range(8)]; O=[]; B=[]
    for f in C:
        a=np.clip((f[...,3]-.16)/.78,0,1); m=(a>.5).astype('u1'); c,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); k=(l==1+int(np.argmax(st[1:,4]))).astype('u1'); d=cv2.distanceTransform(1-k,cv2.DIST_L2,5); a*=np.clip((10-d)/5,0,1); f[...,3]=a; O.append(f); ys,xs=np.where(a>.5); lo=a[int(ys.max()-90):int(ys.max()+1)]; B.append((ys.max(),np.where((lo>.5).any(0))[0].mean(),xs.min(),xs.max(),ys.min()))
    B=np.array(B); gy=np.median(B[:,0]); gx=np.median(B[:,1]); R=[]
    for f,b in zip(O,B):
        dx=(gx-b[1]) if n!='tort8' else 0.; M=np.float32([[1,0,dx],[0,1,gy-b[0]]]); p=f.copy(); p[...,:3]*=p[...,3:]; p=cv2.warpAffine(p,M,(960,1080),flags=cv2.INTER_LINEAR); al=np.maximum(p[...,3:],1e-4); p[...,:3]=np.clip(p[...,:3]/al,0,1); R.append(cv2.resize(p,(640,720),interpolation=cv2.INTER_AREA))
    T=np.vstack([np.hstack(R[:4]),np.hstack(R[4:])]); cv2.imwrite(V+n+'.webp',(T*255+.5).clip(0,255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,92]); print(n,'ground at',round(gy/1080,4),'middle',round(gx/960,3),'moved by',np.round(gy-B[:,0]).tolist(),np.round(gx-B[:,1]).tolist(),'box',B[:,2].min(),B[:,3].max(),B[:,4].min())
