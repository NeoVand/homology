#!/bin/bash
# brings the state of video 5 into the repository (code, notes, tools)
S0=/tmp/claude-0/s/522685247607/scratchpad; V=/home/user/homology/videos/video-5; R=$S0/film/v1/src/routes; E=$S0/series/ep05
mkdir -p $V/shared $V/sound; cp $R/v5/*.ts $R/v5/*.svelte $R/v5/*.json $V/; cp $R/v1/{eng,thread,wire,notes,kit,who}.ts $R/v4/river.ts $V/shared/
cp $E/*.mjs $E/*.py $E/*.sh $E/scenes.json $V/ 2>/dev/null; cp $S0/series/v5/talk.json $S0/series/v5/music.py $S0/series/v5/join.py $V/sound/; [ -f $S0/series/v5/join-for-mac.txt ] && cp $S0/series/v5/join-for-mac.txt $V/; cp $S0/series/film-v5.json $V/film.json
cp $S0/series/{mkjoin.py,deliver.sh,cloud.py,plan.py,rules.py,looks.py,thumb.mjs,gen3.py} /home/user/homology/videos/cloud/ 2>/dev/null
Y=/home/user/homology/videos/youtube; cp $S0/series/video5-captions.srt $S0/series/video5-youtube.txt $Y/ 2>/dev/null; cp $S0/series/thumb/video5-thumbnail.jpg $S0/series/thumb/video6-thumbnail.jpg $Y/; cp $S0/series/ep11/thumb/video1-1-thumbnail.jpg $Y/
