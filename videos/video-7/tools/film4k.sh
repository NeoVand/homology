#!/bin/bash
# video 7 in 4K: the studio to the cloud, every scene filmed there (join and sound come later, after the checks)
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; export FILMQ=film-v7.json CLOUDST=cloud-v7-4k.json QUIET=900
$P cloud.py pack && $P cloud.py film && echo SCENES7
