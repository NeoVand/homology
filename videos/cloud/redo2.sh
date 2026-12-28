#!/bin/bash
# waits for the scene that is being filmed, films one more, then joins what both touch
set -o pipefail; cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python
while pgrep -f "cloud.py redo sigma" >/dev/null; do sleep 2; done; grep -q FILMED v3/redo2.log || { echo "sigma stopped"; exit 1; }
one=$(cat v3/redo.txt); $P cloud.py redo arrive 2>&1 | grep -v "^[0-9]*s " && two=$(cat v3/redo.txt) && all=$(echo $one $two | tr ' ' '\n' | sort -nu | tr '\n' ' ') && echo "join $all" && $P cloud.py join $all 2>&1 | tail -1 && $P cloud.py mux 2>&1 | tail -1 && $P cloud.py fetch video3-1080p.mp4 video3-mid.mp4 && $P cloud.py fetch video3-4k.mp4 video3-4k.mp4 && bash ep03/check.sh > v3/check2.log 2>&1; date +%T; head -1 v3/check2.log; cat v3/pop/*.txt | grep excess | sort -k3 -rn | head -6
