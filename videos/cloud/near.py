# near.py film out t:dt …  : six pictures in a row for every given time
import subprocess,sys,numpy as np,cv2
R=[]
for q in sys.argv[3:]:
    t,d=map(float,q.split(':')); im=[]
    for i in range(6):
        u=t+(i-2)*d; r=subprocess.run(['ffmpeg','-v','error','-ss',f'{u:.4f}','-i',sys.argv[1],'-frames:v','1','-vf','scale=400:225:flags=area,format=bgr24','-f','rawvideo','-'],capture_output=True).stdout; f=np.frombuffer(r,np.uint8).reshape(225,400,3); f=np.clip(f.astype(np.float32)*1.5,0,255).astype(np.uint8).copy(); cv2.putText(f,f'{u:.2f}',(5,14),0,.42,(0,220,255),1); f[:,-1]=90; f[-1]=90; im.append(f)
    R.append(np.hstack(im))
cv2.imwrite(sys.argv[2],np.vstack(R))
