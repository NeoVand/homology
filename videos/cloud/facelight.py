# thumbart.py art.png out.png : the drawn shape on the night of the films, its light spilling softly around it
import cv2,sys,numpy as np
a=cv2.imread(sys.argv[1],-1).astype(np.float32); H,W=a.shape[:2]; n=cv2.imread('p/night.png').astype(np.float32); n=cv2.GaussianBlur(cv2.resize(n,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),40*W/1920); s=W/1920
al=a[...,3:]/255; c=a[...,:3]; o=n*(1-al)+c*al
def bl(im,r): q=max(1,int(r*s/4)); sm=cv2.resize(im,(W//q,H//q),interpolation=cv2.INTER_AREA); return cv2.resize(cv2.GaussianBlur(sm,(0,0),r*s/q),(W,H),interpolation=cv2.INTER_LINEAR)
L=np.clip(c-118,0,None)*al*1.7; o=o+.05*bl(L,3)+.07*bl(L,14)+.13*bl(c*al,42)+.12*bl(c*al,120)
o+=(np.random.RandomState(2).rand(H,W,1).astype(np.float32)-.5)*1.6; cv2.imwrite(sys.argv[2],np.clip(o,0,255).astype(np.uint8))
