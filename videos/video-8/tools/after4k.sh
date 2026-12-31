#!/bin/bash
# after4k.sh scene… : films these scenes again with the studio as it is, then whatever is still missing; joins the 40 parts, fetches their 1080p copies, searches for single wrong pictures, half-second sheets
cd /tmp/claude-0/s/522685247607/scratchpad/series; export FILMQ=film-v8.json CLOUDST=cloud-v8-4k.json QUIET=900; P=../pyv/bin/python
$P cloud.py redo "$@" > v8/redo1.log 2>&1; grep -q "FILMED; parts" v8/redo1.log || { echo "REDO STOPPED"; tail -3 v8/redo1.log; exit 1; }
K=$(sed -n "s/.*FILMED; parts //p" v8/redo1.log | tail -1); echo "parts $K"
bash ep08/parts.sh $K > v8/parts.log 2>&1; tail -12 v8/parts.log
