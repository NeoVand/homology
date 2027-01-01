# the head of the llama, sculpted in the pixels of ref_sheet.png: X = away from the middle (px), Y = down, Z = back from the tip of the lip (the side view's own x). 1 px = 0.44 mm
import numpy as np
S=.00044; Y0=1.8222; Z0=577; ZN=.585
def topx(P): return np.stack([np.abs(P[...,0])/S,(Y0-P[...,1])/S,Z0-(P[...,2]-ZN)/S],-1)
def A(*a): return np.array(a,float)
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
def ell(Q,c,r,R=None):
    D=Q-A(*c)
    if R is not None: D=D@R
    r=A(*r); k0=np.linalg.norm(D/r,axis=-1); k1=np.linalg.norm(D/(r*r),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-9)
def cone(Q,a,b,ra,rb,sx=1.,sy=1.):
    a,b=A(*a),A(*b); d=b-a; sc=A(sx,sy,1.); q=(Q-a); h=np.clip((q@d)/(d@d),0,1); D=(q-h[...,None]*d)/sc; return (np.linalg.norm(D,axis=-1)-(ra+(rb-ra)*h))*min(1,sx,sy)
def rot(ax,deg):
    c,s=np.cos(np.radians(deg)),np.sin(np.radians(deg)); M=np.eye(3); i,j=[(1,2),(2,0),(0,1)][ax]; M[i,i]=c; M[i,j]=-s; M[j,i]=s; M[j,j]=c; return M
def ip(x,xs,ys): return np.interp(x,xs,ys)
def st(a,b,u): t=np.clip((u-a)/(b-a),0,1); return t*t*(3-2*t)
EYE=A(132,519,452); ER=46.; GAZE=A(.845,.02,-.535); GAZE/=np.linalg.norm(GAZE)
UH=np.cross(A(0,-1,0),GAZE); UH/=np.linalg.norm(UH); UV=np.cross(GAZE,UH)     # UH: towards the back (+) or the nose (−); UV: up
if UH[2]<0: UH=-UH
if UV[1]>0: UV=-UV
mouthY=lambda z: ip(z,[40,70,110,150,185,215,240,262],[708,708,706,701,693,683,673,666])
from scipy.interpolate import PchipInterpolator as PC
def opening(Q):   # the almond between the lids, > 0 inside; in units of the eyeball
    D=(Q-EYE)/ER; u=D@UH; v=D@UV; g=D@GAZE; v=v+.03*u+.02; w=1.21; a=1-np.abs(u/w)**2.0; up=.56*a*(1-.10*u)-v; lo=v+.64*a; return smin(np.minimum(up,lo),g-.05,.05)
_Y=[62,68,80,100,135,215,320,400,440,480,520]; _f=[PC(_Y,q) for q in([119,120,126,137,153,168,158,141,128,112,98],[480,483,490,500,517,561,607,630,634,630,622],[3,11,22,33,45,59,61,52,41,24,8])]
def ear(Q):
    y=np.clip(Q[...,1],60,520); cx,cz,hw=[f(y) for f in _f]; dx,dz=Q[...,0]-cx,Q[...,2]-cz; tw=ip(y,[70,215,420],[.45,.66,.74]); n0,n1=tw,-np.sqrt(1-tw*tw); a=dx*n0+dz*n1; b=-dx*n1+dz*n0
    hw=hw-1.3*np.maximum(70-Q[...,1],0); o=(np.hypot(a/.90,b)-hw)*.80; i=(np.hypot((a-(.36+.5*st(290,420,y))*hw)/1.05,b/.88)-hw*(.94-.62*st(300,425,y)))*.80; i=smax(i,(Q[...,1]-405)*.8,30)     # hollow, down to the skull
    k=ip(Q[...,1],[70,130],[2.,9.]); e=-i; h=np.clip(.5+.5*(e-o)/k,0,1); m=o*(1-h)+e*h+k*h*(1-h); return smax(np.maximum(m,56-Q[...,1]),(Q[...,1]-505)*.9,12)
