# finalsnd.py film.mp4 : is the sound the mix, and is it in step with it?
import sys,subprocess,numpy as np
r=lambda f,s,d:np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(s),'-t',str(d),'-i',f,'-map','0:a','-ac','1','-ar','48000','-f','f32le','-'],capture_output=True).stdout,'f4')
for s in (5,120,300,480,600,800,1000,1150,1265):
    a,b=r(sys.argv[1],s,8),r('v6/film.wav',s,8); n=min(len(a),len(b)); a,b=a[:n],b[:n]; X=np.fft.irfft(np.fft.rfft(a)*np.conj(np.fft.rfft(b))); k=int(np.argmax(X)); k=k-n if k>n//2 else k; print(s,'shift',round(k/48,2),'ms; same to',round(float(np.corrcoef(np.roll(a,-k),b)[0,1]),4))
