#!/bin/bash
# early.sh : join the parts that are already complete, and fetch their 1080p copies to v7/cl, so that the looking can begin
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; cp cloud-v7-4k.json cloud-v7-d.json; export FILMQ=film-v7.json CLOUDST=cloud-v7-d.json QUIET=900
K=$(python3 -c "
import json
S=json.load(open('ep07/scenes.json')); N=40; NF=70470; W={'hundred','kitab','et','parallels','letters','wordsagain','shape'}
bad={k for n,a,b in S if n in W for k in range(1,N+1) if NF*k//N>round(a*60)-60 and NF*(k-1)//N<round(b*60)+60}
print(*[k for k in range(1,N+1) if k not in bad])")
echo "parts: $K"; $P cloud.py join $K | tail -2; mkdir -p v7/cl
$P - $K <<'Y'
import os,sys
sys.argv=['x']+sys.argv[1:]; A=sys.argv[1:]; src=open('cloud.py').read().split('\n'); k=next(i for i,l in enumerate(src) if l.startswith("if __name__")); exec('\n'.join(src[:k]))
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(lambda k:get(f'mid-{k}.mp4',f'v7/cl/mid-{k}.mp4'),A))
print('EARLY7')
Y
