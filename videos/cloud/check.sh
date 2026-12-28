#!/bin/bash
# the finished film: length and frames, jumps between frames (four stretches at once), and a sheet of pictures of the whole film
cd /tmp/claude-0/s/522685247607/scratchpad/series; F=video3-mid.mp4; mkdir -p v3/pop
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 $F
for r in "0 172" "171 344" "343 515" "514 686"; do set -- $r; nice ../pyv/bin/python pops.py $F $1 $2 > v3/pop/$1.txt 2>&1 & done; wait
head -12 v3/pop/*.txt
