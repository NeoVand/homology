import numpy as np, itertools
ph=(1+5**.5)/2
def mul(a,b): x,y,z,w=a; X,Y,Z,W=b; return np.array([w*X+x*W+y*Z-z*Y, w*Y-x*Z+y*W+z*X, w*Z+x*Y-y*X+z*W, w*W-x*X-y*Y-z*Z])
V=[]
for s in itertools.product([1,-1],repeat=2):
    a,b=s[0],s[1]*ph
    V+=[(0,a,b),(a,b,0),(b,0,a)]
V=np.array(V)/np.hypot(1,ph); c,s=np.cos(np.pi/5),np.sin(np.pi/5)
gen=[np.array([*(s*n),c]) for n in V]
G=[np.array([0,0,0,1.])]; i=0
while i<len(G):
    for g in gen:
        q=mul(g,G[i])
        if not any(np.allclose(q,h) for h in G): G.append(q)
    i+=1
G=np.array(G); print('rooms',len(G)); idx=lambda q:int(np.argmin(np.abs(G-q).sum(1)))
inv=lambda q:np.array([-q[0],-q[1],-q[2],q[3]])
C={idx(mul(mul(a,b),mul(inv(a),inv(b)))) for a in G for b in G}
S=set(C); ch=True
while ch:
    ch=False
    for a in list(S):
        for b in list(C):
            k=idx(mul(G[a],G[b]))
            if k not in S: S.add(k); ch=True
print('commutators generate',len(S),'so the sum of loops is nothing:',len(S)==120)
N=[np.array([*(n*np.cos(np.pi/10)),-np.sin(np.pi/10)]) for n in V]; E=[(i,j) for i in range(12) for j in range(i) if abs(V[i]@V[j]-1/5**.5)<1e-9]; T=[(i,j,k) for i in range(12) for j in range(i) for k in range(j) if (i,j) in E and (i,k) in E and (j,k) in E]; print('edges',len(E),'corners',len(T),'walls meet at',round(np.degrees(np.pi-np.arccos(N[E[0][0]]@N[E[0][1]])),6))
# walls fit: the corners of wall n after going back by q_n^-1 are corners of the wall across
cor=[]
for i,j,k in T:
    M=np.array([N[i],N[j],N[k]]); u,sv,vt=np.linalg.svd(M); p=vt[3]; p*=np.sign(p[3]); cor.append(p)
cor=np.array(cor); ok=True; tw=[]
for a,n in enumerate(V):
    on=[p for p in cor if abs(N[a]@p)<1e-9]; b=int(np.argmin(V@n)); opp=[p for p in cor if abs(N[b]@p)<1e-9]
    im=[mul(inv(gen[a]),p) for p in on]; ok&=all(any(np.allclose(q,r) for r in opp) for q in im); 
    # angle of the turn about the axis, from the plain push along the axis
    p=on[0]; e=p[:3]-(p[:3]@n)*n; q=im[0]; f=q[:3]-(q[:3]@n)*n; tw.append(round(np.degrees(np.arctan2(np.cross(e,f)@n,e@f)),4))
print('walls fit',ok,'turn',set(tw)); print('edge half length',round(np.degrees(np.arccos(max(cor[0]@c for c in cor[1:])))/2,3),'corner distance',round(np.degrees(np.arccos(cor[0][3])),3)); print('pairs',[(i,int(np.argmin(V@V[i]))) for i in range(12)])
