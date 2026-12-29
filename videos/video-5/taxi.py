# taxi.py : the taxi of the film as a solid, computed from the blueprint art/taxiside1.png. One unit long, forward = +x, up = y, right = +z, wheels on y = 0.
# Every part is a distance field; its surface is taken out as a mesh, thinned, laid back exactly on the field, and gets its normals from the field. → film/v1/static/v5/taxi.bin + taxi.json
import numpy as np, json, sys
from skimage.measure import marching_cubes
import fast_simplification as fs
from scipy.interpolate import PchipInterpolator as PC
OUT='/tmp/claude-0/s/522685247607/scratchpad/film/v1/static/v5/'
F=np.float32
def smax(a,b,k): h=np.clip(.5+.5*(a-b)/k,0,1); return b+(a-b)*h+k*h*(1-h)
def smin(a,b,k): return -smax(-a,-b,k)
def ell(x,y,z,c,r): p=np.sqrt(((x-c[0])/r[0])**2+((y-c[1])/r[1])**2+((z-c[2])/r[2])**2); return (p-1)*min(r)
def box(x,y,z,c,h,r):
    q=[np.abs(v-w)-(e-r) for v,w,e in zip((x,y,z),c,h)]; return np.sqrt(sum(np.maximum(v,0)**2 for v in q))+np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)-r
def cap(x,y,z,a,b,r):
    d=[q-p for p,q in zip(a,b)]; L=sum(v*v for v in d); t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/L,0,1); return np.sqrt((x-a[0]-t*d[0])**2+(y-a[1]-t*d[1])**2+(z-a[2]-t*d[2])**2)-r
def poly(x,y,P):
    d=np.full(np.broadcast(x,y).shape,1e9,F); s=np.ones_like(d); n=len(P)
    for i in range(n):
        a=P[i]; b=P[i-1]; ex,ey=b[0]-a[0],b[1]-a[1]; wx,wy=x-a[0],y-a[1]; t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1); d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        c1=y>=a[1]; c2=y<b[1]; c3=ex*wy>ey*wx; s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)
WX=(-.260,.330); WY=.069; AR=.0805
top=PC([-.60,-.50,-.478,-.45,-.40,-.34,-.28,.20,.28,.36,.43,.465,.485,.60],[.180,.188,.1985,.2065,.2135,.2185,.2215,.2195,.2170,.2125,.2045,.1985,.1915,.180])
bot=PC([-.60,-.48,-.36,-.17,.24,.42,.48,.60],[.080,.074,.066,.0555,.0555,.066,.074,.080])
def front(x,z): return x+.22*z*z-.4815
def plan(x,z,w=.190): X=np.abs(x); return smax(np.abs(z)-w,front(X,z),.045)
def side(x,y,z): w=.1925-.010*np.clip(np.abs(x)*2,0,1.1)**4-1.35*np.maximum(y-.158,0)**2*2.2-1.0*np.maximum(.115-y,0)**2*2-.0022/(1+np.exp(np.clip((y-.1190)/.0012,-50,50))); return np.abs(z)-w
def lower(x,y,z):
    crown=.16*z*z-.0024*(1/(1+np.exp((np.abs(z)-.082)/.0062)))*(1/(1+np.exp(-(x-.275)/.012)))*(1/(1+np.exp((x-.47)/.008)))
    d=smax(side(x,y,z),y-(top(x)-crown),.030); d=smax(d,front(x,z)-.10*np.minimum(y-.15,0)*0,.030); d=smax(d,front(-x,z),.034); d=smax(d,bot(x)-y,.016); return d
wf=lambda y:.178-.31*(y-.21)
def cabin(x,y,z,o=0.):
    a=(x+.55*z*z-.2035)*.672+(y-.2166)*.74; b=-(x-.45*z*z+.312)*.651+(y-.2246)*.759; r=y-(.3135-.26*(x+.05)**2-.22*z*z); s=(np.abs(z)-(wf(y)-.10*(x+.05)**2))*.955
    d=smax(a,s,.022); e=smax(b,s,.030); d=np.where(x>-.06,d,e); d=smax(d,r,.024); return d+o
SW=[[(-.2075,.2115),(-.1755,.2830),(-.1620,.2950),(-.0275,.2968),(-.0275,.2115)],[(-.0135,.2115),(-.0135,.2968),(.0930,.2955),(.1545,.2115)]]
def sidewin(x,y): R=.0055; return np.minimum(*[poly(x,y,[(px,py) for px,py in P])for P in SW])
def rnd(d): return d
def wind(x,y,z,s):      # windscreen (s=1) and rear window (s=-1), seen from the front: height and width
    lo,hi,a,b=((.2245,.2945,.150,.126) if s>0 else (.2330,.2880,.140,.118)); w=a+(b-a)*(y-lo)/(hi-lo); R=.010; qx=np.abs(z)-w+R; qy=np.abs(y-(lo+hi)/2)-(hi-lo)/2+R; return np.sqrt(np.maximum(qx,0)**2+np.maximum(qy,0)**2)+np.minimum(np.maximum(qx,qy),0)-R
