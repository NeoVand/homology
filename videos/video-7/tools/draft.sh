#!/bin/bash
# draft.sh [scene …] : a moving draft on the film service, all scenes or these
cd /tmp/claude-0/s/522685247607/scratchpad/series; export FILMQ=film-v7.json CLOUDST=${ST:-cloud-v7.json} QUIET=600; mkdir -p v7/dr
nohup ../pyv/bin/python cloud.py draft $KEEP "$@" > v7/draft-${TAG:-1}.log 2>&1 &
