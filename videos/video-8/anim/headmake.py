# headmake.py : the turning head: chewing, the slow turn to us, the blink → head tiles (460 × 480 of the cell, at x 440, y 0) → static/v8/llama_head.webp, head.json
import sys,cv2,numpy as np,json
sys.argv=['x']; exec(open('tween.py').read().split("if __name__")[0]); I,Q=cells('llama_idle-c.png'),cells('idle2c-c.png'); X,Y,WW,HH=440,0,460,520; PAD=40; padd=lambda f:np.vstack([np.zeros((PAD,960,4),'f4'),f]); I=[padd(f) for f in I]; Q=[padd(f) for f in Q]; gx,gy=np.meshgrid(np.arange(960,dtype='f4'),np.arange(1080+PAD,dtype='f4'))
ref=I[0]
def fit(f,g,box):
    x0,y0,x1,y1=box; L=lambda f:cv2.GaussianBlur((f[...,:3].mean(2)*f[...,3]+.6*f[...,3]).astype('f4'),(0,0),2.5); m=np.zeros((1080+PAD,960),'u1'); m[y0:y1,x0:x1]=1; M=np.eye(2,3,dtype='f4'); cc,M=cv2.findTransformECC(L(f),L(g),M,cv2.MOTION_AFFINE,(3,300,1e-7),m,5); return cc,M
cc,M=fit(ref,Q[0],(60,340,820,1020)); print('two drawings: like',round(float(cc),4),np.round(M,4).tolist())
def put(f): p=np.clip(cv2.warpAffine(pre(f),M,(960,1080+PAD),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP),0,1); a=np.maximum(p[...,3:],1e-4); p[...,:3]=np.clip(p[...,:3]/a,0,1); return p
Q=[put(q) for q in Q]; w=(Q[0][460:680,200:640,3:]>.9); g0=(ref[460:680,200:640,:3]*w).sum((0,1))/(Q[0][460:680,200:640,:3]*w).sum((0,1)); print('colour',g0)
for q in Q: q[...,:3]=np.clip(q[...,:3]*g0,0,1)
yy,xx=np.mgrid[0:1080+PAD,0:960]; mix=np.clip((yy-440)/56,0,1).astype('f4')[...,None]  # below, and along the back, always the one body
mix=np.maximum(mix,1-np.clip((xx-486)/86,0,1).astype('f4')[...,None])
out=[]; names={}
def add(f): r=pre(f)*(1-mix)+pre(ref)*mix; a=np.maximum(r[...,3:],1e-4); r[...,:3]/=a; out.append((np.clip(r,0,1)[Y:Y+HH,X:X+WW]*255+.5).astype('u1'))
def run(n,S,k):
    names[n]=[len(out)]
    for i,(a,b) in enumerate(zip(S,S[1:])): 
        add(a); [add(h) for h in between(a,b,[j/k for j in range(1,k)])]
    add(S[-1]); names[n].append(len(out)-1)
cb,Mb=fit(Q[7],I[6],(560,90,800,330)); Z=I[6]; p=np.clip(cv2.warpAffine(pre(Z),Mb,(960,1080+PAD),flags=cv2.INTER_LANCZOS4|cv2.WARP_INVERSE_MAP),0,1); a=np.maximum(p[...,3:],1e-4); p[...,:3]=np.clip(p[...,:3]/a,0,1); em=np.zeros((1080+PAD,960),'f4'); cv2.ellipse(em,(690,182),(104,30),0,0,360,1.,-1); em=cv2.GaussianBlur(em,(0,0),7)[...,None]; w=(em>.05)&(em<.5); gg=(Q[7][...,:3]*w).sum((0,1))/(p[...,:3]*w).sum((0,1)); BL=Q[7].copy(); BL[...,:3]=np.clip(Q[7][...,:3]*(1-em)+p[...,:3]*gg*em,0,1); print('blink like',round(float(cb),3),gg)
run('chew',[I[0],I[1]],5); run('turn',[I[0]]+Q[1:8],5); run('blink',[Q[7],BL],5)
n=len(out); cols=8; rows=-(-n//cols); out+=[out[0]*0]*(cols*rows-n); T=np.vstack([np.hstack(out[cols*r:cols*r+cols]) for r in range(rows)]); print(n,T.shape,names); cv2.imwrite('/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/llama_head.webp',T,[cv2.IMWRITE_WEBP_QUALITY,93]); json.dump({**names,'cols':cols,'rows':rows},open('head.json','w'))
sh=T[...,:3]*(T[...,3:]/255.)+np.float32([70,30,20])*(1-T[...,3:]/255.); cv2.imwrite('hd.jpg',cv2.resize(sh.astype('u1'),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA))
