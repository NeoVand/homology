import numpy as np,subprocess,sys
from scipy.signal import butter,sosfilt
from concurrent.futures import ThreadPoolExecutor as X
SR=32000
def go(f):
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float); e=(y**2).mean(); hi=[10*np.log10((sosfilt(butter(4,c,'high',fs=SR,output='sos'),y)**2).mean()/e) for c in(1000,2500,5000)]
    L=20*np.log10(np.sqrt((y[:len(y)//SR*SR].reshape(-1,SR)**2).mean(1))+1e-6); on=np.log(np.sqrt((y[:len(y)//320*320].reshape(-1,320)**2).mean(1))+1e-4); d=np.maximum(0,on[2:]-on[:-2]); return f"{f[-9:]:10} {len(y)/SR:6.1f}s level {np.median(L):5.1f} max {L.max():5.1f} | >1k {hi[0]:5.1f} >2.5k {hi[1]:5.1f} >5k {hi[2]:5.1f} | sharp starts/s {(d>.9).sum()/(len(y)/SR):4.2f} | first s {L[:3].round()} last {L[-6:].round()} | quiet s {[i for i in range(3,len(L)-6) if L[i]<np.median(L)-16][:8]}"
for r in X(4).map(go,sys.argv[1:]): print(r)
