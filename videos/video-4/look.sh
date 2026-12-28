#!/bin/bash
# look.sh name columns scene@t,t scene@t … : stills of scenes, three browsers at most, into their own folder, and one sheet of them in the order given
S=STUDIO/series; cd $S; O=look/$1; C=$2; shift 2; mkdir -p $O; touch $S/../film/v1/src/routes/v4/+page.svelte
for j in "$@"; do n=${j%@*}; for t in $(echo ${j#*@} | tr , "\n" | sed "s,^\.,0.,"); do rm -f $O/$n-$t.jpg; done; done; P=(); for k in 0 1 2; do J=(); i=0; for j in "$@"; do [ $((i%3)) = $k ] && J+=("$j"); i=$((i+1)); done; [ ${#J[@]} -gt 0 ] && { OUT=$O NP=1 timeout 85 node still4.mjs "${J[@]}" 2>&1 | head -12 & P+=($!); }; done; wait
F=(); for j in "$@"; do n=${j%@*}; for t in $(echo ${j#*@} | tr , "\n" | sed "s,^\.,0.,"); do if [ -f $O/$n-$t.jpg ]; then F+=($O/$n-$t.jpg); else echo "MISSING $n@$t"; fi; done; done; montage -limit memory 1GiB "${F[@]}" -tile ${C}x -geometry 960x540+4+4 $O/sheet.jpg; identify -format '%wx%h\n' $O/sheet.jpg
