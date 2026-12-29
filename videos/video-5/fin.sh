#!/bin/bash
# fin.sh from to step out : frames of the finished film on one sheet, with the time in the corner
cd /tmp/claude-0/s/522685247607/scratchpad/series; n=$(python3 -c "print(int(($2-$1)/$3))"); F=${5:-video5-mid.mp4}
nice ffmpeg -v error -y -ss $1 -i $F -t $(python3 -c "print($2-$1)") -an -vf "fps=1/$3:start_time=0,scale=480:270,drawtext=text='%{pts\:flt\:$1}':x=6:y=6:fontsize=15:fontcolor=yellow,tile=5x8:padding=4" -frames:v 1 -q:v 3 $4
