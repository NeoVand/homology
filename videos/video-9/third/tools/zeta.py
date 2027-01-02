# zeta.py : the landscape of the zeta function over the strip: |zeta| and its angle on a grid -> static/v9c/zeta.bin (float32: height, cos, sin), zeta.json (the zeros)
import numpy as np,json,mpmath as mp,os
S0='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v9c'; os.makedirs(S0,exist_ok=True)
# Euler-Maclaurin, vectorised: good to ~1e-9 for |t|<130 and sigma>-3 with N=160
from scipy.special import bernoulli
def zeta(s,N=170,K=14):
    n=np.arange(1,N)[:,None]; out=np.zeros(s.shape,complex); f=s.ravel(); r=np.zeros(f.shape,complex)
    for i in range(0,len(f),4000):
        q=f[i:i+4000][None]; r[i:i+4000]=np.exp(-q*np.log(n)).sum(0)
    r+=N**(1-f)/(f-1)+.5*N**(-f); B=bernoulli(2*K); t=f*N**(-f-1.); fac=2.
    for k in range(1,K+1):
        r+=B[2*k]/fac*t; t=t*(f+2*k-1)*(f+2*k)/N**2; fac*=(2*k+1)*(2*k+2)
    return r.reshape(s.shape)
sg=np.linspace(-1.5,2.5,161); tt=np.linspace(6,126,2401); S=sg[None,:]+1j*tt[:,None]; Z=zeta(S)
for a,b in((.5,14.1),(2,30),(-1.2,77.7),(.3,120.)): print(a,b,abs(zeta(np.array([a+1j*b]))[0]-complex(mp.zeta(mp.mpc(a,b)))))
H=np.abs(Z); ph=Z/np.maximum(H,1e-12); A=np.stack([H,ph.real,ph.imag],-1).astype('f4'); A.tofile(S0+'/zeta.bin')
z=[float(mp.zetazero(k).imag) for k in range(1,45)]; json.dump(dict(s=[-1.5,2.5,161],t=[6,126,2401],zeros=z),open(S0+'/zeta.json','w')); print(z[:6],z[-1],H.max(),np.percentile(H,[50,90,99]),A.nbytes>>20,'MB')
