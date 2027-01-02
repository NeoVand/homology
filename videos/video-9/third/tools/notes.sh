#!/bin/zsh
# all footnotes in their scenes, two browsers at a time
cd /tmp/claude-0/s/522685247607/scratchpad/series; for a in "0 1" "2 3" "4 5"; do for i in ${=a}; do node ep9c/notes.mjs $i 6 & done; wait; done; echo fertig
