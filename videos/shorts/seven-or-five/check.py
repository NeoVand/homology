# every picture against the one before: where does a part of it change suddenly?
import subprocess,numpy as np
p=subprocess.Popen(['ffmpeg','-v','error','-i','s1/all.mkv','-vf','scale=108:192:flags=area,format=gray','-f','rawvideo','-'],stdout=subprocess.PIPE); F=np.frombuffer(p.stdout.read(),np.uint8).reshape(-1,192,108).astype(float); d=np.abs(np.diff(F,axis=0)); B=d.reshape(len(d),24,8,12,9).mean((2,4)).max((1,2)); print(len(F),'pictures; brightest mean',F.mean((1,2)).max().round(1),'darkest',F.mean((1,2)).min().round(1))
med=np.array([np.median(B[max(0,i-6):i+7]) for i in range(len(B))]); k=np.argsort(-(B-med))[:14]; print(sorted((round((i+1)/60,2),round(B[i],1),round(med[i],1)) for i in k)); print('loop: last against first',np.abs(F[-1]-F[0]).max(),np.abs(F[-1]-F[0]).mean().round(3)); s=np.flatnonzero(d.max((1,2))<1.01); print('still pictures',len(s))
# the same without the place of the counter, and the longest stretches in which nothing moves
m=d.copy(); m[:,112:140,20:76]=0; B=m.reshape(len(d),24,8,12,9).mean((2,4)).max((1,2)); med=np.array([np.median(B[max(0,i-6):i+7]) for i in range(len(B))]); k=np.argsort(-(B-med))[:12]; print('beside the counter',sorted((float(round((i+1)/60,2)),float(round(B[i],1)),float(round(med[i],1))) for i in k))
run=0
for i,x in enumerate(list(d.max((1,2))<1.01)+[False]):
    if x: run+=1
    else:
        if run>75: print('still',round((i-run)/60,2),'to',round(i/60,2))
        run=0
