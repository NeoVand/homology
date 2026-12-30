# bash kit/sheet.sh PAGE OUT t t t … : four browsers at once, one sheet. C columns, W width
P=$1; O=$2; shift 2; T=("$@"); n=${#T[@]}; k=4; export PAGE=$P Q=1; d=$(mktemp -d k/shXXXX)
for ((i=0;i<k;i++)); do a=$((n*i/k)); b=$((n*(i+1)/k)); ((b>a)) && { C=1 RAW=$d/$i timeout 110 node kit/shots.mjs x ${T[@]:a:b-a} & }; done; wait
ls $d/*/*.png 2>/dev/null | sort | awk '{print "file \x27'$PWD/'" $0 "\x27"}' > $d/l.txt; c=${C:-8}; m=$(wc -l < $d/l.txt); ffmpeg -v error -y -r 1 -f concat -safe 0 -i $d/l.txt -vf "scale=${W:-300}:-1,tile=${c}x$(((m+c-1)/c)):padding=3" -frames:v 1 -q:v 3 $O; echo $O $m of $n; rm -r $d
