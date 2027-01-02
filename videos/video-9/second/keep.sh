#!/bin/zsh
# keep.sh "message" : everything of film 9 that is text goes into the repo and is pushed
S0=/tmp/claude-0/s/522685247607/scratchpad; cd /home/user/homology; V=videos/video-9/second; cp $S0/series/ep9b/bl/*.py $S0/series/ep9b/bl/world_*.json $V/bl/; rm -f $V/bl/t1.py $V/bl/t2.py $V/bl/dbg.py $V/bl/planet.py $V/bl/people.py; cp $S0/film/v1/src/routes/v9b/*.ts $S0/film/v1/src/routes/v9b/+page.svelte $V/studio/; cp $S0/series/ep9b/*.py $S0/series/ep9b/*.mjs $S0/series/ep9b/*.sh $V/; cp $S0/series/ep9b/art/*.py $V/refs/; cp $S0/film/v1/src/routes/v1/eng.ts $V/studio/eng.ts.txt
git add -A videos; git -c user.name='Neo Mohsenvand' commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_0146TAitrUh78Vp6sGc6rits" && git push -q origin claude/elegant-wozniak-ve9tza; git log --oneline -1
