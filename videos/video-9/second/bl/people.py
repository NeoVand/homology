# people.py : small walkers of 1735 after art/walker1.png and walkers2.png. Height 1, feet at 0, looking along +z. Parts: who|limb|material; limbs that move on their own: body, legL, legR (turn at the hip), lamp (hangs from the hand)
import sys; sys.path.insert(0,'.'); from lib import *
K=Kit(); rng=np.random.default_rng(4); META={}
def skin(part,M,prof,fold=0,nf=11,amp=lambda t:t,a0=0,a1=2*np.pi,n=72,sx=1.,sz=1.,wid=0,val=.5,lean=0.,ph=0.):
    """a body of cloth: profile (radius, height) from the bottom to the top, with folds"""
    p=np.array(prof,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; q=np.linspace(0,t[-1],34); R=np.interp(q,t,p[:,0]); Y=np.interp(q,t,p[:,1]); 
    for _ in range(2): R[1:-1]=(R[:-2]+2*R[1:-1]+R[2:])/4
    th=np.linspace(a0,a1,n+1); u=q/q[-1]; A=np.array([amp(1-x) for x in u])*fold; f=np.cos(nf*th+ph)+.45*np.cos(2*nf*th+1.3+ph)+.3*np.cos(5*th+ph); RR=R[:,None]*(1+A[:,None]*f[None]); X=np.stack([RR*np.sin(th)*sx,np.repeat(Y[:,None],n+1,1),RR*np.cos(th)*sz+lean*(1-u[:,None])],-1); du=np.gradient(X,axis=0); dv=np.gradient(X,axis=1)
    if abs(a1-a0-2*np.pi)<1e-6: dv[:,0]=dv[:,-1]=(X[:,1]-X[:,-2])/2
    N=np.cross(dv,du); N/=np.maximum(1e-9,np.linalg.norm(N,axis=2))[...,None]; out=np.stack([np.sin(th)]*len(q)); g=np.sign((N[...,0]*np.sin(th)+N[...,2]*np.cos(th)).mean()); N*=g; m=n+1; F=[]
    for i in range(len(q)-1):
        for k in range(n): a=i*m+k; F+=[(a,a+1,a+m+1),(a,a+m+1,a+m)]
    F=np.array(F); V=X.reshape(-1,3); NN=N.reshape(-1,3); d=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*NN[F].mean(1)).sum(1); F=F if np.median(d)>0 else F[:,::-1]; UV=np.stack([np.repeat(th[None]*.35,len(q),0),np.repeat(Y[:,None],m,1)],-1).reshape(-1,2); K.add(part,V,NN,F,UV,val,wid,M)
