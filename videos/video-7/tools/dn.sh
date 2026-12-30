#!/bin/bash
# dn.sh OUT fps cols width scene… : the filmed draft of these scenes as a sheet, one picture every 1/fps s, with the time of the film
cd /tmp/claude-0/s/522685247607/scratchpad/series; O=$1; F=$2; C=$3; W=$4; shift 4; rm -f ep07/look/dn-$O-*.png; i=0
for n in "$@"; do a=$(python3 -c "import json;print(next(x[1] for x in json.load(open('ep07/scenes.json')) if x[0]=='$n'))"); ffmpeg -v error -y -i v7/dr/$n-s.mp4 -vf "fps=$F,scale=$W:-1:flags=area,drawtext=text='$n %{pts\:flt\:$a}':x=5:y=5:fontsize=15:fontcolor=yellow:borderw=1" ep07/look/dn-$O-$(printf %02d $i)-%03d.png & i=$((i+1)); done; wait
montage ep07/look/dn-$O-*.png -tile ${C}x -geometry +3+3 -background '#345' -quality 88 ep07/look/w/$O.jpg; rm -f ep07/look/dn-$O-*.png; identify -format '%wx%h\n' ep07/look/w/$O.jpg
