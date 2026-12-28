# pick.py : compares the takes of the music: key (share of the notes of D major), brightness, liveliness, evenness of the level, silent places
import subprocess,numpy as np,glob,os
from concurrent.futures import ProcessPoolExecutor as T
SR=11025; NAMES='C C# D D# E F F# G G# A A# B'.split(); MAJ={2,4,6,7,9,11,1}
def one(f):
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4'); W=8192; H=1378
    w=np.hanning(W); n=(len(y)-W)//H; S=np.stack([np.abs(np.fft.rfft(y[i*H:i*H+W]*w)) for i in range(n)]); fr=np.fft.rfftfreq(W,1/SR); ok=(fr>70)&(fr<1400); pc=np.round(12*np.log2(np.maximum(fr,1)/440)+9).astype(int)%12
    ch=lambda A:np.array([(A[:,ok&(pc==k)]**2).sum() for k in range(12)]); c=ch(S); c=c/c.sum(); q=lambda a,b:(lambda z:NAMES[int(z.argmax())])(ch(S[a:b]))
    out=1-sum(c[k] for k in MAJ); half=[1-sum((ch(S[i:i+80])/ch(S[i:i+80]).sum())[k] for k in MAJ) for i in range(0,n-80,80)]
    fl=np.maximum(0,np.diff(np.log1p(20*S[:,ok]),axis=0)).sum(1); th=np.median(fl)+1.5*fl.std(); on=sum(1 for i in range(1,len(fl)-1) if fl[i]>th and fl[i]>=fl[i-1] and fl[i]>fl[i+1])
    L=20*np.log10(np.sqrt((y[:len(y)//SR*SR].reshape(-1,SR)**2).mean(1))+1e-6); body=L[4:-8]; cen=(S*fr).sum()/S.sum()
    return f"{os.path.basename(f)[:-4]} out of key {100*out:4.1f}% worst 10 s {100*max(half):4.0f}%  start {q(0,60)} end {q(n-60,n-20)}  centre {cen:4.0f} Hz  attacks/min {60*on/(len(y)/SR):4.0f}  level spread {np.percentile(body,95)-np.percentile(body,10):4.1f} dB  below -40: {int((body<-40).sum())} s"
if __name__=='__main__':
    with T(4) as p: print('\n'.join(p.map(one,sorted(glob.glob('v4/music/*.mp3')))))
