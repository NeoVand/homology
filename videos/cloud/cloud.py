# the film service on Modal, driven from here.   cloud.py ping | pack | try shot-k | film | join | get | clean
#   HOST in cloud.host (the address, no secret; the key is added by the network). A film = one bundle (the studio as it is now) + one run (its pieces and parts).
import sys,os,json,time,glob,subprocess,hashlib,concurrent.futures as cf, requests
S0='/tmp/claude-0/s/522685247607/scratchpad'; os.chdir(S0+'/series'); HOST=open('cloud.host').read().strip(); Q=json.load(open('film.json')); EP=Q['v']; N=40; NF=Q['nf']; OUT=Q['out']
ST='cloud.json'; st=json.load(open(ST)) if os.path.exists(ST) else {}
def save(): json.dump(st,open(ST,'w'))
def call(m,path,**k):
    for tr in range(6):
        try:
            r=requests.request(m,f'https://{HOST}{path}',timeout=170,**k)
            if r.status_code in (401,404): sys.exit(f'{r.status_code} {r.text[:300]}')
            if r.ok: return r
            e=f'{r.status_code} {r.text[:200]}'
        except requests.RequestException as x: e=type(x).__name__
        print('again:',path,e,flush=True); time.sleep(3*2**tr)
    sys.exit('no answer: '+path)
STUDIO='''cd film/v1 && sed -i "s#cacheDir: .*#cacheDir: '/tmp/vitePORT',#" vite.config.ts && (curl -s -o /dev/null -m 2 http://localhost:PORT/ || (nohup npm exec vite dev -- --port PORT --strictPort >/tmp/vite.log 2>&1 &)); for i in $(seq 60); do curl -s -o /dev/null -m 60 "http://localhost:PORT/VID?s=WARM" && break; sleep 1; done; cd ../../series; export NODE_PATH=/usr/lib/node_modules PORT=PORT; '''   # every version of the studio has a port of its own, so a warm machine never films an old one
def port(): return str(5400+int(st['bundle'][-6:],16)%4000)
def pack(keep=False):
    P=['series/vr2c.mjs','series/cam4k.mjs','series/full2.py','series/bg-full.png','series/film.json','series/'+Q['sc'],'film2/eng.mjs','film2/atlas','film/v1/src','film/v1/static','film/v1/package.json','film/v1/svelte.config.js','film/v1/tsconfig.json','film/v1/vite.config.ts','film/v1/node_modules']
    f='bundle.tgz'; subprocess.run(['tar','-czf',f,'-C','/','--exclude=.cache','home/user/homology/node_modules',*[(S0+'/'+p)[1:] for p in P]],check=True)
    b=open(f,'rb').read(); os.remove(f); st['bundle']=EP+'-'+hashlib.sha1(b).hexdigest()[:10]; st['run']=st['run'] if keep else st['bundle']+'-full'; C=24<<20; parts=[b[i:i+C] for i in range(0,len(b),C)]; print(st['bundle'],len(b)>>20,'MiB',len(parts),'parts',flush=True)
    with cf.ThreadPoolExecutor(3) as ex: list(ex.map(lambda k:call('PUT',f"/bundle/{st['bundle']}/{k}",data=parts[k]),range(len(parts))))
    st['calls']={}; save(); print('PACKED',flush=True)
def start(size,jobs): r=call('POST','/run',json={'bundle':st['bundle'],'run':st['run'],'size':size,'jobs':jobs}).json(); st['calls'].update({n:i for n,i in r['calls']}); save()
def job(n,k): return {'name':f'{n}-{k}','cmd':STUDIO.replace('VID',EP).replace('WARM',Q['warm']).replace('PORT',port()).replace(port()+'='+port(),'PORT='+port())+f'rm -f {EP}/vseg/*.lock {EP}/vseg/full-{n}-{k:02d}.*; mkdir -p {EP}/vseg; PIECE={n}-{k} NW=1 node vr2c.mjs full {n}; ls -la {EP}/vseg','out':[f'series/{EP}/vseg/full-{n}-{k:02d}.mkv',f'series/{EP}/vseg/full-{n}-{k:02d}.done']}
def wait(names,redo=None):
    left=set(names); T=time.time(); tries={}
    while left:
        L=sorted(left); r={}
        for i in range(0,len(L),40): r.update(call('POST','/poll',json={'ids':[st['calls'][n] for n in L[i:i+40]]}).json())
        for n in L:
            x=r.get(st['calls'][n])
            if x is None: continue
            good=x['code']==0 and x['files']; 
            if good: left.discard(n); st.setdefault('sec',{})[n]=x.get('seconds'); save(); continue
            tries[n]=tries.get(n,0)+1; print('FAILED',n,x['code'],x['log'][-700:],flush=True)
            if redo and tries[n]<3: redo(n)
            else: sys.exit('stopped at '+n)
        print(f'{time.time()-T:.0f}s',len(names)-len(left),'of',len(names),flush=True); 
        if left: time.sleep(12)
