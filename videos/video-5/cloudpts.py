# a noisy ring of points, with the exact bars of its growing disks: pieces (which end when two meet) and rings (born when they close, gone when they are covered)
import numpy as np, math, json, sys
from itertools import combinations
def pts(seed,n=20):
    R=np.random.RandomState(seed); a=2*np.pi*(np.arange(n)+R.uniform(-.8,.8,n))/n; r=2.1+R.uniform(-.75,.6,n); return np.c_[1.1*r*np.cos(a),r*np.sin(a)]
def bars(P,N=170):
    n=len(P); E=sorted((np.linalg.norm(P[i]-P[j])/2,i,j) for i,j in combinations(range(n),2)); par=list(range(n))
    def f(x):
        while par[x]!=x: par[x]=par[par[x]]; x=par[x]
        return x
    h0=[]
    for d,i,j in E:
        a,b=f(i),f(j)
        if a!=b: par[a]=b; h0.append((round(float(d),3),i,j))
    L=4.6; g=np.linspace(-L,L,N); X,Y=np.meshgrid(g,g); D=np.sqrt(((X[...,None]-P[:,0])**2+(Y[...,None]-P[:,1])**2)).min(-1); v=D.ravel(); o=np.argsort(-v); up=-np.ones(N*N,int); top={}; H=[]
    def F(x):
        while up[x]!=x: up[x]=up[up[x]]; x=up[x]
        return x
    border=np.zeros((N,N),bool); border[0]=border[-1]=True; border[:,0]=border[:,-1]=True; border=border.ravel()
    for q in o:
        q=int(q); up[q]=q; top[q]=1e9 if border[q] else v[q]; i,j=divmod(q,N)
        for di in(-1,0,1):
            for dj in(-1,0,1):
                y,x=i+di,j+dj
                if (di or dj) and 0<=y<N and 0<=x<N and up[y*N+x]>=0:
                    a,b=F(q),F(y*N+x)
                    if a!=b:
                        if top[a]<top[b]: a,b=b,a
                        if .03<top[b]-v[q]<1e6: H.append((round(float(v[q]),3),round(float(top[b]),3)))
                        up[b]=a
    return h0,sorted(H,key=lambda z:z[0]-z[1])
if __name__=='__main__':
    c=[0,0]
    lo,hi=int(sys.argv[1]),int(sys.argv[2])
    for s in range(lo,hi):
        P=pts(s); m=min(np.linalg.norm(a-b) for a,b in combinations(P,2))
        if m<.36: continue
        h0,h1=bars(P,80)
        c[0]+=1; c[1]=max(c[1],len(h1))
        if len(h1)>=3 and h1[0][1]-h1[0][0]>.6 and h1[1][1]-h1[1][0]<.3 and h1[0][0]<.95 and h1[1][0]<h1[0][0]: print(round(h1[0][1]-h1[0][0],2),s,h1,h0[-1][0],round(m,2))
    print('seen',c)
