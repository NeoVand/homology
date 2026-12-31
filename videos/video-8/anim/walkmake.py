# walkmake.py part n : the true walk. Body of the guide (one single picture, so the wool rests), legs from the 32 drawings, brought to exactly the guide's place; between two drawings one computed picture → tw/f00…f63.npy (rows 600…1000), walk_body.png
import sys,cv2,numpy as np,os
sys.argv,A=['x'],sys.argv[1:]; exec(open('tween.py').read().split("if __name__")[0]); exec(open('guide.py').read().split("OFF=")[0]); os.makedirs('tw',exist_ok=True)
def cell(p,k): S=cv2.imread(p,-1).astype('f4')/255; return S[1080*(k//4):1080*(k//4)+1080,960*(k%4):960*(k%4)+960]
ref=cv2.imread('llama_idle-c.png',-1).astype('f4')[:1080,:960]/255; Y0,Y1=600,1000
mix=np.clip((hem[None,:]-26-yy)/44+.5,0,1).astype('f4')  # 1 = body of the reference, 0 = the drawing with its legs
def one(k):
    f=cell(f'true{k//8}.png',k%8).copy(); a=np.clip((f[...,3]-.10)/.86,0,1); m=(a>.02).astype('u1'); c,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); a*=cv2.dilate((l==1+int(np.argmax(st[1:,4]))).astype('u1'),np.ones((3,3))); dt=cv2.distanceTransform((a<.55).astype('u1'),cv2.DIST_L2,5); f[...,3]=a*np.clip((9-dt)/4,0,1)
    x0,y0,x1,y1=150,330,640,640; L=lambda f:cv2.GaussianBlur((f[...,:3].mean(2)*f[...,3]).astype('f4'),(0,0),2)[y0:y1,x0:x1]; M=np.eye(2,3,dtype='f4'); cc,M=cv2.findTransformECC(L(ref),L(f),M,cv2.MOTION_TRANSLATION,(3,200,1e-7),None,5); p=pre(f); p=np.clip(cv2.warpAffine(p,np.float32([[1,0,-M[0,2]],[0,1,-M[1,2]]]),(960,1080),flags=cv2.INTER_LANCZOS4),0,1); a=np.maximum(p[...,3:],1e-4); p[...,:3]=np.clip(p[...,:3]/a,0,1)
    w=(p[640:690,200:640,3:]>.9)&(ref[640:690,200:640,3:]>.9); g=(ref[640:690,200:640,:3]*w).sum((0,1))/(p[640:690,200:640,:3]*w).sum((0,1)); p[...,:3]=np.clip(p[...,:3]*g,0,1)
    r=pre(p)*(1-mix[...,None])+pre(ref)*mix[...,None]; al=np.maximum(r[...,3:],1e-4); r[...,:3]/=al; print(k,'moved',np.round((-M[0,2],-M[1,2]),1),'like',round(float(cc),3),'colour',np.round(g,3),flush=True); return np.clip(r,0,1)
i,n=map(int,A)
if os.path.exists('half0.png'):
    # the half-moments are drawn as well: all 64 pictures are drawings
    one0=one; src=cell
    for j in [j for j in range(32) if j*n//32==i]:
        cell=lambda p,k:src(p.replace('true','half'),k); f=one0(j); np.save(f'tw/h{j:02d}.npy',(f[Y0:Y1]*255+.5).astype('u1'))
    sys.exit()
K=[k for k in range(32) if k*n//32==i]; prev=None
for k in K+[(K[-1]+1)%32]:
    f=one(k)
    if prev is not None:
        q,g=prev; np.save(f'tw/f{2*q:02d}.npy',(g[Y0:Y1]*255+.5).astype('u1')); h=between(g,f,(.5,))[0]; h=h*(1-mix[...,None]*1.0)+ref*mix[...,None] if False else h; h[Y0:640]=ref[Y0:640]; np.save(f'tw/f{2*q+1:02d}.npy',(h[Y0:Y1]*255+.5).astype('u1'))
    prev=(k,f)
