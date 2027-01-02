#!/bin/zsh
# effects, mix, noise check of the finished music, sound file for the film
cd /tmp/claude-0/s/522685247607/scratchpad/series; P=../pyv/bin/python; python3 ep9b/fx.py > v9b/cues.log && $P ep9b/fxsnd.py > v9b/fxsnd.log 2>&1 && TAKES="A1 B1 C1 D1 E1 F1 G1 H5 I1 J1 K1 L3 M1" $P ep9b/mix.py > v9b/mix.log 2>&1; $P noisechk.py v9b/film-music.wav > v9b/noise.log 2>&1; ffmpeg -v error -y -i v9b/film.wav -c:a aac -b:a 320k -ar 48000 v9b/film.m4a && echo SOUND9B >> v9b/noise.log
