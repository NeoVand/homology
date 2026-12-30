# voice + one unbroken piece of the film's music + the effects that belong to the pictures -> s1/mix.wav, about -14 LUFS
import json,subprocess,numpy as np,sys
SR=48000; rd=lambda f,ss=0,t=None:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss),*(['-t',str(t)] if t else []),'-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float).reshape(-1,2)
P=json.load(open('s1/plan.json')); E=P['end']; N=round(E*SR); v=rd('s1/voice.wav'); v=v[:N]; v=np.r_[v,np.zeros((N-len(v),2))]
M0=float(sys.argv[1]) if len(sys.argv)>1 else 338.3; m=rd('stems/video-5/music.m4a',M0,E)[:N]; f=int(.35*SR); m[:f]*=np.linspace(0,1,f)[:,None]**.7; g=int(1.6*SR); m[-g:]*=(np.cos(np.linspace(0,np.pi,g))[:,None]+1)/2
x=np.zeros((N,2))
for q in P['plan'][1:]:           # each effect goes with its words; it fades where the film was cut
    a,b=q['film']; pre=.05; z=rd('stems/video-5/fx.m4a',a-pre,b-a+pre+.9); i=int((q['at']-pre)*SR); h=int(.06*SR); z[:h]*=np.linspace(0,1,h)[:,None]; h=int(.8*SR); z[-h:]*=np.linspace(1,0,h)[:,None]; z=z[:max(0,N-i)]; x[i:i+len(z)]+=z
y=v+m*10**(1.0/20)+x; y.astype('f4').tofile('s1/m.raw'); base=['-f','f32le','-ar',str(SR),'-ac','2','-i','s1/m.raw']
L=lambda af:subprocess.run(['ffmpeg','-hide_banner',*base,'-af',af,'-f','null','-'],capture_output=True,text=True).stderr
import re; I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',L('ebur128'))[-1]); gain=-14-I; lim=lambda g:f'volume={g}dB,aresample=192000,alimiter=limit=0.84:attack=3:release=60:level=false,aresample=48000'
for _ in range(3): J=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',L(lim(gain)+',ebur128'))[-1]); gain+=-14-J
subprocess.run(['ffmpeg','-v','error','-y',*base,'-af',lim(gain),'-c:a','pcm_s24le','s1/mix.wav']); s=L(lim(gain)+',ebur128=peak=true'); print('was',I,'now',re.findall(r'I:\s+(-?[\d.]+) LUFS',s)[-1],'peak',re.findall(r'Peak:\s+(-?[\d.]+)',s)[-1],'length',len(y)/SR,'music from',M0)
