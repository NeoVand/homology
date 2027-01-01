#!/bin/bash
# parts.sh [part …] : when everything is filmed: join these parts (all, if none is named), fetch their 1080p copies, look for single wrong pictures in them
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; export FILMQ=film-v9.json CLOUDST=cloud-v9-4k.json QUIET=900; K="$*"; [ -z "$K" ] && K=$(seq -s ' ' 1 40)
[ -n "$J" ] || J="$K"; [ "$J" = none ] || $P cloud.py join $J | tail -1; $P - $K <<'Y'
import os,sys
A=sys.argv[1:]; sys.argv=['x']; src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(lambda k:get(f'mid-{k}.mp4',f'v9/cl/mid-{k}.mp4'),A))
Y
for r in 0 1; do $P ep09/blink.py $(for k in $K; do [ $((k%2)) = $r ] && echo $k; done) > v9/blink-$r.txt 2>/dev/null & done; wait; cat v9/blink-0.txt v9/blink-1.txt | sort -n > v9/blink.txt; bash ep09/halfs.sh $K; echo PARTS9; grep -v "\[\]" v9/blink.txt | cut -c1-300
