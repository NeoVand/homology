# train_wheels.py : the wheels of the far train were cut out with the night between their spokes: every wheel gets its dark disc back, crumbs go
import cv2,numpy as np
p='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/train_far.webp'; T=cv2.imread(p,-1); h,w=T.shape[:2]; a=T[...,3]; full=(a>200).mean(1); y0=int(np.where(full>.9)[0].max())+1; print('body ends at',y0,'of',h)
low=np.zeros_like(a); low[y0:]=a[y0:]; bot=np.where((low>90).sum(1)>20)[0].max(); r=20.5; D=np.zeros((h,w),'f4'); W=[]
# the lowest piece of every rim shows where its wheel stands
c=(low[bot-3:bot+1]>70).any(0).astype(int); d=np.diff(np.r_[0,c,0]); S=[[x,y] for x,y in zip(np.where(d==1)[0],np.where(d==-1)[0])]; M=[]
for q in S:
    if M and q[0]-M[-1][1]<8: M[-1][1]=q[1]
    else: M.append(q)
W=[(x+y-1)/2 for x,y in M if y-x>=6]; print(len(W),'wheels',np.round(W))
for x in W: cv2.circle(D,(int(round(x*16)),int(round((bot+1-r)*16))),int(r*16),1.,-1,cv2.LINE_AA,4)
D=cv2.GaussianBlur(D,(0,0),.75); D[:y0]=0; al=a.astype('f4')/255; keep=np.zeros((h,w),'f4')
for x in W: cv2.circle(keep,(int(round(x*16)),int(round((bot+1-r)*16))),int((r+2.5)*16),1.,-1,cv2.LINE_AA,4)
keep=cv2.GaussianBlur(keep,(0,0),.75); keep[:y0+7]=1
al[y0:]*=keep[y0:]; A=al+D*(1-al); C=(T[...,:3]*al[...,None]+np.float32([14,9,8])*(D*(1-al))[...,None])/np.maximum(A,1e-4)[...,None]; o=np.dstack([C,A*255]).clip(0,255).astype('u1'); cv2.imwrite(p,o,[cv2.IMWRITE_WEBP_QUALITY,97])
c=o[int(h*.45):,:760].astype('f4'); q=c[...,3:]/255; cv2.imwrite('ep08/look/w/tr.jpg',cv2.resize(c[...,:3]*q+np.float32([40,110,60])*(1-q),None,fx=2,fy=2).astype('u1'))
