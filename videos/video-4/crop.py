# crop.py out time:x,y,w,h … : cut-outs in full size from the 1080p clips, two in a row
import sys,json,cv2,numpy as np
S=json.load(open('ep04/scenes.json')); I=[]; W,H=960,540
for a in sys.argv[2:]:
    t,r=a.split(':'); t=float(t); x,y,w,h=map(int,r.split(',')); s=[q for q in S if q[1]<=t<q[2]][-1]; c=cv2.VideoCapture(f'v4/dr/{s[0]}.mp4'); c.set(1,int((t-s[1])*60)); ok,f=c.read(); f=cv2.resize(f[y:y+h,x:x+w],(W,H),interpolation=cv2.INTER_CUBIC if w<W else cv2.INTER_AREA); cv2.putText(f,f'{s[0]} {t}',(8,20),0,.6,(120,220,255),1,cv2.LINE_AA); I.append(f)
if len(I)%2: I.append(np.zeros_like(I[0]))
cv2.imwrite('look/w/'+sys.argv[1]+'.jpg',np.vstack([np.hstack(I[i:i+2]) for i in range(0,len(I),2)]),[1,92])
