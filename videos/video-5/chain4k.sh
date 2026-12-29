#!/bin/bash
# video 5, third version, in 4K: pack the studio and film all scenes
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; export FILMQ=film-v5.json CLOUDST=cloud-v5-3.json QUIET=900
$P cloud.py pack && $P cloud.py film && echo SCENES5
