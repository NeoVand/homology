# lays the performed scenes on one clock: silence only between turns, equal loudness, word times for the film -> talk.wav, talk.json
import json,subprocess,sys,re,numpy as np; sys.path.insert(0,'../ep05'); from talk_text import T,SECTION_PAUSE
SR=48000; LEAD=1.4; TAIL=5.6; BREATH=.5
# silence inside a turn, for the picture: scene, the last words before it, seconds added
INNER=[('squares','four by four sixteen',.9),('proof','one in every corner',1.0),('stairs','bit up again',.7),('stairs','drop to the ground',1.6),('stairs','make exactly three',.9),('stairs','up and the short way in between',.6),('apart','four minus one',.7),('apart','six minus two',.7),('apart','are their numbers',.4),('stick','three long and six high',.5),('stick','four plus nine thirteen',.3),('more','what distance means there',.5),('pair','the difference is zero',.6),('pair','the difference is large',.6),('scale','with a single tile',1.2),('scale','shade of gray',1.0),('scale','keep an eye on what stays',1.2),('scale','four scales in a row',.9),('cloud','choose a distance',.6),('cloud','closer to each other than that',1.0),('cloud','if it\'s too small nobody has any neighbors',.6),('cloud','connected to everybody',.5),('cloud','distance grow slowly',.8),('cloud','one after the other they join',.8),('rat','tell it where it is',.7),('rat','so every moment is a point',.5),('end','and take the root',.7),
('rulers','after euclid',.4),('rulers','see how far they get',.9),('rulers','keep three rules',.4),('rulers',"it's never zero",.5),('rulers','the same there and back',.6),
('shadow','picture on the floor',.8),('shadow','just a blob',.5),('shadow','now turn it slowly',1.6),('shadow','top of each other',.7),('shadow','far above the other',.6),('shadow','turn the cloud',.5),('shadow','seem to touch',.8)]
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
        u=[r for x,r in zip(a,R) if x[1]==k][-1]; v=[r for x,r in zip(a,R) if x[1]==k+1][0]; i=int((u[1]-.06)*SR); j=max(int((v[0]+.04)*SR),i+int(.10*SR)); q=env[i:j]; th=max(2.2*q.min(),10**(-68/20)); run=np.flatnonzero(np.diff(np.r_[0,q<th,0])); A,B=run[::2],run[1::2]; m=int(np.argmax(B-A)); ln=(B[m]-A[m])/SR; cuts.append(i+int(B[m]-min(.12*SR,(B[m]-A[m])/2))); CUT.append((n,k,u[1],v[0],cuts[-1]/SR,20*np.log10(env[cuts[-1]]+1e-9)-20*np.log10(np.quantile(env,.95)),ln))   # always after the last word, never inside it
        if ln<.10: warn+=1; print('short silence',n,k,round(ln,3),'s, level',round(20*np.log10(q.min()+1e-9)))
    cuts.append(len(y))
    act=[np.nonzero(env[c:d]>.03*np.quantile(env[c:d],.98))[0] for c,d in zip(cuts,cuts[1:])]; nat=[(cuts[k+1]-cuts[k]-act[k][-1]+act[k+1][0])/SR for k in range(len(L)-1)]   # the breath that is already there
    for k,q in enumerate(L):
        z=y[cuts[k]:cuts[k+1]].copy(); f=240; z[:f]*=np.linspace(0,1,f); z[-f:]*=np.linspace(1,0,f); off=pos-cuts[k]/SR; words=[[x[0],round(r[0]+off,3),round(r[1]+off,3)] for x,r in zip(a,R) if x[1]==k]
        for sc,ph,sec in INNER:
            P=ph.split(); I=[i for i in range(len(words)-len(P)) if [x[0] for x in words[i:i+len(P)]]==P] if sc==n else []
            if I:
                i=I[0]+len(P); u,v=words[i-1][2]-pos,words[i][1]-pos; lo,hi=int((u-.05)*SR),int((v+.02)*SR); qq=np.convolve(np.abs(z),np.ones(960)/960,'same')[lo:hi]; c=lo+int(np.argmin(qq)); print('pause inside',sc,ph,'at',round(c/SR,2),'between',round(u,2),round(v,2),'level',round(20*np.log10(qq.min()+1e-9))); h=np.zeros(int(sec*SR)); z[c-f:c]*=np.linspace(1,0,f); z[c:c+f]*=np.linspace(0,1,f); z=np.r_[z[:c],h,z[c:]]
                for x in words[i:]: x[1]=round(x[1]+sec,3); x[2]=round(x[2]+sec,3)
        v=np.convolve(np.abs(z),np.ones(720)/720,'same'); e=np.nonzero(v>.03*np.quantile(v,.98))[0]; pieces.append((q[0],z)); out.append(len(pieces)-1); last=k==len(L)-1; p=(0 if si==len(T)-1 else SECTION_PAUSE) if last else max(q[2] if len(q)>2 else 0, BREATH-nat[k])
        turns.append(dict(scene=n,who=q[0],a=round(pos+e[0]/SR,2),b=round(pos+e[-1]/SR,2),text=q[1],words=words)); pos+=len(z)/SR+p; out.append(np.zeros(int(round(p*SR))))
print('doubtful cuts',warn)
def loud(x):             # gated level in dB, speech only
    r=np.sqrt((x[:len(x)//4800*4800].reshape(-1,4800)**2).mean(1)); r=r[r>.15*np.quantile(r,.95)]; return 20*np.log10(np.sqrt((r**2).mean())+1e-12)
key=[(q['scene'],q['who']) for q in turns]; G={}
for c in dict.fromkeys(key): G[c]=-20.5-loud(np.concatenate([p[1] for p,k in zip(pieces,key) if k==c]))
print('level corrections MoMo',[round(v,1) for (s_,w),v in G.items() if w=='M'],'\nhis friend',[round(v,1) for (s_,w),v in G.items() if w=='A'])
y=np.concatenate([x if isinstance(x,np.ndarray) else pieces[x][1]*10**(G[key[x]]/20) for x in out]+[np.zeros(int(TAIL*SR))]); y.astype('f4').tofile('p/talk.raw'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','p/talk.raw','-af','highpass=f=65,acompressor=threshold=0.18:ratio=2:attack=12:release=180:makeup=1.5,alimiter=limit=0.8:level=false','-c:a','pcm_s24le','talk.wav'])
json.dump(dict(end=round(len(y)/SR,3),turns=turns),open('talk.json','w')); 
for q,r in zip(turns,turns[1:]): q['gap']=round(r['a']-q['b'],2)
for n,_ in T: X=[q for q in turns if q['scene']==n]; print(n,f"{int(X[0]['a']//60)}:{X[0]['a']%60:04.1f}",'silences',[q.get('gap') for q in X])
print('total',f'{len(y)/SR//60:.0f}:{len(y)/SR%60:04.1f}')

for c in CUT:
    if c[4]<c[2]-.05 or c[4]>c[3]+.02 or c[5]>-26: print('CUT',c[0],c[1],'word ends',round(c[2],2),'next starts',round(c[3],2),'cut',round(c[4],2),'level',round(c[5]),'silence',round(c[6],3))