def holes(x,y,z):
    s=np.maximum(sidewin(x,y),.10-np.abs(z)); f=np.maximum(wind(x,y,z,1),.085-x); f=np.maximum(f,(x+.55*z*z-.2035)*-.672-(y-.2166)*.74-.030); r=np.maximum(wind(x,y,z,-1),x+.19); r=np.maximum(r,(x-.45*z*z+.312)*.651-(y-.2246)*.759-.030); return np.minimum(s,np.minimum(f,r))
def body(x,y,z):
    A=lower(x,y,z); w=np.minimum(*[np.sqrt((x-c)**2+(y-WY)**2) for c in WX])
    lip=np.sqrt((w-(AR+.0015))**2+np.maximum(np.abs(side(x,y,z))-.0005,0)**2)-.0052; lip=smax(lip,bot(x)+.002-y,.004); A=smin(A,lip,.008)
    C=cabin(x,y,z); d=smin(A,np.maximum(C,.19-y),.005)
    cav=smin(np.maximum(cabin(x,y,z,.0075),.205-y),box(x,y,z,(-.050,.155,0),(.232,.072,.1655),.02),.004); d=smax(d,-cav,.003)
    d=smax(d,-holes(x,y,z),.0022); arch=np.maximum(w-AR,.105-np.abs(z)); d=smax(d,-arch,.005)
    # grille and headlamps lie a little deeper than the front, the rear lamps too
    g=box(x,y,z,(.4815,.1555,0),(.0050,.0265,.098),.004); g=np.maximum(np.abs(y-.1555)-.0265,np.abs(z)-.0985); g=np.maximum(g,-front(x,z)-.0050); d=smax(d,-np.where(x>.4,g,1),.0038)
    h=np.maximum(np.abs(y-.1565)-.0255,np.abs(np.abs(z)-.1365)-.0290); h=np.maximum(h,-front(x,z)-.0030); d=smax(d,-np.where(x>.4,h,1),.0038); return d
def glass(x,y,z): return cabin(x,y,z,.0028)
def chrome(x,y,z):
    Y=y-.0945; p=plan(x,z,.1885); b=smax(smax(np.abs(Y)-.0185,p-.0210+18*Y*Y*.6,.008),-(p-.004),.004); b=smax(b,.449-np.abs(x),.006)
    for c in (-.1835,.0165): b=np.minimum(b,smax(box(x,y,np.abs(z),(c,.1900,.1930),(.0205,.0046,.0052),.0040),-box(x,y,np.abs(z),(c-.002,.1872,.1905),(.012,.004,.0045),.002),.002))
    m=ell(x,y,np.abs(z),(.1330,.2200,.2085),(.0110,.0112,.0165)); m=smax(m,-(x-.1275),.0025); b=np.minimum(b,smin(m,cap(x,y,np.abs(z),(.1370,.2130,.2020),(.1480,.2050,.1840),.0032),.006))
    for s in (1,): b=np.minimum(b,box(x,y,np.abs(z),(.5015+.0,.0945,.060),(.0055,.0200,.0048),.003))
    return b
def inside(x,y,z):      # benches, headrests, dashboard, steering wheel
    X=x+.32*(y-.12); d=box(X,y,z,(-.028,.155,0),(.017,.070,.150),.012); d=np.minimum(d,box(x,y,z,(.018,.112,0),(.062,.018,.150),.014)); d=np.minimum(d,box(X,y,z,(-.214,.158,0),(.018,.072,.150),.012)); d=np.minimum(d,box(x,y,z,(-.165,.112,0),(.062,.018,.150),.014))
    for s in (-.075,.075): d=np.minimum(d,box(X,y,z,(-.022,.2440,s),(.0095,.0145,.0260),.008))
    d=np.minimum(d,box(x,y,z,(.176,.198,0),(.034,.0165,.158),.010)); d=smin(d,box(x,y,z,(.158,.2125,-.075),(.020,.0070,.036),.006),.006)
    c=(.102,.2090,-.075); n=np.array([-.90,.4359]); u=(x-c[0])*n[0]+(y-c[1])*n[1]; v=(x-c[0])*n[1]-(y-c[1])*n[0]; w=z-c[2]; r=np.sqrt(v*v+w*w); T=np.sqrt((r-.0345)**2+u*u)-.0030; T=np.minimum(T,np.maximum(np.maximum(np.abs(u)-.0020,np.abs(v)-.0042),r-.0345)); T=np.minimum(T,np.sqrt(r*r+(u*2)**2)-.0095); T=np.minimum(T,cap(x,y,z,c,(.150,.190,-.075),.005)); return np.minimum(d,T)
