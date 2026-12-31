import sys,cv2,numpy as np
for a in sys.argv[1:]:
    S=cv2.imread(a+'.png',-1).astype('f4')/255
    for k in range(8):
        al=S[1080*(k//4):1080*(k//4)+1080,960*(k%4):960*(k%4)+960,3]; m=al>.5; bot=np.where(m.sum(1)>8)[0].max(); row=m[bot-16:bot-1].any(0).astype(int); d=np.diff(np.r_[0,row,0]); s=np.where(d==1)[0]; e=np.where(d==-1)[0]
        print(a,k+1,'ground',bot,'hooves',[f'{int((i+j)/2)}({j-i},{bot-np.where(m[:, (i+j)//2])[0].max()})' for i,j in zip(s,e) if j-i>10])
