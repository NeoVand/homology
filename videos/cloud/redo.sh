#!/bin/bash
# redo.sh scene … : films these scenes again on Modal, joins what they touch, and brings the film back
set -o pipefail; cd /tmp/claude-0/s/522685247607/scratchpad/series; date +%T
../pyv/bin/python cloud.py redo "$@" 2>&1 | grep -v "^[0-9]*s " && ../pyv/bin/python cloud.py join $(cat v2/redo.txt) 2>&1 | tail -1 && ../pyv/bin/python cloud.py mux 2>&1 | tail -1 && for m in 1080p:mid 4k:4k; do ../pyv/bin/python cloud.py fetch video2-${m%%:*}.mp4 video2-${m##*:}.mp4; done; date +%T
