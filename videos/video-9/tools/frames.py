# frames.py OUT t0 t1 step cols W : pictures of the finished film between two moments → ep09/look/w/OUT.jpg
import sys,cv2,numpy as np
O,t0,t1,st,C,W=sys.argv[1],*map(float,sys.argv[2:5]),int(sys.argv[5]),int(sys.argv[6]); NF=91160; I=[]; cap={}
t=t0
while t<t1-1e-9:
    f=round(t*60); k=next(k for k in range(1,41) if NF*(k-1)//40<=f<NF*k//40); c=cap.setdefault(k,cv2.VideoCapture(f'v9/cl/mid-{k}.mp4')); c.set(cv2.CAP_PROP_POS_FRAMES,f-NF*(k-1)//40); ok,x=c.read(); x=cv2.resize(x,(W,W*9//16),interpolation=cv2.INTER_AREA); cv2.putText(x,f'{t:.2f}',(4,16),0,.5,(90,230,255),1,cv2.LINE_AA); I.append(x); t+=st
while len(I)%C: I.append(np.zeros_like(I[0]))
cv2.imwrite(f'ep09/look/w/{O}.jpg',np.vstack([np.hstack(I[i:i+C]) for i in range(0,len(I),C)]),[1,90])
