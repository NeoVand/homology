# bash kit/look.sh NV ID t… : a sheet of a short → k/ID/b.jpg
cd $W; C=${C:-8} W=${W:-290} bash kit/sheet.sh v$1s_$2 k/$2/b.jpg ${@:3} 2>&1 | grep -v "^$" | cut -c1-300
