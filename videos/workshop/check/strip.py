# strip.py PIECE.mkv first count x y [w h] : a place (in dots of the 4K picture) in some pictures one after the other, side by side -> v9b/tmpj/strip.jpg
import cv2,numpy as np,sys
f,a,n,x,y=sys.argv[1],*map(int,sys.argv[2:6]); w,h=(list(map(int,sys.argv[6:8]))+[480,360])[:2] if len(sys.argv)>6 else (480,360); v=cv2.VideoCapture(f); F=[]
for k in range(a+n):
    if not v.grab(): break
    if k>=a: F.append(v.retrieve()[1][y:y+h,x:x+w])
cv2.imwrite('v9b/tmpj/strip.jpg',np.vstack([np.hstack(F[i:i+5]) for i in range(0,len(F)-len(F)%5,5)]))
