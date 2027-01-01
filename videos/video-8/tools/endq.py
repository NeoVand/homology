# endq.py take … : how long a take really sounds: where it gets loud enough, where it gets too quiet
import sys,subprocess,numpy as np
for f in sys.argv[1:]:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'v8/music/{f}.mp3','-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout,'f4'); L=20*np.log10(np.sqrt((y[:len(y)//4000*4000].reshape(-1,4000)**2).mean(1))+1e-6); m=np.median(L); q=[i/2 for i in range(len(L)) if L[i]<m-16]
    print(f,'length',len(L)/2,'median',round(m,1),'quiet at',[x for x in q if x<8][-1:],'…',[x for x in q if 8<=x<len(L)/2-12][:14],'end quiet from',next((i/2 for i in range(len(L)-1,0,-1) if L[i]>m-10),0))
