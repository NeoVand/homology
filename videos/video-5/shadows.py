# the 72 portraits as points in 784 dimensions, seen from one special direction: u points from Leibniz to Descartes; q1, q2, q3 are the directions at right angles to it in which the portraits differ most.
# A shadow on the plane (cos a * q1 + sin a * u, cos b * q2 + sin b * q3) is a true one: the four directions have length 1 and right angles between them.
import json, numpy as np
from PIL import Image
R='/tmp/claude-0/s/522685247607/scratchpad/film/v1/'; J=json.load(open(R+'src/routes/v5/scales.json')); K=J['keys']
def load(k):
    im=Image.open(R+f'static/portraits/{k}.webp').convert('L').resize((640,640),Image.LANCZOS); p=.82; a=int((.5-p/2)*640); h=int(p*640); t=int(.06*640); return np.asarray(im.crop((a,t,a+h,t+h)).convert('F').resize((28,28),Image.BOX)).astype(float).ravel()/255
X=np.array([load(k) for k in K]); D,L=X[K.index('descartes')],X[K.index('leibniz')]; dl=np.linalg.norm(D-L); u=(D-L)/dl; m=(D+L)/2; Y=X-X.mean(0); Z=Y-np.outer(Y@u,u); U,S,V=np.linalg.svd(Z,full_matrices=False); q=V[:3]; B=np.vstack([u,q]); print('distance',round(dl,4),'orthonormal',np.abs(B@B.T-np.eye(4)).max()<1e-9); C=Y@B.T
print('spread',C.std(0).round(2),'D',C[K.index('descartes')].round(2),'L',C[K.index('leibniz')].round(2)); 
# check: no shadow is longer than the thing
rng=np.random.default_rng(1); bad=0
for _ in range(200):
    a,b=rng.random(2)*6.28; P=np.c_[np.cos(a)*C[:,1]+np.sin(a)*C[:,0],np.cos(b)*C[:,2]+np.sin(b)*C[:,3]]; i,j=rng.integers(0,72,2); bad+=np.linalg.norm(P[i]-P[j])>np.linalg.norm(X[i]-X[j])+1e-9
print('longer shadows',bad); json.dump({'keys':K,'d':round(float(dl),3),'c':[[round(float(x),3) for x in r] for r in C]},open(R+'src/routes/v5/shadow.json','w'))
