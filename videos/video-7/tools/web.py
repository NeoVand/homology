# the pattern of all 4950 cuts between 100 candles, drawn exactly, as one picture (grey, 4096²); the places of the candles are written down for the scene
import numpy as np, json, math
from PIL import Image
rng=np.random.default_rng(7); n=100; A=np.arange(n)*3.6+rng.uniform(-.42,.42,n)   # not quite even, so that no three cuts meet in one point
N=4096; H=np.zeros((N+4,N+4),np.float32); P=np.stack([np.cos(np.radians(A)),np.sin(np.radians(A))],1); q=(P*.5+.5)*(N-1); q[:,1]=(N-1)-q[:,1]
for i in range(n):
    for j in range(i+1,n):
        a,b=q[i],q[j]; d=b-a; st=abs(d[0])<abs(d[1]); 
        if st: a,b=a[::-1],b[::-1]; d=b-a
        if a[0]>b[0]: a,b=b,a; d=b-a
        x=np.arange(int(math.ceil(a[0])),int(b[0])+1); y=a[1]+(x-a[0])*d[1]/d[0]; w=math.hypot(*d)/abs(d[0]); y0=np.floor(y).astype(int); f=y-y0
        for k,c in ((-1,.22*(1-f)),(0,.9-.5*f),(1,.4+.5*f),(2,.22*f)):
            yy=np.clip(y0+k,0,N+3); (np.add.at(H,(x,yy),c) if st else np.add.at(H,(yy,x),c))
H=H[:N,:N]; I=1-np.exp(-H*.62); Image.fromarray((I*255).astype(np.uint8)).save('/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v7/cake_web.webp',quality=88); json.dump([round(float(a),3) for a in A],open('/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v7/cake_hundred.json','w')); print(I.mean(),I[N//2-300:N//2+300,N//2-300:N//2+300].mean())
from math import comb; print(1+comb(100,2)+comb(100,4))
