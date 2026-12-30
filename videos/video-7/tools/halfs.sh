#!/bin/bash
# halfs.sh k … : part k of the finished film (1080p) as a sheet, one picture every half second with its film time → ep07/look/h/k.jpg
cd /tmp/claude-0/s/522685247607/scratchpad/series; mkdir -p ep07/look/h
one(){ k=$1; o=$(python3 -c "print((70470*($k-1)//40)/60)"); ffmpeg -v error -y -threads 2 -i v7/cl/mid-$k.mp4 -vf "fps=2:round=up,scale=400:-1:flags=area,drawtext=text='%{pts\:flt\:$o}':x=5:y=5:fontsize=14:fontcolor=yellow:borderw=1,tile=8x8:padding=3" -frames:v 1 -q:v 3 ep07/look/h/$k.jpg; }
export -f one; printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'
