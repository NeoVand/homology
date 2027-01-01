#!/bin/bash
# sound.sh : effects, mix, noise check of the finished music, and the sound file for the film
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python
$P ep09/fxsnd.py > v9/fxsnd.log 2>&1 && TAKES="A1 B1 C1 D1 E1 F1 G1 H1 I1 J1 K1 L1" $P ep09/mix.py > v9/mix.log 2>&1 && $P noisechk.py v9/film-music.wav > v9/noise.log; ffmpeg -v error -y -i v9/film.wav -c:a aac -b:a 320k -ar 48000 v9/film.m4a && echo SOUND9 >> v9/noise.log
