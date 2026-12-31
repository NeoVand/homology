# how much changes from picture to picture around each glide, in the joined film
import json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
N=89646; S={s[0]:s for s in json.load(open('ep07/scenes.json'))}; G=json.load(open('film-v7.json'))['glide']
def one(p):
    f=round(S[p[1]][1]*60); k=next(k for k in range(1,41) if N*(k-1)//40<=f<N*k//40); q=max(0,f-N*(k-1)//40-8); b=subprocess.run(['ffmpeg','-v','error','-threads','2','-ss',f'{q/60:.4f}','-i',f'v7/cl/mid-{k}.mp4','-frames:v','18','-vf','scale=480:270:flags=area','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout; y=np.frombuffer(b,np.uint8).reshape(-1,270,480).astype('f4'); return p,y.mean((1,2)).round(1)[[0,8,-1]],np.abs(np.diff(y,axis=0)).mean((1,2)).round(1)
with ThreadPoolExecutor(3) as e:
    for p,l,d in e.map(one,G): print(f'{p[0]:>9}>{p[1]:<9} level',*l,'steps',' '.join(map(str,d)))
