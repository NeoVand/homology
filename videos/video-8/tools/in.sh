# in.sh name… : a painted picture goes into the studio
cd /tmp/claude-0/s/522685247607/scratchpad/series; for n in "$@"; do convert ep08/art/$n.png -quality 92 ../film/v1/static/v8/$n.webp; done
