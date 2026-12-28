# python pops.py file [t0 t1] : finds sudden jumps between two frames (a pop), in small blocks of the picture
import sys,subprocess,numpy as np
f=sys.argv[1]; a=['-ss',sys.argv[2],'-t',str(float(sys.argv[3])-float(sys.argv[2]))] if len(sys.argv)>3 else []; t0=float(sys.argv[2]) if a else 0; W,H=480,270; B=30
p=subprocess.Popen(['ffmpeg','-v','error',*a,'-i',f,'-vf',f'scale={W}:{H}:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE); prev=None; D=[]
while True:
    r=p.stdout.read(W*H)
    if len(r)<W*H: break
    x=np.frombuffer(r,np.uint8).reshape(H,W).astype(np.int16)
    if prev is not None: D.append(np.abs(x-prev).reshape(H//B,B,W//B,B).mean((1,3)))
    prev=x
D=np.array(D,np.float32); n=len(D); hits=[]
from scipy.ndimage import maximum_filter
G=maximum_filter(D,size=(1,5,5))  # something small that moves fast is not a jump
for i in range(n):
    lo,hi=max(0,i-6),min(n,i+7); nb=np.concatenate([G[lo:max(lo,i-1)],G[i+2:hi]]) if n>13 else G; m=nb.max(0); e=D[i]-1.8*m-1.2; k=e.max()
    if k>0: hits.append((k,i+1,np.unravel_index(e.argmax(),e.shape),float(D[i].max()),float(m.max())))
print(f,n+1,'frames; suspicious:',len(hits)); 
for k,i,b,d,m in sorted(hits,reverse=True)[:25]: print(f'  {t0+i/60:8.3f}s  excess {k:5.2f}  block x{b[1]*B*4} y{b[0]*B*4}  change {d:.1f} (around {m:.1f})')
