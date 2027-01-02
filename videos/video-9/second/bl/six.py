import sys; sys.path.insert(0,'.'); import numpy as np, json; from worlds import build,check
V=np.array([(x,y,z) for x in (-1,1) for y in (-1,1) for z in (-1,1)],float)/3**.5; C=np.array([(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)],float); F=[]
for c in C:
    k=[i for i in range(8) if V[i]@c>0]; u=V[k[0]]-c*(V[k[0]]@c); v=np.cross(c,u); k.sort(key=lambda i:np.arctan2(V[i]@v,V[i]@u)); F.append(k)
W,S,G,K=build(V,F,C,4,lambda c:float(c@[.3,.2,-1])); check(V,W,F,2,'cube'); json.dump(dict(V=V.round(6).tolist(),F=F,C=C.tolist(),W=W,S=S,gates=G,closed=K,start=4),open('world_six.json','w'))
