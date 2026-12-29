#!/bin/bash
# snap.sh name columns scene@t,t … : stills of scenes (t = seconds of the film, or 0…1 = part of the scene) → look/w/<name>.jpg ; D=2 for 4K, W=width of one picture in the sheet
S=/tmp/claude-0/s/522685247607/scratchpad/series; cd $S; O=ep05/look/$1; C=$2; N=$1; shift 2; mkdir -p $O; F=()
OUT=$O V=v5 NP=${NP:-2} timeout 110 node still4.mjs "$@" 2>&1 | head -20
for j in "$@"; do n=${j%@*}; for t in $(echo ${j#*@} | tr , "\n"); do f=$O/$n-$(node -p "+'$t'").jpg; [ -f $f ] && F+=("$f") || echo "MISSING $n@$t"; done; done
montage -limit memory 1GiB "${F[@]}" -tile ${C}x -geometry ${W:-900}x+4+4 -background '#223' ep05/look/w/$N.jpg && identify -format '%wx%h\n' ep05/look/w/$N.jpg; rm -rf $O
