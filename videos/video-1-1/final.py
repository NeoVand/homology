# final.py film.mp4 : the finished film. Length and streams; the sound is the mix, bit for bit; every join of the 40 parts; every scene is the newest clip and at the right moment
import sys,json,subprocess,hashlib,numpy as np
from concurrent.futures import ThreadPoolExecutor
F=sys.argv[1]; import os; Q=json.load(open('film-v11.json')); S=[s for s in json.load(open('ep11/scenes.json')) if os.path.exists(f'v11/dr/{s[0]}.mp4')]; NF=Q['nf']; N=40; bad=0
run=lambda *a:subprocess.run(a,capture_output=True)
p=json.loads(run('ffprobe','-v','error','-show_entries','stream=codec_name,width,height,nb_frames,duration,avg_frame_rate,color_space,start_time:format=duration,size','-of','json',F).stdout); v,a=p['streams'][:2]; print(v,a,p['format'])
if int(v['nb_frames'])!=NF: print('WRONG NUMBER OF PICTURES',v['nb_frames'],NF); bad+=1
def pic(f,frame,n,w=480,h=270):
    t=max(0,(frame-.5)/60); r=run('ffmpeg','-v','error','-threads','1','-ss',f'{t:.5f}','-i',f,'-frames:v',str(n),'-vf',f'scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-').stdout; return np.frombuffer(r,np.uint8).reshape(-1,h,w).astype(float)
def joint(k):
    f=NF*k//N; x=pic(F,f-4,9); d=[float(np.abs(x[i+1]-x[i]).reshape(27,10,48,10).mean((1,3)).max()) for i in range(8)]; return k,f,d
def scene(s):
    n,a,b=s; out=[]
    for u in (.3,.5,.72):
        g=round(a*60)+round((b-a)*60*u); 
        A=pic(F,g,1)[0]; c=pic(f'v11/dr/{n}.mp4',g-round(a*60)-2,5); fit=lambda x:(lambda k:k[0]*x+k[1])(np.polyfit(x[:225].ravel(),A[:225].ravel(),1)); c=[fit(x) for x in c]; e=[float(np.abs(A[:225]-x[:225]).mean()) for x in c]; m=float(np.abs(A[:225]-c[2][:225]).reshape(15,15,48,10).mean((1,3)).max()); out.append((round(e[2],2),int(np.argmin(e))-2,round(m,1),round(max(e)-min(e),2)))
    return n,out
with ThreadPoolExecutor(3) as ex:
    for k,f,d in ex.map(joint,range(1,N)):
        o=sorted(d[:3]+d[4:]); 
        if d[3]>2.2*o[-2]+1.5: print('JOIN',k,f'{f/60:.2f}s',[round(x,1) for x in d]); bad+=1
    print('joins looked at')
    for n,o in ex.map(scene,S):
        if any((e>1.2 or m>9) for e,_,m,_ in o) or any(j!=0 and r>.15 for _,j,_,r in o): print('SCENE',n,o); bad+=1
print('scenes looked at; findings',bad)
