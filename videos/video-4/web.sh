#!/bin/bash
# web.sh scene … : the clips for the storyboard page, 1080p60, careful in the dark parts (no bands) → v4/web/name.mp4
S0=STUDIO; cd $S0/series/v4; mkdir -p web
one(){ [ web/$1.mp4 -nt dr/$1.mp4 ] && exit 0; ffmpeg -v error -y -threads 2 -i dr/$1.mp4 -an -c:v libx264 -threads 2 -preset fast -crf 21 -x264-params aq-mode=3:aq-strength=1.3:keyint=120 -pix_fmt yuv420p -movflags +faststart web/$1.tmp.mp4 && mv web/$1.tmp.mp4 web/$1.mp4 && echo "$1 $(stat -c %s web/$1.mp4)"; }; export -f one
printf '%s\n' "$@" | xargs -P 3 -I{} bash -c 'one {}'
