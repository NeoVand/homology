#!/bin/bash
# th.sh IMG OUT x y w [extra json] : a picture in the house layout, part 3
cd /tmp/claude-0/s/522685247607/scratchpad/series; node thumb.mjs $2 "$(python3 -c "
import json,sys
q=dict(n='${N:-9}',big=['How to read','<span style=\"color:#f0c674\">mathematics</span>'],it='Part ${P:-3}',img='$1',x=$3,y=$4,w=$5,fs=166,glow=.30,gap=279,lh=1.09,**{'is':122,'ig':9,'sg':23}); q.update(json.loads('${6:-{}}')); print(json.dumps(q))")"
