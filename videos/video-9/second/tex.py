# tex.py : the painted surfaces become tiles without a seam, evenly lit, with a relief (normal map) → static/v9b/t/<name>.jpg, <name>_n.jpg
import cv2,numpy as np,glob,os,sys
O='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v9b/t/'; os.makedirs(O,exist_ok=True)
S=dict(limestone=1.2,moss=3.2,slate=2.0,walnut=.9,brick=2.6,rooftile=3.0,slateroof=2.6,cobble=3.0,plaster=.8,grass=1.6,bronze=1.4)
def seamless(a,ax,w):                                     # the two ends run into each other over a soft band, along the cheapest cut (so no double picture)
    a=np.moveaxis(a,ax,0); n=len(a); A,B=a[:w],a[n-w:]; d=cv2.GaussianBlur(np.abs(A-B).sum(-1).astype('f4'),(0,0),2); C=d.copy()
    for j in range(1,C.shape[1]): p=np.pad(C[:,j-1],1,constant_values=1e9); C[:,j]+=np.minimum(np.minimum(p[:-2],p[1:-1]),p[2:])
    k=int(C[:,-1].argmin()); cut=np.zeros(C.shape[1],int)
    for j in range(C.shape[1]-1,-1,-1):
        cut[j]=k
        if j: q=range(max(0,k-1),min(w,k+2)); k=min(q,key=lambda t:C[t,j-1])
    m=(np.arange(w)[:,None]>=cut[None]).astype('f4'); m=cv2.GaussianBlur(m,(0,0),5)[...,None]; out=a[:n-w].copy(); out[:w]=A*m+B*(1-m); return np.moveaxis(out,0,ax)
for k,s in S.items():
    a=cv2.imread(f'art/tx_{k}.png').astype('f4')/255; L=cv2.GaussianBlur(a,(0,0),170,borderType=cv2.BORDER_REFLECT); a=np.clip(a/L*L.mean((0,1)),0,1)
    a=seamless(seamless(a,0,150),1,150); a=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_CUBIC); a=np.clip(a,0,1)
    g=cv2.cvtColor(a.astype('f4'),cv2.COLOR_BGR2GRAY); T=np.tile(g,(3,3)); h=(cv2.GaussianBlur(T,(0,0),1.1)*.6+cv2.GaussianBlur(T,(0,0),3)*.9+cv2.GaussianBlur(T,(0,0),8)*.8); h=h[1024:2048,1024:2048]; H=np.tile(h,(3,3)); dx=(np.roll(H,-1,1)-np.roll(H,1,1))[1024:2048,1024:2048]; dy=(np.roll(H,-1,0)-np.roll(H,1,0))[1024:2048,1024:2048]
    n=np.dstack([-dx*s*3.2,dy*s*3.2,np.ones_like(dx)]); n/=np.linalg.norm(n,axis=2)[...,None]; cv2.imwrite(O+k+'_n.jpg',((n[...,::-1]*.5+.5)*255).astype('u1'),[1,92]); cv2.imwrite(O+k+'.jpg',(a*255).astype('u1'),[1,92])
im=[np.tile(cv2.resize(cv2.imread(O+k+'.jpg'),(190,190),interpolation=cv2.INTER_AREA),(2,2,1)) for k in S]+[np.tile(cv2.resize(cv2.imread(O+'brick_n.jpg'),(190,190)),(2,2,1))]; cv2.imwrite('art/tex.jpg',np.vstack([np.hstack(im[i:i+6]) for i in (0,6)]))
