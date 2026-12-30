#!/bin/bash
# dense.sh film OUT from to fps cols : what lies between the enlargements: one picture every 1/fps seconds → ep06/look/w/OUT.jpg
cd /tmp/claude-0/s/522685247607/scratchpad/series; n=$(python3 -c "import math;print(math.ceil(($4-$3)*$5/$6))"); ffmpeg -v error -y -ss $3 -t $(python3 -c "print($4-$3)") -i $1 -frames:v 1 -vf "fps=$5,scale=330:-1,drawtext=text='%{pts\:flt\:$3}':x=4:y=4:fontsize=13:fontcolor=yellow,tile=$6x$n:padding=3" -q:v 3 ep06/look/w/$2.jpg
