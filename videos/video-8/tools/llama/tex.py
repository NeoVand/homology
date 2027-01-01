# the colours of the face: the side and the front of ref_sheet.png, without eyes, without the grey behind, on one sheet (left: the side, right: one half of the front). Same px as head.py
import cv2,numpy as np
R=cv2.imread('ref_sheet.png').astype(np.float32); H=900
def prep(x0,x1,mir,eye,er):
    a=R[:H,x0:x1].copy(); g=cv2.cvtColor(a.astype(np.uint8),cv2.COLOR_BGR2HSV); bg=(g[...,1]<16)&(g[...,2]<140); n,l,s,_=cv2.connectedComponentsWithStats(bg.astype(np.uint8)); big=np.zeros(bg.shape,bool)
    for i in range(1,n):
        if s[i,4]>6000: big|=l==i
    big=cv2.dilate(big.astype(np.uint8),np.ones((25,25))).astype(bool); m=big.astype(np.uint8)*255
    yy,xx=np.mgrid[:a.shape[0],:a.shape[1]]; e=((xx-eye[0])/er[0])**2+((yy-eye[1])/er[1])**2<1; me=e.astype(np.uint8)*255
    ok=((me==0)&(m==0)).astype(np.float32); den=cv2.GaussianBlur(ok,(0,0),20)+1e-4; fill=cv2.GaussianBlur(a*ok[...,None],(0,0),20)/den[...,None]; wm=cv2.GaussianBlur(me.astype(np.float32)/255,(0,0),6)[...,None]; b=a*(1-wm)+fill*wm
    # beyond the outline: the nearest hair, going over into the mean
    d,lab=cv2.distanceTransformWithLabels((m>0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); ys,xs=np.where(m==0); lut=np.zeros((lab.max()+1,2),int); lut[lab[ys,xs]]=np.stack([ys,xs],1); src=lut[lab]; f=b[src[...,0],src[...,1]].astype(np.float32); f2=cv2.GaussianBlur(f,(0,0),14); w=np.clip(d/12,0,1)[...,None]; lum=f2@np.array([.114,.587,.299],np.float32); f2=f2*.45+.55*lum[...,None]*np.array([.90,.985,1.03],np.float32); f=np.where((m>0)[...,None],f*(1-w)+f2*w,b.astype(np.float32)); return f
side=prep(0,800,False,(452,519),(84,50)); fr=prep(1097,1347,False,(1250-1097,517),(60,50))
# even light: a very soft picture of the brightness is taken out half way
def even(x):
    g=cv2.cvtColor(x.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32); s=cv2.GaussianBlur(g,(0,0),60); return np.clip(x*((215/np.maximum(s,60))**.45)[...,None],0,255)
def calm(x,x0):    # the warm light that the throat and the neck caught from below is taken out; the brown inside the ears stays
    h,w=x.shape[:2]; yy,xx=np.mgrid[:h,:w]; lum=x@np.array([.114,.587,.299],np.float32); cream=lum[...,None]*np.array([.925,.99,1.045],np.float32); k=np.clip((yy-560)/110,0,1); k=np.maximum(k,.35*np.clip((yy-450)/60,0,1)); k=.72*k; return x*(1-k[...,None])+cream*k[...,None]
side,fr=calm(side,0),calm(fr,1)
o=np.hstack([even(side),even(fr)]); print(o.shape); cv2.imwrite('/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/llama_face.webp',o.astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,95]); cv2.imwrite('/tmp/claude-0/s/522685247607/scratchpad/series/ep08/look/w/tex.jpg',o)
