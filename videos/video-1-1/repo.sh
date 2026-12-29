#!/bin/bash
# brings the state of video 1.1 into the repository (code, notes, tools)
S0=/tmp/claude-0/s/522685247607/scratchpad; V=/home/user/homology/videos/video-1-1; R=$S0/film/v1/src/routes; E=$S0/series/ep11
mkdir -p $V/shared $V/sound; cp $R/v11/*.ts $R/v11/*.svelte $R/v11/*.json $V/; cp $R/v1/{eng,thread,wire,notes}.ts $V/shared/
cp $E/*.mjs $E/*.py $E/*.sh $E/scenes.json $V/ 2>/dev/null; rm -f $V/s_0?.ts.bak; cp $S0/series/v11/talk.json $V/sound/; cp $S0/series/v11/join-for-mac.txt $V/; cp $S0/series/film-v11.json $V/film.json
cp $S0/series/{mkjoin.py,deliver.sh,cloud.py} /home/user/homology/videos/cloud/ 2>/dev/null
