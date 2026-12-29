# lk.py name from to [step] : the draft, one picture every step seconds of film time, 6 x 6 -> ep05/look/w/lk-name.jpg  (time written on each)
import sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
n,a,b=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); st=float(sys.argv[4]) if len(sys.argv)>4 else 1.5; C=int(sys.argv[5]) if len(sys.argv)>5 else 6; W=2580//C; H=round(W*9/16); L=json.load(open('ep05/scenes.json')); T=list(np.arange(a,b,st))
def one(t):
    s=next(((m,x,y) for m,x,y in reversed(L) if x<=t),L[0]); r=subprocess.run(['ffmpeg','-v','error','-ss',f'{max(0,t-s[1]):.3f}','-i',f'v5/dr/{s[0]}-s.mp4','-frames:v','1','-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    i=Image.frombuffer('RGB',(W,H),r) if len(r)==W*H*3 else Image.new('RGB',(W,H),(90,0,0)); i=i.copy(); ImageDraw.Draw(i).text((6,4),f'{s[0]} {t:.1f}',fill=(150,170,150)); return i
with ThreadPoolExecutor(4) as ex: I=list(ex.map(one,T))
o=Image.new('RGB',(C*W,((len(I)+C-1)//C)*H),(50,64,80))
for k,i in enumerate(I): o.paste(i,(k%C*W,k//C*H))
o.save(f'ep05/look/w/lk-{n}.jpg',quality=90); print(o.size,len(I))
