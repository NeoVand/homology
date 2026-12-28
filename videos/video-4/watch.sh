#!/bin/bash
# watch.sh from to name : the film second by second, 6 × 8 pictures on a sheet, from the small clips → look/w/name.jpg
cd STUDIO/series; mkdir -p look/w; ../pyv/bin/python - "$@" <<'PY'
import sys,json,cv2,numpy as np
a,b,name=float(sys.argv[1]),float(sys.argv[2]),sys.argv[3]; S=json.load(open('ep04/scenes.json')); C={}; I=[]; n=48; W,H=426,240
for i in range(n):
    t=a+(b-a)*(i+.5)/n; s=[x for x in S if x[1]<=t<x[2]][-1]
    if s[0] not in C: C[s[0]]=cv2.VideoCapture(f'v4/dr/{s[0]}-s.mp4')
    c=C[s[0]]; c.set(cv2.CAP_PROP_POS_FRAMES,int((t-s[1])*30)); ok,f=c.read(); f=cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA) if ok else np.full((H,W,3),(0,0,90),np.uint8); cv2.putText(f,f'{s[0]} {t:.1f}',(6,14),0,.42,(120,220,255),1,cv2.LINE_AA); f[:, -1]=f[-1]=90; I.append(f)
cv2.imwrite(f'look/w/{name}.jpg',np.vstack([np.hstack(I[r*6:r*6+6]) for r in range(8)]),[1,88])
PY
