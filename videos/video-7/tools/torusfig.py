# torusfig.py : a torus as a line drawing (hidden lines left out exactly), with the two loops a and b → torusfig.svg
import numpy as np
R,r,el=1.0,.42,np.radians(38); W=1000
def P(u,v): return np.stack([(R+r*np.cos(v))*np.cos(u),(R+r*np.cos(v))*np.sin(u),r*np.sin(v)],-1)
def N(u,v): return np.stack([np.cos(v)*np.cos(u),np.cos(v)*np.sin(u),np.sin(v)],-1)
f=np.array([0,-np.cos(el),np.sin(el)]); X=np.array([1,0,0]); Y=np.array([0,np.sin(el),np.cos(el)])   # toward the eye, right, up
S=W/3.05; sx=lambda p:W/2+S*(p@X); sy=lambda p:W*.36-S*(p@Y)
u,v=np.meshgrid(np.linspace(0,2*np.pi,3000),np.linspace(0,2*np.pi,1400)); q=P(u,v); D=np.full((1000,1000),-9.); ix=sx(q).astype(int).ravel(); iy=sy(q).astype(int).ravel(); np.maximum.at(D,(np.clip(iy,0,999),ix),(q@f).ravel())
def line(u,v,w,o=''):
    p=P(u,v); vis=(N(u,v)@f>-.02)&((p@f)>D[np.clip(sy(p).astype(int),0,999),sx(p).astype(int)]-.05); s=''; on=False
    for x,y,k in zip(sx(p),sy(p),vis): s+=(f"{'L' if on else 'M'}{x:.1f} {y:.1f}" if k else ''); on=k
    return f"<path d='{s}' fill='none' stroke='#111' stroke-width='{w}' stroke-linecap='round' stroke-linejoin='round' {o}/>"
t=np.linspace(0,2*np.pi,900); o=[line(np.full_like(t,a),t,1.5) for a in np.linspace(0,2*np.pi,49)[:-1]]+[line(t,np.full_like(t,a),1.5) for a in np.linspace(0,2*np.pi,17)[:-1]]
# outline: where the normal is square to the eye, and seen
g=np.abs(N(u,v)@f)<.012; p=P(u[g],v[g]); ok=(p@f)>D[sy(p).astype(int),sx(p).astype(int)]-.06
e=[f"<circle cx='{x:.1f}' cy='{y:.1f}' r='2.6' fill='#111'/>" for x,y in {(round(a,0),round(b,0)) for a,b in zip(sx(p[ok]),sy(p[ok]))}]
o+=e+[line(t,np.full_like(t,1.15),8),line(np.full_like(t,np.radians(-52)),t,8)]
open('torusfig.svg','w').write(f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 10 1000 700' width='500' height='350'>{''.join(o)}</svg>")
