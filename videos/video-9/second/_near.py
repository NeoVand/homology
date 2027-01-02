import cv2,numpy as np,sys
R=[]
for a in sys.argv[2:]:
    n,x,y,w,h=a.split(':'); x,y,w,h=map(int,(x,y,w,h)); i=cv2.imread(f'{sys.argv[1]}/{n}.jpg')[y:y+h,x:x+w]; k=max(1,1260//w); R.append(cv2.copyMakeBorder(cv2.resize(i,None,fx=k,fy=k,interpolation=cv2.INTER_NEAREST),0,6,0,max(0,1260-w*k),cv2.BORDER_CONSTANT,value=(60,40,30))[:, :1260])
cv2.imwrite('v9b/tmpj/x.jpg',np.vstack(R),[1,93])
