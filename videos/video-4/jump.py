# jump.py out clip:t:x:y … : the picture before, after, and the difference (x4) around a spot
import sys,subprocess,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
def one(a):
    n,t,x,y=a.split(':'); k=round(float(t)*60); X=max(0,min(1920-480,int(x)-180)); Y=max(0,min(1080-300,int(y)-90))
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{max(0,(k-1.5)/60):.4f}','-i',f'v4/dr/{n}.mp4','-frames:v','2','-vf',f'crop=480:300:{X}:{Y}','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
    q=np.frombuffer(r,np.uint8).reshape(-1,300,480,3).astype(int); im=np.hstack([q[0],q[1],np.clip(4*np.abs(q[1]-q[0]),0,255)]).astype(np.uint8).copy(); cv2.putText(im,f'{n} {t}',(6,290),0,.6,(120,220,255),1); return im
with ThreadPoolExecutor(4) as p: I=list(p.map(one,sys.argv[2:]))
if len(I)%2: I.append(I[0]*0)
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(I[i:i+2]) for i in range(0,len(I),2)]))
