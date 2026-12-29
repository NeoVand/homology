#!/bin/bash
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python
until grep -q "FILMED" ep11/redo.log || ! pgrep -f "cloud.py redo map" >/dev/null; do sleep 3; done
export FILMQ=film-v11.json CLOUDST=cloud-v11.json QUIET=900
$P cloud.py redo bag pack && $P cloud.py join && $P cloud.py mux && $P cloud.py fetch video1-1-1080p.mp4 video1-1-mid.mp4 && $P cloud.py fetch video1-1-4k.mp4 video1-1-4k.mp4 && echo ALL11
