#!/bin/bash
# fr.sh out scene t crop(w:h:x:y) n : n frames after each other, one crop
cd /tmp/claude-0/s/522685247607/scratchpad/series; d=$(mktemp -d); ffmpeg -v error -ss $3 -i v6/dr/$2.mp4 -frames:v $5 -vf crop=$4 $d/%02d.png; montage $d/*.png -tile $5x -geometry +3+3 ep06/look/$1.png; rm -r $d
