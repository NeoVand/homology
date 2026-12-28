# every portrait of the book as 28×28 tiles: a point in 784 dimensions. Its shadow in three dimensions is the best one there is (principal components)
import glob,json,os,numpy as np
from PIL import Image
P=sorted(glob.glob('static/portraits/*.webp')); K=[os.path.basename(p)[:-5] for p in P]
G=[np.asarray(Image.open(p).convert('L').resize((640,640),Image.LANCZOS),float)/255 for p in P]
F,Y=.82,.06; a=int((.5-F/2)*640); h=int(F*640); S=[np.asarray(Image.fromarray((g[int(Y*640):int(Y*640)+h,a:a+h]*255).astype('uint8')).resize((28,28),Image.BOX),float)/255 for g in G]  # the same square out of every portrait
A=np.array([s.ravel() for s in S]); A=A/A.max(1,keepdims=True); C=A-A.mean(0); U,D,V=np.linalg.svd(C,full_matrices=False); X=C@V[:3].T; print('share seen',(D[:3]**2).sum()/(D**2).sum()); X/=np.abs(X).max()
json.dump(dict(keys=K,pos=X.round(4).tolist(),descartes=A[K.index('descartes')].round(3).tolist()),open('src/routes/v4/faces.json','w'))
# one sheet with all of them, 9 across, 160 px each
W=9; H=-(-len(P)//W); sh=Image.new('RGB',(W*160,H*160)); 
for i,p in enumerate(P): sh.paste(Image.open(p).convert('RGB').resize((160,160),Image.LANCZOS),(i%W*160,i//W*160))
os.makedirs('static/v4',exist_ok=True); sh.save('static/v4/faces.jpg',quality=92); print(len(P),W,H)
d2=((A[:,None]-A[None])**2).sum(-1); i=K.index('descartes'); print([K[j] for j in np.argsort(d2[i])[1:5]])
