# lays the performed scenes on one clock: silence only between turns, equal loudness, word times for the film -> talk.wav, talk.json
import json,subprocess,sys,re,numpy as np; sys.path.insert(0,'ep9c'); from talk_text import T,SECTION_PAUSE
SR=48000; LEAD=1.4; TAIL=3.5; BREATH=.5
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float)
out=[np.zeros(int(LEAD*SR))]; pos=LEAD; turns=[]; pieces=[]
import difflib
tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e'))
def times(n,L):          # start and end of every written word, from the independent transcription
    sw=[(t,w['start'],w['end']) for w in json.load(open(f'v9c/talk/{n}.stt.json'))['words'] if w['type']=='word' for t in tok(w['text'])]
    a=[(t,k) for k,q in enumerate(L) for t in tok(q[1])]; R=[None]*len(a)
    for g,i,j,k,l in difflib.SequenceMatcher(None,[x[0] for x in a],[x[0] for x in sw],autojunk=False).get_opcodes():
        for m in range(i,j):
            if l>k: b=sw[k+min(l-k-1,(m-i)*(l-k)//(j-i))]; R[m]=(b[1],b[2])
    assert all(R),n; return a,R
warn=0; PLUS={n.lstrip('+') for n,_ in T if n[0]=='+'}; T=[(n.lstrip('+'),L) for n,L in T]; NEXT={T[i][0]:T[i+1][0] for i in range(len(T)-1)}
for si,(n,L) in enumerate(T):
    y=rd(f'v9c/talk/{n}.mp3'); a,R=times(n,L); env=np.convolve(np.abs(y),np.ones(720)/720,'same'); cuts=[0]
    for k in range(len(L)-1):          # the middle of the longest real silence between the last word of one turn and the first of the next
        u=[r for x,r in zip(a,R) if x[1]==k][-1]; v=[r for x,r in zip(a,R) if x[1]==k+1][0]; i=int((u[0]+.6*(u[1]-u[0]))*SR); j=int((v[0]+.5*(v[1]-v[0]))*SR); q=env[i:j]; th=max(2.2*q.min(),10**(-68/20)); run=np.flatnonzero(np.diff(np.r_[0,q<th,0])); A,B=run[::2],run[1::2]; m=int(np.argmax(B-A)); ln=(B[m]-A[m])/SR; cuts.append(i+int(B[m]-min(.12*SR,(B[m]-A[m])/2)))
        if ln<.10: warn+=1; print('short silence',n,k,round(ln,3),'s, level',round(20*np.log10(q.min()+1e-9)))
    cuts.append(len(y))
    act=[np.nonzero(env[c:d]>.03*np.quantile(env[c:d],.98))[0] for c,d in zip(cuts,cuts[1:])]; nat=[(cuts[k+1]-cuts[k]-act[k][-1]+act[k+1][0])/SR for k in range(len(L)-1)]   # the breath that is already there
    for k,q in enumerate(L):
        z=y[cuts[k]:cuts[k+1]].copy(); f=240; z[:f]*=np.linspace(0,1,f); z[-f:]*=np.linspace(1,0,f); off=pos-cuts[k]/SR; words=[[x[0],round(r[0]+off,3),round(r[1]+off,3)] for x,r in zip(a,R) if x[1]==k]
        v=env[cuts[k]:cuts[k+1]]; e=np.nonzero(v>.03*np.quantile(v,.98))[0]; pieces.append((q[0],z)); out.append(len(pieces)-1); last=k==len(L)-1; p=(0 if si==len(T)-1 else (max(q[2],.9) if NEXT[n] in PLUS else q[2]+SECTION_PAUSE-.6)) if last else max(q[2] if len(q)>2 else 0, BREATH-nat[k])
        turns.append(dict(scene=n,who=q[0],a=round(off+(cuts[k]+e[0])/SR,2),b=round(off+(cuts[k]+e[-1])/SR,2),text=q[1],words=words)); pos+=len(z)/SR+p; out.append(np.zeros(int(round(p*SR))))
print('doubtful cuts',warn)
def loud(x):             # gated level in dB, speech only
    r=np.sqrt((x[:len(x)//4800*4800].reshape(-1,4800)**2).mean(1)); r=r[r>.15*np.quantile(r,.95)]; return 20*np.log10(np.sqrt((r**2).mean())+1e-12)
key=[(q['scene'],q['who']) for q in turns]; G={}
for c in dict.fromkeys(key): G[c]=-20.5-loud(np.concatenate([p[1] for p,k in zip(pieces,key) if k==c]))
print('level corrections MoMo',[round(v,1) for (s_,w),v in G.items() if w=='M'],'\nhis friend',[round(v,1) for (s_,w),v in G.items() if w=='A'])
y=np.concatenate([x if isinstance(x,np.ndarray) else pieces[x][1]*10**(G[key[x]]/20) for x in out]+[np.zeros(int(TAIL*SR))]); y.astype('f4').tofile('v9c/talk.raw'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','v9c/talk.raw','-af','highpass=f=65,acompressor=threshold=0.18:ratio=2:attack=12:release=180:makeup=1.5,alimiter=limit=0.8:level=false','-c:a','pcm_s24le','v9c/talk.wav'])
json.dump(dict(end=round(len(y)/SR,3),turns=turns),open('v9c/talk.json','w')); 
for q,r in zip(turns,turns[1:]): q['gap']=round(r['a']-q['b'],2)
for n,_ in T: X=[q for q in turns if q['scene']==n]; print(n,f"{int(X[0]['a']//60)}:{X[0]['a']%60:04.1f}",'silences',[q.get('gap') for q in X])
print('total',f'{len(y)/SR//60:.0f}:{len(y)/SR%60:04.1f}')
