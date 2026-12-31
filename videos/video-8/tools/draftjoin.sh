#!/bin/bash
# the silent draft with the words under the picture -> v8/video8-draft.mp4
cd /tmp/claude-0/s/522685247607/scratchpad/series; until [ -f v8/dr/why-s.mp4 ] && [ $(stat -c %s v8/dr/why-s.mp4) -gt 100000 ]; do sleep 3; done; sleep 2


ffmpeg -v error -y -f concat -safe 0 -i v8/dl.txt -vf "pad=1280:800:0:0:color=0x050812,ass=v8/draft.ass" -r 30 -c:v libx264 -preset veryfast -crf 25 -maxrate 1500k -bufsize 3000k -pix_fmt yuv420p -movflags +faststart v8/video8-draft.mp4 && echo JOINED
