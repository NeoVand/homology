#!/bin/bash
cd /tmp/claude-0/s/522685247607/scratchpad/series; export QUIET=1500; P=../pyv/bin/python; cp cloud-4k5b.json cloud-4k5c.json
CLOUDST=cloud-4k5c.json $P cloud.py join 25 26 & A=$!
CLOUDST=cloud-4k5b.json $P v5/rest.py > v5/rest.txt; wait $A || exit 1
grep -q "^REST$" v5/rest.txt || { echo "some parts failed"; grep REST v5/rest.txt; exit 1; }
export CLOUDST=cloud-4k5c.json; $P cloud.py mux && $P cloud.py fetch video5-1080p.mp4 video5-mid.mp4 && echo MID
