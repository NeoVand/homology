# dense.py film out from to [per second] [columns] : a close look at a stretch of the film
import sys,subprocess,numpy as np,cv2
F,o,a,b=sys.argv[1:5]; a,b=float(a),float(b); r=float(sys.argv[5]) if len(sys.argv)>5 else 3; c=int(sys.argv[6]) if len(sys.argv)>6 else 7
p=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-i',F,'-t',str(b-a),'-vf',f'fps={r},scale=384:216:flags=area','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; x=np.frombuffer(p,np.uint8).reshape(-1,216,384,3); R=[]
for i,q in enumerate(x): q=q.copy(); cv2.putText(q,f'{a+i/r:.1f}',(6,18),0,.5,(120,220,255),1); q[-1]=60; q[:,-1]=60; R.append(q)
while len(R)%c: R.append(np.zeros_like(R[0]))
cv2.imwrite(f'look/w/{o}.jpg',np.vstack([np.hstack(R[i:i+c]) for i in range(0,len(R),c)]),[1,86])
