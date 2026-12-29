# closer.py film out time:x:y … : five pictures in a row around a moment, cut out around x,y
import sys,subprocess,numpy as np,cv2
F,o,*A=sys.argv[1:]; R=[]
for a in A:
    t,x,y=a.split(':'); f=round(float(t)*60); cx,cy=min(max(int(x),260),1660),min(max(int(y),140),940)
    r=subprocess.run(['ffmpeg','-v','error','-ss',f'{(f-2.5)/60:.5f}','-i',F,'-frames:v','5','-vf',f'crop=520:280:{cx-260}:{cy-140}','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; q=np.frombuffer(r,np.uint8).reshape(-1,280,520,3); h=np.hstack(list(q)).copy(); cv2.putText(h,t,(8,24),0,.7,(120,220,255),2); R.append(h)
cv2.imwrite(f'ep05/look/w/{o}.jpg',np.vstack(R),[1,88])
