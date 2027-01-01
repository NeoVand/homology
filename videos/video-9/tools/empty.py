# empty.py : moments of the finished film in which the picture is (nearly) the bare night, and what is being said then
import json,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
NF=91160; T=json.load(open('v9/talk.json')); W=[]
def walk(x):
    if isinstance(x,dict):
        if 'words' in x: 
            for w in x['words']: W.append(w)
        for v in x.values(): walk(v)
    elif isinstance(x,list):
        for v in x: walk(v)
walk(T); print(len(W),W[:2])
def one(k):
    f0=NF*(k-1)//40; c=cv2.VideoCapture(f'v9/cl/mid-{k}.mp4'); i=0; o=[]
    while c.grab():
        if (f0+i)%6==0:
            _,f=c.retrieve(); g=cv2.cvtColor(cv2.resize(f,(480,270),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2GRAY).astype(np.float32); d=np.abs(g-cv2.GaussianBlur(g,(0,0),12)).max(); o.append(((f0+i)/60,d))
        i+=1
    return o
with ThreadPoolExecutor(4) as ex: A=sum(ex.map(one,range(1,41)),[])
json.dump([(round(a,2),float(b)) for a,b in A],open('v9/empty.json','w')); run=None
for t,d in A+[(1e9,99)]:
    if d<7: run=run or t; last=t
    elif run: 
        if last-run>=.7: print(f'{run:.1f}-{last:.1f}  ', ' '.join(w[0] for w in W if w[2]>run+.15 and w[1]<last-.15))
        run=None
