#!/bin/bash
# pics.sh out cols film t… : pictures of the film at these times on one sheet
cd /tmp/claude-0/s/522685247607/scratchpad/series; o=$1; c=$2; F=$3; shift 3; d=ep06/look/_$o; mkdir -p $d; i=100
for t in "$@"; do echo $t $i; i=$((i+1)); done | xargs -P 3 -L1 bash -c 'ffmpeg -v error -y -ss $0 -i '$F' -frames:v 1 -vf "scale=960:540:flags=area,drawtext=text='"'"'$0'"'"':x=8:y=8:fontsize=20:fontcolor=yellow" '$d'/$1.png'
n=$#; ffmpeg -v error -y -pattern_type glob -i "$d/*.png" -vf "tile=${c}x$(( (n+c-1)/c )):padding=4,scale=2000:-1" -frames:v 1 -q:v 3 ep06/look/w/$o.jpg; rm -r $d
