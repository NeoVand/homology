# lan.py : a map on the ball that can be coloured with three colours so that no neighbours match, and looks grown. Every corner, edge and field of a random map of 9 fields becomes a field of its own: three kinds, and two of the same kind never touch
import sys; sys.path.insert(0,'.'); import numpy as np, json; from worlds import ball,build,check
best=None
for seed in range(3,30):
    V,F,C=ball(9,seed); E={}
    for f,r in enumerate(F):
        for a,b in zip(r,r[1:]+r[:1]): E.setdefault((min(a,b),max(a,b)),[]).append(f)
    K=sorted(E); u=lambda p:p/np.linalg.norm(p); flag={}; P=[]
    for e,k in enumerate(K):
        for v in k:
            for f in E[k]: flag[v,e,f]=len(P); P.append(u(.42*V[v]+.36*u(V[k[0]]+V[k[1]])+.34*C[f]))
    P=np.array(P); R=[];kind=[]
    for f in range(len(F)): R.append([i for (v,e,g),i in flag.items() if g==f]); kind.append(0)
    for e in range(len(K)): R.append([i for (v,g,f),i in flag.items() if g==e]); kind.append(1)
    for v in range(len(V)): R.append([i for (g,e,f),i in flag.items() if g==v]); kind.append(2)
    def order(r,P):
        c=u(P[r].mean(0)); a=u(P[r[0]]-c*(P[r[0]]@c)); b=np.cross(c,a); return sorted(r,key=lambda i:np.arctan2(P[i]@b,P[i]@a))
    R=[order(r,P) for r in R]
    for it in range(900):                                     # even out the sizes: every field pulls its corners towards a round shape of the middle size
        D=np.zeros_like(P); rad=np.sqrt(4/len(R))*np.array([1.22,.84,.98])
        for r,k in zip(R,kind):
            c=u(P[r].mean(0)); d=P[r]-c; l=np.linalg.norm(d,axis=1)[:,None]; D[r]+=d/l*(rad[k]-l)*.5
        P=P+.25*D; P/=np.linalg.norm(P,axis=1)[:,None]
    W={tuple(sorted(x)) for r in R for x in zip(r,r[1:]+r[:1])}; l=min(np.linalg.norm(P[a]-P[b]) for a,b in W)
    if len({tuple(sorted(x)) for x in W})==126 and (best is None or l>best[0]): best=(l,seed,P.copy(),[list(map(int,r)) for r in R],kind)
l,seed,P,R,kind=best; print('seed',seed,'shortest wall',round(l,3),'corners per field',sorted(map(len,R)))
C=np.array([P[r].mean(0) for r in R]); C/=np.linalg.norm(C,axis=1)[:,None]; R=[r if np.dot(np.cross(P[r[1]]-P[r[0]],P[r[2]]-P[r[1]]),C[i])>0 else r[::-1] for i,r in enumerate(R)]; start=int(np.argmax(C@np.array([0,.2,1.]))); W,S,G,Kl=build(P,R,C,start,lambda c:float(-c[2])); check(P,W,R,2,'lantern planet'); bad=[w for w,(a,b) in zip(W,S) if kind[a]==kind[b]]; print('walls with the same colour on both sides:',len(bad)); assert not bad
json.dump(dict(V=P.round(5).tolist(),F=R,C=C.round(5).tolist(),W=W,S=S,gates=G,closed=Kl,start=start,kind=kind),open('world_lan.json','w'))
