# people.py [name …] : the six hands of the three people, where they are and what they hold. Prints how near every bone comes to the thing it holds.
# Figure: 1 high, x = where it looks, y = up, z = to its right. S = how large one cm of the hand is there
import sys,json,time,numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
from bake import *
def body(k):
    b=open(OUT+f'b_{k}.bin','rb').read(); n,m=np.frombuffer(b,'u4',2); p=np.frombuffer(b,'f4',3*n,8).reshape(-1,3); N=np.frombuffer(b,'i2',3*n,8+12*n).reshape(-1,3)/32767; T=cKDTree(p)
    def d(q): r,i=T.query(q,k=6); v=q[:,None]-p[i]; s=np.einsum('ijk,ijk->ij',v,N[i]).mean(1); return np.where(np.abs(s)>r[:,0],np.sign(s)*r[:,0],s)
    return d
def torus(C,ax,R,r): ax=unit(ax); return lambda q: (lambda v: (lambda a: np.hypot(np.linalg.norm(v-a[:,None]*ax,axis=1)-R,a)-r)(v@ax))(q-C)
def turned(C,prof):
    """a solid of revolution around the upright axis through C"""
    P=np.array(prof,float); P=np.vstack([[0,P[0,1]],P,[0,P[-1,1]]])
    def d(q):
        v=q-C; x=np.hypot(v[:,0],v[:,2]); y=v[:,1]; best=np.full(len(q),9.); ins=np.zeros(len(q),bool)
        for a,b in zip(P[:-1],P[1:]):
            e=b-a; L=e@e
            if L<1e-14: continue
            h=np.clip(((x-a[0])*e[0]+(y-a[1])*e[1])/L,0,1)
            if not (a[0]==0 and b[0]==0): best=np.minimum(best,np.hypot(x-a[0]-h*e[0],y-a[1]-h*e[1]))
            if a[1]!=b[1]: c=((a[1]>y)!=(b[1]>y))&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]); ins^=c
        return np.where(ins,-best,best)
    return d
