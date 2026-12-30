# body3d.py [name] : the bodies of the three people as one continuous form each (sleeves grow out of the shoulders), after art/bench1.png, sheet1.png, boat1.png.
# Units: the figure is 1 high; x = where it looks, y = up, z = to its right.
import numpy as np,sys
from scipy.interpolate import PchipInterpolator as PI, CubicSpline as CS
from scipy.ndimage import gaussian_filter,map_coordinates
from skimage.measure import marching_cubes
OUT='../../film/v1/static/v6/'; H=.0029
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)       # distances: negative inside
def trunk(G,rows,fold=None):
    X,Y,Z=G; r=np.array(rows); y=np.clip(Y[0,:,0],r[0,0],r[-1,0]); f=lambda i: PI(r[:,0],r[:,i])(y)[None,:,None]; cx,rx,rz=f(1),f(2),f(3); u=(X-cx)/rx; v=Z/rz
    if fold: s=1+fold(np.arctan2(v,u),Y)
    else: s=1
    d=(np.sqrt(u*u+v*v)/s-1)*np.minimum(rx,rz); return np.maximum(d,np.maximum(r[0,0]-Y,Y-r[-1,0]))
def tube(G,P,wr=None,cut=True):
    """a sleeve: a soft curve with a radius at every place; wr = where along it (0..1) the cloth lies in folds. Its end is cut straight"""
    X,Y,Z=G; P=np.array(P,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1))]; c=CS(s,P[:,:3]); rr=PI(s,P[:,3]); n=26; q=np.linspace(0,s[-1],n); C=c(q); lo=C.min(0)-.075; hi=C.max(0)+.075
    ix=[np.where((g>=a)&(g<=b))[0] for g,a,b in ((X[:,0,0],lo[0],hi[0]),(Y[0,:,0],lo[1],hi[1]),(Z[0,0,:],lo[2],hi[2]))]; sl=tuple(slice(i[0],i[-1]+1) for i in ix); x,y,z=X[sl],Y[sl],Z[sl]; best=np.full(x.shape,9.); D=np.full(X.shape,9.)
    for i in range(n-1):
        a,b=C[i],C[i+1]; ab=b-a; h=np.clip(((x-a[0])*ab[0]+(y-a[1])*ab[1]+(z-a[2])*ab[2])/(ab@ab),0,1); d=np.sqrt((x-a[0]-h*ab[0])**2+(y-a[1]-h*ab[1])**2+(z-a[2]-h*ab[2])**2); t=q[i]+h*(q[i+1]-q[i]); w=0
        if wr: w=sum(A*np.exp(-((t/s[-1]-m)/wd)**2)*np.sin(t*k+3.2*(y-a[1])/.03*.5+ph) for m,wd,k,A,ph in wr)
        best=np.minimum(best,d-rr(t)-w)
    if cut: e=C[-1]; t=c(s[-1],1); t/=np.linalg.norm(t); best=np.maximum(best,(x-e[0])*t[0]+(y-e[1])*t[1]+(z-e[2])*t[2])
    D[sl]=best; return D
def cuff(G,P,l=.026,d=.0042):
    """the turned-back end of a sleeve"""
    P=np.array(P,float); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1))]; c=CS(s,P[:,:3]); r=P[-1,3]; q=[c(s[-1]-l),c(s[-1]-l/2),c(s[-1])]; D=tube(G,[[*p,r+d+(.0012*i)] for i,p in enumerate(q)]); X,Y,Z=G; t=c(s[-1]-l,1); t/=np.linalg.norm(t); a=c(s[-1]-l); return np.maximum(D,-((X-a[0])*t[0]+(Y-a[1])*t[1]+(Z-a[2])*t[2]))
WR=[(.42,.16,330,.0017,0),(.60,.12,420,.0013,1.7),(.12,.10,300,.0010,.6)]; ML=lambda P:[[a,b,-c,r] for a,b,c,r in P]
def walker(G):
    X,Y,Z=G; T=trunk(G,[(.50,0,.062,.074),(.56,0,.056,.066),(.60,0,.054,.063),(.65,.004,.063,.071),(.70,.005,.069,.079),(.735,0,.061,.084),(.765,-.004,.049,.068),(.782,-.004,.041,.047),(.800,-.003,.036,.040)],lambda a,y:.012*np.sin(9*a+1)*np.exp(-((y-.615)/.022)**2))
    L=[(-.004,.737,.076,.0345),(-.012,.672,.0935,.0325),(-.008,.612,.100,.0300),(.008,.556,.101,.0275),(.020,.512,.100,.0255)]; Q=[(-.004,.737,-.076,.0345),(.004,.682,-.096,.0325),(.030,.637,-.104,.0305),(.084,.620,-.094,.0275),(.134,.624,-.080,.0250)]
    aL=smin(tube(G,L,WR),cuff(G,L),.002); aR=smin(tube(G,Q,WR),cuff(G,Q),.002); D=smin(smin(T,aL,.022),aR,.022); w=1/(1+np.exp(np.clip((aL-T)/.004,-30,30))); return D,w
