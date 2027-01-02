#!/bin/zsh
# syn.sh : syntax of all files of the film, at once
cd /tmp/claude-0/s/522685247607/scratchpad/film/v1; for f in src/routes/v9c/*.ts; do node_modules/.bin/esbuild $f --log-level=error > /dev/null || echo "^^ $f"; done
