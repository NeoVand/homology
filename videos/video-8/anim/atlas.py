import cv2,numpy as np
V='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v8/'; F=[np.load(f'tw/c{k:02d}.npy') for k in range(64)]
T=np.vstack([np.hstack(F[8*r:8*r+8]) for r in range(8)]); print(T.shape); cv2.imwrite(V+'walk_legs.webp',T,[cv2.IMWRITE_WEBP_QUALITY,92]); ref=cv2.imread('llama_idle-c.png',-1)[:1080,:960]; cv2.imwrite(V+'walk_body.webp',ref,[cv2.IMWRITE_WEBP_QUALITY,95])
bg=np.float32([70,30,20]); sh=lambda f:f[...,:3]*(f[...,3:]/255.)+bg*(1-f[...,3:]/255.); cv2.imwrite('w64.jpg',np.vstack([np.hstack([cv2.resize(sh(F[8*r+c][:,20:920].astype('f4')),None,fx=.27,fy=.27,interpolation=cv2.INTER_AREA) for c in range(8)]) for r in range(8)]))

e=[F[k][...,3].astype('f4') for k in range(64)]; print('outline, second difference:',[int((abs(e[k]-.5*(e[k-1]+e[(k+1)%64]))>200).sum()) for k in range(0,64,5)])
