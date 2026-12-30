#!/bin/bash
# lookfin.sh film : the whole film on sheets of 40 pictures, one every 2 seconds, into ep06/look/f0…f8.jpg
cd /tmp/claude-0/s/522685247607/scratchpad/series; F=${1:-video6-mid.mp4}
for k in 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15; do echo $k; done | xargs -P 3 -I{} bash -c 'a=$(({}*80)); b=$((a+80)); [ $b -gt 1277 ] && b=1277; bash ep05/fin.sh $a $b 2 ep06/look/f{}.jpg '$F
