# still.py NAME COLS W t[:cx,cy,w] … : pictures out of the joined film (1080p copy), enlarged where asked → ep07/look/w/NAME.jpg
import sys,subprocess,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
N=89646; n,c,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3])
def one(a):
    t,*r=a.split(':'); f=round(float(t)*60); k=next(k for k in range(1,41) if N*(k-1)//40<=f<N*k//40); q=f-N*(k-1)//40
    b=subprocess.run(['ffmpeg','-v','error','-ss',f'{q/60:.4f}','-i',f'v7/cl/mid-{k}.mp4','-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout; im=Image.fromarray(np.frombuffer(b,np.uint8).reshape(1080,1920,3))
    if r: x,y,w=map(float,r[0].split(',')); h=w*9/16; im=im.crop((int(x-w/2),int(y-h/2),int(x+w/2),int(y+h/2)))
    return im.resize((W,W*9//16),3)
with ThreadPoolExecutor(3) as e: I=list(e.map(one,sys.argv[4:]))
H=W*9//16; S=Image.new('RGB',(c*(W+6),-(-len(I)//c)*(H+6)),(80,80,80)); [S.paste(x,(i%c*(W+6),i//c*(H+6))) for i,x in enumerate(I)]; S.save(f'ep07/look/w/{n}.jpg',quality=92); print(S.size)
