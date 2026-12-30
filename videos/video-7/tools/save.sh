#!/bin/bash
# saves the scenes, pictures and tools of video 7 in the repository (no keys, no address of the film service)
S=/tmp/claude-0/s/522685247607/scratchpad; D=/home/user/homology/videos/video-7; mkdir -p $D/scenes $D/pictures $D/tools
cp $S/film/v1/src/routes/v7/*.ts $S/film/v1/src/routes/v7/*.json $S/film/v1/src/routes/v7/+page.* $D/scenes/; cp $S/film/v1/static/v7/* $D/pictures/; cp $S/film/v1/src/routes/v1/who.ts $D/scenes/who-v1.ts
for f in $S/series/ep07/*.mjs $S/series/ep07/*.py $S/series/ep07/art/*.py $S/series/ep07/cake/*.py $S/series/ep07/cake/*.mjs; do [ -f "$f" ] && ! grep -q "modal.run" "$f" && cp "$f" $D/tools/; done
mkdir -p $D/people; cp $S/film/v1/src/routes/v6/{hand,folk,cloth}.ts $S/film/v1/static/v6/hand_*.bin $S/series/hands/*.py $D/people/ 2>/dev/null
cd /home/user/homology && git add videos/video-7 && git commit -q -m "${1:-Video 7: scenes so far}

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_0146TAitrUh78Vp6sGc6rits" && git push -q origin claude/elegant-wozniak-ve9tza; git log --oneline | head -1; du -sh $D
