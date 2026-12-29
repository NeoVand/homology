#!/bin/bash
# key.sh from to out film : one picture every 2 s (the film's own key pictures: read directly, without decoding the rest)
cd /tmp/claude-0/s/522685247607/scratchpad/series; F=${4:-video5-new-mid.mp4}
nice ffmpeg -v error -y -skip_frame nokey -ss $1 -t $(python3 -c "print($2-$1)") -i $F -an -vf "scale=480:270,drawtext=text='%{pts\:flt\:$1}':x=6:y=6:fontsize=15:fontcolor=yellow,tile=5x8:padding=4" -fps_mode passthrough -frames:v 1 -q:v 3 $3
