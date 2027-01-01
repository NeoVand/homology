# how many cubes are at most n steps away: 4, 5 or 3 cubes around every edge (flat, hyperbolic, spherical)
import numpy as np
def gens(p):   # reflections of the Coxeter group [4,3,p]: cube cells; translations are found as products; here: count cells by their centres
    import math
    c=[math.pi/4,math.pi/3,math.pi/p]; G=np.eye(4); 
    for i,a in enumerate(c): G[i,i+1]=G[i+1,i]=-math.cos(a)
    return G
def cells(p,N):
    G=gens(p); R=[]
    for i in range(4):
        M=np.eye(4); M[i]-=2*G[i]; R.append(M)     # acts on coefficients in the basis of the mirrors
    # the centre of a cube is fixed by the first three mirrors: dual vector w with B(w,a_i)=0 for i<3 ; for the flat case B is degenerate, so work with functionals
    # functional f(a_i)=delta_{i3} (values on the four mirrors); acting by transposes
    f0=np.array([0,0,0,1.0]); RT=[r.copy() for r in R]
    def act(i,f): g=f.copy(); g-=f[i]*2*G[i]; return g
    # subgroup of the cube: words in 0,1,2 ; neighbours of a cell: conjugates of mirror 3
    key=lambda f:tuple(np.round(f,4)+0.0)
    # elements of the cube group as matrices on functionals
    A=[np.eye(4)]; S={tuple(np.round(A[0].ravel(),4)+0.0)}; M=[np.eye(4)-2*np.outer(G[i],np.eye(4)[i]) for i in range(4)]
    q=[np.eye(4)]
    while q:
        m=q.pop()
        for i in range(3):
            n=m@M[i]; k=tuple(np.round(n.ravel(),4)+0.0)
            if k not in S: S.add(k); A.append(n); q.append(n)
    # neighbours steps: g M3, g in cube group, modulo the cube group
    st={}
    for g in A:
        h=g@M[3]; st[key(h@f0)]=h
    steps=list(st.values()); seen={key(f0):np.eye(4)}; layer=[np.eye(4)]; out=[1]
    for n in range(N):
        nxt=[]
        for m in layer:
            for h in steps:
                x=m@h; k=key(x@f0)
                if k not in seen: seen[k]=x; nxt.append(x)
        out.append(len(nxt)); layer=nxt
        if not nxt: break
    return out
for p in (4,5,3): L=cells(p,5 if p!=5 else 4); print(p,L,np.cumsum(L))
