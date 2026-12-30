# noisechk.py file … : does a music take contain what is not music? (video 6 went out with five seconds of room noise from ElevenLabs, 19:53 to 19:58)
#  NOISE: high frequencies (1.5–9 kHz) that are flat like hiss instead of having peaks at the tones, and no quieter than usual for music with a strong floor
#  DEAD:  more than 1.2 s of near silence in the middle of a take, also a sign that the music has ended early
import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
SR=24000; W=2048; H=3000; w=np.hanning(W); fr=np.fft.rfftfreq(W,1/SR); hi=(fr>1500)&(fr<9000); lo=(fr>80)&(fr<1200); ed=np.linspace(1500,9000,16); bn=[(fr>=a)&(fr<b) for a,b in zip(ed,ed[1:])]
def runs(m,least,gap=2):
    L=[]; i=0
    while i<len(m):
        if m[i]:
            j=i
            while j+1<len(m) and m[j+1:j+1+gap].any(): j+=1
            if j-i+1>=least: L.append((i,j))
            i=j
        i+=1
    return L
def look(f):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float); K=4; n=(len(x)-W-K*512)//H; F=[];R=[];S=[]
    for i in range(max(0,n)):
        p=np.mean([np.abs(np.fft.rfft(x[i*H+k*512:i*H+k*512+W]*w))**2 for k in range(K)],0)+1e-14; F.append(np.exp(np.log(p[hi]).mean())/p[hi].mean()); R.append(10*np.log10(p[hi].mean()/p[lo].mean())); S.append(10*np.log10((x[i*H:i*H+W]**2).mean()+1e-12))
    F,R,S=map(np.array,(F,R,S)); q=H/SR; noise=runs((R>-26)&(S>-60),8); noise=[(a,b) for a,b in noise if np.median(R[a:b+1])>-22]; act=np.where(S>-55)[0]; dead=[(a,b) for a,b in runs(S<np.median(S)-32,int(1.2/q)) if len(act) and a>act[0]+4 and b<act[-1]-4]
    r=lambda L:[(round(a*q,1),round((b+1)*q,1),f'{np.median(R[a:b+1]):.0f} dB') for a,b in L]; return f,r(noise),r(dead),np.percentile(R,[50,95,99]).round(0).tolist()
if __name__=='__main__':
    bad=0
    with ThreadPoolExecutor(4) as ex:
        for f,a,b,s in ex.map(look,sys.argv[1:]): print('NOT CLEAN' if a or b else 'clean    ','/'.join(f.split('/')[-2:]),'NOISE '+str(a[:5]) if a else '','DEAD '+str(b[:5]) if b else '',s); bad+=bool(a or b)
    sys.exit(bad>0)
