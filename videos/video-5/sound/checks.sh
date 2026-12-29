cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; F=video5-mid.mp4
$P ep05/final.py $F > v5/k-final.txt 2>&1; echo final done
$P ep05/shiver.py $F seven earth same cat > v5/k-shiver.txt 2>&1; echo shiver done
nice ffmpeg -y -v error -i $F -c:v libx264 -preset veryfast -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a copy -movflags +faststart video5-1080p-small.mp4 && echo SMALL
