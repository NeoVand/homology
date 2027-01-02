#!/bin/zsh
# run.sh FILM : the texts of the whole film, two browsers at a time
cd "${SERIES:?the folder series of the studio}"; for a in "0 1" "2 3"; do for i in ${=a}; do (node check/texts.mjs $1 $i 4 > check/_$i 2>&1) & done; wait; done; cat check/_[0-3] | grep -v "^PART" | cut -c1-170
