import json,os,sys,numpy as np,cv2
S0='/tmp/claude-0/s/522685247607/scratchpad'; F=json.load(open(S0+'/film/v1/src/routes/v4/faces.json')); K=F['keys']
import glob
from PIL import Image
os.chdir(S0+'/film/v1'); G=[np.asarray(Image.open(f'static/portraits/{k}.webp').convert('L').resize((640,640),Image.LANCZOS),float)/255 for k in K]
f,Y=.82,.06; a=int((.5-f/2)*640); h=int(f*640); A=np.array([np.asarray(Image.fromarray((g[int(Y*640):int(Y*640)+h,a:a+h]*255).astype('uint8')).resize((28,28),Image.BOX),float)/255 for g in G]).reshape(len(K),-1); A/=A.max(1,keepdims=True)
D=np.sqrt(((A[:,None]-A[None])**2).sum(-1)); i=K.index('descartes'); print('nearest to Descartes',[(K[j],round(D[i,j],2)) for j in np.argsort(D[i])[1:7]],'farthest',[(K[j],round(D[i,j],2)) for j in np.argsort(-D[i])[:4]])
iu=np.triu_indices(len(K),1); o=np.argsort(D[iu]); print('closest pairs',[(K[iu[0][q]],K[iu[1][q]],round(D[iu][q],2)) for q in o[:10]]); print('median',np.median(D[iu]))
M=A.mean(0); U,s,V=np.linalg.svd(A-M,full_matrices=False); print('share',(s[:6]**2/(s**2).sum()).round(3)); X=(A-M)@V.T
for q in range(3): e=np.argsort(X[:,q]); print('PC',q+1,'low',[K[j] for j in e[:7]],'high',[K[j] for j in e[-7:]])
E=[]; 
for q in range(3): r=2*s[q]/np.sqrt(len(K)); E.append(np.hstack([cv2.resize(np.clip((M+z*r*V[q])*255,0,255).reshape(28,28).astype('uint8'),(220,220),interpolation=cv2.INTER_NEAREST) for z in (-1,-.5,0,.5,1)]))
cv2.imwrite(S0+'/series/ep04/eig.png',np.vstack(E))
W,H=2400,1400; im=np.zeros((H,W,3),np.uint8); sx=(X[:,0]-X[:,0].min())/np.ptp(X[:,0]); sy=(X[:,1]-X[:,1].min())/np.ptp(X[:,1])
for j,k in enumerate(K):
    g=cv2.cvtColor(np.asarray(Image.open(f'static/portraits/{k}.webp').convert('RGB').resize((150,150))),cv2.COLOR_RGB2BGR); x=int(60+sx[j]*(W-280)); y=int(H-210-sy[j]*(H-230)); im[y:y+150,x:x+150]=np.maximum(im[y:y+150,x:x+150],g); cv2.putText(im,k,(x+10,y+165),0,.5,(120,220,255),1)
cv2.imwrite(S0+'/series/ep04/map.png',im); np.savez(S0+'/series/ep04/pca.npz',A=A,X=X,V=V,M=M,D=D)
