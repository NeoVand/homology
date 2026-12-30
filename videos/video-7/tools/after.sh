#!/bin/bash
# after.sh scene … : when the big filming is through: film these scenes again, then join everything, put the sound under it, fetch the 1080p film
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; export FILMQ=film-v7.json CLOUDST=cloud-v7-4k.json QUIET=900; S(){ echo "STOPPED at $1"; exit 1; }
until grep -q "SCENES7\|stopped at\|Traceback\|no answer" v7/film4k.log; do sleep 5; done; grep -q SCENES7 v7/film4k.log || S film
[ $# -gt 0 ] && { $P cloud.py redo "$@" | tail -2 || S redo; }
until grep -q SOUND7 v7/noise.log; do sleep 3; done
$P cloud.py join | tail -1 || S join; $P cloud.py mux | tail -1 || S mux; $P cloud.py fetch video7-1080p.mp4 video7-mid.mp4 || S fetch; echo AFTER7
