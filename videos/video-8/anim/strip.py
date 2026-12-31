# strip.py : the grazing black llama and the gull as sheets of tiles
import sys,cv2,numpy as np,json
which=sys.argv[1]; sys.argv=['x']; exec(open('tween.py').read().split("if __name__")[0]); V='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/'
def save(n,F,cols):
    k=len(F); rows=-(-k//cols); F+=[F[0]*0]*(cols*rows-k); T=np.vstack([np.hstack(F[cols*r:cols*r+cols]) for r in range(rows)]); T=(np.clip(T,0,1)*255+.5).astype('u1'); cv2.imwrite(V+n+'.webp',T,[cv2.IMWRITE_WEBP_QUALITY,93]); print(n,k,'pictures',T.shape); json.dump({'n':k,'cols':cols,'rows':rows},open(n+'.json','w')); sh=T[...,:3]*(T[...,3:]/255.)+np.float32([70,30,20])*(1-T[...,3:]/255.); cv2.imwrite(n+'.jpg',cv2.resize(sh.astype('u1'),(1600,int(1600*T.shape[0]/T.shape[1])),interpolation=cv2.INTER_AREA))
def small(f,w,h): r=cv2.resize(pre(f),(w,h),interpolation=cv2.INTER_AREA); a=np.maximum(r[...,3:],1e-4); r[...,:3]/=a; return r
if which=='graze':
    PW=130; W=960+PW; padl=lambda f:np.hstack([np.zeros((1080,PW,4),'f4'),f]); A=[padl(f) for f in cells('llama_graze-c.png')]; B=[padl(f) for f in cells('graze2c-c.png')]; gx,gy=np.meshgrid(np.arange(W,dtype='f4'),np.arange(1080,dtype='f4')); 
    def fit(f,g,box):
        x0,y0,x1,y1=box; L=lambda f:cv2.GaussianBlur((f[...,:3].mean(2)*f[...,3]+.6*f[...,3]).astype('f4'),(0,0),2.5); m=np.zeros((1080,W),'u1'); m[y0:y1,x0:x1]=1; D=[np.where(q[...,3]>.5) for q in(f,g)]; M=np.eye(2,3,dtype='f4'); M[1,2]=D[1][0].max()-D[0][0].max(); M[0,2]=D[1][1].max()-D[0][1].max(); return cv2.findTransformECC(L(f),L(g),M,cv2.MOTION_AFFINE,(3,400,1e-7),m,5)
    cc,M=fit(A[4],B[0],(200+PW,380,900+PW,1010)); print('two drawings: like',round(float(cc),4),np.round(M,3).tolist())
    def put(f): p=np.clip(cv2.warpAffine(pre(f),M,(W,1080),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP),0,1); a=np.maximum(p[...,3:],1e-4); p[...,:3]=np.clip(p[...,:3]/a,0,1); return p
    B=[put(b) for b in B]; w=(B[0][450:700,450+PW:850+PW,3:]>.9)&(A[4][450:700,450+PW:850+PW,3:]>.9); g0=(A[4][450:700,450+PW:850+PW,:3]*w).sum((0,1))/(B[0][450:700,450+PW:850+PW,:3]*w).sum((0,1)); print('colour',g0)
    for b in B: b[...,:3]=np.clip(b[...,:3]*g0,0,1)
    S=A[:5]+B[1:8]; ref=A[0]; x=np.arange(W,dtype='f4'); keep=np.clip((x-640-PW)/90,0,1)[None,:,None]  # the hind part is always one and the same picture
    O=[]
    for i,(a,b) in enumerate(zip(S,S[1:])): O.append(a); O+=between(a,b,(.25,.5,.75))
    O.append(S[-1]); F=[]
    for f in O: r=pre(f)*(1-keep)+pre(ref)*keep; a=np.maximum(r[...,3:],1e-4); r[...,:3]/=a; F.append(small(r,727,720))
    save('llama_graze',F,8)
else:
    G=cells('fly3k.png'); save('gull_fly',[small(f[60:940],720,660) for f in G],4)
