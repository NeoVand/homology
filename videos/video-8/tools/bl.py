# bl.py frame n out : n pictures in a row from the finished 1080p part, and where they differ most
import sys,subprocess,numpy as np,cv2
f=int(sys.argv[1]); n=int(sys.argv[2]); k=next(k for k in range(1,41) if 115012*(k-1)//40<=f<115012*k//40); o=f-115012*(k-1)//40
r=subprocess.run(['ffmpeg','-v','error','-ss',f'{o/60:.5f}','-i',f'v8/cl/mid-{k}.mp4','-frames:v',str(n),'-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout; X=np.frombuffer(r,np.uint8).reshape(-1,1080,1920).astype(np.float32)
for a,b,i in zip(X,X[1:],range(n)):
    d=cv2.blur(abs(a-b),(40,40)); y,x=np.unravel_index(d.argmax(),d.shape); print(f+i,round(float(d.max()),1),(x,y))
