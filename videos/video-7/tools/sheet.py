# sheet.py picture.png out.png [width top cx free] : the painted page into the house layout (base.png = the layout without a picture). Paper and light stay as they are, only the night behind them becomes the night of the layout, without any edge.
# top = so many rows lower than in the picture; the empty strip above the first line (free = its rows in the 2048 picture) is stretched for it
import cv2,sys,numpy as np
P,O=sys.argv[1:3]; W0,TOP,CX,FREE=map(int,sys.argv[3:7]) if len(sys.argv)>6 else (1060,20,458,40); base=cv2.imread('ep07/thumb/base.png').astype(np.float32); S=cv2.imread(P); k=S.shape[0]/W0
f=FREE/k; y=np.arange(1080,dtype=np.float32); sy=np.where(y<f+TOP,y*f/(f+TOP),y-TOP)*k; L=CX-W0//2; x0,x1=max(0,L),min(1920,L+W0); sx=(np.arange(x0,x1,dtype=np.float32)-L)*k; ok=sy<S.shape[0]-1
soft=cv2.GaussianBlur(S,(0,0),.42*k).astype(np.float32); src=cv2.remap(soft,np.tile(sx,(1080,1)),np.tile(np.minimum(sy,S.shape[0]-1)[:,None].astype(np.float32),(1,len(sx))),cv2.INTER_CUBIC).clip(0,255); g=src.max(2)
m=(g>100).astype('uint8'); m=cv2.copyMakeBorder(m,3,3,3,3,cv2.BORDER_CONSTANT,value=0); m[2,:]=m[6,:]; C,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); o=np.zeros_like(m); cv2.drawContours(o,[max(C,key=cv2.contourArea)],-1,1,-1); o=o[3:-3,3:-3]; o[int(.68*W0)+TOP:]=0
B=base[:,x0:x1]; night=np.median(src[g<45],0); s=np.clip((g-40)/70,0,1); s=np.maximum(s*s*(3-2*s),cv2.GaussianBlur(o.astype(np.float32),(0,0),.8))[...,None]   # 1 where paper and light are, 0 in the night
v=(np.clip((np.arange(x0,x1)-x0)/60,0,1)*np.clip((x1-1-np.arange(x0,x1))/60,0,1))[None,:,None]*np.clip((ok.sum()-1-np.arange(1080))/30,0,1)[:,None,None]; full=np.maximum(v,o[...,None])
new=src+(B-night)*(1-s); out=base.copy(); out[:,x0:x1]=B+(new-B)*full; cv2.imwrite(O,np.clip(out+.5,0,255).astype('uint8')); print(night)
