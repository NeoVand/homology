#!/bin/bash
# sound.sh : effects, mix, noise check of the finished music, and the sound file for the film
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python
$P ep08/fxsnd.py > v8/fxsnd.log 2>&1 && TAKES="A1 B2 C2 D2 E1 F2 G1 H1 I4 J1" $P ep08/mix.py > v8/mix.log 2>&1 && $P noisechk.py v8/film-music.wav > v8/noise.log; ffmpeg -v error -y -i v8/film.wav -c:a aac -b:a 320k -ar 48000 v8/film.m4a && echo SOUND8 >> v8/noise.log
