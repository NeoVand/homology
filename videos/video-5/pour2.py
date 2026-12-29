# the pouring tiles once more: start times so that no two ever touch (gap kept), D=3.7, shrink as in s_02.ts
import numpy as np
F=lambda x,y: np.array([x-2.,y-1.5])
S=np.array([F(k%4+.5,-.5-k//4) for k in range(16)]+[F(4.5+k%3,2.5-k//3) for k in range(9)])
MAP=[21,22,17,12,20,16,7,3,15,11,6,2,10,5,0,1,23,24,19,18,14,9,13,8,4]
Q=np.array([F((4*(m%5+.5)-3*(m//5+.5))/5,(3*(m%5+.5)+4*(m//5+.5))/5) for m in MAP]); al=np.arctan2(3,4); D=3.7
E5=lambda z:z*z*z*(z*(6*z-15)+10)
ds=np.linalg.norm(S-F(-.5,5),axis=1); g0=.75*(ds-ds.min())/np.ptp(ds)
GAP=.12
T=np.linspace(0,D+1.6,110); I,J=np.triu_indices(25,1)
def gaps(go,sm=.53,p=.7):
    z=np.clip((T[:,None]-go)/D,0,1); e=E5(z); P=S+(Q-S)*e[...,None]; h=.46*(1-(1-sm)*np.sin(np.pi*e)**p); a=al*e
    d=P[:,I]-P[:,J]; best=np.full(d.shape[:2],-9.)
    for A,B in ((I,J),(J,I)):
        for ph in (0,np.pi/2):
            n=np.stack([np.cos(a[:,A]+ph),np.sin(a[:,A]+ph)],-1); pr=np.abs((d*n).sum(-1)); da=a[:,B]-a[:,A]; ex=h[:,A]+h[:,B]*(np.abs(np.cos(da))+np.abs(np.sin(da))); best=np.maximum(best,pr-ex)
    return best
def cost(go,**k): b=gaps(go,**k); return np.clip(GAP-b,0,None)[(T[:,None]>.5)&(T[:,None]<3.9)&(b<GAP)].sum()+3*np.clip(-b,0,None).sum(), b.min(), sorted({(int(I[j]),int(J[j])) for j in np.where(b.min(0)<0.0)[0]})
print('now',cost(g0)[:2],cost(g0)[2])
print('min in flight',np.round(gaps(g0)[(T>.8)&(T<3.4)].min(),3))
rng=np.random.default_rng(1); best=g0.copy(); c=cost(best)[0]
for it in range(1500):
    x=best.copy(); i=rng.integers(25); x[i]=np.clip(x[i]+rng.normal()*.18,0,1.35); y=cost(x)[0]
    if y<c: best,c=x,y
print('best',cost(best)[:2],cost(best)[2]); print(np.round(best,2).tolist())