def head(Q,ears=True,detail=True):
    X,Y,Z=Q[...,0],Q[...,1],Q[...,2]
    d=ell(Q,(0,509,568),(148,127,178))                                                     # skull
    d=smin(d,ell(Q,(46,476,470),(96,84,118),rot(0,-12)),36)                                 # the flat, broad forehead
    d=smin(d,ell(Q,(106,500,470),(60,50,88),rot(1,-10)),30)                                 # brow above the eye
    d=smin(d,ell(Q,(94,636,508),(92,140,152)),50)                                           # the deep cheek
    d=smin(d,cone(Q,(0,580,440),(0,606,190),128,86,.98,1.),46)                              # the face between them
    d=smin(d,cone(Q,(0,495,385),(0,575,128),62,45,1.12,1.),48)                               # bridge of the nose
    d=smin(d,cone(Q,(58,626,350),(40,630,190),80,47),40)                                     # the side of the upper jaw
    d=smin(d,cone(Q,(0,716,205),(0,698,455),54,113,1.08,1.),40)                               # the lower jaw
    lo=ell(Q,(0,715,166),(82,52,82)); lo=smin(lo,ell(Q,(0,714,134),(60,48,50)),18); d=smin(d,lo,20)     # lower lip and chin, set back
    nose=ell(Q,(0,580,114),(60,42,54)); nose=smin(nose,ell(Q,(0,606,84),(25,43,28),rot(0,10)),18)       # tip of the nose, running down into a V
    nose=smin(nose,ell(Q,(44,578,134),(43,26,74),rot(1,-16)),26)                                        # the soft wing above each nostril
    lips=ell(Q,(0,662,126),(97,52,84)); lips=smin(lips,ell(Q,(43,666,102),(47,44,68),rot(1,-12)),26); lips=smin(lips,ell(Q,(50,628,140),(44,40,66),rot(1,-12)),30); lips=smin(lips,ell(Q,(56,640,180),(44,62,92),rot(1,-10)),34)      # the broad split lip with its two soft pads
    d=smin(d,nose,22); d=smin(d,lips,15)
    # the eye: lids that lie on the ball
    lid=np.linalg.norm(Q-EYE,axis=-1)-(ER*1.16); d=smin(d,lid,18); d=smin(d,ell(Q,EYE+GAZE*15+UV*35+UH*2,(26,11,54),rot(1,-32)),16)     # the heavy upper lid
    if not detail: return smin(d,ear(Q),14) if ears else d
    op=opening(Q); r=np.linalg.norm(Q-EYE,axis=-1); d=smax(d,-np.maximum(-op*ER*.8,ER*.96-r),6.)
    # nostrils: a slit that follows the edge of the wing around the muzzle, widest in front, with its crease down to the V
    fi=np.degrees(np.arctan2(X,np.maximum(172-Z,1e-3)))*1.48; C=A((6,645,2.2,7),(13,628,3,9),(21,612,5.5,20),(30,602,8.5,34),(41,596,8.,32),(53,598,3.4,13),(68,602,1.2,5),(84,604,.3,1.5)); cut=np.full(X.shape,1e3)
    for p,q in zip(C[:-1],C[1:]):
        e=q[:2]-p[:2]; h=np.clip(((fi-p[0])*e[0]+(Y-p[1])*e[1])/(e@e),0,1); cut=np.minimum(cut,np.maximum(np.hypot(fi-p[0]-h*e[0],Y-p[1]-h*e[1])-(p[2]+(q[2]-p[2])*h),-(d+p[3]+(q[3]-p[3])*h)))
    d=smax(d,-np.maximum(cut,Z-215),4.5)
    # the cleft of the upper lip, the line of the mouth
    cl=np.maximum(np.maximum(X-1.4,640-Y),np.maximum(Y-716,Z-90)); d=smax(d,-np.maximum(cl,-(d+17)),8.)
    my=mouthY(Z); mo=np.maximum(np.abs(Y-my)-.2+.02*np.clip(Z-180,0,80),Z-250); d=smax(d,-np.maximum(mo,-(d+5)),9.)
    if ears: d=smin(d,ear(Q),26)
    return d
def field(P): return head(topx(P))*S
