# blink.py k … : single wrong pictures in part k of the film: a picture that differs from both of its neighbours although these two are alike (any run of 1 to 4 pictures)
import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
W,H=480,270; bx=lambda d:d.reshape(27,10,48,10).mean((1,3)).max()
def one(k):
    F0=115012*(k-1)//40; p=subprocess.Popen(['ffmpeg','-v','error','-threads','2','-i',f'v8/cl/mid-{k}.mp4','-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE); Q=[]; f=0; o=[]
    while True:
        b=p.stdout.read(W*H)
        if len(b)<W*H: break
        x=np.frombuffer(b,np.uint8).reshape(H,W).astype(np.float32); Q.append(x); f+=1
        if len(Q)>6: Q.pop(0)
        for n in (1,2,3,4):                       # Q[-1] after, Q[-1-n..-2] the odd ones, Q[-2-n] before
            if len(Q)<n+2: continue
            a,c,m=Q[-2-n],Q[-1],Q[-2]; s=bx(np.abs(a-c)); e=min(bx(np.abs(m-a)),bx(np.abs(Q[-1-n]-c)))
            if e>2.5+2.2*s: o.append((round((F0+f-1-n)/60,3),F0+f-1-n,n,round(float(e),1),round(float(s),1))); break
    return k,f,o
if __name__=='__main__':
    with ThreadPoolExecutor(2) as ex:
        for k,f,o in ex.map(one,map(int,sys.argv[1:])): print(k,f,o,flush=True)
