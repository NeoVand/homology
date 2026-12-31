# the finished thumbnails with a new column of text: only the letters below the title change, the picture stays as it is
import cv2,numpy as np
o=cv2.imread('ep07/thumb/oL.png').astype(float); n=cv2.imread('ep07/thumb/nL.png').astype(float); y0=715
for k in ('lamp','curtain'):
    f=cv2.imread(f'ep07/thumb/old-{k}.jpg').astype(float); d=np.abs(f-o); print(k,'text column differs from the old one by',d[:,955:].mean().round(2),'title',d[100:700,955:].mean().round(2))
    m=np.zeros(f.shape[:2],np.float32); m[y0:1010,950:1830]=1; m=cv2.GaussianBlur(m,(0,0),4)[...,None]
    r=np.clip(f*(1-m)+(n+cv2.GaussianBlur(f-o,(0,0),25)*0)*m,0,255) if d[715:760,950:].mean()<3 else None
    assert r is not None; print('night, step at the seam',np.abs(f-n)[1015:1060,1000:1600].mean().round(2)); cv2.imwrite(f'ep07/thumb/new-{k}.png',(r+.5).astype('u1'))
