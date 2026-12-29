#!/bin/bash
cd /tmp/claude-0/s/522685247607/scratchpad/series; export QUIET=1500 CLOUDST=cloud-4k5nb.json; P=../pyv/bin/python
$P cloud.py join && $P cloud.py mux && $P cloud.py fetch video5-1080p.mp4 video5-mid.mp4 && echo MID
