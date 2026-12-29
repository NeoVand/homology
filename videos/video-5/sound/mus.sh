#!/bin/bash
# music parts, two at a time (the service allows no more); a refused one is asked for again
cd /tmp/claude-0/s/522685247607/scratchpad/series/v5
one(){ set -- $1; for i in $(seq 30); do r=$(../../pyv/bin/python music.py $1 $2); echo "$r" >> music.log; case "$r" in *" 200 "*) break;; esac; sleep 8; done; }
export -f one; printf '%s\n' "$@" | xargs -P 2 -I{} bash -c 'one "{}"'; echo "MUSIC DONE $*" >> music.log
