# gaps.py name.png [other.png] : how well do the two halves of every in-between picture agree? (share of the outline that differs)
import sys,cv2,numpy as np; sys.argv,A=['x'],sys.argv[1:]; exec(open('tween.py').read().split("if __name__")[0])
f=cells(A[0]); g=cells(A[1]) if len(A)>1 else None; seq=[x for k in range(8) for x in ((f[k],g[k]) if g else (f[k],))]; o=[]
sm=lambda x:cv2.resize(x,(480,540),interpolation=cv2.INTER_AREA); gx,gy=np.meshgrid(np.arange(480,dtype='f4'),np.arange(540,dtype='f4'))
for i in range(len(seq)):
    a,b=sm(seq[i]),sm(seq[(i+1)%len(seq)]); F,B=flow(a,b),flow(b,a); u=F*0; v=B*0
    for _ in range(4): u=cv2.remap(F,gx-.5*u[...,0],gy-.5*u[...,1],cv2.INTER_LINEAR); v=cv2.remap(B,gx-.5*v[...,0],gy-.5*v[...,1],cv2.INTER_LINEAR)
    p=cv2.remap(a[...,3],gx-.5*u[...,0],gy-.5*u[...,1],1); q=cv2.remap(b[...,3],gx-.5*v[...,0],gy-.5*v[...,1],1); o.append(int((cv2.erode((abs(p-q)>.5).astype('u1'),np.ones((3,3)))).sum()))
print(A,o)
