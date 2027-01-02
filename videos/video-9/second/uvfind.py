# uvfind.py body … : which faces of a baked body have a stretched pattern (the picture on them is squeezed to a line)?
import json,numpy as np,sys
for name in sys.argv[1:]:
    j=json.load(open(f'film/v1/static/v9b/{name}.json')); b=open(f'film/v1/static/v9b/{name}.bin','rb').read()
    for n,q in j['parts'].items():
        g={k:np.frombuffer(b,np.dtype(t),l,o) for k,(o,l,t) in q.items()}
        if 'uv' not in g: continue
        P=g['position'].reshape(-1,3).astype(float); U=g['uv'].reshape(-1,2).astype(float); I=g['index'].reshape(-1,3) if 'index' in g else np.arange(len(P)).reshape(-1,3); a,c,d=P[I[:,0]],P[I[:,1]],P[I[:,2]]; N=np.cross(c-a,d-a); A=np.linalg.norm(N,axis=1)/2; u,v,w=U[I[:,0]],U[I[:,1]],U[I[:,2]]; x,y=v-u,w-u; B=np.abs(x[:,0]*y[:,1]-x[:,1]*y[:,0])/2; ok=A>1e-9; r=B[ok]/A[ok]; w=A[ok]; n_=np.abs(N[ok]/(2*w[:,None])); bad=r<.3*max(np.median(r),1e-6)
        print(name,n,len(I),'area',round(w.sum(),2),'median',round(float(np.median(r)),3),'stretched',round(w[bad].sum(),3),(n_[bad]*w[bad,None]).sum(0).round(3) if bad.any() else '')
