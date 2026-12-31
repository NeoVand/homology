# drsheet.py NAME fps width cols scene… : pictures of the drafts, in the order of time, with the second of the film in the corner -> look/s/NAME.jpg
import sys,subprocess,json,cv2,numpy as np
nm,fps,W,C=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); S={n:(a,b) for n,a,b in json.load(open('ep07/scenes.json'))}; F=[]; H=W*9//16
for n in sys.argv[5:]:
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'v7/dr/{n}-s.mp4','-vf',f'fps={fps}:round=up,scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout,np.uint8).reshape(-1,H,W,3)
    for i,f in enumerate(y): f=f.copy(); t=S[n][0]+i/fps; cv2.putText(f,(n+' ' if i==0 else '')+f'{t:.1f}',(4,H-5),0,.42,(0,0,0),3); cv2.putText(f,(n+' ' if i==0 else '')+f'{t:.1f}',(4,H-5),0,.42,(90,230,255),1); F.append(f)
while len(F)%C: F.append(np.zeros((H,W,3),np.uint8))
import os; os.makedirs('ep07/look/s',exist_ok=True); cv2.imwrite(f'ep07/look/s/{nm}.jpg',np.vstack([np.hstack(F[i:i+C]) for i in range(0,len(F),C)]),[1,88]); print(nm,len(F))
