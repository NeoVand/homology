# _jp.py clip:frame:x:y … : three pictures around a jump (before, at, after), cut out around the place, and the whole picture small
import cv2,numpy as np,sys,json,os
DD=json.load(open('check/films.json'))[os.environ.get('FILM','v9b')]['clips']
R=[]
for a in sys.argv[1:]:
    c,f,x,y=a.split(':'); f,x,y=int(f),int(x),int(y); v=cv2.VideoCapture(DD+f'/{c}.mp4'); v.set(cv2.CAP_PROP_POS_FRAMES,f-1); F=[v.read()[1] for _ in range(3)]; x0=min(max(x-200,0),1520); y0=min(max(y-120,0),840); C=[i[y0:y0+240,x0:x0+400].copy() for i in F]; s=cv2.resize(F[1],(427,240)); cv2.rectangle(s,(int(x0*.2222),int(y0*.2222)),(int((x0+400)*.2222),int((y0+240)*.2222)),(0,255,255),1); cv2.putText(s,a,(6,16),0,.45,(255,255,255),1); R.append(np.hstack([s]+C))
cv2.imwrite('v9b/tmpj/jp.jpg',np.vstack(R))
