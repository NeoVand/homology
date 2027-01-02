# open edges in the heads of film 6: holes.py [who …]  -> every loop: length, centre (px of the drawings: x right, y down, z to the face), size
import numpy as np,sys
D='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v6/'
def load(k):
    b=open(D+k+'.bin','rb').read(); n,m=np.frombuffer(b,'<u4',2); n=int(n); m=int(m); p=np.frombuffer(b,'<f4',3*n,8).reshape(-1,3).copy(); q=np.frombuffer(b,'<i2',3*n,8+12*n).reshape(-1,3).copy(); o=8+12*n+6*n+(2 if n%2 else 0); ix=np.frombuffer(b,'<u4',m,o).reshape(-1,3).copy(); w=np.frombuffer(b,'u1',2*n,o+4*m).reshape(-1,2).copy(); s=np.frombuffer(b,'i1',3*n,o+4*m+2*n).reshape(-1,3).copy(); rest=b[o+4*m+5*n:]; return p,q,ix,w,s,rest
def loops(p,ix):
    u,inv=np.unique(np.round(p,3),axis=0,return_inverse=True); inv=inv.ravel(); t=inv[ix]; t=t[(t[:,0]!=t[:,1])&(t[:,1]!=t[:,2])&(t[:,0]!=t[:,2])]; E=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]); key=E[:,0].astype(np.int64)*len(u)+E[:,1]; rev=E[:,1].astype(np.int64)*len(u)+E[:,0]; op=E[~np.isin(key,rev)]; nx={}
    for a,b in op: nx.setdefault(int(a),[]).append(int(b))
    out=[]
    while nx:
        a=next(iter(nx)); L=[a]; c=a
        while True:
            l=nx.get(c)
            if not l: break
            d=l.pop(); 
            if not l: nx.pop(c)
            if d==a: break
            L.append(d); c=d
        out.append(L)
    first=np.full(len(u),-1); first[inv[::-1]]=np.arange(len(p))[::-1]; return u,first,out
if __name__=='__main__':
    for k in sys.argv[1:] or ['walker','elder','rower']:
        p,q,ix,w,s,r=load(k); u,f,L=loops(p,ix); print(k,len(p),len(ix),'rest',len(r),'lower end y',p[:,1].max().round(0))
        for l in sorted(L,key=len,reverse=True)[:12]: c=u[l]; print('  %4d points  centre %s  size %s'%(len(l),c.mean(0).round(0),np.ptp(c,axis=0).round(0)))
