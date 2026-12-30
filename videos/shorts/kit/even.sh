# bash kit/even.sh ID COUNT [FROM TO] : a sheet of evenly spaced moments of a short → k/ID/a.jpg
cd $W; read P T <<< $(python3 -c "
import json;m=json.load(open('k/$1/meta.json'));a=float('${3:-0.3}');b=float('${4:-0}') or m['end']-.6;n=$2
print(m['page'],','.join(str(round(a+(b-a)*i/(n-1),2)) for i in range(n)))"); W=${W:-200} C=${C:-12} bash kit/sheet.sh $P k/$1/a.jpg ${T//,/ }
