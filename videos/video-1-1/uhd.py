# uhd.py film out time:x:y … : pieces of the 4K picture at full size (x,y in 1920x1080)
import sys,subprocess,numpy as np,cv2
F,o,*A=sys.argv[1:]; R=[]
for a in A:
    t,x,y=a.split(':'); cx=min(max(int(x)*2,430),3410); cy=min(max(int(y)*2,300),1860)
    r=subprocess.run(['ffmpeg','-v','error','-ss',t,'-i',F,'-frames:v','1','-vf',f'crop=860:600:{cx-430}:{cy-300}','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout; q=np.frombuffer(r,np.uint8).reshape(600,860,3).copy(); cv2.putText(q,t,(10,28),0,.8,(120,220,255),2); R.append(q)
while len(R)%3: R.append(np.zeros_like(R[0]))
cv2.imwrite(f'ep11/look/w/{o}.jpg',np.vstack([np.hstack(R[i:i+3]) for i in range(0,len(R),3)]),[1,90])
