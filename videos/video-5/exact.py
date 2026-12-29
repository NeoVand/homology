# the exact bars of the growing disks, from the alpha complex of the points
import json, numpy as np
from itertools import combinations
F='/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v5/ring.json'; r=json.load(open(F)); P=np.array(r['P']); n=len(P)
def circ(t):
    a,b,c=P[list(t)]; x=np.linalg.solve(2*np.array([b-a,c-a]),[b@b-a@a,c@c-a@a]); return x,np.linalg.norm(x-a)
T=[]
for t in combinations(range(n),3):
    x,R=circ(t)
    if np.linalg.norm(P-x,axis=1).min()>R-1e-9: T.append((t,R,x))
E={}
for t,R,x in T:
    for e in combinations(t,2):
        m=(P[e[0]]+P[e[1]])/2; h=np.linalg.norm(P[e[0]]-P[e[1]])/2; free=all(np.linalg.norm(P[k]-m)>=h-1e-12 for k in range(n) if k not in e); E[e]=min(E.get(e,99),h if free else R)
S=[(0.,0,(i,)) for i in range(n)]+[(v,1,e) for e,v in E.items()]+[(R,2,t) for t,R,x in T]; S.sort(key=lambda s:(round(s[0],12),s[1])); ix={s[2]:i for i,s in enumerate(S)}; low={}; H0=[];H1=[]; cen={t:x for t,R,x in T}
for j,(v,d,c) in enumerate(S):
    col={ix[f] for f in combinations(c,d)} if d else set()
    while col and max(col) in low: col^=low[max(col)][1]
    if col:
        l=max(col); low[l]=(j,col); b=S[l][0]
        if d==1: H0.append(v)
        elif v-b>1e-9: H1.append((b,v,cen[c].tolist(),[S[k][2] for k in col]))
H1=[h for h in H1 if h[1]-h[0]>5e-4 and h[0]<5]; H1.sort(key=lambda h:h[0]-h[1]); print('Euler',n-len(E)+len(T)); print('h0',[round(x,4) for x in sorted(H0)]); 
for h in H1: print('ring',round(h[0],4),round(h[1],4),[round(z,3) for z in h[2]],h[3])
r['h1']=[[round(h[0],4),round(h[1],4)] for h in H1]; big=[h for h in H1[1:]]; first=min(big,key=lambda h:h[0]); r['tiny']=first[2]; r['cyc']=[list(e) for e in first[3]]; json.dump(r,open(F,'w'))
