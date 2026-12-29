# see.py from to name : the film in 30 pictures between two times, under each one the words spoken around it → look/w/name.jpg
import sys,json,cv2,numpy as np
a,b,name=float(sys.argv[1]),float(sys.argv[2]),sys.argv[3]; S=json.load(open('ep05/scenes.json')); C={}; I=[]; n=30; W,H=512,288
WD=[(w[1],w[2],w[0]) for q in json.load(open('../film/v1/src/routes/v5/talk.json'))['turns'] for w in q['words']]; st=(b-a)/n
for i in range(n):
    t=a+st*(i+.5); s=[x for x in S if x[1]<=t<x[2]][-1]
    if s[0] not in C: C[s[0]]=cv2.VideoCapture(f'v5/dr/{s[0]}-s.mp4')
    c=C[s[0]]; c.set(cv2.CAP_PROP_POS_FRAMES,int((t-s[1])*30)); ok,f=c.read(); f=cv2.resize(f,(W,H),interpolation=cv2.INTER_AREA) if ok else np.full((H,W,3),(0,0,90),np.uint8)
    bar=np.zeros((26,W,3),np.uint8); tx=' '.join(w for x,y,w in WD if t-st/2<=x<t+st/2).replace('’',"'").encode('ascii','ignore').decode(); cv2.putText(bar,f'{s[0]} {t:.1f}',(4,17),0,.4,(120,220,255),1,cv2.LINE_AA); cv2.putText(bar,tx,(112,17),0,.4,(235,235,235),1,cv2.LINE_AA); f=np.vstack([f,bar]); f[:,-1]=80; I.append(f)
cv2.imwrite(f'look/w/{name}.jpg',np.vstack([np.hstack(I[r*5:r*5+5]) for r in range(6)]),[1,86])
