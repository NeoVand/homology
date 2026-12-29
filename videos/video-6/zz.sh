#!/bin/bash
# zz.sh cols W scene@t… : pictures in three independent parts at the same time, then one sheet look/w/zz-1..3.jpg
cd "$(dirname "$0")/.."; c=$1; W=$2; shift 2; rm -f ep06/look/w/zz-?.jpg; n=$#; k=$(( (n+2)/3 )); i=1
while [ $# -gt 0 ]; do a=("${@:1:$k}"); shift ${#a[@]}; FN=1 NP=1 timeout 58 node ep06/zoom.mjs zz-$i $c $W "${a[@]}" 2>&1 | tail -1 & i=$((i+1)); done; wait
../pyv/bin/python - "$i" <<'P'
import sys
from PIL import Image
a=[Image.open(f'ep06/look/w/zz-{i}.jpg') for i in range(1,int(sys.argv[1])) if __import__('os').path.exists(f'ep06/look/w/zz-{i}.jpg')]
W=max(x.width for x in a); o=Image.new('RGB',(W,sum(x.height for x in a))); y=0
for x in a: o.paste(x,(0,y)); y+=x.height
o.save('ep06/look/w/zz.jpg',quality=92); print(o.size)
P
