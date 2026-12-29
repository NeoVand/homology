#!/bin/bash
# big.sh out step scene… : large pictures of the filmed scenes (time of the film in the corner), 3 in a row → look/w/<out>-N.jpg, 12 per sheet
cd /tmp/claude-0/s/522685247607/scratchpad/series/ep05; o=$1; st=$2; shift 2; D=look/b-$o; mkdir -p $D
for s in "$@"; do read a b < <(python3 -c "
import json;print(*[x[1:] for x in json.load(open('scenes.json')) if x[0]=='$s'][0])"); ( ffmpeg -v error -y -ss ${OFF:-0.6} -i ../v5/dr/$s.mp4 -vf "fps=1/$st:round=near,scale=${W:-852}:-2" -q:v 2 $D/$(printf %07.2f $a)-$s-%03d.jpg; for f in $D/$(printf %07.2f $a)-$s-*.jpg; do i=${f##*-}; i=$((10#${i%.jpg})); t=$(python3 -c "print(f'{$a+${OFF:-0.6}+($i-0.5)*$st:.1f}')"); mogrify -gravity NorthWest -pointsize 20 -fill '#ff9' -undercolor '#000a' -annotate +6+4 "$s $t" $f; done ) & done; wait
rm -f look/w/$o-*.jpg; montage -limit memory 2GiB $D/*.jpg -tile ${C:-3}x${RW:-4} -geometry +4+4 -background '#345' look/w/$o-%02d.jpg; ls look/w/$o-*.jpg | wc -l; rm -rf $D
