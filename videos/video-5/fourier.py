from PIL import Image
import numpy as np, json
import contourpy
a=np.asarray(Image.open('art/catline1.png').convert('L')).astype(float)
# round every sharp corner a little: a corner never comes out clean, neither of circles nor of a thread
from scipy.ndimage import distance_transform_edt as D, gaussian_filter
m=a>128 if (a>128).mean()<.5 else a<128
if not hasattr(np,'_'): 
    import contourpy as C0; h=max(C0.contour_generator(z=a).lines(128),key=len); h=np.ptp(h[:,1])
r=.0068*h; sd=lambda m: D(~m)-D(m)
def close(m,r): g=sd(m)<r; return sd(~g)>r   # closing: fills the narrow end between the legs, more there than between the ears
ys=np.nonzero((close(m,1)).any(1))[0]; mid=(ys[0]+ys[-1])//2; closed=close(m,r); big=close(m,.0135*h); closed[mid:]=big[mid:]
core=sd(~closed)>r; opened=sd(core)<r       # opening: rounds the tips
a=255*gaussian_filter(np.clip(.5-sd(opened)/3,0,1),1.2)
c=max(contourpy.contour_generator(z=a).lines(128),key=len); z=c[:-1,0]-1j*c[:-1,1]; print(len(c))
# even steps along the outline
d=np.abs(np.diff(z)); L=np.r_[0,np.cumsum(d)]; M=2048; s=np.linspace(0,L[-1],M,endpoint=False); z=np.interp(s,L,z.real)+1j*np.interp(s,L,z.imag)
z-=(z.real.max()+z.real.min())/2+1j*(z.imag.max()+z.imag.min())/2; H=z.imag.max()-z.imag.min(); z/=H
from scipy.ndimage import gaussian_filter1d as g1; q=.0010*M; z=g1(z.real,q,mode='wrap')+1j*g1(z.imag,q,mode='wrap')
# counter-clockwise, start at the tip of the ear
if np.sum(z.real*np.roll(z.imag,-1)-np.roll(z.real,-1)*z.imag)<0: z=z[::-1]
z=np.roll(z,-int(np.argmax(z.imag)))
F=np.fft.fft(z)/M; k=np.fft.fftfreq(M,1/M).astype(int); o=[i for i in np.argsort(-np.abs(F)) if k[i]!=0]
for n in (1,2,3,5,10,20,40,80,120,160):
    G=np.zeros(M,complex); I=[0]+o[:n]; G[I]=F[I]; w=np.fft.ifft(G*M); print(n,round(float(np.abs(w-z).max()),4),[int(k[i]) for i in o[:5]])
N=140; json.dump({'c0':[round(F[0].real,6),round(F[0].imag,6)],'c':[[int(k[i]),round(F[i].real,6),round(F[i].imag,6)] for i in o[:N]]},open('../../film/v1/src/routes/v5/cat.json','w'))
print([round(float(abs(F[i])),4) for i in o[:12]])