class Hand:
    def __init__(s,name,H,left,S,sleeve,wrist,T,U,obj=None,cloth=None,off=(0,0,0)):
        s.name,s.H,s.left,s.S,s.obj,s.cloth,s.off=name,H,left,S,obj,cloth,np.array(off,float); s.hold=np.zeros(3); s.turn=0.; s.sl=np.array(sleeve,float); s.P=np.array(wrist,float); s.F=frame(T,U)     # rows: along, back of the hand, side (= T x U)
        q=s.sl; u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; c=CubicSpline(u,q); s.end=c(u[-1]); s.dir=unit(c(u[-1],1)); s.deep=c(u[-1]-.020)
    def toH(s,q): h=(np.atleast_2d(q)-s.P)@s.F.T/s.S; h[:,2]*=-1 if s.left else 1; return h
    def toF(s,h): h=np.atleast_2d(h)*np.array([1,1,-1 if s.left else 1]); return h@s.F*s.S+s.P
    def d(s,f): return lambda h: f(s.toF(h))/s.S
    def arm(s,pose): e=s.toH(s.deep)[0]; pose['len']=np.linalg.norm(e); pose['arm']=unit(e); return pose
    def near(s,pose,f=None,only=None):
        """distance of the inner side of every bone from the thing"""
        g=s.d(f or s.obj); _,J=fingers(s.H,pose); out=[]
        for js in (J if only is None else [J[only]]):
            row=[]
            for a,F,L,w,up in js: t=np.linspace(0,1,15)[:,None]; ax_=a+F[0]*L*t; rr=np.interp(t[:,0],[0,1/3,2/3,1],w); row.append((g(ax_)-rr).min())
            out.append(row)
        return np.array(out)
    def close(s,pose,i,j,also=(),gap=-.03,lo=0,hi=100,f=None):
        """bends joint j of finger i until bone j (or one after it) touches"""
        q=list(pose['f'][i]); best=hi
        for a in np.arange(lo,hi+.1,1.0 if f is None else 3.0):
            q[j]=a
            for jj,k in also: q[jj]=a*k
            pose['f'][i]=tuple(q); m=s.near(pose,f,only=i)[0][j:].min()
            if m<gap: best=a; break
        q[j]=best; pose['f'][i]=tuple(q); return best
    def wrap(s,pose,i,lo=(0,20,8),hi=(80,95,60),gap=-.04):
        """closes a finger around the thing, joint after joint"""
        q=list(pose['f'][i]); q[:3]=lo; pose['f'][i]=tuple(q)
        for j in range(3): s.close(pose,i,j,gap=gap,lo=lo[j],hi=hi[j])
        return pose['f'][i]
    def together(s,pose,gap=-.03,order=((0,1),(2,1),(3,2))):
        """neighbours lie against one another: each finger is turned towards the next until they touch"""
        def pts(js,b): return np.concatenate([a+F[0]*L*np.linspace(0,1,12)[:,None] for a,F,L,w,up in js[b:]]),np.concatenate([np.interp(np.linspace(0,1,12),[0,1/3,2/3,1],w) for a,F,L,w,up in js[b:]])
        for i,n in order:
            best=None
            for x in np.arange(0,26,.5):
                q=list(pose['f'][i]); q[3]=-14+x if i<n else 14-x; pose['f'][i]=tuple(q); _,J=fingers(s.H,pose); A,ra=pts(J[i],1); B,rb=pts(J[n],1); d=(np.linalg.norm(A[:,None]-B[None],axis=2)-ra[:,None]-rb[None]).min()
                if d<=gap: best=q[3]; break
        return pose
    def thumb(s,pose,ax,rng,f=None,gap=-.04,part=(1,2)):
        """the whole thumb turns around ax (from rng[0] to rng[1] degrees) until it touches"""
        t0=[(np.array(a,float),np.array(b,float)) for a,b in pose['t']]
        for a in np.linspace(*rng,int(abs(rng[1]-rng[0]))+1):
            M=rot(ax,np.radians(a)); pose['t']=[(M@x,M@y) for x,y in t0]
            if s.near(pose,f)[4][list(part)].min()<gap: break
        return a
    def build(s,pose,h=.085,tris=11000,soft=.05,occ=None):
        s.arm(pose); t=time.time(); D,ax,pr,J=surface(s.H,pose,h=h,obj=s.d(s.obj) if s.obj else None,soft=soft); o=[f for f in (s.obj,s.cloth) if f]; oc=(lambda q: np.min([s.d(f)(q) for f in o],0)) if o else None
        i=bake(D,ax,pr,J,tris=tris,occ=oc,name=s.name,left=s.left,s=s.S,P=s.P-s.off,R=s.F.T,hold=s.hold-s.off,turn=s.turn,sleeve=(s.toH(s.end)[0],unit((s.toH(s.end+s.dir)-s.toH(s.end))[0]))); print(s.name,i,round(time.time()-t,1),'s')
        if s.obj: print(np.round(s.near(pose),2))
        if s.cloth:     # where the hand dips into the cloth
            v=marching_cubes(D,0.)[0]*h+np.array([a[0] for a in ax]); v=v[v[:,0]>.6]; c=s.d(s.cloth)(v); print('  cloth: nearest %.2f cm, share inside %.3f, at'%(c.min(),(c<0).mean()),np.round(v[c.argmin()],1))
