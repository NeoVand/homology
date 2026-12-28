# zoom.py name time:x:y[:w] … : cuts w pixels around a place out of the finished clips, side by side → look/w/name.jpg
import json,subprocess,sys,numpy as np
SC=json.load(open('ep04/scenes.json')); P=[]
for i,a in enumerate(sys.argv[2:]):
    q=a.split(':'); t,x,y=map(float,q[:3]); w=int(q[3]) if len(q)>3 else 320; h=w*9//16; n,s=[(n,s) for n,s,e in SC if s<=t<e][-1]; f=f'look/w/zz{i}.png'; x=int(min(max(x-w/2,0),1920-w)); y=int(min(max(y-h/2,0),1080-h))
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t-s),'-i',f'v4/dr/{n}.mp4','-frames:v','1','-vf',f'crop={w}:{h}:{x}:{y},scale=800:450:flags=neighbor',f],check=True); P.append(f)
k=len(P); c=min(3,k); subprocess.run(['ffmpeg','-v','error','-y',*sum([['-i',p] for p in P],[]),'-filter_complex',''.join(f'[{i}]' for i in range(k))+f"xstack=inputs={k}:layout={'|'.join(f'{(i%c)*800}_{(i//c)*450}' for i in range(k))}:fill=black",f'look/w/{sys.argv[1]}.jpg'],check=True)
