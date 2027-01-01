# look.py out [angles]: the sculpted head as clay, traced ray by ray, beside the reference
import numpy as np,cv2,sys,time
from head import *
import importlib
def view(az,el,cx,cy,w,h,scale,f=head):
    # az: 0 = front, 90 = side with the nose to the left. Everything in px of the sheet; X signed here
    a,e=np.radians(az),np.radians(el); fwd=A(-np.sin(a)*np.cos(e)*0-np.sin(a)*np.cos(e),np.sin(e)*-1*-1,np.cos(a)*np.cos(e))  # into the picture
    fwd=A(-np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)); right=A(np.cos(a),0,np.sin(a)); up=np.cross(right,fwd); up=up if up[1]<0 else -up; dn=-up
    u=(np.arange(w)+.5-w/2)*scale; v=(np.arange(h)+.5-h/2)*scale; U,V=np.meshgrid(u,v); O=A(0,560,400)+A(0,0,0); P=O+(U+cx)[...,None]*right+(V+cy)[...,None]*dn-fwd*700
    F=lambda p:f(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)); t=np.zeros(U.shape); act=np.ones(U.shape,bool); hit=np.zeros(U.shape,bool)
    for i in range(90):
        q=P[act]+fwd*t[act][:,None]; d=F(q); idx=np.argwhere(act); t[act]+=np.maximum(d*.75,.25); hh=d<.35; out=t[act]>1400; hit[tuple(idx[hh].T)]=True; act[tuple(idx[hh|out].T)]=False
        if not act.any(): break
    q=P[hit]+fwd*t[hit][:,None]; e_=1.2; g=np.stack([F(q+e_*np.eye(3)[i])-F(q-e_*np.eye(3)[i]) for i in range(3)],-1); g/=np.linalg.norm(g,axis=-1,keepdims=True)+1e-9
    ao=np.ones(len(q))
    for s_,k in((8,.35),(22,.30),(50,.25)): ao-=k*np.clip(1-F(q+g*s_)/s_,0,1)
    L1=-fwd*.45+up*.75-right*.55; L1/=np.linalg.norm(L1); L2=-fwd*.3+right*.9+up*.1; L2/=np.linalg.norm(L2); c=.16+.72*np.clip(g@L1,0,1)+.16*np.clip(g@L2,0,1)+.10*np.clip(g@up,0,1); c*=np.clip(ao,.15,1)
    r=np.linalg.norm(A(1,1,1)*np.stack([np.abs(q[:,0]),q[:,1],q[:,2]],-1)-EYE,axis=-1); I=np.full(U.shape+(3,),.19); I[hit]=np.clip(c,0,1)[:,None]*A(.80,.82,.84)
    # the ball of the eye
    for sg in(1,-1):
        C=EYE*A(sg,1,1); oc=P-C; b=oc@fwd; cc=(oc**2).sum(-1)-ER**2; D=b*b-cc; ok=D>0; tt=-b-np.sqrt(np.maximum(D,0)); vis=ok&(~hit|(tt<t)); n=(P+fwd*tt[...,None]-C)/ER; cc=.08+.5*np.clip(n@L1,0,1)**30*2; I[vis]=np.clip(cc[vis],0,1)[:,None]*A(1,1,1)
    return (I*255).astype(np.uint8)
if __name__=='__main__':
    t0=time.time(); R=cv2.imread('ref_sheet.png'); M=cv2.imread('ref_muzzle.png'); sc=2.0; h=440
    from concurrent.futures import ProcessPoolExecutor
    # the muzzle sheet: on the left 1 px of the sheet = 4.25 of its px (the lips are 193 px wide there, 800 here), on the right 4.9
    J=[(90,0,-35,-130,370,h,sc),(0,0,0,-130,250,h,sc),(42,3,-20,-130,300,h,sc),(0,0,0,70,320,330,.96),(90,0,-215,70,320,330,.96)]
    with ProcessPoolExecutor(4) as ex: I=list(ex.map(view,*zip(*J)))
    y0=560-130-int(h/2*sc); rs=R[max(0,y0):y0+int(h*sc)]; rs=cv2.copyMakeBorder(rs,max(0,-y0),0,0,0,cv2.BORDER_REPLICATE)
    ref=[rs[:,0:740],rs[:,847:1347],rs[:,1400:2000]]; ref=[cv2.resize(x,None,fx=1/sc,fy=1/sc,interpolation=cv2.INTER_AREA) for x in ref]
    k=4.15; w=int(420*.72*k/2); c=M[:,max(0,650-w):650+w]; c=cv2.resize(c,(420,int(c.shape[0]*420/c.shape[1]))); k2=3.9; w2=int(420*.72*k2); c2=M[:,1292:1292+w2]; c2=cv2.resize(c2,(420,int(c2.shape[0]*420/c2.shape[1])))
    fit=lambda x:cv2.copyMakeBorder(x[:h],0,h-min(h,x.shape[0]),0,6,cv2.BORDER_CONSTANT,value=(60,40,30)); row=lambda L:np.hstack([fit(x) for x in L]); a,b=row(I[:3]+[cv2.resize(x,(420,433)) for x in I[3:]]),row(ref+[c,c2]); w=min(a.shape[1],b.shape[1]); cv2.imwrite(sys.argv[1],np.vstack([b[:,:w],a[:,:w]])); print(round(time.time()-t0,1),'s')
