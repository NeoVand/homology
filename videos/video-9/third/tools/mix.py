# ep09/mix5.py [effects dB] : video 5, voices, music levelled scene by scene, effects far below -> open.wav / film.wav, with each layer measured
import numpy as np,json,subprocess,re,sys
from scipy.signal import butter,sosfiltfilt,sosfilt
from scipy.ndimage import uniform_filter1d
OPEN=False; SR=48000; END=round(json.load(open("ep9c/sc.json"))[-1][2],2); N=int(END*SR); db=lambda x:10**(x/20)
def rd(f,st=0): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,*(['-af',f'rubberband=tempo={1/st:.6f}:transients=smooth'] if st else []),'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2).copy()
def ff(y,f): return subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f,'-f','null','-'],input=y.astype('f4').tobytes(),capture_output=True).stderr.decode()
lufs=lambda y:float(re.findall(r'I:\s+(-?[\d.]+) LUFS',ff(y,'ebur128'))[-1])
sm=lambda x:(lambda x:x*x*x*(x*(6*x-15)+10))(np.clip(x,0,1))
v=rd('v9c/talk.wav')[:N]; v=np.concatenate([v,np.zeros((N-len(v),2),'f4')]); T=json.load(open('v9c/talk.json'))['turns']; stop=max(q['b'] for q in T if q['b']<END+.01); v[int((stop+.6)*SR):]=0; v*=db(-16-lufs(v)); t=np.arange(N,dtype='f4')/SR
# music: each part brought to one steady level (slow, so that it still breathes), then joined in the pauses between sections
import os; os.chdir("v9c"); exec(open('music.py').read().split("IN='music")[0].replace("p,seed","_p,_s")); STARTS=[round(START[k],2) for k in START]; MEND=dict(END); END=round(json.load(open('../ep9c/sc.json'))[-1][2],2); os.chdir('..'); TAKES=os.environ.get('TAKES',' '.join(k+'1' for k in 'ABCDEFGHIJKLMNO')).split(); m=np.zeros((N,2),'f4')
def lv(y): return 20*np.log10(np.sqrt((y[:len(y)//SR*SR].reshape(-1,SR,2)**2).mean((1,2)))+1e-6)
for i,(n,o) in enumerate(zip(TAKES,STARTS)):          # every part sounds until the next one has begun: a hair slower where it would end too early (never more than 3 %)
    y=rd(f'v9c/music/{n}.mp3'); L=lv(y); a0=max(0,int(np.argmax(L>-40))-.3) if L[0]<-45 else 0; e=max(j for j in range(len(L)) if L[j]>-40)+1; nxt=STARTS[i+1] if i+1<len(STARTS) else None
    st=1.0 if nxt is None else float(np.clip((nxt+1.8-o)/(e-a0),1,1.03)); y=rd(f'v9c/music/{n}.mp3',st=st) if st>1.001 else y; y=y[int(a0*st*SR):]; a=int(o*SR); y=y[:max(0,N-a)]
    p=uniform_filter1d((y.astype('f4')**2).mean(1),int(9*SR),mode='nearest'); r=np.sqrt(uniform_filter1d(p,int(3*SR),mode='nearest'))+1e-6; g=(db(-31)/np.maximum(r,db(-46)))**.8; y=y*g[:,None]; tt=o+np.arange(len(y))/SR
    f1=(nxt+.4,nxt+3.6) if nxt else (END-3.2,END-.2); y*=(sm((tt-o)/(.5 if i==0 else 1.2))*(1-sm((tt-f1[0])/(f1[1]-f1[0]))))[:,None]; m[a:a+len(y)]+=y.astype('f4'); print(n,'from',o,'skip',round(a0,1),'slower',round(st,3),end=' | ')
print()
# a little more music where nobody speaks, a little less as soon as somebody does
K=[(0,3),(2.2,1.5)]
for p,q in zip(T,T[1:]):
    d=q['a']-p['b']
    if d>2.4: K+=[(p['b']-.2,0),(p['b']+.9,1.6 if d<4.5 else 2.2),(q['a']-.8,1.6 if d<4.5 else 2.2),(q['a']+.5,0)]
K+=[(stop-.2,0),(stop+1.0,2.2),(END,3)]; K.sort()
m*=db(np.interp(t,[a for a,_ in K],[b for _,b in K])).astype('f4')[:,None]; m*=db(-28.5-lufs(m))
sos=butter(2,[900,3600],'band',fs=SR,output='sos'); m-=(.3*sosfiltfilt(sos,m,axis=0)).astype('f4')          # a little room for speech
H=480; q=np.abs(v).mean(1)[:N//H*H].reshape(-1,H).mean(1)>.006; a=0; w=np.zeros(len(q))
for i,x in enumerate(q): a+=(x-a)*(.03 if x>a else .006); w[i]=a
w=np.interp(np.arange(N),np.arange(len(w))*H,w).astype('f4'); m*=db(-3.0*w)[:,None]; x=np.load('v9c/fx.npy')*db(float(sys.argv[1]) if len(sys.argv)>1 else 3)*db(-1.0*w)[:,None]
y=v+m+x; y*=db(-15.5-lufs(y)); pk=np.abs(y).max(); print('peak %.1f dBFS'%(20*np.log10(pk)))
if pk>.84: g=np.minimum(1,.84/uniform_filter1d(np.maximum.reduceat(np.abs(y).max(1),np.arange(0,N,H)),1)); g=np.minimum(g,np.minimum(np.roll(g,1),np.roll(g,-1))); g=uniform_filter1d(g,5); y*=np.interp(np.arange(N),np.arange(len(g))*H+H/2,g).astype('f4')[:,None]; y=np.clip(y,-.88,.88)
name='v9c/film'
for n,z in((name,y),(name+'-voice',v),(name+'-music',m),(name+'-fx',x)): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s24le' if n==name else 'pcm_s16le',n+'.wav'],input=z.astype('f4').tobytes())
print('mix',lufs(y),'voice',lufs(v),'music',lufs(m),'effects',lufs(x)); L=lambda z:20*np.log10(np.sqrt((z**2).mean(1)[:N//SR*SR].reshape(-1,SR).mean(1))+1e-6); A=[L(z) for z in(v,m,x)]; S=2 if OPEN else 10
for i in range(0,N//SR-S+1,S): print(f"{i:3}s {A[0][i:i+S].max():4.0f} {A[1][i:i+S].mean():4.0f} {A[2][i:i+S].max():4.0f}",end='  |' if i//S%6<5 else '\n')
