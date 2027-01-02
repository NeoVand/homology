#!/bin/zsh
# bump.sh : after a new scene file: the page looks for its scenes again
f=/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v9c/+page.svelte; sed -i "s/^<!-- .* -->$/<!-- $(date +%s) -->/" $f; tail -1 $f
