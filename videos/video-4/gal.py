# everything the scenes about pictures need: a sheet of cut-out portraits, the grays of some of them, and the widest shadow of the whole cloud
import json,os,numpy as np,cv2
from PIL import Image
S0='/tmp/claude-0/s/522685247607/scratchpad'; os.chdir(S0+'/film/v1'); Z=np.load(S0+'/series/ep04/pca.npz'); A,V,M,D=Z['A'],Z['V'],Z['M'],Z['D']; K=json.load(open('src/routes/v4/faces.json'))['keys']; n=len(K); X=(A-M)@V.T
sg=np.array([1,1,1]); 
# a poor shadow: two directions in which the pictures hardly differ
N=(A-M)@V[[52,57]].T
S=448; W,H=9,8; sh=np.zeros((H*S,W*S,4),np.uint8); yy,xx=np.mgrid[0:S,0:S]/S
for i,k in enumerate(K):
    im=np.asarray(Image.open(f'static/portraits/{k}.webp').convert('RGB').resize((S,S),Image.LANCZOS)); g=im.max(2)
    m=(cv2.GaussianBlur(g,(0,0),2)>9).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(31,31))); c,l,st,_=cv2.connectedComponentsWithStats(m); m=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
    f=np.zeros((S+2,S+2),np.uint8); q=np.pad(m,1); inv=q.copy(); cv2.floodFill(inv,None,(0,0),1); m=np.maximum(m,(1-inv[1:-1,1:-1])); m=cv2.erode(m,np.ones((5,5),np.uint8)); a=cv2.GaussianBlur(m.astype(np.float32),(0,0),2.2)
    r=np.hypot((xx-.5)/.5,(yy-.48)/.53); a*=1-np.clip((r-.82)/.18,0,1); a*=1-np.clip((yy-.80)/.17,0,1)**1.5
    sh[i//W*S:i//W*S+S,i%W*S:i%W*S+S]=np.dstack([im,(np.clip(a,0,1)*255).astype(np.uint8)])
Image.fromarray(sh).save('static/v4/busts.webp',quality=90,method=4,exact=True); print('sheet',os.path.getsize('static/v4/busts.webp')//1024,'KB')
# places on the map: the true shadow, stretched to the frame, then moved apart until nobody hides anybody
P=X[:,:2].copy(); P/=np.abs(P).max(0); rk=lambda v:(np.argsort(np.argsort(v))/(n-1))*2-1; P=.62*P+.38*np.c_[rk(P[:,0]),rk(P[:,1])]; Q=P*[5.9,2.75]; T=Q.copy(); w,h=.80,.86
for it in range(6000):
    F=(T-Q)*(.02 if it<4000 else .004); d=Q[:,None]-Q[None]; ox=w-np.abs(d[...,0]); oy=h-np.abs(d[...,1]); hit=(ox>0)&(oy>0); np.fill_diagonal(hit,False); ax=ox/w<oy/h; F[:,0]+=(np.where(hit&ax,ox*np.sign(d[...,0]+1e-9),0)).sum(1)*.12; F[:,1]+=(np.where(hit&~ax,oy*np.sign(d[...,1]+1e-9),0)).sum(1)*.12; Q+=F; Q[:,0]=np.clip(Q[:,0],-6.1,6.1); Q[:,1]=np.clip(Q[:,1],-2.85,2.85)
d=np.abs(Q[:,None]-Q[None]); np.fill_diagonal(d[...,0],9); print('worst overlap',np.min(np.maximum(d[...,0]/w,d[...,1]/h)),'moved',np.abs(Q-T).mean(0)); cor=[np.corrcoef(Q[:,i],X[:,i])[0,1] for i in (0,1)]; print('true to the shadow',cor)
i=K.index('descartes'); o=np.argsort(D[i]); print([(K[j],round(D[i,j],1)) for j in o[1:6]], K[o[-1]],round(D[i,o[-1]],1)); print('width of the shadows: poor',N.std(0).round(3),'best',X[:,:2].std(0).round(3))
def sel(k): return A[K.index(k)].round(3).tolist()
json.dump(dict(keys=K,X=(X[:,:3]).round(4).tolist(),N=N.round(4).tolist(),map=Q.round(3).tolist(),near=[[K[j],round(float(D[i,j]),1)] for j in o[1:6]],D={k:round(float(D[i,K.index(k)]),1) for k in K},grays={k:sel(k) for k in ['descartes','leibniz','eilenberg','gauss','noether']},mean=M.round(4).tolist(),v1=V[0].round(5).tolist(),s1=float(X[:,0].std())),open('src/routes/v4/gal.json','w')); print(os.path.getsize('src/routes/v4/gal.json')//1024,'KB')
I=cv2.cvtColor(sh[:,:,:3],cv2.COLOR_RGB2BGR).astype(float); al=sh[:,:,3:]/255.; bg=np.array([90,40,20]); v=(I*al+bg*(1-al)).astype(np.uint8); cv2.imwrite(S0+'/series/ep04/busts.jpg',cv2.resize(v,None,fx=.45,fy=.45,interpolation=cv2.INTER_AREA))
