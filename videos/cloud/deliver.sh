#!/bin/bash
# deliver.sh TAG : TAG names this version (video5-19min) and must never have been used before; an old file of the same name in the
# user's Downloads would be joined by mistake. Prints the join command: it finds the parts by content, whatever a browser called them.
cd /tmp/claude-0/s/522685247607/scratchpad/series; F=${2:-video5-4k.mp4}; TAG=$1; [ -n "$TAG" ] || { echo "a new tag, please"; exit 1; }
grep -qx "$TAG" delivered.txt 2>/dev/null && { echo "$TAG was already delivered: choose another name"; exit 1; }
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 $F
S=$(stat -c%s $F); n=$(( (S + 398999999) / 399000000 )); split -n $n -d -a 1 --numeric-suffixes=1 $F $TAG-4k.part-
A=$(md5sum < $F | cut -c1-32); B=$(cat $TAG-4k.part-? | md5sum | cut -c1-32); [ $A = $B ] || { echo BROKEN; exit 1; }
echo "$TAG" >> delivered.txt; ls -la $TAG-4k.part-? | awk '{print $5,$9}'; md5sum $TAG-4k.part-?; echo "whole $A"
# the join command for the user: v4/join-for-mac.txt. Always inside /bin/bash <<'END' with full paths (/usr/bin/find, /sbin/md5, /bin/cat):
# on the user's Mac the names find, cat and grep are aliases for other programs.
