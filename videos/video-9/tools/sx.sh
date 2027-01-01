#!/bin/bash
# sx.sh "name t0 t1 step [W] [cols]" … : several contact sheets, two at a time
cd /tmp/claude-0/s/522685247607/scratchpad/series; n=0; for a in "$@"; do (timeout 110 node ep09/sweep.mjs $a 2>&1 | head -3) & n=$((n+1)); [ $((n%2)) = 0 ] && wait; done; wait
