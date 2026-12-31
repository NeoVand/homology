# tween.py name-c.png : in-between pictures by optical flow, in both directions; test: three steps between two poses
import sys,cv2,numpy as np
def cells(p):
    S=cv2.imread(p,-1).astype('f4')/255; return [S[1080*(k//4):1080*(k//4)+1080,960*(k%4):960*(k%4)+960].copy() for k in range(8)]
gx,gy=np.meshgrid(np.arange(960,dtype='f4'),np.arange(1080,dtype='f4'))
def g8(f): a=f[...,3:]; c=f[...,:3]*a+np.float32([.35,.02,.35])*(1-a); return (c*255).astype('u1')
def flow(a,b):
    D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); D.setFinestScale(1); D.setPatchSize(12); D.setPatchStride(4); D.setVariationalRefinementIterations(8)
    return D.calc(cv2.cvtColor(g8(a),cv2.COLOR_BGR2GRAY),cv2.cvtColor(g8(b),cv2.COLOR_BGR2GRAY),None)
def pre(f): p=f.copy(); p[...,:3]*=p[...,3:]; return p
def clean(a):
    # faint ghosts between the legs go: whatever hangs in the air away from what is really there
    m=(a>.62).astype('u1'); c,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); m=(l==1+int(np.argmax(st[1:,4]))).astype('u1'); d=cv2.distanceTransform(1-m,cv2.DIST_L2,5); return np.clip((7-d)/4,0,1)
def between(a,b,ts):
    F,B=flow(a,b),flow(b,a); A,C=pre(a),pre(b); out=[]
    for t in ts:
        # splat-free: the flow at the middle place is taken from both sides (two rounds)
        u=F.copy(); v=B.copy()
        for _ in range(3): u=cv2.remap(F,gx-t*u[...,0],gy-t*u[...,1],cv2.INTER_LINEAR); v=cv2.remap(B,gx-(1-t)*v[...,0],gy-(1-t)*v[...,1],cv2.INTER_LINEAR)
        p=cv2.remap(A,gx-t*u[...,0],gy-t*u[...,1],cv2.INTER_CUBIC); q=cv2.remap(C,gx-(1-t)*v[...,0],gy-(1-t)*v[...,1],cv2.INTER_CUBIC); s=np.clip((t-.5)*1.6+.5,0,1); s=s*s*(3-2*s); r=np.clip((1-s)*p+s*q,0,1); r*=clean(r[...,3])[...,None]; al=np.maximum(r[...,3:],1e-4); r[...,:3]=np.clip(r[...,:3]/al,0,1); out.append(r)
    return out
if __name__=='__main__':
    f=cells(sys.argv[1]); sh=lambda f:((f[...,:3]*f[...,3:]+np.float32([.27,.12,.08])*(1-f[...,3:]))*255); o,box,*prs=sys.argv[2:]; x0,y0,x1,y1=map(int,box.split(',')); R=[]
    for q in prs: i,j=int(q[0])-1,int(q[1])-1; R.append(np.hstack([sh(x)[y0:y1,x0:x1] for x in (f[i],*between(f[i],f[j],(.25,.5,.75)),f[j])]))
    I=np.vstack(R); cv2.imwrite(o,cv2.resize(I,None,fx=min(1,1900/I.shape[1]),fy=min(1,1900/I.shape[1]),interpolation=cv2.INTER_AREA).astype('u1'))
