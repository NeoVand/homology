import json,numpy as np
d=json.load(open('world_ring.json')); W=d['W']; K=d['closed']; UV=np.array(d['UV']); adj={}
for i in K:
    for v in W[i]: adj.setdefault(v,[]).append(i)
# take away dead ends until only the rings are left
E=set(K); deg={v:len(a) for v,a in adj.items()}; ch=True
while ch:
    ch=False
    for v in list(deg):
        if deg[v]==1:
            i=[e for e in adj[v] if e in E][0]; E.discard(i); ch=True
            for u in W[i]: deg[u]-=1
V={v for i in E for v in W[i]}; print('walls in the core',len(E),'corners',len(V),'branching',[v for v in V if deg[v]>2])
def cycles():
    out=set()
    def go(s,v,path,vis):
        for i in adj[v]:
            if i not in E or i in path: continue
            u=W[i][0] if W[i][1]==v else W[i][1]
            if u==s: out.add(frozenset(path+[i])); continue
            if u in vis: continue
            go(s,u,path+[i],vis|{u})
    for v in V:
        if deg[v]>2 or True: go(v,v,[],{v})
        if len(out)>=3: break
    return out
def order(c):
    c=set(c); i=min(c); a,b=W[i]; P=[a,b]; Q=[i]; c.discard(i)
    while c: j=[e for e in adj[P[-1]] if e in c][0]; c.discard(j); Q.append(j); P.append(W[j][0] if W[j][1]==P[-1] else W[j][1])
    return P,Q
for c in cycles():
    P,Q=order(c); t=np.zeros(2)
    for a,b in zip(P,P[1:]): t+=(UV[b]-UV[a]+np.pi)%(2*np.pi)-np.pi
    print('ring of',len(c),'walls, goes around (long way, short way):',np.round(t/(2*np.pi),3))
