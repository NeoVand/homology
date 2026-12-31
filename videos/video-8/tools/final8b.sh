#!/bin/bash
# final8.sh : picture and sound together (4K and 1080p) in the cloud, a small copy, the sound check, the 4K film in parts, the join command
cd /tmp/claude-0/s/522685247607/scratchpad/series; export FILMQ=film-v8.json CLOUDST=cloud-v8-4k.json QUIET=900; P=../pyv/bin/python; T=video8-part2-b
rm -f video8-part2-4k.part-? && $P cloud.py mux | tail -4 && $P cloud.py small 380 $T-1080p.mp4 | tail -3; $P ep08/finalsnd.py $T-1080p.mp4; ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration -of csv=p=0 $T-1080p.mp4; $P getparts.py video8-4k.mp4 $T && $P mkjoin.py $T join8.txt | tail -5; ls -la $T* | cut -c24-; echo FINAL8