H=(.0170,.2570,-.075)
def hd(x,y,z): return x-H[0],y-H[1],z-H[2]
def skin(x,y,z):
    a,b,c=hd(x,y,z); d=ell(a,b,c,(0,0,0),(.0175,.0225,.0152)); d=smin(d,ell(a,b,c,(.0030,-.0115,0),(.0135,.0125,.0122)),.006); d=smin(d,ell(a,b,c,(.0178,-.0015,0),(.0050,.0052,.0031)),.0030); d=smin(d,ell(a,b,c,(.0150,.0052,0),(.0038,.0022,.0100)),.0030)
    d=smin(d,ell(a,b,np.abs(c),(-.0010,-.0010,.0153),(.0036,.0058,.0021)),.0015); d=smin(d,ell(a,b,np.abs(c),(.0110,-.0040,.0078),(.0050,.0050,.0050)),.004); return smin(d,cap(a,b,c,(-.004,-.016,0),(-.009,-.034,0),.0092),.005)
def hands(x,y,z):       # they hold the rim of the wheel: a palm behind it, four fingers over it, a thumb along it
    d=1e9; n=np.array([-.90,.4359]); e=np.array([.4359,.90])
    for s in (-1,1):
        w=.62; t0=np.array([n[0]*0+e[0]*.0345*np.sin(w),e[1]*.0345*np.sin(w)]); C=(.102+t0[0],.2090+t0[1],-.075+s*.0345*np.cos(w)); T=np.array([e[0]*np.cos(w),e[1]*np.cos(w),-s*np.sin(w)]); O=np.array([e[0]*np.sin(w),e[1]*np.sin(w),s*np.cos(w)]); B=np.array([n[0],n[1],0.])
        q=[x-C[0],y-C[1],z-C[2]]; u=sum(a*b for a,b in zip(q,T)); v=sum(a*b for a,b in zip(q,O)); k=sum(a*b for a,b in zip(q,B))
        h=np.sqrt((u/.0098)**2+((v-.0022)/.0068)**2+((k-.0058)/.0048)**2); h=(h-1)*.0048
        for i in range(4): m=-.0066+.0044*i; h=smin(h,np.minimum(cap(u,v,k,(m,.0052,.0040),(m,.0062,-.0024),.0021),cap(u,v,k,(m,.0062,-.0024),(m,.0008,-.0046),.0020)),.0012)
        h=smin(h,cap(u,v,k,(.0055,-.0010,.0062),(.0118,-.0022,.0036),.0023),.002); d=np.minimum(d,h)
    return d
def flat(x,y,z):        # the cap
    a,b,c=hd(x,y,z); t=.16; A,B=a*np.cos(t)+b*np.sin(t),b*np.cos(t)-a*np.sin(t); d=ell(A,B,c,(-.0010,.0125,0),(.0240,.0140,.0208)); d=smax(d,.0092-B-.10*np.minimum(A,0),.0025); v=ell(A,B,c,(.0170,.0098,0),(.0150,.0040,.0145)); return smin(d,v,.0025)
def hair(x,y,z):        # moustache, brows and what shows under the cap
    a,b,c=hd(x,y,z); q=np.abs(c); m=smin(ell(a,b,q,(.0172,-.0086,.0034),(.0034,.0026,.0050)),ell(a,b,q,(.0150,-.0100,.0082),(.0030,.0020,.0032)),.002); e=ell(a,b,q,(.0164,.0072+.0*1,.0064),(.0021,.0010,.0038)); h=ell(a,b,c,(-.0035,.0015,0),(.0168,.0165,.0166)); h=np.maximum(h,a+.0025+.25*b*0); h=np.maximum(h,-.0125-b); return np.minimum(np.minimum(m,e),h)
def coat(x,y,z):
    q=np.abs(z+.075); d=ell(x,y,q,(-.0060,.1650,0),(.0330,.0620,.0500)); d=smin(d,ell(x,y,q,(-.0060,.2060,.0330),(.0200,.0165,.0200)),.018); d=smin(d,cap(x,y,q,(-.002,.2040,.0440),(.0400,.1850,.0500),.0118),.010); d=smin(d,cap(x,y,q,(.0400,.1850,.0500),(.0930,.2215,.0300),.0074),.008); n=cap(x,y,z,(.0060,.2200,-.075),(.0075,.2300,-.075),.0142); d=smin(d,n,.006); return d
