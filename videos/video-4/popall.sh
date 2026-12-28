#!/bin/bash
# popall.sh [scene …] : jumps between frames in the clips of the draft, four clips at once → v4/pop2/<scene>.txt, and the findings
cd STUDIO/series; mkdir -p v4/pop2; L=("$@"); [ $# = 0 ] && L=($(ls -S v4/dr/*.mp4 | grep -v -- '-s.mp4' | xargs -n1 basename | sed 's/.mp4//'))
printf '%s\n' "${L[@]}" | xargs -P4 -I{} sh -c 'nice ../pyv/bin/python pops.py v4/dr/{}.mp4 > v4/pop2/{}.txt 2>&1'
for n in "${L[@]}"; do grep -H "excess" v4/pop2/$n.txt | head -4 | sed 's,v4/pop2/,,;s/.txt://'; done