S1=.0054; V=lambda *a: np.array(a,float)
# ── what they hold (figure units; folk.ts takes these numbers) ──
WL=[(.004,.682,-.096),(.030,.637,-.104),(.084,.620,-.094),(.134,.624,-.080)]; WR_=[(-.012,.672,.0935),(-.008,.612,.100),(.008,.556,.101),(.020,.512,.100)]
EL=lambda s:[(-.044,.450,s*.104),(-.026,.396,s*.119),(.030,.374,s*.099),(.078,.383,s*.062)]
RL=[(.040,.510,-.102),(.104,.532,-.096),(.164,.580,-.070),(.205,.614,-.050)]; RR=[(-.016,.448,.107),(.012,.398,.116),(.062,.384,.099),(.098,.391,.082)]
def corner(h,p,i,rb=.5):
    """the place in the bend of finger i where a bar of radius rb lies against its first and its second bone"""
    J=fingers(h.H,p)[1][i]; a,F,L,w,up=J[1]; b0=-J[0][1][0]; b1=F[0]; k=unit(b0+b1); half=np.arccos(np.clip(b0@b1,-1,1))/2; return a+k*(w[0]*1.02+rb)/np.sin(half)
def grip(h,p,R,r,ratio=.5,rounds=2,lift=(0,0,0)):
    """a ring that hangs from the fingers: it goes into their bend, then every finger closes on it: first its first bone comes down onto it, then the second bone closes from the front"""
    rb=r/h.S
    ang=[tuple(q[:2]) for q in p['f']]
    for n in range(rounds):
        h.together(p); Q=h.toF(np.array([corner(h,p,i,rb) for i in range(4)])+np.array(lift)); m=Q.mean(0); H_=(Q-m)*[1,0,1]; e=np.linalg.svd(H_)[2][0]; e*=np.sign(e[2]); s=(Q-m)@e; mid=m+e*(s.max()+s.min())/2; s=(Q-mid)@e; y=np.mean(Q[:,1]+R-np.sqrt(np.maximum(R*R-s*s,0))); top=V(mid[0],y,mid[2]); ax=np.array([e[2],0,-e[0]]); yaw=np.arctan2(ax[2],ax[0]); h.obj=torus(top-V(0,R,0),ax,R,r); h.hold,h.turn=top,float(yaw)
        for i in range(4):
            q=list(p['f'][i]); a0,a1=ang[i]; best=(1e9,)
            for a in np.arange(a0-16,a0+17,2.):
                for b in np.arange(a1-20,a1+21,2.5):
                    p['f'][i]=(a,b,b*ratio,*q[3:]); d=h.near(p,only=i)[0]; c=sum(60*max(0,-x-.04)**2+(2.5 if k<2 else .15)*max(0,x)**2 for k,x in enumerate(d))+.6*((a-a0)/14)**2+.9*((b-a1)/14)**2
                    if c<best[0]: best=(c,a,b)
            p['f'][i]=(best[1],best[2],best[2]*ratio,*q[3:])
    print('ring: top',np.round(top,4).tolist(),'turn',round(float(yaw),4),'in the hand',np.round(h.toH(top)[0],2),np.round(p['f'],1).tolist()); return top,yaw
def lantern():
    """her left hand: the ring lies in the bend of the four fingers, the thumb presses from the near side"""
    h=Hand('walker_l',YOUNG,True,S1,WL,(.1460,.6300,-.0765),(.965,.20,.13),(-.20,.97,.10))
    p=dict(f=[(40,56,26,3,0),(42,56,26,0,0),(44,56,26,-3,0),(46,54,26,-7,0)],t=[((.80,-.50,-.33),(.25,.75,-.6)),((.89,-.42,-.12),(.2,.45,-.87)),((.93,-.28,.02),(.2,.35,-.9))],arch=.05)
    grip(h,p,.0225,.0027,.5)
    print('thumb',h.thumb(p,(0,1,0),(14,-30),gap=-.03),np.round(p['f'],1).tolist()); return h,p
def free():
    """her right hand, hanging: palm towards the thigh and a little back"""
    off=V(-.004,.737,.076); h=Hand('walker_r',YOUNG,False,S1,WR_,(.0235,.4985,.1025),(.06,-.99,.07),(.76,.06,.64),off=off)
    p=dict(f=[(6,18,10,2,0),(9,22,12,0,0),(13,26,13,-2,0),(17,28,15,-5,0)],t=[((.80,-.38,-.46),(.3,.8,-.5)),((.92,-.32,-.20),(.2,.55,-.8)),((.95,-.28,-.05),(.2,.5,-.85))]); h.together(p); return h,p
