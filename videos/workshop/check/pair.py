# _fr.py clip first n x y w h : pictures of a clip side by side, and what changes between them (times 6)
import cv2,numpy as np,sys
c,f,n,x,y,w,h=sys.argv[1],*map(int,sys.argv[2:]); v=cv2.VideoCapture(f'v9b/dr/{c}.mp4'); v.set(cv2.CAP_PROP_POS_FRAMES,f); F=[v.read()[1] for _ in range(n)]; C=[a[y:y+h,x:x+w] for a in F]; D=[np.zeros_like(C[0])]+[np.clip(cv2.absdiff(a,b).astype(int)*6,0,255).astype(np.uint8) for a,b in zip(C,C[1:])]
for i in range(1,n): d=cv2.absdiff(F[i-1],F[i]).max(2); ys,xs=np.where(d>10); print(f+i,'dots>10:',len(xs),(int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())) if len(xs) else '')
cv2.imwrite('v9b/tmpj/fr.jpg',np.vstack([np.hstack(C),np.hstack(D)]))
