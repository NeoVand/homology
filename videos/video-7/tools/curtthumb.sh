#!/bin/bash
# curtthumb.sh 1|2|3 OUT : the page as a curtain in the house layout
cd /tmp/claude-0/s/522685247607/scratchpad/series
node thumb.mjs $2 "$(python3 -c "
import json
print(json.dumps(dict(n='7',big=['How to read','<span style=\"color:#f0c674\">mathematics</span>'],it='',img='ep07/thumb/cu$1.png',blend='lighten',x=458,y=540,w=1084,fs=166,glow=.30,gap=279,lh=1.09,sg=4)))")"