def elder(G):
    X,Y,Z=G; fo=lambda a,y:(.035*np.sin(7*a+.8)+.028*np.sin(4*a+2.2))*np.clip((.33-y)/.17,0,1)
    T=trunk(G,[(.262,-.048,.082,.100),(.33,-.048,.080,.100),(.40,-.046,.072,.090),(.46,-.038,.068,.088),(.505,-.032,.058,.090),(.535,-.026,.045,.066),(.556,-.020,.038,.044),(.572,-.018,.034,.038)])
    for s in (-1,1): T=smin(T,tube(G,[(-.040,.318,s*.040,.058),(.055,.330,s*.042,.054),(.140,.326,s*.041,.050),(.168,.300,s*.040,.047)],[(.45,.3,150,.0016,0)],False),.030)
    T=smin(T,tube(G,[(-.040,.312,0,.052),(.055,.324,0,.049),(.140,.318,0,.046),(.166,.292,0,.044)],None,False),.030)
    S=trunk(G,[(.150,.196,.060,.112),(.20,.190,.056,.104),(.25,.182,.054,.097),(.30,.168,.052,.090),(.345,.150,.034,.060)],fo); D=smin(T,S,.030)
    for s in (-1,1): A=[(-.034,.507,s*.076,.0350),(-.044,.450,s*.104,.0335),(-.026,.396,s*.119,.0320),(.030,.374,s*.099,.0290),(.078,.383,s*.062,.0255)]; D=smin(D,smin(tube(G,A,WR),cuff(G,A),.002),.014)
    return D,np.zeros_like(D)
def rower(G):
    T=trunk(G,[(.250,-.030,.090,.106),(.30,-.032,.080,.095),(.355,-.032,.066,.078),(.42,-.026,.070,.080),(.47,-.020,.067,.084),(.505,-.016,.058,.087),(.535,-.012,.045,.065),(.552,-.009,.039,.046),(.566,-.008,.036,.041)],lambda a,y:.03*np.sin(6*a+.5)*np.clip((.33-y)/.08,0,1)+.012*np.sin(9*a)*np.exp(-((y-.365)/.02)**2))
    A=[(-.016,.507,-.076,.0350),(.040,.510,-.102,.0335),(.104,.532,-.096,.0310),(.164,.580,-.070,.0280),(.205,.614,-.050,.0255)]; B=[(-.018,.507,.076,.0350),(-.016,.448,.107,.0335),(.012,.398,.116,.0315),(.062,.384,.099,.0285),(.098,.391,.082,.0255)]; D=T
    for P in (A,B): D=smin(D,smin(tube(G,P,WR),cuff(G,P),.002),.018)
    return D,np.zeros_like(D)
def legs(G):
    D=None
    for s in (-1,1): t=tube(G,[(-.030,.292,s*.046,.050),(.070,.318,s*.057,.048),(.150,.316,s*.062,.0455),(.190,.270,s*.064,.0400),(.198,.195,s*.066,.0355),(.196,.128,s*.067,.0330)],[(.52,.10,300,.0018,0),(.9,.12,260,.0018,1)]); D=t if D is None else smin(D,t,.02)
    return D,np.zeros_like(D)
BOX=dict(walker=((-.10,.18),(.52,.83),(-.155,.155),walker),elder=((-.15,.275),(.13,.60),(-.17,.17),elder),rower=((-.14,.25),(.235,.66),(-.17,.17),rower),legs=((-.09,.25),(.11,.38),(-.13,.13),legs))
def build(k):
    bx,by,bz,f=BOX[k]; ax=[np.arange(a-3*H,b+3*H,H) for a,b in (bx,by,bz)]; G=np.meshgrid(*ax,indexing='ij'); D,w=f([g.astype('f4') for g in G]); D=D.astype('f4'); D=gaussian_filter(D,1.0)
    # soft shadow in the folds: how much cloth lies around every place
    oc=np.clip(.5-D/(1.6*H),0,1); sh=.5*gaussian_filter(oc,4)+.5*gaussian_filter(oc,11); D[0]=D[-1]=9; D[:,0]=D[:,-1]=9; D[:,:,0]=D[:,:,-1]=9
    v,t,_,_=marching_cubes(D,0.0); N=np.stack([map_coordinates(g,v.T,order=1) for g in np.gradient(gaussian_filter(np.clip(D,-.05,.05),1.7))],1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; p=v*H+np.array([a[0] for a in ax]); q=(p+N*.006-np.array([a[0] for a in ax]))/H; ao=np.clip((map_coordinates(sh,q.T,order=1)-.30)*2.6,0,1); wg=map_coordinates(w.astype('f4'),v.T,order=1)
    if np.sum(np.einsum('ij,ij->i',np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]),N[t[:,0]]))<0: t=t[:,::-1]
    print(k,len(p),'points',len(t),'triangles','shadow',ao.mean().round(3)); open(OUT+f'b_{k}.bin','wb').write(np.array([len(p),t.size],np.uint32).tobytes()+p.astype('f4').tobytes()+(N*32767).astype('i2').tobytes()+(b'\0\0' if len(p)%2 else b'')+t.astype('u4').tobytes()+(np.stack([ao,wg],1)*255).clip(0,255).astype('u1').tobytes())
for k in (sys.argv[1:] or BOX): build(k)
