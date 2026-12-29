# do slices ever overlap while the crust unrolls into two combs and the combs close?
import numpy as np
N=64;TAU=2*np.pi;R=1.72;h=np.pi/N;c=2*R*np.sin(h);J=np.arange(32)
ang=(J+.5)/N*TAU
def own(n): g=np.floor(J*n/N); return ang-(g+.5)/n*TAU, (g+.5)/n*TAU
def top(axA,axB,e,d=0,axis8=None):
    ax=axA+(axB-axA)*e; o=ax[::-1]; dl=o-np.pi/2
    P=np.zeros((33,2)); P[1:,0]=np.cumsum(c*np.cos(dl)); P[1:,1]=np.cumsum(c*np.sin(dl))
    M=(P[:-1]+P[1:])/2; T=M-R*np.cos(h)*np.c_[np.cos(o),np.sin(o)]
    if axis8 is not None: a8=(axis8[0]+(np.pi/2-axis8[0])*e)[::-1]; T=T+d*np.c_[np.cos(a8),np.sin(a8)]
    T=T[::-1]; T[:,0]-=(P[0,0]+P[-1,0])/2
    # pieces as triangles: tip and the two ends of the crust
    A=np.c_[np.cos(ax-h),np.sin(ax-h)]*R+T; B=np.c_[np.cos(ax+h),np.sin(ax+h)]*R+T; Cc=np.c_[np.cos(ax),np.sin(ax)]*R+T
    return np.stack([T,A,Cc,B],1),ax
def gap(A,B):
    g=-9
    for X in(A,B):
        n=len(X)
        for i in range(n):
            d=X[(i+1)%n]-X[i];l=np.hypot(*d)
            if l<1e-9: continue
            m=np.array([d[1],-d[0]])/l;p=A@m;q=B@m;g=max(g,q.min()-p.max(),p.min()-q.max())
    return g
def worst(Q):
    w=9
    for i in range(64):
        for j in range(i):
            if np.abs(Q[i].mean(0)-Q[j].mean(0)).max()<1.9: w=min(w,gap(Q[i],Q[j]))
    return w
def both(q,low,x):
    q=q.copy(); q[...,1]+=low-q[...,1].min(); q[...,0]-=x; return np.concatenate([q,-q])
o8,a8=own(8);o16,_=own(16);o64,_=own(64);H=np.pi/2
for e in np.linspace(0,1,9): q,_=top(ang,H+o8,e,.13,(a8,)); print('unroll',round(e,2),round(worst(both(q,.0,0)),4),'height',round(q[...,1].max()-q[...,1].min(),2))
sh=lambda n:.5*R*np.sin(np.pi/n)
for n,o in((8,o8),(16,o16),(64,o64)):
    q,_=top(H+o,H+o,0); cn=R*np.cos(np.pi/n)
    print('close',n,[round(worst(both(q,z*(-cn/2)+(1-z)*.05,sh(n))),4) for z in (0,.3,.6,.9,1)])
for a,b,n in((o8,o16,16),(o16,o64,64)): print('split',n,[round(worst(both(top(H+a,H+b,e)[0],.04,0)),4) for e in(0,.25,.5,.75,1)])
