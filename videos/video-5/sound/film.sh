#!/bin/bash
# video 5 in 4K: film all pieces, join the parts
cd /tmp/claude-0/s/522685247607/scratchpad/series; export CLOUDST=cloud-4k5n.json QUIET=1500; P=../pyv/bin/python
$P cloud.py pack && $P cloud.py film
