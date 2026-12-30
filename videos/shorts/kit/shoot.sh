# bash kit/shoot.sh ID [F0 F1] : films a short (or a part of it) in the cloud, two pieces on each of 15 machines, and brings the pieces home to k/ID/seg
cd $W; ID=$1; export FILM_HOST=…; S=/home/user/homology/videos/shorts/shelf.py; D=k/$ID; mkdir -p $D/seg $D/up
tar -cf $D/up/studio.tar --exclude=.vite --exclude=.svelte-kit --exclude=film/v1/node_modules film/v1 && tar -rf $D/up/studio.tar --transform='s#^node_modules#film/v1/node_modules#;' --exclude=node_modules/.cache --exclude=node_modules/typescript -C /home/user/homology node_modules; gzip -1 -f $D/up/studio.tar; mv $D/up/studio.tar.gz $D/up/studio.tgz
python3 - $ID $2 $3 <<'P'
import json,sys,time
PT=5400+int(time.time())%4000
D='k/'+sys.argv[1]; M=json.load(open(D+'/meta.json')); N=round(M['end']*60); a0,b0=(int(x) for x in sys.argv[2:4]) if len(sys.argv)>3 else (0,N); part=len(sys.argv)>3; n=min(30,max(2,(b0-a0)//25)); n-=n%2; R=[(a0+(b0-a0)*i//n,a0+(b0-a0)*(i+1)//n) for i in range(n)]; J=[]
name=lambda r:f'{r[0]:05d}-{r[1]:05d}.mkv'
for k in range(n//2):
    a,b=R[2*k],R[2*k+1]; J.append(dict(name=f'j{k:02d}',cmd=f"tar -xzf studio.tgz && (cd film/v1 && (nohup node node_modules/vite/bin/vite.js dev --port {PT} --strictPort > ../../v.log 2>&1 & echo $! > ../../vite.pid) ) && for i in $(seq 60); do curl -s -o /dev/null -m 30 http://localhost:{PT}/{M['page']} && break; sleep 1; done; export PORT={PT} NODE_PATH=/usr/lib/node_modules PAGE={M['page']}; node film.mjs {a[0]} {a[1]} {name(a)} & X=$!; sleep 12; node film.mjs {b[0]} {b[1]} {name(b)}; e=$?; wait $X; f=$?; kill $(cat vite.pid); exit $((e+f))",out=[name(a),name(b)]))
json.dump(J,open(D+'/jobs.json','w')); json.dump([name(r) for r in R],open(D+'/now.json','w')); print(N,'pictures',n,'pieces')
P
# a machine hangs now and then: after a while only the pieces that are still missing are filmed again, four times at most
ok=; cp $D/jobs.json $D/left.json; for i in 1 2 3 4; do : > $D/try.log; timeout ${LONG:-480} python3 -u $S run shorts-$ID $D/left.json $D/up/studio.tgz kit/film.mjs kit/cam4k.mjs 2>&1 | tee $D/try.log; python3 -c "
import json,re; ok=set(re.findall(r's (j\d+) ok',open('$D/try.log').read())); L=[j for j in json.load(open('$D/left.json')) if j['name'] not in ok]; json.dump(L,open('$D/left.json','w')); raise SystemExit(bool(L))" && { ok=1; break; }; echo "AGAIN $i"; done; [ -n "$ok" ] || exit 1; rm -r $D/up
python3 -c "import json;print('\n'.join(json.load(open('$D/now.json'))))" | xargs -P 5 -I{} python3 $S fetch shorts-$ID {} $D/seg/{} > /dev/null; ls $D/seg | wc -l; echo SHOT $ID
