import cv2,numpy as np,sys
R=[]
for a in sys.argv[1:]:
    n,f,x,y=a.split(':'); f,x,y=int(f),int(x)*2,int(y)*2; V={}
    def fr(k):
        p=k//150; v=cv2.VideoCapture(f'v9b/pc/full-{n}-{p:02d}.mkv'); v.set(cv2.CAP_PROP_POS_FRAMES,k%150); return v.read()[1]
    F=[fr(f+d) for d in (-2,-1,0,1,2)]; X=min(max(x-500,0),2840); Y=min(max(y-300,0),1560); R.append(np.hstack([cv2.resize(i[Y:Y+600,X:X+1000],(480,288)) for i in F]))
cv2.imwrite('v9b/tmpj/st.jpg',np.vstack(R))
