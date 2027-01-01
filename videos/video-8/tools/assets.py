# assets.py [name…] : the new pictures, cleaned, into static/v8
import sys,cv2,numpy as np
A='/tmp/claude-0/s/522685247607/scratchpad/series/ep08/art/'; V='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/'; W=sys.argv[1:]
def save(n,I,q=93): cv2.imwrite(V+n+'.webp',I,[cv2.IMWRITE_WEBP_QUALITY,q]); print(n,I.shape,flush=True)
def cut(n,lo=.12,keep=1,far=9):  # haze in the air goes, the thing stays, and only the thing
    S=cv2.imread(A+n+'.png',-1).astype('f4')/255; a=np.clip((S[...,3]-lo)/(.97-lo),0,1); m=(a>.55).astype('u1'); c,l,st,_=cv2.connectedComponentsWithStats(m,connectivity=8); o=np.argsort(-st[1:,4])[:keep]+1; M=np.isin(l,o).astype('u1'); d=cv2.distanceTransform(1-M,cv2.DIST_L2,5); a=a*np.clip((far-d)/4,0,1); S[...,3]=a; ys,xs=np.where(a>.02); y0,y1,x0,x1=max(0,ys.min()-6),ys.max()+7,max(0,xs.min()-6),xs.max()+7; return (np.clip(S[y0:y1,x0:x1],0,1)*255+.5).astype('u1')
def key(n,fr=.95):  # a flat magenta field becomes a window
    S=cv2.imread(A+n+'.png',cv2.IMREAD_COLOR).astype('f4')/255; b,g,r=S[...,0],S[...,1],S[...,2]; m=np.minimum(b,r)-g; f=(m>.72)&(g<.25); c,l,st,_=cv2.connectedComponentsWithStats(f.astype('u1'),connectivity=8); big=np.isin(l,[i for i in range(1,c) if st[i,4]>2500]).astype('u1'); near=cv2.dilate(big,np.ones((15,15),'u1'))>0
    k=np.median(m[big>0]); a=np.where(near,1-np.clip(m/k,0,1),1); a=np.clip((a-.06)/.9,0,1); bg=np.array([np.median(S[...,i][big>0]) for i in range(3)],'f4'); A1=np.maximum(a,.02)[...,None]; C=np.where(near[...,None],np.clip((S-bg*(1-A1))/A1,0,1),S)
    # magenta light that falls on other things (a polished floor, hair) turns into the warm light of the lamps
    b,g,r=C[...,0],C[...,1],C[...,2]; ex=np.clip(np.minimum(b,r)-g,0,1); C[...,0]=b-ex*np.where(near,1.,.92); C[...,2]=r-ex*np.where(near,1.,fr); return (np.dstack([np.clip(C,0,1),a])*255+.5).astype('u1')
def green(n):
    S=cv2.imread(A+n+'.png',cv2.IMREAD_COLOR).astype('f4')/255; b,g,r=S[...,0],S[...,1],S[...,2]; m=g-np.maximum(b,r); k=np.percentile(m,90); a=np.clip((1-np.clip(m/k,0,1)-.08)/.86,0,1); bg=np.array([np.median(S[:60,:,i]) for i in range(3)],'f4'); A1=np.maximum(a,.05)[...,None]; C=np.clip((S-bg*(1-A1))/A1,0,1); C[...,1]=np.minimum(C[...,1],np.maximum(C[...,0],C[...,2])*1.02); ys,xs=np.where(a>.05); return (np.dstack([C,a])[ys.min():ys.max()+1,xs.min():xs.max()+1]*255+.5).astype('u1')
J={'st_n':lambda:cut('st_n'),'st_t':lambda:cut('st_t'),'st_w':lambda:cut('st_w'),'plate':lambda:cut('plate'),'card_f':lambda:cut('card_f'),'card_b':lambda:cut('card_b'),'lock2':lambda:cut('lock2'),'kale':lambda:cut('kale',.15,1,14),'teapot':lambda:cut('teapot',.3),'vials':lambda:green('vials2'),'trip':lambda:key('trip',.72),'compart':lambda:key('compart')}
for n in ('hall','house_on','house_dark','house_gap','doors2','london','fold','sun','cathedral','highland','trap','rope'): J[n]=lambda n=n:cv2.imread(A+n+'.png',cv2.IMREAD_COLOR)
for n in (W or J): save(n,J[n]())
