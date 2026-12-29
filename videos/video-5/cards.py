# gives the two tall pictures on the closing board more room: the figure is made smaller, on the same night, without a visible edge
from PIL import Image, ImageFilter
import numpy as np
D='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v5/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for n,f in (('c_rat',.86),('c_shadow',.90)):
    a=Image.open(f'art/cards/{n}.jpg').convert('RGB'); W,H=a.size; w,h=round(W*f),round(H*f); A0=np.asarray(a).astype(float)
    yy,xx=np.mgrid[0:H,0:W]; u=(xx/W-.5)*2; v=(yy/H-.5)*2; F=lambda u,v:np.stack([np.ones_like(u),u*u,v*v,u**4,v**4,u*u*v*v],-1)
    M=(np.abs(u)>.72)&(A0.sum(-1)<110); co=np.linalg.lstsq(F(u[M],v[M]),A0[M],rcond=None)[0]; bg=F(u,v)@co
    d=A0-bg; k=np.asarray(Image.fromarray(np.clip(np.abs(d).max(-1)*4,0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(5))).astype(float)/4; d*=ss(3.5,11,k)[...,None]
    x,y=(W-w)//2,(H-h)//2; S=np.zeros((H,W,3)); S[y:y+h,x:x+w]=np.asarray(Image.fromarray(np.clip(d+40,0,255).astype('uint8')).resize((w,h),Image.LANCZOS)).astype(float)-40; hi=np.asarray(Image.fromarray(np.clip(d,0,255).astype('uint8')).resize((w,h),Image.LANCZOS)).astype(float); S[y:y+h,x:x+w]=np.where(hi>200,hi,S[y:y+h,x:x+w])
    m=(ss(0,60,np.minimum(xx-x,x+w-1-xx))*ss(0,16,np.minimum(yy-y,y+h-1-yy)))[...,None]; o=bg+S*m
    Image.fromarray(np.clip(o+np.random.default_rng(1).uniform(-.5,.5,o.shape),0,255).astype('uint8')).save(D+n+'.jpg',quality=95,subsampling=0)
