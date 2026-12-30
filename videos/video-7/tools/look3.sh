#!/bin/bash
# look3.sh OUT frame … : each frame of the film with the one before and the one after it, and what is different (from v7/cl/mid-k.mp4)
cd /tmp/claude-0/s/522685247607/scratchpad/series; O=$1; shift; L=""
one(){ f=$1; k=$(python3 -c "
f=$f
print(next(k for k in range(1,41) if 70470*(k-1)//40<=f<70470*k//40))"); o=$(python3 -c "print(70470*($k-1)//40)"); t=$(python3 -c "print(max(0,($f-1-$o-.5)/60))"); ffmpeg -v error -y -ss $t -i v7/cl/mid-$k.mp4 -frames:v 1 -vf "scale=640:-1,drawtext=text='$f':x=6:y=6:fontsize=20:fontcolor=yellow,tile=3x1:padding=3" ep07/look/w/n$f.png; ../pyv/bin/python -c "
import cv2,numpy as np
im=cv2.imread('ep07/look/w/n$f.png').astype(int); w=643; a,b,c=[im[:,i*w:i*w+640] for i in range(3)]; d=np.minimum(abs(b-a),abs(b-c)).max(2); cv2.imwrite('ep07/look/w/n$f.png',np.hstack([im.astype('uint8'),np.repeat(np.clip(d*6,0,255).astype('uint8')[...,None],3,2)]))"; }
for f in "$@"; do one $f & L="$L ep07/look/w/n$f.png"; done; wait; convert $L -append -quality 88 ep07/look/w/$O.jpg