CUP=V(.130,.3780,0); PROF=[(0,0),(.0192,.0012),(.0282,.0144),(.0318,.036),(.0322,.048)]
def cup(s):
    """both hands around the bowl; the left one lies a little lower and its thumb farther down, so that they are not each other's mirror picture"""
    l=s<0; ob=turned(CUP,PROF); S=.0052; h=Hand('elder_l' if l else 'elder_r',OLD,l,S,EL(s),(.0915,.3985 if l else .4015,s*.0585),(.93,.00 if l else .05,s*-.37),(.36,.10,s*.93),ob,body('elder')); h.hold=CUP
    p=dict(f=[(8,20,10,3,0),(8,20,10,0,0),(10,20,10,-3,0),(12,20,10,-6,0)],t=[((.62,-.60,-.50+.06*l),(-.6,-.2,-.75)),((.46,-.84,-.28+.12*l),(-.85,-.4,-.3)),((.42,-.90,-.10+.16*l),(-.9,-.4,-.15))],arch=.05,web=(.05,.0))
    print('cup in the hand',np.round(h.toH(CUP+V(0,.03,0))[0],2),'thumb turned',h.thumb(p,(0,0,1),(-40,40)))
    lo=[(0,24,12),(2,18,9),(2,17,8),(2,20,10)] if l else [(2,17,8),(2,19,9),(2,18,8),(2,16,8)]
    for n in range(2):
        for i in range(4): h.wrap(p,i,lo=lo[i])
        if not n: h.together(p)
    print(np.round(p['f'],1).tolist()); return h,p
def lamp():
    off=V(-.014,.512,-.100); h=Hand('rower_l',YOUNG,True,S1,RL,(.2160,.6240,-.0455),(.97,.16,.12),(-.17,.98,.05),off=off)
    p=dict(f=[(58,82,36,2,0),(60,86,36,0,0),(61,86,36,-2,0),(60,82,36,-5,0)],t=[((.74,-.60,-.31),(.3,.7,-.6)),((.80,-.60,-.02),(.2,.2,-.96)),((.84,-.50,.18),(.3,.1,-.95))],arch=.05)
    top,_=grip(h,p,.0235,.0027,.42); print('in the arm',np.round(top-off,4).tolist())
    print('thumb',h.thumb(p,(0,1,0),(14,-30),gap=-.03),np.round(p['f'],1).tolist()); return h,p
def rest():
    a,b=body('rower'),body('legs'); h=Hand('rower_r',YOUNG,False,S1,RR,(.1080,.3930,.0775),(.985,-.14,-.10),(.13,.985,.08),cloth=lambda q: np.minimum(a(q),b(q)))
    p=dict(f=[(22,26,14,3,0),(24,28,16,0,0),(26,30,16,-3,0),(28,30,16,-6,0)],t=[((.80,-.40,-.44),(.3,.85,-.4)),((.92,-.30,-.25),(.2,.75,-.6)),((.94,-.30,-.12),(.2,.75,-.6))]); h.together(p)
    for i in range(4): h.close(p,i,1,also=((2,.55),),lo=8,hi=56,gap=-.12,f=h.cloth)
    h.together(p); print(np.round(p['f'],1).tolist()); return h,p
ALL=dict(walker_l=lantern,walker_r=free,elder_l=lambda:cup(-1),elder_r=lambda:cup(1),rower_l=lamp,rower_r=rest)
if __name__=='__main__':
    q=[a for a in sys.argv[1:] if a in ALL]; d='draft' in sys.argv
    for k in q or ALL: h,p=ALL[k](); h.build(p,h=.13 if d else .085,tris=12000)
