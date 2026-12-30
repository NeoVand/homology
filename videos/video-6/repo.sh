#!/bin/bash
# brings the state of video 6 into the repository (code, notes, tools)
S0=/tmp/claude-0/s/522685247607/scratchpad; V=/home/user/homology/videos/video-6; R=$S0/film/v1/src/routes; E=$S0/series/ep06
mkdir -p $V/shared $V/sound; cp $R/v6/*.ts $R/v6/*.svelte $R/v6/*.json $V/; cp $R/v1/{eng,thread,wire,notes,kit}.ts $R/v4/river.ts $V/shared/
mkdir -p $V/people; cp $S0/series/v6/music.py $S0/series/v6/talk.py $V/sound/ 2>/dev/null; cp $S0/series/ep05/art/aryabhata1.png $V/people/ 2>/dev/null; cp $E/*.mjs $E/*.py $E/*.sh $E/scenes.json $V/ 2>/dev/null; cp $S0/series/v6/talk.json $V/sound/; [ -f $S0/series/v6/join-for-mac.txt ] && cp $S0/series/v6/join-for-mac.txt $V/; cp $S0/series/film-v6.json $V/film.json
cp $S0/series/{mkjoin.py,deliver.sh,cloud.py,plan.py,rules.py,looks.py} /home/user/homology/videos/cloud/ 2>/dev/null
Y=/home/user/homology/videos/youtube; cp $S0/series/video6-captions.srt $S0/series/video6-youtube.txt $Y/; cp $E/thumb/video6-thumbnail.jpg $Y/
