# mids.py A B : the half seconds between the full seconds of parts A and B on one sheet, with times
import sys,cv2,numpy as np
NF=115012; out=[]
for K in map(int,sys.argv[1:]):
    f0=NF*(K-1)//40; n=NF*K//40-f0; c=cv2.VideoCapture(f'v8/cl/mid-{K}.mp4'); i=0
    while c.grab():
        if i%60==30:
            _,f=c.retrieve(); f=cv2.resize(f,(320,180),interpolation=cv2.INTER_AREA); cv2.putText(f,f'{(f0+i)/60:.1f}',(4,14),cv2.FONT_HERSHEY_SIMPLEX,.45,(0,230,255),1,cv2.LINE_AA); out.append(f)
        i+=1
while len(out)%8: out.append(np.zeros((180,320,3),np.uint8))
g=[np.pad(f,((1,1),(1,1),(0,0)),constant_values=60) for f in out]; cv2.imwrite(f'ep08/look/h/M{sys.argv[1]}.jpg',np.vstack([np.hstack(g[i:i+8]) for i in range(0,len(g),8)]),[1,88])