def pieces():
    s=json.load(open(Q['sc'])); F=60; return [(n,k) for n,a,b in s if n!='city' for k in range(-(-(round(b*F)-round(a*F))//300))]
def get(name,to):
    size=call('GET',f"/list/{st['run']}").json()[name]; C=24<<20
    with open(to+'.part','wb') as fh:
        with cf.ThreadPoolExecutor(3) as ex:
            for d in ex.map(lambda o:call('GET',f"/file/{st['run']}/{name}?start={o}&size={C}").content,range(0,size,C)): fh.write(d)
    assert os.path.getsize(to+'.part')==size; os.rename(to+'.part',to); print(name,size>>20,'MiB')
if __name__=='__main__':
    c=sys.argv[1]
    if c=='ping': print(call('GET','/ping').json())
    elif c=='pack': pack()
    elif c=='pieces': print(len(pieces()),pieces()[:5])
    elif c=='try':
        n,k=sys.argv[2].rsplit('-',1); start('small',[job(n,int(k))]); wait([sys.argv[2]]); print(st['sec'][sys.argv[2]],'s'); os.makedirs(EP+'/cl',exist_ok=True); get(f'full-{n}-{int(k):02d}.mkv',f'{EP}/cl/full-{n}-{int(k):02d}.mkv')
    elif c=='film':
        have=call('GET',f"/list/{st['run']}").json(); J=[p for p in pieces() if f'full-{p[0]}-{p[1]:02d}.done' not in have]; print(len(J),'to film')
        if J: start('small',[job(*p) for p in J]); wait([f'{n}-{k}' for n,k in J],lambda m:start('small',[job(m.rsplit('-',1)[0],int(m.rsplit('-',1)[1]))])); print('FILMED',round(sum(v or 0 for v in st['sec'].values())/3600,2),'machine hours')
    elif c=='redo':     # redo scene scene … : the studio has changed; films only these scenes again and says which parts to join again
        pack(True); W=set(sys.argv[2:]); J=[p for p in pieces() if p[0] in W]; assert {p[0] for p in J}==W
        start('small',[job(*p) for p in J]); wait([f'{n}-{k}' for n,k in J],lambda m:start('small',[job(m.rsplit('-',1)[0],int(m.rsplit('-',1)[1]))]))
        R={k for n,a,b in json.load(open(Q['sc'])) if n in W for k in range(1,N+1) if NF*k//N>round(a*60)-60 and NF*(k-1)//N<round(b*60)+60}; print('FILMED; parts',*sorted(R)); open(EP+'/redo.txt','w').write(' '.join(map(str,sorted(R))))
    elif c=='join':     # every part on a machine of its own: the 4K part and, from it, the same part in 1080p. A small bundle with a new name makes warm machines look at the shelf again.
        f='jb.tgz'; subprocess.run(['tar','-czf',f,'-C','/',*[(S0+'/'+p)[1:] for p in ('series/full2.py','series/bg-full.png','series/film.json','series/'+Q['sc'],f'series/{EP}/notes-full',f'film/v1/src/routes/{EP}/notes.json')]],check=True); b=open(f,'rb').read(); os.remove(f); B=f"{st['bundle']}-j{int(time.time())}"; call('PUT',f'/bundle/{B}/0',data=b)
        P=[k for k in range(1,N+1) if len(sys.argv)<3 or str(k) in sys.argv[2:]]
        def J(k): return {'name':f'part-{k}','cmd':f'mkdir -p series/{EP}/vseg series/{EP}/parts; ln -sf $RUN/full-*-[0-9][0-9].* series/{EP}/vseg/; cd series; python3 full2.py full {k}/{N} && ffmpeg -v error -y -i {EP}/parts/full-{k}.mp4 -vf scale=1920:1080:flags=lanczos -c:v libx264 -preset medium -crf 17 -x264-params aq-mode=3 -g 120 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv {EP}/parts/mid-{k}.mp4','out':[f'series/{EP}/parts/full-{k}.mp4',f'series/{EP}/parts/mid-{k}.mp4']}
        def go(ks): r=call('POST','/run',json={'bundle':B,'run':st['run'],'size':'small','jobs':[J(k) for k in ks]}).json(); st['calls'].update({n:i for n,i in r['calls']}); save()
        go(P); wait([f'part-{k}' for k in P],lambda n:go([int(n[5:])])); print('PARTS READY')
    elif c=='mux':      # all parts and the sound into one film, on the shelf in the cloud
        f='jb.tgz'; subprocess.run(['tar','-czf',f,'-C','/',(S0+f'/series/{EP}/film.m4a')[1:]],check=True); b=open(f,'rb').read(); os.remove(f); B=f"{st['bundle']}-m{int(time.time())}"; C=24<<20
        for i in range(0,len(b),C): call('PUT',f'/bundle/{B}/{i//C}',data=b[i:i+C])
        J=[{'name':f'mux-{m}','cmd':f"cd series; python3 -c \"open('l.txt','w').write(''.join(f'file $RUN/{m}-{{k}}.mp4\\\\nduration {{({NF}*k//{N}-{NF}*(k-1)//{N})/60:.9f}}\\\\n' for k in range(1,{N}+1)))\"; ffmpeg -v error -y -f concat -safe 0 -i l.txt -i {EP}/film.m4a -map 0:v -map 1:a -c copy -movflags +faststart -t {Q['end']} {o} && ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration:format=duration,size -of csv=p=0 {o}",'out':[f'series/{o}']} for m,o in (('full',OUT+'-4k.mp4'),('mid',OUT+'-1080p.mp4'))]
        r=call('POST','/run',json={'bundle':B,'run':st['run'],'size':'small','jobs':J}).json(); st['calls'].update({n:i for n,i in r['calls']}); save(); wait([j['name'] for j in J]); print('FILM READY')
    elif c=='fetch': get(sys.argv[2],sys.argv[3])
    elif c=='get':
        m=sys.argv[2]; os.makedirs(EP+'/cl',exist_ok=True)
        for k in range(1,N+1): get(f'{m}-{k}.mp4',f'{EP}/cl/{m}-{k}.mp4')
    elif c=='draft':    # draft [keep] [scene …] : a moving draft in 1080p with the footnotes, one clip for every scene → v4/dr/name.mp4 and, small, v4/dr/name-s.mp4
        A=sys.argv[2:]; keep='keep' in A; W=[a for a in A if a!='keep']; pack(keep); os.makedirs(EP+'/dr',exist_ok=True)
        def D(n,k): j=job(n,k); q=f'{EP}/vseg/mid-{n}-{k:02d}'; j['cmd']=j['cmd'].replace('PIECE=','FN=1 PIECE=').replace('vr2c.mjs full','vr2c.mjs mid').replace('vseg/full-','vseg/mid-'); j['out']=[f'series/{q}.mkv',f'series/{q}.done']; return j
        def C(n): return {'name':'clip-'+n,'cmd':f'''mkdir -p {EP}/dr; cd series; mkdir -p {EP}/dr; for f in $(ls $RUN/mid-{n}-[0-9][0-9].mkv | sort); do echo "file $f"; done > l.txt; ffmpeg -v error -y -f concat -safe 0 -r 60 -i l.txt -c:v libx264 -preset fast -crf 17 -pix_fmt yuv420p -movflags +faststart {EP}/dr/{n}.mp4 -vf scale=1280:720:flags=lanczos,fps=30 -c:v libx264 -preset slow -crf 25 -pix_fmt yuv420p -movflags +faststart {EP}/dr/{n}-s.mp4; ls -la {EP}/dr''','out':[f'series/{EP}/dr/{n}.mp4',f'series/{EP}/dr/{n}-s.mp4']}
        P=[p for p in pieces() if not W or p[0] in W]; N0=[]; [N0.append(n) for n,_ in P if n not in N0]; print(len(P),'pieces of',len(N0),'scenes',flush=True)
        start('small',[D(*p) for p in P]); wait([f'{n}-{k}' for n,k in P],lambda m:start('small',[D(m.rsplit('-',1)[0],int(m.rsplit('-',1)[1]))]))
        start('small',[C(n) for n in N0]); wait(['clip-'+n for n in N0],lambda m:start('small',[C(m[5:])]))
        for n in N0: get(n+'.mp4',f'{EP}/dr/{n}.mp4'); get(n+'-s.mp4',f'{EP}/dr/{n}-s.mp4')
        print('DRAFT READY')
    elif c=='clean': call('DELETE',f"/run/{st['run']}"); call('DELETE',f"/bundle/{st['bundle']}")
