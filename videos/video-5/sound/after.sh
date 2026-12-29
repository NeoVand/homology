#!/bin/bash
# as soon as the new film is here: all checks, then the smaller copy
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; F=video5-mid.mp4
until grep -q "^MID" v5/go5.txt; do sleep 2; done; echo "MID here"
(cd ep05; ls final.py seams.py shiver.py finalsnd.py > /dev/null)
($P ep05/final.py $F > v5/k-final.txt 2>&1; echo final done) & ($P ep05/seams.py $F > v5/k-seams.txt 2>&1; echo seams done) & ($P ep05/finalsnd.py $F > v5/k-snd.txt 2>&1; echo snd done) & wait
$P ep05/shiver.py $F tiles tilt babylon torus copy sharp cross every count > v5/k-shiver.txt 2>&1; echo shiver done
nice ffmpeg -y -v error -i $F -c:v libx264 -preset veryfast -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a copy -movflags +faststart video5-1080p-small.mp4 && ls -la video5-1080p-small.mp4 && echo SMALL
