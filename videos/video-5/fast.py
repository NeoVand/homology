# fast.py out scene… : the moments of fastest change in the filmed drafts -> look/w/<out>-NN.jpg (so that glitches of a fraction of a second are seen)
import sys,json,subprocess,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
out,SC=sys.argv[1],sys.argv[2:]; A={x[0]:x[1:3] for x in json.load(open('scenes.json'))}; D=f'look/f-{out}'; os.makedirs(D,exist_ok=True); GAP=float(os.environ.get('GAP','.5')); PER=float(os.environ.get('PER','2.4'))
def one(s):
    f=f'../v5/dr/{s}.mp4'; r=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','fps=20,scale=192:108,format=gray','-f','rawvideo','-'],capture_output=True).stdout; V=np.frombuffer(r,'uint8').reshape(-1,108,192).astype(float)
    d=np.abs(np.diff(V,axis=0)); bl=d.reshape(len(d),9,12,16,12).mean((2,4)).reshape(len(d),-1); q=np.sort(bl,1)[:,-6:].mean(1); base=np.array([np.median(q[max(0,i-30):i+31]) for i in range(len(q))]); q=q-base*.8
    T=[]; n=max(3,int(len(V)/20/PER)); o=q.copy()
    while len(T)<n and o.max()>.4:
        i=int(o.argmax()); T.append(i); o[max(0,i-int(20*GAP)):i+int(20*GAP)+1]=-9
    for i in sorted(T):
        t=(i+.5)/20; p=f'{D}/{A[s][0]+t:08.2f}-{s}.jpg'; subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{t:.3f}','-i',f,'-frames:v','1','-vf','scale=640:-2','-q:v','2',p]); subprocess.run(['mogrify','-gravity','NorthWest','-pointsize','19','-fill','#ff9','-undercolor','#000a','-annotate','+5+3',f'{s} {A[s][0]+t:.2f}',p])
    return len(T)
with ThreadPoolExecutor(3) as ex: print(dict(zip(SC,ex.map(one,SC))))
subprocess.run(f"rm -f look/w/{out}-*.jpg; montage {D}/*.jpg -tile 4x6 -geometry +3+3 -background '#345' look/w/{out}-%02d.jpg; ls look/w/{out}-*.jpg; rm -rf {D}",shell=True)
