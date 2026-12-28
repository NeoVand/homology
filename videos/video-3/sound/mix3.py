# ep03/mix3.py [effects dB] : video 3, voices, music levelled scene by scene, effects far below -> open.wav / film.wav, with each layer measured
import numpy as np,json,subprocess,re,sys
from scipy.signal import butter,sosfiltfilt,sosfilt
from scipy.ndimage import uniform_filter1d
OPEN=False; SR=48000; END=686.0; N=int(END*SR); db=lambda x:10**(x/20)
def rd(f,st=0): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,*(['-af',f'rubberband=tempo={1/st:.6f}:transients=smooth'] if st else []),'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2).copy()
def ff(y,f): return subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f,'-f','null','-'],input=y.astype('f4').tobytes(),capture_output=True).stderr.decode()
lufs=lambda y:float(re.findall(r'I:\s+(-?[\d.]+) LUFS',ff(y,'ebur128'))[-1])
sm=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(np.clip(x,0,1))
v=rd('v3/talk.wav')[:N]; v=np.concatenate([v,np.zeros((N-len(v),2),'f4')]); T=json.load(open('v3/talk.json'))['turns']; stop=max(q['b'] for q in T if q['b']<END+.01); v[int((stop+.6)*SR):]=0; v*=db(-16-lufs(v)); t=np.arange(N,dtype='f4')/SR
# music: each part brought to one steady level (slow, so that it still breathes), then joined in the pauses between sections
PARTS=[('v3/music/A1.mp3',0,1.03),('v3/music/B2.mp3',102.4,1.045),('v3/music/C2.mp3',216.2,1.045),('v3/music/D2.mp3',373.4,1.025),('v3/music/E2.mp3',543.0,1.03)]   # file, begins at, stretched by (a hair slower, so that the parts meet)
FADE={0:(0,.4,103.4,106.4),1:(102.4,103.2,216.6,219.6),2:(216.2,217.2,373.0,376.0),3:(373.4,374.4,543.0,546.0),4:(543.0,544.0,682.4,685.8)}; m=np.zeros((N,2),'f4')
for i,(f,o,e) in enumerate(PARTS):
    y=rd(f,st=e); a=int(o*SR); y=y[:max(0,N-a)]; p=uniform_filter1d((y.astype('f4')**2).mean(1),int(9*SR),mode='nearest'); r=np.sqrt(uniform_filter1d(p,int(3*SR),mode='nearest'))+1e-6; g=(db(-31)/np.maximum(r,db(-46)))**.8; y*=g[:,None]; tt=o+np.arange(len(y))/SR; fa=FADE[i]; y*=(sm((tt-fa[0])/(fa[1]-fa[0]))*(1-sm((tt-fa[2])/(fa[3]-fa[2]))))[:,None]; m[a:a+len(y)]+=y.astype('f4')
K=[(0,3),(3,1),(12,0),(22,1),(34,0),(53,0),(72,-1),(74,1),(77,1),(80,0),(105,0),(115,1),(118,0),(158,0),(203,-1),(248,0),(262,1),(264,1),(280,1),(293,1),(297,0),(337,0),(375,1),(378,0),(431,0),(440,1),(444,1),(446,0),(488,0),(531,0),(545,1),(561,0),(569,1),(577,0),(604,1),(606,0),(645,1),(652,1),(664,1),(671,1),(680,2),(686,3)]
m*=db(np.interp(t,[a for a,_ in K],[b for _,b in K])).astype('f4')[:,None]; m*=db(-28.5-lufs(m))
sos=butter(2,[900,3600],'band',fs=SR,output='sos'); m-=(.3*sosfiltfilt(sos,m,axis=0)).astype('f4')          # a little room for speech
H=480; q=np.abs(v).mean(1)[:N//H*H].reshape(-1,H).mean(1)>.006; a=0; w=np.zeros(len(q))
for i,x in enumerate(q): a+=(x-a)*(.03 if x>a else .006); w[i]=a
w=np.interp(np.arange(N),np.arange(len(w))*H,w).astype('f4'); m*=db(-3.0*w)[:,None]; x=np.load('v3/fx.npy')*db(float(sys.argv[1]) if len(sys.argv)>1 else 3)*db(-1.0*w)[:,None]
y=v+m+x; y*=db(-15.5-lufs(y)); pk=np.abs(y).max(); print('peak %.1f dBFS'%(20*np.log10(pk)))
if pk>.84: g=np.minimum(1,.84/uniform_filter1d(np.maximum.reduceat(np.abs(y).max(1),np.arange(0,N,H)),1)); g=np.minimum(g,np.minimum(np.roll(g,1),np.roll(g,-1))); g=uniform_filter1d(g,5); y*=np.interp(np.arange(N),np.arange(len(g))*H+H/2,g).astype('f4')[:,None]; y=np.clip(y,-.88,.88)
name='v3/film'
for n,z in((name,y),(name+'-voice',v),(name+'-music',m),(name+'-fx',x)): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le' if n==name else 'pcm_s16le',n+'.wav'],input=z.astype('f4').tobytes())
print('mix',lufs(y),'voice',lufs(v),'music',lufs(m),'effects',lufs(x)); L=lambda z:20*np.log10(np.sqrt((z**2).mean(1)[:N//SR*SR].reshape(-1,SR).mean(1))+1e-6); A=[L(z) for z in(v,m,x)]; S=2 if OPEN else 10
for i in range(0,N//SR-S+1,S): print(f"{i:3}s {A[0][i:i+S].max():4.0f} {A[1][i:i+S].mean():4.0f} {A[2][i:i+S].max():4.0f}",end='  |' if i//S%6<5 else '\n')
