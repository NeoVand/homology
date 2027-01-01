#!/bin/bash
# two.sh a … : parts a and a+1 of the finished film on one sheet, two pictures a second, with film times → ep09/look/h/D<a>.jpg
cd /tmp/claude-0/s/522685247607/scratchpad/series
one(){ a=$1; d=$(mktemp -d ep09/look/h/d.XXXX); for k in $a $((a+1)); do [ -f v9/cl/mid-$k.mp4 ] || continue; o=$(python3 -c "print((91160*($k-1)//40)/60)"); ffmpeg -v error -y -threads 2 -i v9/cl/mid-$k.mp4 -vf "fps=2:round=up,scale=212:-1:flags=area,drawtext=text='%{pts\:flt\:$o}':x=3:y=3:fontsize=11:fontcolor=yellow:borderw=1" -q:v 2 $d/$(printf %02d $k)-%03d.jpg; done; montage $d/*.jpg -tile 12x -geometry +1+1 -background '#334' -quality 92 ep09/look/h/D$a.jpg; rm -r "$d"; }
export -f one; printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'
