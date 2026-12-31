import glob,numpy as np,cv2
R=[]
for a in sorted(glob.glob('ep07/look/sp/*-0.png')):
    x,y=cv2.imread(a),cv2.imread(a.replace('-0.png','-1.png'))
    if x is None or y is None: print(a,'missing'); continue
    d=np.abs(x.astype(int)-y).max(2); print(a.split('/')[-1][:-6],'mean %.2f'%d.mean(),'above 25: %.2f%%'%(100*(d>25).mean())); R.append(cv2.resize(np.clip(d*4,0,255).astype('u1'),(480,270)))
while len(R)%5: R.append(np.zeros((270,480),'u1'))
cv2.imwrite('ep07/look/w/sd.png',np.vstack([np.hstack(R[i:i+5]) for i in range(0,len(R),5)]))
