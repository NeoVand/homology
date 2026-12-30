# python3 kit/build.py ID : cuts the voice, writes the clock for the studio, mixes the sound, sets the words. k/ID/spec.py says how
import json,subprocess,numpy as np,re,sys,os,runpy
ID=sys.argv[1]; D=f'k/{ID}'; Q=runpy.run_path(f'{D}/spec.py'); SR=48000; FILM=Q['FILM']; ST=f'stems/video-{FILM}'; NV={'1':'1','1-1':'11'}.get(FILM,FILM); RT=f'film/v1/src/routes/v{NV}s_{ID}'; os.makedirs(RT,exist_ok=True)
def rd(f,ss=None,t=None,ch=1): return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*(['-ss',str(max(0,ss)),'-t',str(t)] if ss is not None else []),'-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float).reshape(-1,ch)
tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e'))
d=json.load(open(ST+'/words.json')); fw=[(w,a,b) for t in d['turns'] for w,a,b in t['words']]
def loud(x): r=np.sqrt((x[:len(x)//4800*4800].reshape(-1,4800)**2).mean(1)); r=r[r>.15*np.quantile(r,.95)]; return 20*np.log10(np.sqrt((r**2).mean()))
t0=max(q['b'] for q in [t for t in d['turns'] if t['who']=='M'][3:4]); mt=max((t for t in d['turns'] if t['who']=='M'),key=lambda t:t['b']-t['a']); ref=loud(rd(ST+'/voice.m4a',mt['a'],mt['b']-mt['a'])[:,0])
pos=Q.get('LEAD',.12); out=[]; plan=[]; words=[]; lev=[]; e=lambda q:20*np.log10(np.sqrt((q**2).mean())+1e-9)
for p in Q['PARTS']:
    if p[0]=='new':       # ('new', file, first word index, last word index, pause)
        _,f,i,j,pause=p; W=[(t,w['start'],w['end']) for w in json.load(open(f'new/{f}.fa.json'))['words'] for t in tok(w['text'])]; W=W[i:(j+1) or None] if j!=-1 else W[i:]; al=[(t,w['start'],w['end']) for w in json.load(open(f'new/{f}.fa.json'))['words'] for t in tok(w['text'])]; y=rd(f'new/{f}.mp3')[:,0]; y=y*10**((ref-loud(y))/20); src=lambda a,n:y[int(a*SR):int((a+n)*SR)]; end=len(y)/SR
    else: a0,b0,pause=p; W=[w for w in fw if w[1]>=a0-.011 and w[2]<=b0+.02]; al=fw; src=lambda a,n:rd(ST+'/voice.m4a',a,n)[:,0]; end=1e9
    a,b=W[0][1],W[-1][2]; prev=max([w[2] for w in al if w[2]<=a+.001 and w[1]<a],default=0); nxt=min([w[1] for w in al if w[1]>=b-.001],default=end); pre=min(.14,(a-prev)/2,a); post=min(.26,max(.02,(nxt-b)/2)); s=np.array(src(a-pre,b-a+pre+post)); n=240; lev.append((round(pos,1),round(e(s[:n*2])),round(e(s[-n*2:])))); s[:n]*=np.linspace(0,1,n); s[-n:]*=np.linspace(1,0,n)
    q=dict(at=[round(pos,4),round(pos+b-a+pre+post,4)]); 
    if p[0]!='new': q['film']=[a-pre,b+post]
    plan.append(q); out.append((pos,s)); words+=[(w,round(x-a+pre+pos,3),round(z-a+pre+pos,3)) for w,x,z in W]; pos+=len(s)/SR+max(0,pause-post-.1)
E=round((words[-1][2]+Q['TAIL'])*60)/60; N=round(E*SR); v=np.zeros(N)
for p,s in out: i=int(p*SR); s=s[:N-i]; v[i:i+len(s)]+=s
T=dict(end=E,turns=[dict(scene='x',who='A',a=0,b=E,text='',words=[list(w) for w in words])]+d['turns']); json.dump(T,open(RT+'/talk.json','w')); json.dump(dict(end=E,parts=plan),open(RT+'/plan.json','w')); json.dump(words,open(D+'/words.json','w')); json.dump(dict(end=E,page=f'v{NV}s_{ID}'),open(D+'/meta.json','w'))
v.astype('f4').tofile(D+'/v.raw'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i',D+'/v.raw','-c:a','pcm_f32le',D+'/voice.wav']); os.remove(D+'/v.raw')
# ---- the mix
m=rd(ST+'/music.m4a',Q['MUSIC'],E,2)[:N]; f=int(.35*SR); m[:f]*=np.linspace(0,1,f)[:,None]**.7; g=int(1.6*SR); m[-g:]*=(np.cos(np.linspace(0,np.pi,g))[:,None]+1)/2; x=np.zeros((N,2))
for q in plan:
    if 'film' not in q: continue
    a,b=q['film']; pre=.05; z=rd(ST+'/fx.m4a',a-pre,b-a+pre+.9,2).copy(); i=max(0,int((q['at'][0]-pre)*SR)); h=int(.06*SR); z[:h]*=np.linspace(0,1,h)[:,None]; h=int(.8*SR); z[-h:]*=np.linspace(1,0,h)[:,None]; z=z[:max(0,N-i)]; x[i:i+len(z)]+=z
for (t,ft,n,k) in Q.get('FX',[]): z=rd(ST+'/fx.m4a',ft,n,2).copy()*k; h=int(.06*SR); z[:h]*=np.linspace(0,1,h)[:,None]; h=int(min(.5,n/3)*SR); z[-h:]*=np.linspace(1,0,h)[:,None]; i=int(t*SR); z=z[:N-i]; x[i:i+len(z)]+=z
y=v[:,None]+m*10**(1/20)+x; y.astype('f4').tofile(D+'/m.raw'); base=['-f','f32le','-ar',str(SR),'-ac','2','-i',D+'/m.raw']; L=lambda af:subprocess.run(['ffmpeg','-hide_banner',*base,'-af',af,'-f','null','-'],capture_output=True,text=True).stderr
I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',L('ebur128'))[-1]); G=-14-I; lim=lambda g:f'volume={g}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=60:level=false,aresample=48000'
for _ in range(2): G+=-14-float(re.findall(r'I:\s+(-?[\d.]+) LUFS',L(lim(G)+',ebur128'))[-1])
subprocess.run(['ffmpeg','-v','error','-y',*base,'-af',lim(G),'-c:a','pcm_s24le',D+'/mix.wav']); r=L(lim(G)+',ebur128=peak=true'); os.remove(D+'/m.raw'); print(ID,'end',E,'LUFS',re.findall(r'I:\s+(-?[\d.]+) LUFS',r)[-1],'peak',re.findall(r'Peak:\s+(-?[\d.]+)',r)[-1],'joins (start, dB in, dB out)',lev)
# ---- the words
NUM={'5':'five','7':'seven','4':'four','3':'three','90°':'ninety degrees','720°':'seven hundred and twenty','60°':'sixty degrees','360°':'three hundred and sixty degrees','12':'twelve','√2':'the root of two',**Q.get('NUM',{})}; C=[c.strip() for c in Q['CAPS'].replace('\n','|').split('|') if c.strip()]; O=[]; i=0; W=words
for c in C:
    p=re.sub(r'\*[gvtr]([^*]+)\*',r'\1',c); 
    for k,z in sorted(NUM.items(),key=lambda q:-len(q[0])): p=re.sub(r'(?<![\w°])'+re.escape(k)+r'(?![\w°])',z,p)
    t=tok(p); got=[w[0] for w in W[i:i+len(t)]]; assert got==t,(c,t,got); O.append([W[i][1],W[i+len(t)-1][2],c]); i+=len(t)
assert i==len(W),W[i:i+5]
for a,b in zip(O,O[1:]): a[1]=min(a[1]+.55,b[0]-.06) if b[0]-a[1]>.12 else b[0]-.06
O[-1][1]+=.5
for o in O: o[0]=max(0,o[0]-.06)
col=dict(g='#f3c46c',v='#b0a2ff',t='#5fd6cf',r='#f28db6'); json.dump(dict(html=[re.sub(r'\*([gvtr])([^*]+)\*',lambda m:f'<b style="color:{col[m[1]]}">{m[2]}</b>',o[2]) for o in O],t=[o[:2] for o in O]),open(D+'/caps.json','w'))
subprocess.run(['rm','-rf',D+'/cap']); print(subprocess.run(['node','kit/caps.mjs',D],capture_output=True,text=True).stdout.strip(),len(O),'phrases, shortest',min(round(o[1]-o[0],2) for o in O))
for i in ('+page.ts','+page.svelte'):
    if not os.path.exists(f'{RT}/{i}'): subprocess.run(['cp',f'film/v1/src/routes/v5s/{i}',f'{RT}/{i}'])
