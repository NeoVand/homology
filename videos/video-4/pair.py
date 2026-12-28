# pair.py scene t t … : frames t-2/60, t-1/60, t, t+1/60 of the scene as it is now; the change from frame to frame per block, to see whether a jump of the draft is gone
import sys,json,subprocess,glob
import numpy as np
from PIL import Image
n=sys.argv[1]; S={x[0]:x for x in json.load(open('scenes.json'))}; a,b=S[n][1:]; T=[float(x) for x in sys.argv[2:]]; fr=[[f'{((t+k/60)/(b-a)):.6f}' for k in(-2,-1,0,1)] for t in T]
subprocess.run(['bash','look.sh','pair-'+n,'4',f"{n}@{','.join(x for r in fr for x in r)}"],capture_output=True)
for t,r in zip(T,fr):
    I=[np.asarray(Image.open(f'../look/pair-{n}/{n}-{x}.jpg').convert('L').resize((960,540)),float) for x in r]; B=lambda d:np.abs(d)[:540//20*20,:960].reshape(27,20,48,20).mean((1,3)); D=[B(I[i+1]-I[i]) for i in range(3)]; ex=D[1]-np.maximum(D[0],D[2]); j=np.unravel_index(ex.argmax(),ex.shape); print(t,'excess %.2f at x%d y%d'%(ex.max(),j[1]*40,j[0]*40),'change %.1f (before %.1f, after %.1f)'%tuple(D[i][j] for i in(1,0,2)))
