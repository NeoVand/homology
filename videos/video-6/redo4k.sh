#!/bin/bash
# films some scenes of video 6 again, joins the parts they lie in, fetches the film
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; export FILMQ=film-v6.json CLOUDST=cloud-v6-4k.json QUIET=900
$P cloud.py redo "$@" && echo SCENES6 && $P cloud.py join $(cat v6/redo.txt) && $P cloud.py mux && rm -f video6-4k.mp4 video6-mid.mp4 && $P cloud.py fetch video6-1080p.mp4 video6-mid.mp4 && $P cloud.py fetch video6-4k.mp4 video6-4k.mp4 && echo ALL6
