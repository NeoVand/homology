# ink.py TEXTURE WIDTH [y0 y1 [x0 x1]] : where the ink of a page really is: every line of text (x0,y0,x1,y1 in px of the page), and with a range its glyphs. For highlights that fit
import sys; from PIL import Image; import numpy as np
D='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v7/'; n=sys.argv[1]; W=float(sys.argv[2]); im=Image.open(D+n+'.webp').convert('L'); k=im.size[0]/W; a=np.array(im).astype(float); H=a.shape[0]/k; q=[float(x) for x in sys.argv[3:]]
if n.startswith('p_'): import cv2; a=255-np.clip(cv2.GaussianBlur(a,(0,0),25*k)-a,0,60)*4.2
b=a<150; y0,y1=(q+[0,H])[:2] if q else (0,H); x0,x1=q[2:4] if len(q)>3 else (0,W); B=b[int(y0*k):int(y1*k),int(x0*k):int(x1*k)]
runs=lambda v,g:[(s,t) for s,t in (lambda L:L)(__import__('functools').reduce(lambda o,p:(o[:-1]+[(o[-1][0],p[1])]) if o and p[0]-o[-1][1]<=g else o+[p],[(int(s),int(t)) for s,t in zip(*[np.flatnonzero(np.diff(np.r_[0,v,0]))[i::2] for i in(0,1)])],[]))]
if len(q)<2:
    for s,t in runs(B.sum(1)>2,1.5*k):
        if t-s<5*k: continue
        c=np.flatnonzero(B[s:t].sum(0)>0); print([round(c.min()/k),round(s/k),round(c.max()/k),round(t/k)])
else: print([(round(x0+s/k),round(y0+np.flatnonzero(B[:,s:t].any(1)).min()/k),round(x0+t/k),round(y0+np.flatnonzero(B[:,s:t].any(1)).max()/k)) for s,t in runs(B.any(0),(q[4] if len(q)>4 else 2)*k) if t-s>2*k])
