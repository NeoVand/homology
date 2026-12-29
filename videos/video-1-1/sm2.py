import subprocess,numpy as np,cv2
exec(open('ep11/sm.py').read().split('F="')[0]); F="video1-1-4k.mp4"
x=fr(F,17305,8); R=[]
for i in range(7):
    d=np.abs(x[i+1].astype(int)-x[i]).max(2); ys,xs=np.where(d>60); print(17305+i,int(d.max()),len(ys),(int(xs.min()),int(xs.max()),int(ys.min()),int(ys.max())) if len(ys) else '')
    if len(ys)>0 and len(R)<3: cy,cx=int(np.median(ys)),int(np.median(xs)); R.append(np.hstack([cv2.resize(x[i+k][cy-60:cy+60,cx-60:cx+60],(480,480),interpolation=cv2.INTER_NEAREST) for k in (0,1)]))
cv2.imwrite('ep11/look/w/sm.jpg',np.hstack(R))
