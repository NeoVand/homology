# key.py in out : takes a flat magenta backdrop away, with the magenta that shines through at the edges
import sys,cv2,numpy as np
S=cv2.imread(sys.argv[1]).astype('f4')/255; b,g,r=S[...,0],S[...,1],S[...,2]; bg=np.float32([np.median(S[:40,:,c]) for c in range(3)]); m=np.minimum(b,r)-g; k=min(bg[0],bg[2])-bg[1]; a=1-np.clip(m/k,0,1); a=np.clip((a-.10)/.86,0,1); A=np.maximum(a,1e-3)[...,None]; C=np.clip((S-bg*(1-A))/A,0,1); lim=C[...,1]*1.10+.02; C[...,0]=np.minimum(C[...,0],np.maximum(lim,C[...,1]*1.25)); C[...,2]=np.minimum(C[...,2],np.maximum(lim,np.where(C[...,2]>C[...,0]+.06,C[...,2],0)))
cv2.imwrite(sys.argv[2],(np.dstack([C,a])*255+.5).astype('u1')); print('backdrop',np.round(bg*255))
