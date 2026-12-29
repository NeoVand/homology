# lays the performed scenes on one clock: silence only between turns, equal loudness, word times for the film -> talk.wav, talk.json
import json,subprocess,sys,re,numpy as np; sys.path.insert(0,'../ep04'); from talk_text import T,SECTION_PAUSE
SR=48000; LEAD=1.4; TAIL=3.5; BREATH=.5
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float)
out=[np.zeros(int(LEAD*SR))]; pos=LEAD; turns=[]; pieces=[]
import difflib
tok=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e'))
def times(n,L):          # start and end of every written word (align.py)
    w=[(t,x['start'],x['end']) for x in json.load(open(f'talk/{n}.fa.json'))['words'] for t in tok(x['text'])]; a=[(t,k) for k,q in enumerate(L) for t in tok(q[1])]; assert [x[0] for x in w]==[x[0] for x in a],n
    return a,[(x[1],x[2]) for x in w]
warn=0; CUT=[]
for si,(n,L) in enumerate(T):
    y=rd(f'talk/{n}.mp3'); a,R=times(n,L); env=np.convolve(np.abs(y),np.ones(720)/720,'same'); cuts=[0]
    for k in range(len(L)-1):          # the middle of the longest real silence between the last word of one turn and the first of the next
        u=[r for x,r in zip(a,R) if x[1]==k][-1]; v=[r for x,r in zip(a,R) if x[1]==k+1][0]; i=int((u[0]+.6*(u[1]-u[0]))*SR); j=int((v[0]+.5*(v[1]-v[0]))*SR); q=env[i:j]; th=max(2.2*q.min(),10**(-68/20)); run=np.flatnonzero(np.diff(np.r_[0,q<th,0])); A,B=run[::2],run[1::2]; m=int(np.argmax(B-A)); ln=(B[m]-A[m])/SR; cuts.append(i+int(B[m]-min(.12*SR,(B[m]-A[m])/2))); e0=cuts[-1]/SR; hi=env[cuts[-1]:int(u[1]*SR)] if e0<u[1]-.03 else np.zeros(1)+1e-9; CUT.append((n,k,round(e0-u[1],2),round(20*np.log10(hi.max()+1e-9)-20*np.log10(np.quantile(env,.95)))))
        if ln<.10: warn+=1; 0 and print('short silence',n,k,round(ln,3),'s, level',round(20*np.log10(q.min()+1e-9)))
    cuts.append(len(y))

print([c for c in CUT if c[2]<-.05 and c[3]>-24],len(CUT))
