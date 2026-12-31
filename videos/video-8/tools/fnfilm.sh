#!/bin/bash
# fnfilm.sh : every footnote twice, as it is in the joined parts (1080p), lower left corner → ep08/look/w/fnall.jpg
cd /tmp/claude-0/s/522685247607/scratchpad/series; rm -f ep08/look/w/fn-*.jpg
python3 - <<'P' | xargs -P 4 -L1 bash -c 'ffmpeg -v error -ss $2 -i v8/cl/mid-$1.mp4 -frames:v 1 -vf "crop=1100:330:0:750,scale=640:-1,drawtext=text=$0:x=560:y=6:fontsize=22:fontcolor=yellow" -y ep08/look/w/fn-$0.jpg'
import json
NF=70385
for i,n in enumerate(json.load(open('../film/v1/src/routes/v8/notes.json'))):
    for j,u in enumerate((.12,.88)):
        f=int((n[0]+u*(n[1]-n[0]))*60); k=next(k for k in range(1,41) if NF*(k-1)//40<=f<NF*k//40); print(f'{i:02d}{"ab"[j]}',k,round((f-NF*(k-1)//40)/60,3))
P
montage ep08/look/w/fn-*.jpg -tile 6x -geometry 420x+3+3 ep08/look/w/fnall.jpg; ls ep08/look/w/fn-*.jpg | wc -l
