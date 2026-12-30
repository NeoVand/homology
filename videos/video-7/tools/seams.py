# seams.py film.mp4 : the scenes were filmed in pieces of 300 pictures on different machines: does the picture jump from one piece to the next?
import sys,json,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
F=sys.argv[1]; S=json.load(open('ep07/scenes.json')); J=[(n,k,round(a*60)+300*k) for n,a,b in S for k in range(1,-(-(round(b*60)-round(a*60))//300))]
def one(j):
    n,k,f=j; r=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',f'{(f-4.5)/60:.5f}','-i',F,'-frames:v','9','-fps_mode','passthrough','-vf','scale=960:540:flags=area,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    x=np.frombuffer(r,np.uint8).reshape(-1,540,960).astype(float); D=[np.abs(x[i+1]-x[i]).reshape(27,20,48,20).mean((1,3)) for i in range(len(x)-1)]; o=np.max([D[i] for i in (0,1,2,5,6,7)],0); e=D[3]-1.6*o; return n,k,f,round(float(e.max()),2),round(float(D[3].max()),2),round(float(D[3].mean()/(np.mean([d.mean() for i,d in enumerate(D) if i in (2,5)])+.02)),2)
with ThreadPoolExecutor(4) as ex: R=list(ex.map(one,J))
R.sort(key=lambda r:-r[3]); print(len(R),'seams; the largest:'); [print(*r) for r in R[:8]]; print('mean ratio >1.6:',[r for r in R if r[5]>1.6][:8])
