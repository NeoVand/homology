#!/bin/bash
# m.sh scene step [from to] : a sheet of the filmed clip, one picture every <step> seconds → look/w/m_scene.jpg
cd /tmp/claude-0/s/522685247607/scratchpad/series; n=$1; st=$2; a=${3:-0}; b=${4:-999}
ffmpeg -v error -y -ss $a -to $b -i v5/dr/$n-s.mp4 -vf "fps=1/$st,scale=${W:-512}:-2,tile=${C:-5}x40:padding=4:color=0x223344" -frames:v 1 -q:v 3 ep05/look/w/m_$n.jpg; convert -limit memory 1GiB ep05/look/w/m_$n.jpg -fuzz 3% -trim +repage ep05/look/w/m_$n.jpg; identify -format '%f %wx%h\n' ep05/look/w/m_$n.jpg
