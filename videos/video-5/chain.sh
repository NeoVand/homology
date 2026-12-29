#!/bin/bash
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; unset FILMQ
export CLOUDST=cloud-4k5nb.json QUIET=900
$P cloud.py redo bag rule full && $P cloud.py join && $P cloud.py mux && $P cloud.py fetch video5-1080p.mp4 video5-mid.mp4 && $P cloud.py fetch video5-4k.mp4 video5-4k.mp4 && echo ALL5
