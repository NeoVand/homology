# spots.py DIR OUT [k] : the k most detailed places (640 x 400 dots) of every picture in DIR, dot for dot, sixteen to a sheet -> OUT-1.jpg …; a piece that has been on a sheet is remembered in DIR/seen.txt
import cv2,numpy as np,glob,os,sys
D,O=sys.argv[1:3]; K=int(sys.argv[3]) if len(sys.argv)>3 else 2; S=D+'/seen.txt'; seen=set(open(S).read().split()) if os.path.exists(S) else set(); W,H=640,400; C=[]; order=[]
for f in sorted(glob.glob(D+'/*.jpg'),key=os.path.getmtime):
    b=os.path.basename(f)[:-4]
    if b in seen: continue
    a=cv2.imread(f); g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY).astype(np.float32); e=np.abs(g-cv2.GaussianBlur(g,(0,0),6)); e=np.minimum(e,40); m=cv2.blur(e,(W,H),borderType=cv2.BORDER_CONSTANT)
    for _ in range(K):
        q=m[H//2:-H//2,W//2:-W//2]; i=int(q.argmax()); y,x=divmod(i,q.shape[1]); c=a[y:y+H,x:x+W].copy(); cv2.putText(c,f'{b}:{(x+W//2)//2},{(y+H//2)//2}',(8,H-10),0,.6,(0,0,0),4); cv2.putText(c,f'{b}:{(x+W//2)//2},{(y+H//2)//2}',(8,H-10),0,.6,(255,230,120),1); C.append(c); m[max(0,y-H//3):y+H+H//3,max(0,x-W//3):x+W+W//3]=-1
    seen.add(b)
n=0
for i in range(0,len(C),16):
    R=C[i:i+16]; R+=[np.zeros((H,W,3),np.uint8)]*(-len(R)%4); n+=1; cv2.imwrite(f'{O}-{n}.jpg',np.vstack([np.hstack(R[j:j+4]) for j in range(0,len(R),4)]),[1,92])
open(S,'w').write('\n'.join(sorted(seen))); print(len(C),'places',n,'sheets')
