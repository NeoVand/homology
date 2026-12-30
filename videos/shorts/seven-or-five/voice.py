# the voice of the short: pieces of the film, cut in real silences, and one new opening. -> s1/voice.wav, talk.json for the studio, plan.json (film time -> short time)
import json,subprocess,numpy as np,re
SR=48000
def rd(f,ch=1,ss=None,t=None): return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*(['-ss',str(ss),'-t',str(t)] if ss is not None else []),'-i',f,'-ac',str(ch),'-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float).reshape(-1,ch)
F='stems/video-5/voice.m4a'; d=json.load(open('stems/video-5/words.json'))
fw=[(w,a,b,t['who']) for t in d['turns'] for w,a,b in t['words']]
new=rd('voice/h4.mp3')[:,0]; stt=[w for w in json.load(open('voice/h4.stt.json'))['words'] if w['type']=='word']
def loud(x):
    r=np.sqrt((x[:len(x)//4800*4800].reshape(-1,4800)**2).mean(1)); r=r[r>.15*np.quantile(r,.95)]; return 20*np.log10(np.sqrt((r**2).mean()))
ref=rd(F,1,315,22)[:,0]; new=new*10**((loud(ref)-loud(new))/20)
# film pieces: (from the word starting at, to the word ending at, pause after it)
P=[('new',0,None,.75),(131.91,135.39,None,.55),(315.15,315.71,None,.50),(319.69,324.21,None,.75),(325.55,336.51,None,.70),(338.69,344.79,None,1.35),(347.11,357.49,None,.75),(359.03,362.67,None,.85),(422.73,432.71,None,0)]
END_TAIL=3.5; pos=.12; out=[]; plan=[]; words=[]; lev=[]
for i,p in enumerate(P):
    if p[0]=='new':
        a,b=stt[0]['start'],stt[-1]['end']; pre,post=.08,.16; s=new[int(max(0,a-pre)*SR):int((b+post)*SR)].copy(); W=[(re.sub(r"[^a-z0-9']",'',w['text'].lower()),w['start'],w['end'],'M') for w in stt]; pre=min(pre,a)
    else:
        a,b=p[0],p[1]; prev=max([w[2] for w in fw if w[2]<=a+.001 and w[1]<a],default=0); nxt=min([w[1] for w in fw if w[1]>=b-.001],default=1e9); pre=min(.14,(a-prev)/2); post=min(.26,(nxt-b)/2); s=rd(F,1,a-pre,b-a+pre+post)[:,0].copy(); W=[w for w in fw if w[1]>=a-.001 and w[2]<=b+.02]
        plan.append(dict(film=[a-pre,b+post],at=pos-0)) 
    e=lambda q:20*np.log10(np.sqrt((q**2).mean())+1e-9); n=240; lev.append((round(a,2),round(e(s[:n]),0),round(e(s[-n:]),0))); s[:n]*=np.linspace(0,1,n); s[-n:]*=np.linspace(1,0,n)
    out.append((pos,s)); words+=[(w,round(x-a+pre+pos,3),round(y-a+pre+pos,3),who) for w,x,y,who in W]; pos+=len(s)/SR+max(.0,p[3]-pre*0-.26 if i else p[3]-.16)
end=words[-1][2]+END_TAIL; end=round(end*60)/60; y=np.zeros(int(end*SR))
for p,s in out: i=int(p*SR); y[i:i+len(s)]+=s
y.astype('f4').tofile('s1/v.raw'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','s1/v.raw','-c:a','pcm_f32le','s1/voice.wav'])
json.dump(dict(end=end,plan=plan),open('s1/plan.json','w'))
T=json.loads(json.dumps(d)); T['end']=end; T['turns']=[dict(scene='x',who='A',a=0,b=end,text='',words=[[w,a,b] for w,a,b,_ in words])]+[dict(t,scene='film-'+t['scene']) if 0 else t for t in d['turns']]
json.dump(T,open('film/v1/src/routes/v5s/talk.json','w')); json.dump(words,open('s1/words.json','w'))
print('end',end,'levels at the cuts',lev); print(' '.join(f'{w}[{a:.2f}]' for w,a,b,_ in words))
