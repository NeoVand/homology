#!/bin/bash
# films some scenes again (their names are given), joins the parts they lie in, lays the sound under the film, fetches both sizes
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; export FILMQ=film-v5.json CLOUDST=cloud-v5-3.json QUIET=900
$P cloud.py redo "$@" && $P cloud.py join $(cat v5/redo.txt) && $P cloud.py mux && $P cloud.py fetch video5-1080p.mp4 video5-new-mid.mp4 && echo MID6 && $P cloud.py fetch video5-4k.mp4 video5-new-4k.mp4 && echo ALL6
