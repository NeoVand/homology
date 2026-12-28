# the film service on Modal, driven from here.   cloud.py ping | pack | try shot-k | film | join | get | clean
#   HOST in cloud.host (the address, no secret; the key is added by the network). A film = one bundle (the studio as it is now) + one run (its pieces and parts).
import sys,os,json,time,glob,subprocess,hashlib,concurrent.futures as cf, requests
S0='/tmp/claude-0/s/522685247607/scratchpad'; os.chdir(S0+'/series'); HOST=open('cloud.host').read().strip(); EP='v2'; N=8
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
STUDIO='''cd film/v1 && sed -i "s#cacheDir: .*#cacheDir: '/tmp/vite',#" vite.config.ts && (curl -s -o /dev/null -m 2 http://localhost:5301/ || (nohup npm exec vite dev -- --port 5301 --strictPort >/tmp/vite.log 2>&1 &)); for i in $(seq 60); do curl -s -o /dev/null -m 60 "http://localhost:5301/v2?s=debt" && break; sleep 1; done; cd ../../series; export NODE_PATH=/usr/lib/node_modules; '''
def pack():
    P=['series/vr2c.mjs','series/cam4k.mjs','series/full2.py','series/bg-full.png','series/ep02/scenes.json','series/v2/film.wav','film2/eng.mjs','film2/atlas','film/v1/src','film/v1/static','film/v1/package.json','film/v1/svelte.config.js','film/v1/tsconfig.json','film/v1/vite.config.ts','film/v1/node_modules']
    f='bundle.tgz'; subprocess.run(['tar','-czf',f,'-C','/','--exclude=.cache','home/user/homology/node_modules',*[(S0+'/'+p)[1:] for p in P]],check=True)
    b=open(f,'rb').read(); os.remove(f); st['bundle']=EP+'-'+hashlib.sha1(b).hexdigest()[:10]; st['run']=st['bundle']+'-full'; C=24<<20; parts=[b[i:i+C] for i in range(0,len(b),C)]; print(st['bundle'],len(b)>>20,'MiB',len(parts),'parts',flush=True)
    with cf.ThreadPoolExecutor(3) as ex: list(ex.map(lambda k:call('PUT',f"/bundle/{st['bundle']}/{k}",data=parts[k]),range(len(parts))))
    st['calls']={}; save(); print('PACKED')
def start(size,jobs): r=call('POST','/run',json={'bundle':st['bundle'],'run':st['run'],'size':size,'jobs':jobs}).json(); st['calls'].update({n:i for n,i in r['calls']}); save()
def job(n,k): return {'name':f'{n}-{k}','cmd':STUDIO+f'rm -f v2/vseg/*.lock; mkdir -p v2/vseg; PIECE={n}-{k} NW=1 node vr2c.mjs full {n}; ls -la v2/vseg','out':[f'series/v2/vseg/full-{n}-{k:02d}.mkv',f'series/v2/vseg/full-{n}-{k:02d}.done']}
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
    s=json.load(open('ep02/scenes.json')); F=60; return [(n,k) for n,a,b in s if n!='city' for k in range(-(-(round(b*F)-round(a*F))//300))]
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
        n,k=sys.argv[2].rsplit('-',1); start('small',[job(n,int(k))]); wait([sys.argv[2]]); print(st['sec'][sys.argv[2]],'s'); os.makedirs('v2/cl',exist_ok=True); get(f'full-{n}-{int(k):02d}.mkv',f'v2/cl/full-{n}-{int(k):02d}.mkv')
    elif c=='film':
        have=call('GET',f"/list/{st['run']}").json(); J=[p for p in pieces() if f'full-{p[0]}-{p[1]:02d}.done' not in have]; print(len(J),'to film')
        if J: start('small',[job(*p) for p in J]); wait([f'{n}-{k}' for n,k in J],lambda m:start('small',[job(m.rsplit('-',1)[0],int(m.rsplit('-',1)[1]))])); print('FILMED',round(sum(v or 0 for v in st['sec'].values())/3600,2),'machine hours')
    elif c=='join':
        J=[{'name':f'part-{k}','cmd':f'mkdir -p series/v2/vseg series/v2/parts; ln -sf $RUN/full-*-[0-9][0-9].* series/v2/vseg/; cd series; python3 full2.py full {k}/{N}','out':[f'series/v2/parts/full-{k}.mp4']} for k in range(1,N+1)]
        start('big',J); wait([j['name'] for j in J],lambda m:start('big',[j for j in J if j['name']==m])); print('PARTS READY')
    elif c=='get':
        for k in range(1,N+1): get(f'full-{k}.mp4',f'v2/parts/full-{k}.mp4')
    elif c=='clean': call('DELETE',f"/run/{st['run']}"); call('DELETE',f"/bundle/{st['bundle']}")
