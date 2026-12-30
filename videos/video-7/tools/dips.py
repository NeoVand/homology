# dips.py : where the picture is (nearly) empty: seconds of the film in which almost nothing can be seen, from the filmed drafts
import json,subprocess,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
L=json.load(open('ep07/scenes.json'))
def one(x):
    n,a,b=x; f=f'v7/dr/{n}-s.mp4'
    if not os.path.exists(f): return n,None
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-i',f,'-vf','fps=10,scale=160:90:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout; d=np.frombuffer(r,np.uint8).reshape(-1,90,160).astype(float); return n,(a,np.percentile(d.reshape(len(d),-1),99,axis=1)-np.percentile(d.reshape(len(d),-1),10,axis=1))
with ThreadPoolExecutor(4) as ex: R=dict(ex.map(one,L))
T=[]; 
for n,a,b in L:
    if R[n] is None: continue
    t0,c=R[n]; T+= [(round(t0+i/10,1),v,n) for i,v in enumerate(c)]
run=[]
for t,v,n in T:
    if v<26: run.append((t,n))
    else:
        if len(run)>=4: print(f'{run[0][0]:.1f}-{run[-1][0]:.1f}',round(run[-1][0]-run[0][0]+.1,1),run[0][1],'>',run[-1][1],end=' | ')
        run=[]
