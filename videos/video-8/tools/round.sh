#!/bin/bash
# round.sh "extra parts" scene… : films these scenes again, joins every touched part (and the extra ones, whose footnotes changed), checks, then the finished film
cd /tmp/claude-0/s/522685247607/scratchpad/series; export FILMQ=film-v8.json CLOUDST=cloud-v8-4k.json QUIET=900; P=../pyv/bin/python; X=$1; shift
$P cloud.py redo "$@" > v8/redo3.log 2>&1; grep -q "FILMED; parts" v8/redo3.log || { echo "REDO STOPPED"; tail -3 v8/redo3.log; exit 1; }
K=$( (sed -n "s/.*FILMED; parts //p" v8/redo3.log; echo $X) | tr ' ' '\n' | sort -nu | tr '\n' ' '); echo "parts $K"; bash ep08/parts.sh $K > v8/parts.log 2>&1; tail -4 v8/parts.log; cat v8/blink.txt | awk '{print $NF}' | sort | uniq -c
echo ROUND8
