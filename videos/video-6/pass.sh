#!/bin/bash
# pass.sh first last : the enlarged look at the scenes first..last (numbers in scenes.json), three pictures of each, six on a sheet → ep06/look/b/p<first>-?.jpg
cd /tmp/claude-0/s/522685247607/scratchpad/series; python3 - $1 $2 <<'P' > ep06/look/pass.txt
import json,sys
S=json.load(open('ep06/scenes.json'))[int(sys.argv[1]):int(sys.argv[2])]; L=[]
for n,a,b in S:
    d=b-a; u=[.62] if d<4 else [.35,.85] if d<14 else [.3,.6,.9] if d<34 else [.18,.36,.54,.72,.92]
    L+=[f'{n}@{min(b-1,a+d*x):.1f}' for x in u]
for i in range(0,len(L),6): print(f'p{sys.argv[1]}-{i//6}',*L[i:i+6])
P
while read -r l; do timeout 110 node ep06/big.mjs ${l}; done < ep06/look/pass.txt; echo PASSDONE
