# an estimated clock for the storyboard: every word gets a time, as if the two had already spoken. The recording will replace it later, and every scene follows by itself.
import json,re,sys; from talk_text import T,SECTION_PAUSE
t=0.6; out=[]; norm=lambda s:re.findall(r"[a-z0-9]+(?:'[a-z]+)?",s.lower().replace('’',"'").replace('é','e'))
for n,S in T:
    for q in S:
        a=t; W=[]
        for tok in q[1].split():
            p=norm(tok); d=(0.13+0.038*len(re.sub(r'\W','',tok)))*1.0
            for i,x in enumerate(p): W.append([x,round(t+d*i/len(p),3),round(t+d*(i+1)/len(p),3)])
            t+=d
            if tok[-1] in '.?!': t+=0.42
            elif tok[-1] in ',;:': t+=0.17
        out.append(dict(scene=n,who='neo' if q[0]=='M' else 'ellie',a=round(a,3),b=round(t,3),text=q[1],words=W)); t+=0.25+(q[2] if len(q)>2 else 0)
    t+=SECTION_PAUSE
json.dump(dict(turns=out),open('../../film/v1/src/routes/v5/talk.json','w')); print(len(out),'turns',round(t,1),'s'); 
for n,S in T: L=[o for o in out if o['scene']==n]; print(n,L[0]['a'],L[-1]['b'])
