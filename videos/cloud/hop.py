import cv2,glob,re,numpy as np
D={}
for f in glob.glob('p/hop/*.jpg'): n,k=re.match(r'p/hop/(\w+)-(\d+)',f).groups(); D.setdefault(n,[]).append(int(k))
for n,K in D.items():
    K.sort(); I={k:cv2.resize(cv2.imread(f'p/hop/{n}-{k}.jpg'),(960,540),interpolation=cv2.INTER_AREA).astype(np.float32) for k in K}; d={k:cv2.resize(np.abs(I[k]-I[k-1]).max(2),(32,18),interpolation=cv2.INTER_AREA) for k in K if k-1 in I}; R=[]
    for k in d:
        near=[d[j] for j in (k-2,k-1,k+1,k+2) if j in d]
        if near: e=d[k]-1.6*np.max(near,0); y,x=np.unravel_index(e.argmax(),e.shape); R.append((e.max(),k/60,x*60,y*60,d[k][y,x]))
    R.sort(reverse=True); print(n,len(K),' | '.join(f'{t:.3f}s {e:.1f} at {x},{y}' for e,t,x,y,c in R[:4]))