def sign(x,y,z): Y=y-.3270; k=1-.9*(Y)/.1; return np.maximum(box(x+.028,Y,z,(0,0,0),(.0185,.0190,.0620),.005),smax((np.abs(x+.028)-.0185+.22*Y),(np.abs(z)-.062+.35*Y),.004))
def base(x,y,z): return box(x+.028,y,z,(0,.3085,0),(.0215,.0040,.0650),.003)
def mesh(name,f,lo,hi,h,n,keep=None,mirror=False):
    G=[np.arange(a,b+h,h,dtype=F) for a,b in zip(lo,hi)]; v=np.empty([len(g) for g in G],F)
    for i in range(0,len(G[0]),40): v[i:i+40]=np.broadcast_to(f(G[0][i:i+40,None,None],G[1][None,:,None],G[2][None,None,:]),(len(G[0][i:i+40]),len(G[1]),len(G[2])))
    P,I,_,_=marching_cubes(v,0,spacing=(h,h,h)); P=P.astype(np.float64)+np.array(lo); m0=len(I)
    f1=lambda P:np.asarray(f(P[:,0],P[:,1],P[:,2]),np.float64)
    def grad(P,e=2e-4): return np.stack([(f1(P+d)-f1(P-d))/(2*e) for d in np.eye(3)*e],-1)
    if keep is not None: c=P[I].mean(1); I=I[keep(*c.T)]
    u,inv=np.unique(I,return_inverse=True); P=P[u]; I=inv.reshape(-1,3)
    if len(I)>n: P,I=fs.simplify(P.astype(np.float32),I.astype(np.int64),target_count=n,agg=4); P=P.astype(np.float64)
    for _ in range(3): g=grad(P); q=(g*g).sum(1,keepdims=True); P=P-np.clip(f1(P)[:,None]*g/np.maximum(q,.05),-h,h)
    N=grad(P); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;
    if mirror:      # the two halves meet exactly in the middle
        e=np.sort(np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]),1); ue,c=np.unique(e,axis=0,return_counts=True); r=np.unique(ue[c==1]); r=r[P[r,2]<h*.9]; P[r,2]=0; N[r,2]=0; N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    t=P[I]; fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); s=(fn*N[I].mean(1)).sum(1); I=np.where((s<0)[:,None],I[:,::-1],I)
    if mirror: k=len(P); P=np.concatenate([P,P*[1,1,-1]]); N=np.concatenate([N,N*[1,1,-1]]); I=np.concatenate([I,I[:,::-1]+k])
    print(name,'grid',v.shape,'triangles',m0,'->',len(I),'points',len(P),'error',float(np.abs(f1(P)).max().round(6)),flush=True); return name,P,N,I
if __name__=='__main__':
    q=1.4 if 'fast' in sys.argv else 1; S=1e-4
    L=[mesh('paint',body,(-.50,.045,-S*0),(.50,.325,.205),.00125*q,230000,mirror=True),
       mesh('glass',glass,(-.33,.195,0),(.22,.325,.19),.0025*q,14000,keep=lambda x,y,z:holes(x,y,z)<.0035,mirror=True),
       mesh('chrome',chrome,(-.52,.060,0),(.52,.245,.235),.0012*q,60000,mirror=True),
       mesh('inside',inside,(-.27,.085,-.165),(.22,.265,.165),.0022*q,40000),
       mesh('skin',skin,(-.02,.215,-.10),(.045,.285,-.05),.0007*q,16000), mesh('hands',hands,(.085,.205,-.125),(.135,.255,-.025),.0006*q,9000),
       mesh('cap',flat,(-.015,.255,-.105),(.055,.295,-.045),.0007*q,9000), mesh('hair',hair,(-.02,.235,-.10),(.045,.285,-.05),.0006*q,8000), mesh('coat',coat,(-.05,.095,-.14),(.10,.245,-.01),.0014*q,14000),
       mesh('sign',sign,(-.06,.300,-.075),(.005,.355,.075),.0011*q,8000), mesh('base',base,(-.06,.295,-.075),(.005,.320,.075),.0011*q,4000)]
    J=[]; B=b''
    for n,P,N,I in L:
        p=np.round(P*30000).astype('<i2'); m=np.round(N*32000).astype('<i2'); i=I.astype('<u4'); J.append(dict(n=n,v=len(p),t=len(i),o=len(B))); B+=p.tobytes()+m.tobytes(); B+=b'\0'*(-len(B)%4); J[-1]['i']=len(B); B+=i.tobytes()
    open(OUT+'taxi.bin','wb').write(B); json.dump(J,open('/tmp/claude-0/s/522685247607/scratchpad/film/v1/src/routes/v5/taxi.json','w')); print(len(B)>>10,'KiB')
