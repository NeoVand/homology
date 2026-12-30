#!/bin/bash
# joint.sh NAME sceneA@t sceneB@t [more pairs] : the same moment in two scenes that follow each other must be the same picture; prints how many of 1000 points differ, and where
cd /tmp/claude-0/s/522685247607/scratchpad/series; n=$1; shift; D=1 NP=1 timeout 57 node ep07/zoom.mjs $n 2 960 "$@" | tail -1
../pyv/bin/python - $n "$@" <<'P'
import cv2,sys,numpy as np
n=sys.argv[1]; J=sys.argv[2:]; im=cv2.imread(f'ep07/look/w/{n}.jpg').astype(int); H=im.shape[0]//(len(J)//2)
for i in range(len(J)//2):
    r=im[i*H:(i+1)*H]; a,b=r[4:-4,4:964],r[4:-4,972:1932]; d=np.abs(a-b).max(2); m=d>22; ys,xs=np.where(m); print(J[2*i],J[2*i+1],'differ: %.1f per 1000'%(1000*m.mean()),(f'x {xs.min()*2}-{xs.max()*2} y {ys.min()*2}-{ys.max()*2}' if len(xs) else 'same'))
P
