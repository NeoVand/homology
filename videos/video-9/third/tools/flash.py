# flash.py [scene …] : flashing in the FILMED pieces: dots (540p) that jump up and back again (or down and back) by more than 26 of 255 from one picture to the next. Worst picture and mean of every scene
import sys,json,subprocess,os,numpy as np; from concurrent.futures import ThreadPoolExecutor
Q=json.load(open('film-v9c.json')); SC=json.load(open('ep9c/sc.json')); HV=Q['pv']; W=sys.argv[1:]; w,h=960,540
def one(j):
    n,a,k=j; f=f'v9c/pv/pv-{n}-{k:02d}.mkv'
    if not os.path.exists(f): return n,a,k,None
    r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-threads','2','-i',f,'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout,'u1').reshape(-1,h,w).astype('i2')
    d=np.diff(r,axis=0); c=[int(((d[i]>26)&(d[i+1]<-26)|(d[i]<-26)&(d[i+1]>26)).sum()) for i in range(len(d)-1)]; return n,a,k,c
J=[(n,a,k) for n,a,b in SC if not W or n in W for k in range(-(-(round(b*30)-round(a*30))//HV.get(n,150)))]
R={}
with ThreadPoolExecutor(4) as ex:
    for n,a,k,c in ex.map(one,J):
        if c is None: R.setdefault(n,[]); print('missing',n,k); continue
        R.setdefault(n,[]).extend((x,a+(k*HV.get(n,150)+i+1)/30) for i,x in enumerate(c))
for n,L in sorted(R.items(),key=lambda x:-(max(x[1])[0] if x[1] else 0)):
    if L and max(L)[0]>40: print(f'{n:10} worst {max(L)[0]:6} at {max(L)[1]:.1f}   mean {np.mean([x for x,_ in L]):.0f}')
