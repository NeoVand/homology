# stopmake.py part n : the last step until it stands: 16 drawings and what lies between; the last picture is the standing llama itself → tw/s00…s30.npy
import re
src=open('walkmake.py').read(); src=src[:src.index("i,n=map(int,A)")].replace("f'true{k//8}.png'","f'stop{k//8}.png'"); exec(src)
i,n=map(int,A); g=lambda k:ref.copy() if k>=15 else one(k)
for k in range(15):
    if k*n//15!=i: continue
    a,b=g(k),g(k+1); m=between(a,b,(.5,))[0]; m[Y0:640]=ref[Y0:640]; np.save(f'tw/s{2*k:02d}.npy',(a[Y0:Y1]*255+.5).astype('u1')); np.save(f'tw/s{2*k+1:02d}.npy',(np.clip(m,0,1)[Y0:Y1]*255+.5).astype('u1'))
    if k==14: np.save('tw/s30.npy',(ref[Y0:Y1]*255+.5).astype('u1'))
