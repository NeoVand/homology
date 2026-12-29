# same.py new.mp4 old.mp4 : the scenes that did not change, picture by picture against the film delivered before
import json,subprocess,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
A={n:(a,b) for n,a,b in json.load(open('ep05/scenes.json'))}; B={n:(a,b) for n,a,b in json.load(open('v5/scenes-v2.json'))}
def pic(f,t): r=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{t:.4f}','-i',f,'-frames:v','1','-vf','scale=480:270:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout; return np.frombuffer(r,np.uint8).reshape(270,480).astype(float)
def go(n):
    a,b=A[n]; c,d=B[n]; o=[]
    if abs((b-a)-(d-c))>.05: return n,'length',round(b-a,2),round(d-c,2)
    for u in (.12,.3,.5,.7,.88):
        g=round(a*60)+round((b-a)*60*u); h=g-round(a*60)+round(c*60); x,y=pic(sys.argv[1],(g-.5)/60),pic(sys.argv[2],(h-.5)/60); e=np.abs(x-y)[:232]; o.append((round(float(e.mean()),2),round(float(e[:225].reshape(15,15,48,10).mean((1,3)).max()),1)))
    return n,o
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(go,[n for n in A if n in B]): print(*r)
print('new:',[n for n in A if n not in B],'gone:',[n for n in B if n not in A])
