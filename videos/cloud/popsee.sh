#!/bin/bash
# popsee.sh out t:x:y …  four pictures around each suspicious moment
cd /tmp/claude-0/s/522685247607/scratchpad/series; o=$1; shift; i=0; rm -f p/ps-*.png
for a in "$@"; do IFS=: read t x y <<< "$a"; x0=$(python3 -c "print(int(min(max(0,$x-240),1920-600)))"); y0=$(python3 -c "print(int(min(max(0,$y-140),1080-340)))"); s=$(python3 -c "print(max(0,round($t*60)-2)/60-.004)")
ffmpeg -v error -y -ss $s -i video3-mid.mp4 -frames:v 1 -vf "crop=600:340:$x0:$y0,scale=480:-1,tile=4x1" p/ps-$(printf %02d $i).png & i=$((i+1)); [ $((i%4)) = 0 ] && wait; done; wait; montage p/ps-*.png -tile 1x -geometry +0+4 $o
