# seamview.py film out frame… : the pictures just before and just after a seam, and ten times the difference
import sys,subprocess,numpy as np,cv2
F,o,*A=sys.argv[1:]; R=[]
for f in map(int,A):
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{(f-2.5)/60:.5f}','-i',F,'-frames:v','4','-fps_mode','passthrough','-vf','scale=960:540:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; x=np.frombuffer(r,np.uint8).reshape(-1,540,960,3)
    d=[np.abs(x[i+1].astype(int)-x[i]).max(2) for i in range(3)]; print(f,[ (int(q.max()),round(float(q.mean()),3)) for q in d])
    y,xx=np.unravel_index(np.argmax(cv2.blur(d[1].astype('f4'),(20,20))),d[1].shape); y0=min(max(y-90,0),360); x0=min(max(xx-160,0),640); c=lambda im:cv2.resize(im[y0:y0+180,x0:x0+320],None,fx=2,fy=2)
    D=np.clip(d[1]*4,0,255).astype('u1'); R.append(np.hstack([c(x[0]),c(x[1]),c(x[2]),cv2.cvtColor(c(D),cv2.COLOR_GRAY2BGR)]))
cv2.imwrite(f'ep06/look/w/{o}.jpg',np.vstack(R),[1,85])
