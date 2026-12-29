#!/bin/bash
# video 6 in 4K, from the studio to the finished files
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; export FILMQ=film-v6.json CLOUDST=cloud-v6-4k.json QUIET=900
$P cloud.py pack && $P cloud.py film && echo SCENES6 && $P cloud.py join && $P cloud.py mux && $P cloud.py fetch video6-1080p.mp4 video6-mid.mp4 && $P cloud.py fetch video6-4k.mp4 video6-4k.mp4 && echo ALL6
