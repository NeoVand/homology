#!/bin/bash
# sheet.sh out step scene… : draft clips of 1.1 on one sheet (5 across), name and film time in the corner
cd /tmp/claude-0/s/522685247607/scratchpad/series; o=$1; st=$2; shift 2; rm -rf ep11/look/$o.d; mkdir -p ep11/look/$o.d
for n in "$@"; do a=$(python3 -c "import json;print([x[1] for x in json.load(open('ep11/scenes.json')) if x[0]=='$n'][0])")
nice ffmpeg -v error -y -threads 2 -i v11/dr/$n.mp4 -vf "fps=1/$st:start_time=0,scale=480:270,drawtext=text='$n %{pts\:flt\:$a}':x=6:y=6:fontsize=15:fontcolor=yellow" -q:v 3 ep11/look/$o.d/$(printf %07.2f $a)-%03d.jpg; done
montage ep11/look/$o.d/*.jpg -tile 5x -geometry +3+3 -background black ep11/look/$o.jpg; identify ep11/look/$o.jpg | cut -c1-80
