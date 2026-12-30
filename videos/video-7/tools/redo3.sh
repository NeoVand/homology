#!/bin/bash
# redo3.sh scene … : films these scenes again with a state file of its own
cd /tmp/claude-0/s/522685247607/scratchpad/series; export FILMQ=film-v7.json CLOUDST=cloud-v7-e.json QUIET=900; cp cloud-v7-4k.json $CLOUDST; ../pyv/bin/python cloud.py redo "$@"; echo REDO3
