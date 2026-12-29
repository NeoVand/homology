#!/bin/bash
# video 5, new version: when the film is there, film the changed scenes again, join, add the sound, fetch the 1080p copy
cd /tmp/claude-0/s/522685247607/scratchpad/series; export QUIET=1500; P=../pyv/bin/python
until grep -q "^FILMED" ep05/film4k.log; do pgrep -f "cloud.py film" > /dev/null || { echo "film stopped"; exit 1; }; sleep 3; done; echo "ALL PIECES"; cp cloud-4k5n.json cloud-4k5nb.json; export CLOUDST=cloud-4k5nb.json
$P cloud.py redo $* || exit 1
$P cloud.py join && $P cloud.py mux && $P cloud.py fetch video5-1080p.mp4 video5-mid.mp4 && echo MID
