# an estimated clock for video 8 until the voices are recorded: how long every word and every pause takes is learned from the voices of video 7. Same form as talk.json
import json,re,sys,numpy as np; sys.path.insert(0,'ep08'); import talk_text as T
N=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e').replace('ö','o').replace('á','a'))
D=json.load(open('v7/talk.json')); X=[];Y=[];P={'.':[],',':[],'?':[],'':[]}
for q in D['turns']:
    tk=re.findall(r"[^\s]+",q['text']); W=q['words']; i=0
    for a in tk:
        n=len(N(a)); 
        if i+n>len(W): break
        for k in range(n): X.append([1,len(W[i+k][0])]); Y.append(W[i+k][2]-W[i+k][1])
        i+=n; e=a[-1] if a[-1] in '.,?' else ''
        if i<len(W) and n: P[e].append(max(0,W[i][1]-W[i-1][2]))
c=np.linalg.lstsq(np.array(X,float),np.array(Y),rcond=None)[0]; G={k:float(np.mean(v)) for k,v in P.items()}; print('word',c.round(3),'pauses',{k:round(v,2) for k,v in G.items()})
t=1.44; out=[]; LEAD=1.6
for s,(n,L) in enumerate(T.T):
    for j,x in enumerate(L):
        W=[]; a0=t
        for a in re.findall(r"[^\s]+",x[1]):
            for w in N(a): d=float(c[0]+c[1]*len(w)); W.append([w,round(t,3),round(t+d,3)]); t+=d
            t+=G[a[-1] if a[-1] in '.,?' else '']
        t=W[-1][2]; out.append(dict(scene=n,who=x[0],a=round(a0,3),b=round(t,3),text=x[1],words=W)); t+=(x[2] if len(x)>2 else 0)+.25
    t+=T.SECTION_PAUSE+.4
json.dump({'end':round(t+3.4,1),'turns':out,'estimated':True},open('v8/talk.json','w')); print('end %.1f = %d:%02d'%(t,t//60,t%60))
