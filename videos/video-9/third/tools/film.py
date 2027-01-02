# film.py pack [--keep] | film [scene|scene-k …] | join OUT : the preview film. 1080p, 30 pictures a second, footnotes in the picture; every piece is encoded once and for all, joining only strings them together
#   Four light pieces (5 s each) or two heavy ones (2 s) share a machine, three browsers side by side: no machine starts for a few seconds of film
import os,sys,subprocess; A=sys.argv[1:]; os.environ['FILMQ']='film-v9c.json'; os.environ.setdefault('CLOUDST','cloud-v9c.json')
src=open('cloud.py').read().split('\n'); i=next(j for j,l in enumerate(src) if '__main__' in l); sys.argv=['x']; exec('\n'.join(src[:i])); SC=json.load(open(Q['sc'])); HV=Q['pv']
def pcs(): return [(n,k) for n,a,b in SC for k in range(-(-(round(b*30)-round(a*30))//HV.get(n,150)))]
def shelf(): return call('GET',f"/list/{st['run']}").json()
def group(ps):
    j=job(*ps[0]); pre=j['cmd'][:j['cmd'].index(f'rm -f {EP}/vseg/*.lock')]; L=','.join(f'{n}-{k}' for n,k in ps); S=','.join(dict.fromkeys(n for n,_ in ps))
    return {'name':'pv-'+L.replace(',','+'),'cmd':pre+f'rm -rf {EP}/vseg; mkdir -p {EP}/vseg; FN=1 PIECE={L} NW={min(3,len(ps))} node vr2c.mjs pv {S} | tail -12; ls {EP}/vseg | wc -l','out':[f'series/{EP}/vseg/pv-*.mkv',f'series/{EP}/vseg/pv-*.done']}
if A[0]=='pack': pack('--keep' in A)
elif A[0]=='film':
    W=A[1:]; P=pcs(); have={} if W else shelf(); J=[p for p in P if (p[0] in W or f'{p[0]}-{p[1]}' in W)] if W else [p for p in P if f'pv-{p[0]}-{p[1]:02d}.done' not in have]; T=time.time(); print(len(J),'pieces of',len(P),flush=True); left=set(J); sec=0
    for rnd in range(4):
        if not left: break
        G=[]
        for p in [q for q in P if q in left]:
            m=2 if p[0] in HV else 4
            if G and len(G[-1])<m and (G[-1][0][0] in HV)==(p[0] in HV): G[-1].append(p)
            else: G.append([p])
        js=[group(g) for g in G]; WT={j['name']:set(g) for j,g in zip(js,G)}; print('round',rnd,len(left),'pieces',len(G),'machines',flush=True)
        for i in range(0,len(js),60): start('small',js[i:i+60])
        L0=time.time()
        while WT and time.time()-L0<900:
            time.sleep(12); I=[st['calls'][n] for n in WT]; r={}
            try:
                for i in range(0,len(I),40): r.update(call('POST','/poll',json={'ids':I[i:i+40]}).json())
            except Exception as e: print('poll',str(e)[:80],flush=True); continue
            new=0
            for n in list(WT):
                x=r.get(st['calls'][n])
                if x is None: continue
                sec+=x.get('seconds') or 0; F={f[0] for f in x['files']}; ok={p for p in WT[n] if f'pv-{p[0]}-{p[1]:02d}.done' in F}; left-=ok; new=1; L0=time.time()
                if ok!=WT[n]: print('NOT ALL',n,x['code'],x['log'][-300:],flush=True)
                WT.pop(n)
            if new: print(f'{time.time()-T:.0f}s',len(J)-len(left),'of',len(J),f'{sec/3600:.2f} machine hours',flush=True)
    print('FILMED' if not left else 'MISSING',*[f'{n}-{k}' for n,k in sorted(left)],f'{sec/3600:.2f} machine hours')
elif A[0]=='join':
    f=f'jb{os.getpid()}.tgz'; L=''.join(f"file pv-{n}-{k:02d}.mkv\nduration {min(HV.get(n,150),round(b*30)-round(a*30)-k*HV.get(n,150))/30:.9f}\n" for n,a,b in SC for k in range(-(-(round(b*30)-round(a*30))//HV.get(n,150)))); os.makedirs('v9c/jn',exist_ok=True); open('v9c/jn/l.txt','w').write(L)
    subprocess.run(['tar','-czf',f,'-C','/',(S0+'/series/v9c/jn/l.txt')[1:]],check=True); b=open(f,'rb').read(); os.remove(f); B=f"{st['bundle']}-j{int(time.time())}"; call('PUT',f'/bundle/{B}/0',data=b)
    r=call('POST','/run',json={'bundle':B,'run':st['run'],'size':'small','jobs':[{'name':'joinpv','cmd':"cd series/v9c/jn; for x in $(grep ^file l.txt | cut -d' ' -f2); do cp $RUN/$x .; done; ffmpeg -v error -y -f concat -safe 0 -i l.txt -c copy -movflags +faststart film-pv.mp4; ffprobe -v error -count_packets -show_entries stream=nb_read_packets,duration -of csv film-pv.mp4; ls -la film-pv.mp4",'out':['series/v9c/jn/film-pv.mp4']}]}).json(); st['calls'].update({n:i for n,i in r['calls']}); save(); T=time.time()
    while time.time()-T<1000:
        x=call('POST','/poll',json={'ids':[st['calls']['joinpv']]}).json().get(st['calls']['joinpv'])
        if x: print(x['code'],x['log'][-400:]); break
        time.sleep(6)
    get('film-pv.mp4',A[1]); print('JOINED',A[1],os.path.getsize(A[1])>>20,'MiB')
