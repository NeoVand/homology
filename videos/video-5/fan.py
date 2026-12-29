# every portrait at its true distance from Descartes, spread out over the angle in lanes so that none covers another
import json, numpy as np
R='src/routes/v5/scales.json'; J=json.load(open(R)); d=J['d28']; ks=sorted([k for k in d if k!='descartes'],key=lambda k:d[k]); H=2.66
def go(sc,T,seed):
    n=int(2*H/T)+1; ys=np.linspace(-H,H,n); g=np.random.default_rng(seed); last=np.full(n,-9.); P={}
    for i,k in enumerate(ks):
        r=d[k]*sc
        if r<=H: return None
        x=np.sqrt(r*r-ys**2); ok=x-last>=T
        if k=='leibniz':
            j=int(np.argmin(abs(ys)))
        else:
            c=np.where(ok)[0]
            if not len(c): return None
            j=c[np.argmin((last[c])+g.random(len(c))*.5+.12*abs(ys[c])*g.random())]
        last[j]=x[j]; P[k]=(x[j],ys[j])
    return P
for sc,cx in((1.10,-4.62),):
    for T in np.arange(.60,.28,-.01):
        for s in range(400):
            P=go(sc,T,s)
            if P: break
        if P: break
    print(sc,round(T,2),s,max(p[0] for p in P.values())+cx)
q=np.array(list(P.values())); m=np.maximum(abs(q[:,None,0]-q[None,:,0]),abs(q[:,None,1]-q[None,:,1])); np.fill_diagonal(m,9); print('gap',m.min()); J['fan']={'cx':cx,'sc':sc,'gap':round(float(m.min()),4),'p':{k:[round(float(p[0])+cx,4),round(float(p[1]),4)] for k,p in P.items()}}; json.dump(J,open(R,'w'))
