# still.py : where does the picture stand still? For every clip of the draft: the strongest change of a small block between pictures half a second apart; stretches below 3 grey levels for more than 2 s
import sys,json,cv2,numpy as np
from concurrent.futures import ProcessPoolExecutor
S=json.load(open('ep04/scenes.json'))
def one(x):
    n,a,b=x; c=cv2.VideoCapture(f'v4/dr/{n}-s.mp4'); f=c.get(5) or 30; L=[]; i=0; st=round(f/2)
    while True:
        ok=c.grab()
        if not ok: break
        if i%st==0: L.append(cv2.resize(cv2.cvtColor(c.retrieve()[1],cv2.COLOR_BGR2GRAY),(480,270),interpolation=cv2.INTER_AREA).astype(float))
        i+=1
    m=[float(cv2.blur(np.abs(q-p),(12,12)).max()) for p,q in zip(L,L[1:])]; R=[]; s=None
    for k,v in enumerate(m+[99]):
        if v<3 and s is None: s=k
        if v>=3 and s is not None:
            if (k-s)*.5>2: R.append((round(a+s*.5,1),round(a+k*.5,1),round(max(m[s:k]),1)))
            s=None
    return n,R
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex:
        for n,R in ex.map(one,S):
            for r in R: print(n,*r)
