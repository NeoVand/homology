# every spot the jump check flagged, before / after / difference, on one sheet
import re,glob,subprocess,sys,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
F=sys.argv[1]; out=sys.argv[2]; L=[]
for f in sorted(glob.glob('v4/pop/*.txt')):
    for m in re.finditer(r'([\d.]+)s\s+excess\s+([\d.]+)\s+block x(\d+) y(\d+)',open(f).read()): L.append((float(m[1]),float(m[2]),int(m[3]),int(m[4])))
L.sort(); print(len(L))
def one(q):
    t,e,x,y=q; k=round(t*60); X=max(0,min(1920-300,x-90)); Y=max(0,min(1080-200,y-40))
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{max(0,(k-1.5)/60):.4f}','-i',F,'-frames:v','3','-vf',f'crop=300:200:{X}:{Y}','-f','rawvideo','-pix_fmt','bgr24','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,200,300,3).astype(int); d=[np.abs(a[i+1]-a[i]).sum() for i in range(len(a)-1)]; i=int(np.argmax(d))
    im=np.hstack([a[i],a[i+1],np.clip(3*np.abs(a[i+1]-a[i]),0,255)]).astype(np.uint8).copy(); cv2.putText(im,f'{t:.2f}',(4,192),0,.5,(120,220,255),1); return im
with ThreadPoolExecutor(4) as p: P=list(p.map(one,L))
C=5; 
while len(P)%C: P.append(np.zeros_like(P[0]))
S=np.vstack([np.hstack(P[i:i+C]) for i in range(0,len(P),C)]); S=cv2.resize(S,None,fx=.56,fy=.56,interpolation=cv2.INTER_AREA); h=S.shape[0]//2
cv2.imwrite(out+'-1.png',S[:h]); cv2.imwrite(out+'-2.png',S[h:]); print(S.shape)
