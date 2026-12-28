# joins.py film.mp4 name from to : every change of scene in the finished film, 6 pictures around it
import sys,json,subprocess,cv2,numpy as np
from concurrent.futures import ThreadPoolExecutor
F=sys.argv[1]; S=json.load(open('ep04/scenes.json')); A,B=int(sys.argv[3]),int(sys.argv[4])
def row(i):
    t=S[i][1]; o=[]
    for d in (-.8,-.35,-.05,.25,.6,1.1):
        r=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{t+d:.3f}','-i',F,'-frames:v','1','-vf','scale=426:240','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; o.append(np.frombuffer(r,np.uint8).reshape(240,426,3).copy())
    cv2.putText(o[0],f'{S[i-1][0]} > {S[i][0]}  {t:.1f}',(8,232),0,.5,(130,220,255),1,cv2.LINE_AA); return np.hstack(o)
with ThreadPoolExecutor(3) as ex: cv2.imwrite(f'look/w/{sys.argv[2]}.jpg',np.vstack(list(ex.map(row,range(A,min(B,len(S)))))),[1,88])
