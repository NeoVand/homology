# shiver.py film.mp4 : does anything tremble? A block that changes a lot from picture to picture, but comes back every second picture
import sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
F=sys.argv[1]; S=json.load(open('ep05/scenes.json')); W,H=640,360; only=sys.argv[2:]
def one(s):
    n,a,b=s; p=subprocess.Popen(['ffmpeg','-v','error','-threads','1','-ss','0.3','-i',f'v5/dr/{n}.mp4','-t',f'{b-a-.6:.3f}','-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE); q=[]; hits=[]; i=0
    while True:
        r=p.stdout.read(W*H)
        if len(r)<W*H: break
        q.append(np.frombuffer(r,np.uint8).reshape(H,W).astype(np.float32)); q=q[-4:]; i+=1
        if len(q)==4:
            m=lambda x,y: np.abs(x-y).reshape(H//20,20,W//20,20).mean((1,3)); d=np.minimum(np.minimum(m(q[0],q[1]),m(q[1],q[2])),m(q[2],q[3])); e=np.maximum(m(q[0],q[2]),m(q[1],q[3])); v=np.where(d>3,d-e,-9); j=np.unravel_index(v.argmax(),v.shape)
            if v[j]>.5*d[j]*.6 and v[j]>1: hits.append((round(a+.3+(i-2)/60,2),int(j[1]*60+30),int(j[0]*60+30),round(float(v[j]),1)))
    return n,hits
with ThreadPoolExecutor(4) as ex:
    for n,h in ex.map(one,[s for s in S if not only or s[0] in only]):
        if h: print(n,len(h),'pictures; strongest:',sorted(h,key=lambda x:-x[3])[:4],flush=True)
print('SHIVER DONE')
