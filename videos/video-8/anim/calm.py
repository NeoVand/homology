# calm.py part n : every picture of the walk is brought half-way towards the middle of its two neighbours, so that small differences between the drawings do not tremble → tw/c00…c63.npy
import sys,cv2,numpy as np
sys.argv,A=['x'],sys.argv[1:]; exec(open('tween.py').read().split("if __name__")[0]); gx,gy=np.meshgrid(np.arange(960,dtype='f4'),np.arange(400,dtype='f4')); i,n=map(int,A)
g=lambda k:np.load(f'tw/f{k%64:02d}.npy' if k%2==0 else f'tw/h{(k%64)//2:02d}.npy').astype('f4')/255
for k in range(64):
    if k*n//64!=i: continue
    a,b,c=g(k-1),g(k),g(k+1); m=between(a,c,(.5,))[0]; r=between(b,m,(.45,))[0]; r[:40]=b[:40]; np.save(f'tw/c{k:02d}.npy',(np.clip(r,0,1)*255+.5).astype('u1'))
