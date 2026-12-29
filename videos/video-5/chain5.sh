#!/bin/bash
# when the first round is filmed: film the improved scenes again, join, lay the sound under it, fetch
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; export FILMQ=film-v5.json CLOUDST=cloud-v5-3.json QUIET=900
until grep -q "^SCENES5" ep05/chain4k.txt; do sleep 2; pgrep -f chain4k.sh >/dev/null || break; done; grep -q "^SCENES5" ep05/chain4k.txt || { echo "FIRST ROUND STOPPED"; exit 1; }
$P cloud.py redo $(cat ep05/again.txt) && $P cloud.py join && $P cloud.py mux && $P cloud.py fetch video5-1080p.mp4 video5-new-mid.mp4 && echo MID5
