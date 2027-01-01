# worlds.py : the two little planets as exact maps. Fields, walls, corners; the order in which the water comes; the tree of walls that stays closed. → world_ball.json, world_ring.json
import numpy as np, json, sys
from scipy.spatial import SphericalVoronoi, Voronoi, cKDTree
def check(V,E,F,chi,name):
    # every wall has two fields; the flood opens one gate per new field
    deg=np.zeros(len(V),int)
    for a,b in E: deg[a]+=1; deg[b]+=1
    print(name,'corners',len(V),'walls',len(E),'fields',len(F),'sum',len(V)-len(E)+len(F),'corner degrees',sorted(set(deg))); assert len(V)-len(E)+len(F)==chi
def build(V,F,C,start,sweep):
    """V corners, F fields as rings of corners, C field centres; start: first field; sweep(c): order in which fields should get wet (smaller first)"""
    E={}; 
    for f,r in enumerate(F):
        for a,b in zip(r,r[1:]+r[:1]): E.setdefault((min(a,b),max(a,b)),[]).append(f)
    W=sorted(E); assert all(len(set(E[w]))==2 for w in W),'a field touches itself'
    wet={start}; gates=[]                                   # Prim: always the next dry field in the order of the sweep that has a wet neighbour
    while len(wet)<len(F):
        c=[(sweep(C[g]),i,f,g) for i,w in enumerate(W) for f,g in (E[w],E[w][::-1]) if f in wet and g not in wet]; k=min(c); 
        # of all walls to this field take the longest one
        o=[(np.linalg.norm(V[W[i][0]]-V[W[i][1]]),i,f) for s,i,f,g in c if g==k[3]]; l,i,f=max(o); gates.append((i,f,k[3])); wet.add(k[3])
    op={g[0] for g in gates}; closed=[i for i in range(len(W)) if i not in op]
    # do the closed walls hang together, before and after every single gate? and how many are there?
    def parts(S):
        p=list(range(len(V)))
        def r(x):
            while p[x]!=x: p[x]=p[p[x]]; x=p[x]
            return x
        for i in S: a,b=map(r,W[i]); p[a]=b
        return len({r(x) for x in range(len(V))})
    S=set(range(len(W)))
    for i,_,_ in gates: S.discard(i); assert parts(S)==1,'the walls came apart'
    print('gates',len(gates),'closed',len(closed),'pieces',parts(closed))
    return W,[E[w] for w in W],gates,closed
def ball(n,seed):
    r=np.random.default_rng(seed); i=np.arange(n)+.5; ph=np.arccos(1-2*i/n); th=np.pi*(1+5**.5)*i; P=np.c_[np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)]+r.normal(0,.13,(n,3)); P/=np.linalg.norm(P,axis=1)[:,None]
    for k in range(6):                                     # a few steps towards even sizes, not to the end: it should look grown
        s=SphericalVoronoi(P,1,np.zeros(3)); s.sort_vertices_of_regions(); Q=np.array([s.vertices[q].mean(0) for q in s.regions]); P=P*.35+.65*Q/np.linalg.norm(Q,axis=1)[:,None]; P/=np.linalg.norm(P,axis=1)[:,None]
    s=SphericalVoronoi(P,1,np.zeros(3)); s.sort_vertices_of_regions(); V=s.vertices; F=[list(map(int,q)) for q in s.regions]
    # walls shorter than a tenth look like mistakes: move their ends apart
    for _ in range(60):
        D=np.zeros_like(V); m=0
        for q in F:
            for a,b in zip(q,q[1:]+q[:1]):
                d=V[b]-V[a]; l=np.linalg.norm(d)
                if l<.22: D[a]-=d/l*(.22-l)*.12; D[b]+=d/l*(.22-l)*.12; m+=1
        V=V+D; V/=np.linalg.norm(V,axis=1)[:,None]
        if not m: break
    F=[q if np.dot(np.cross(V[q[1]]-V[q[0]],V[q[2]]-V[q[1]]),V[q].mean(0))>0 else q[::-1] for q in F]
    C=np.array([V[q].mean(0) for q in F]); C/=np.linalg.norm(C,axis=1)[:,None]; return V,F,C
R0,R1=1.0,.42                                              # the ring: big and small radius
def tor(u,v): return np.array([(R0+R1*np.cos(v))*np.cos(u),R1*np.sin(v),(R0+R1*np.cos(v))*np.sin(u)])
def ring(nu,nv,seed):
    r=np.random.default_rng(seed); A=2*np.pi*R0; B=2*np.pi*R1; P=np.array([[(i+.5*(j%2)+.5)/nu*A,(j+.5)/nv*B] for i in range(nu) for j in range(nv)])+r.normal(0,.055,(nu*nv,2)); n=len(P); T=np.array([[a*A,b*B] for a in (-1,0,1) for b in (-1,0,1)])
    for k in range(5):
        vo=Voronoi(np.concatenate([P+t for t in T])); c=4*n; Q=np.array([vo.vertices[vo.regions[vo.point_region[c+i]]].mean(0) for i in range(n)]); P=(.4*P+.6*Q)%[A,B]
    vo=Voronoi(np.concatenate([P+t for t in T])); key={}; V=[]; F=[]
    def vid(x):
        m=x%[A,B]; k=tuple(np.round(m/[A,B]*4000).astype(int)%4000)
        for a in (-1,0,1):
            for b in (-1,0,1):
                kk=((k[0]+a)%4000,(k[1]+b)%4000)
                if kk in key: return key[kk]
        key[k]=len(V); V.append(m); return key[k]
    for i in range(n):
        q=vo.vertices[vo.regions[vo.point_region[4*n+i]]]; c=P[i]; o=np.argsort(np.arctan2(*(q-c).T[::-1])); F.append([vid(x) for x in q[o]])
    V=np.array(V); UV=V/[A,B]*2*np.pi; X=np.array([tor(*x) for x in UV]); CU=P/[A,B]*2*np.pi; C=np.array([tor(*x) for x in CU]); return X,F,C,UV,CU
if __name__=='__main__':
    V,F,C=ball(44,7); ez=np.array([.18,.30,.94]); start=int(np.argmax(C@(ez/np.linalg.norm(ez))))
    ang=lambda c:(np.arctan2(c[0],c[2])-np.arctan2(C[start][0],C[start][2]))%(2*np.pi)
    sw=lambda c:float(min(ang(c),2*np.pi-ang(c))*(1 if ang(c)<np.pi else 1.0)) if np.dot(c,C[start])>.45 else 1.2+float(ang(c))       # first around the beginning, then once around the planet, the way the camera goes
    W,S,G,K=build(V,F,C,start,sw); check(V,W,F,2,'ball'); json.dump(dict(V=V.round(5).tolist(),F=F,C=C.round(5).tolist(),W=W,S=S,gates=G,closed=K,start=start),open('world_ball.json','w'))
    V,F,C,UV,CU=ring(11,4,5); start=int(np.argmax(C@np.array([.25,.75,.6]))); a0=CU[start][0]; sw=lambda c:float((np.arctan2(c[2],c[0])-a0+.35)%(2*np.pi))
    W,S,G,K=build(V,F,C,start,sw); check(V,W,F,0,'ring'); json.dump(dict(V=V.round(5).tolist(),F=F,C=C.round(5).tolist(),UV=UV.round(5).tolist(),W=W,S=S,gates=G,closed=K,start=start,R=[R0,R1]),open('world_ring.json','w'))
    L=lambda V,W:sorted(np.linalg.norm(np.array(V)[a]-np.array(V)[b]) for a,b in W)[:4]; print('shortest walls',np.round(L(V,W),3))
