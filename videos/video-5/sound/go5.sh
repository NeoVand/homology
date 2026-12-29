#!/bin/bash
# video 5: film the changed scenes again while the first run ends, then join everything, add the sound, fetch
cd /tmp/claude-0/s/522685247607/scratchpad/series; export CLOUDST=cloud-4k5b.json QUIET=1500; P=../pyv/bin/python
$P cloud.py redo $* || exit 1
until grep -q "^FILMED" v5/film.log; do sleep 3; done; echo "ALL PIECES"
$P cloud.py join && $P cloud.py mux && $P cloud.py fetch video5-1080p.mp4 video5-mid.mp4 && echo MID