def ell(part,M,c,r,n=22,wid=0,val=.5):
    a=np.linspace(-np.pi/2,np.pi/2,n//2+2); q=M@T(*c)@np.diag([r[0],r[1],r[2],1.]); V=[];F=[];th=np.linspace(0,2*np.pi,n+1); W=np.array([(np.cos(x)*np.sin(t),np.sin(x),np.cos(x)*np.cos(t)) for x in a for t in th]); m=n+1; F=[f for i in range(len(a)-1) for k in range(n) for f in ((i*m+k,i*m+k+1,(i+1)*m+k+1),(i*m+k,(i+1)*m+k+1,(i+1)*m+k))]; P=W@q[:3,:3].T+q[:3,3]; N=(W/np.array(r))@M[:3,:3].T; K.add(part,P,N,F,np.zeros((len(W),2)),val,wid)
def arm(w,M,P,c,r=(.036,.030,.024),cuff=True):
    P=np.array(P,float); t=np.linspace(0,1,13)[:,None]; Q=(1-t)**2*P[0]+2*t*(1-t)*P[1]*1.0+t*t*P[2]; K.tube(w+'|body|cloth',Q,np.interp(t[:,0],[0,.5,1],r),12,.5,c,M); ell(w+'|body|cloth',M,P[0],(r[0]*1.05,)*3,14,c)
    d=Q[-1]-Q[-2]; d/=np.linalg.norm(d); 
    if cuff: K.tube(w+'|body|cloth',[Q[-1]-d*.018,Q[-1]+d*.012],[.030,.033],12,.5,5,M)
    ell(w+'|body|skin',M,Q[-1]+d*.030,(.019,.024,.019),12); return Q[-1]+d*.03
def head(w,M,y,cap=None,hair=1,beard=False):
    ell(w+'|body|skin',M,(0,y,.004),(.050,.064,.053),26); ell(w+'|body|skin',M,(0,y-.008,.056),(.0085,.012,.010),10); K.tube(w+'|body|skin',[(0,y-.115,0),(0,y-.04,0)],[.030,.026],14,.5,0,M)
    for s in (-1,1): ell(w+'|body|dark',M,(s*.019,y+.008,.0535),(.0046,.0058,.0030),10); ell(w+'|body|blush',M,(s*.028,y-.018,.0475),(.011,.009,.0052),10); ell(w+'|body|skin',M,(s*.050,y-.004,0),(.007,.013,.009),8)
    ell(w+'|body|blush',M,(0,y-.033,.0505),(.012,.0035,.0042),10)
def lantern(w,hand,drop=.03):
    M=T(META[w]['x']+hand[0],hand[1]-drop,hand[2]); m='|lamp|'; K.tube(w+m+'brass',[(0.014*np.cos(a),-.002+.018*np.sin(a),0) for a in np.linspace(0,np.pi,11)],.0026,7,.5,0,M); K.lathe(w+m+'brass',M@T(0,-.030,0),[(.030,0),(.031,.004),(.012,.019),(.009,.024),(.004,.030)],8); K.lathe(w+m+'brass',M@T(0,-.098,0),[(.0001,0),(.030,0),(.031,.005),(.028,.008)],8)
    for k in range(4): a=np.pi/4+k*np.pi/2; K.tube(w+m+'brass',[(.0265*np.cos(a),-.092,.0265*np.sin(a)),(.0265*np.cos(a),-.029,.0265*np.sin(a))],.0026,6,.5,0,M)
    K.box(w+m+'pane',M,(.034,.060,.034),0,2.,0,1,(0,-.091,0)); META[w]['hand']=[float(x) for x in hand]
def lady(w,x,c_gown,c_cloak,hood=False,cap=True,s=1.):
    M=T(x,0,0); META[w]=dict(x=x,kind='gown'); skin(w+'|body|cloth',M,[(.235,.012),(.225,.10),(.185,.30),(.120,.48),(.070,.575)],.085,13,lambda t:t**1.2,sx=1.,sz=.92,wid=c_gown); skin(w+'|body|cloth',M,[(.238,.004),(.241,.012),(.236,.026)],.085,13,lambda t:1,sx=1.,sz=.92,wid=4,n=72); skin(w+'|body|cloth',M,[(.070,.570),(.078,.62),(.090,.70),(.088,.745),(.055,.785),(.030,.80)],0,sz=.80,wid=c_gown); K.tube(w+'|body|cloth',[(.0735*np.sin(a),.575,.0735*.86*np.cos(a)) for a in np.linspace(0,2*np.pi,33)],.0065,8,.5,4,M,False)
    L=.30 if hood else .46; skin(w+'|body|cloth',M,[(.205 if hood else .175,L),(.165,.56),(.135,.68),(.105,.755),(.045,.805)],.07,9,lambda t:t,.62,2*np.pi-.62,sz=.95,wid=c_cloak,ph=.6)
    K.tube(w+'|body|cloth',[(.058*np.sin(a),.796+.012*np.cos(a)*-1,.052*np.cos(a)) for a in np.linspace(.35,2*np.pi-.35,25)],np.interp(np.linspace(0,1,25),[0,.5,1],[.010,.026,.010]),10,.5,c_cloak,M)
    ell(w+'|body|brass',M,(0,.775,.066),(.010,.010,.006),10); y=.885; head(w,M,y)
    if hood: skin(w+'|body|cloth',M@T(0,y-.10,-.012),[(.062,0),(.076,.06),(.076,.11),(.060,.155),(.028,.178),(.002,.184)],.0,a0=.72,a1=2*np.pi-.72,wid=c_cloak,sz=1.08); K.tube(w+'|body|cloth',[(.0765*np.sin(a)*.66/.66,y-.10+.005+.155*t,-.012+.0826*np.cos(a)) for a,t in ((.74,0),(.74,.35),(.72,.7),(.5,.98),(0,1.08),(-.5,.98),(-.72,.7),(-.74,.35),(-.74,0))],.0075,8,.5,c_cloak,M)
    ell(w+'|body|hair',M,(0,y+.016,-.008),(.0565,.060,.056),22)
    if cap and not hood: ell(w+'|body|white',M,(0,y+.046,-.016),(.054,.036,.052),22); skin(w+'|body|white',M@T(0,y+.028,-.014)@T(rx=-.16),[(.066,0),(.055,.014)],.07,16,lambda t:1,wid=0); ell(w+'|body|hair',M,(0,y-.006,-.052),(.026,.026,.022),14)
    h=arm(w,M,[(-.088,.735,0),(-.190,.640,.02),(-.165,.700,.150)],c_gown); lantern(w,(h[0],h[1]-.004,h[2]+.006)); arm(w,M,[(.088,.735,0),(.200,.610,.0),(.150,.520,.110)],c_gown)
    for sgn in (-1,1): ell(w+'|body|dark',M,(sgn*.055,.014,.215),(.024,.016,.040),12)
def man(w,x,c_coat,c_vest,cape=None,wig=False,stick=False):
    M=T(x,0,0); META[w]=dict(x=x,kind='legs',hip=.44); skin(w+'|body|cloth',M,[(.150,.26),(.138,.36),(.105,.50),(.092,.56),(.108,.68),(.102,.745),(.058,.79),(.032,.80)],.05,8,lambda t:t*t,.16,2*np.pi-.16,sz=.80,wid=c_coat); skin(w+'|body|cloth',M,[(.098,.40),(.086,.54),(.098,.68),(.080,.76),(.03,.80)],0,sz=.80,wid=c_vest)
    for k in range(6): ell(w+'|body|brass',M,(.016,.50+k*.042,.083+.004*np.sin(k)),(.0050,.0050,.004),8)
    y=.882; head(w,M,y); ell(w+'|body|white' if wig else w+'|body|hair',M,(0,y+.008,-.010),(.060,.060,.056),22)
    for s in (-1,1): ell(w+'|body|white' if wig else w+'|body|hair',M,(s*.050,y-.026,-.006),(.016,.030,.022),12)
    K.tube(w+'|body|white',[(0,.800,.046),(0,.775,.066),(0,.735,.078)],[.014,.017,.010],10,.5,0,M)
    if not wig:                                                                   # the three-cornered hat
        th=np.linspace(0,2*np.pi,61); ell(w+'|body|dark',M,(0,y+.050,-.004),(.055,.040,.053),24); up=lambda a:.5+.5*np.cos(3*(a)); V=[];F=[]
        for i,r0 in enumerate(np.linspace(.050,.112,7)):
            k=(i/6); V+=[((r0-.030*k*(1-up(a))*1.0)*np.sin(a),y+.040+(.012+.050*(1-up(a)))*k**1.3,(r0-.030*k*(1-up(a)))*np.cos(a)-.004) for a in th]
        V=np.array(V); m=61; F=[f for i in range(6) for k in range(60) for f in ((i*m+k,i*m+k+1,(i+1)*m+k+1),(i*m+k,(i+1)*m+k+1,(i+1)*m+k))]; F=np.array(F); N=np.zeros_like(V); c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); [np.add.at(N,F[:,j],c) for j in range(3)]; g=np.sign(N[:,1].sum()); N*=g; F=F if g>0 else F[:,::-1]; K.add(w+'|body|dark',V,N,F,None,.5,0,M); K.add(w+'|body|dark',V-np.array([0,.0035,0]),-N,F[:,::-1],None,.5,0,M); K.tube(w+'|body|cloth',V[-61:],.0032,6,.5,4,M,False)
    if cape is not None: skin(w+'|body|cloth',M,[(.190,.17),(.170,.40),(.140,.62),(.108,.745),(.045,.800)],.07,9,lambda t:t,.75,2*np.pi-.75,sz=.95,wid=cape,ph=.3)
    h=arm(w,M,[(-.100,.735,0),(-.160,.600,.0),(-.135,.560,.120)],c_coat); lantern(w,(h[0],h[1]-.004,h[2]+.006)); q=arm(w,M,[(.100,.735,0),(.165,.590,.0),(.135,.500,.080)],c_coat)
    if stick: K.tube(w+'|body|wood',[(q[0],.0,q[2]+.01),(q[0],q[1]+.05,q[2]+.01)],[.0055,.0075],8,.6,0,M); ell(w+'|body|brass',M,(q[0],q[1]+.055,q[2]+.01),(.012,.010,.012),10)
    for nm,s in (('legL',-1),('legR',1)):
        K.tube(f'{w}|{nm}|cloth',[(s*.045,.46,0),(s*.048,.27,.004)],[.046,.036],14,.5,c_vest,M); K.tube(f'{w}|{nm}|white',[(s*.048,.285,.004),(s*.049,.19,-.003),(s*.050,.10,0),(s*.050,.035,0)],[.030,.031,.021,.018],14,.5,0,M); ell(f'{w}|{nm}|dark',M,(s*.050,.021,.022),(.024,.021,.050),14); K.box(f'{w}|{nm}|brass',M,(.020,.014,.006),.002,.5,0,1,(s*.050,.030,.050))
lady('lena',0,0,1); lady('hood',3,2,3,True); lady('girl',6,6,7); man('green',9,8,9); man('old',12,10,11,wig=True,stick=True); man('cape',15,12,9,cape=0)
K.save('people',lit=[k for k in K.P if k.endswith('pane')],power=14.,rays=256,grid=.006,dist=.30,fine=(),meta=dict(people=META))
