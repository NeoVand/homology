# head5.py who : a head from five drawings (front, 45, side, 135, back). The outlines give the shape; every drawing is then pulled onto the shape so that they meet without a seam.
# Units: px of the drawings. x = to the right of the front picture, y = down, z = towards the face. A view from the angle t shows u = x cos t + z sin t.
import numpy as np,cv2,sys
from scipy.interpolate import PchipInterpolator as PI
from scipy.ndimage import gaussian_filter,gaussian_filter1d,distance_transform_edt,map_coordinates,label
from skimage.measure import marching_cubes
OUT='../../film/v1/static/v6/'; I=lambda P:(lambda f,a,b:(lambda y:f(np.clip(y,a,b))))(PI([p[0] for p in P],[p[1] for p in P]),P[0][0],P[-1][0]); VW=('0','45','90','135','180')
H=dict(
walker=dict(ax=(541,474,479,510,512),chin=824,brow=462,eye=(92,542,54,33),nose=[(500,26),(560,30),(620,40),(655,48),(675,62),(715,88),(745,96),(800,120)],nz=(480,810),cap=[(330,196),(480,178),(560,177),(640,175),(690,160),(750,122)],
 hair=dict(W=[(300,235),(400,270),(470,292),(540,298),(600,285),(660,262),(720,215),(780,150)],F=[(300,285),(360,276),(400,232),(445,180),(500,148),(570,130),(630,96),(680,20),(780,-60)],B=[(300,-250),(400,-310),(500,-322),(600,-308),(650,-280),(700,-235),(780,-160)],y=(300,790)),
 ear=(212,600,10,20,70,60,36),bun=(0,733,-182,196,106,138),neck=dict(w=[(700,100),(850,92),(900,100),(955,122)],f=[(700,120),(800,104),(860,94),(900,97),(955,106)],b=[(700,-90),(860,-78),(955,-105)])),
elder=dict(ax=(519,518,498,524,509),chin=855,brow=478,eye=(88,569,50,30),nose=[(520,26),(585,32),(640,48),(680,56),(700,70),(735,92),(780,104),(830,120)],nz=(505,842),cap=[(400,170),(480,188),(560,184),(640,186),(700,184),(760,170),(800,140)],
 hair=dict(W=[(380,250),(480,272),(560,284),(620,280),(680,262),(740,238),(800,170)],F=[(380,282),(424,262),(456,196),(509,132),(594,104),(657,84),(690,30),(800,-70)],B=[(380,-250),(480,-275),(600,-268),(680,-250),(740,-215),(800,-170)],y=(380,810)),
 hat=dict(edge=((280,394),(-262,652)),top=158,F0=394),ball=(0,157,-190,122,108,117),ear=(210,684,-4,20,63,56,36),bun=(0,752,-172,200,98,126),neck=dict(w=[(760,104),(880,95),(930,104),(1000,140)],f=[(760,170),(850,135),(900,116),(950,108),(1000,110)],b=[(760,-80),(900,-77),(1000,-108)])),
rower=dict(ax=(549,524,490,500,511),chin=800,brow=420,eye=(101,484,60,33),nose=[(440,24),(500,28),(560,38),(605,46),(630,58),(670,78),(710,92),(770,115)],nz=(425,785),cap=[(290,186),(400,194),(500,192),(600,190),(650,180),(700,152)],
 hair=dict(W=[(280,265),(380,292),(470,304),(540,300),(600,282),(660,235),(720,150),(780,95)],F=[(280,285),(340,262),(371,204),(424,144),(477,126),(530,108),(594,70),(650,0),(780,-70)],B=[(280,-280),(420,-296),(520,-300),(600,-285),(660,-262),(720,-220),(780,-196)],y=(280,790),lean=[(560,0),(700,-46),(790,-74)]),
 hat=dict(edge=((293,305),(-296,447)),top=33,F0=215,Fk=292),peak=dict(y0=252,z0=290,z1=416,w=286),ear=(232,566,-10,20,80,66,36),neck=dict(w=[(700,120),(850,104),(920,116),(980,146)],f=[(700,165),(800,148),(900,122),(980,110)],b=[(700,-70),(850,-62),(980,-72)])))
def skin(a): f=a[...,:3].astype('f4')/255; b,g,r=f[...,0],f[...,1],f[...,2]; return (a[...,3]>200)&(r>.50)&(r-b>.16)&(b>.26)&(g>.36)
def load(k):
    V={}; h=H[k]; ref=None
    for i,v in enumerate(VW):
        a=cv2.imread(f'art/v_{k}_{v}_1.png',-1); m=a[...,3]>110; ys=np.where(m.any(1))[0]; t,b=ys.min(),ys.max(); ref=ref or (t,b)   # the same heights in all views; the axis in the middle of the picture
        s=(ref[1]-ref[0])/(b-t); M=np.array([[1,0,512-h['ax'][i]],[0,s,ref[0]-t*s]],float); V[v]=cv2.warpAffine(a,M,(1024,1024),flags=cv2.INTER_CUBIC)
    return V
def build(k):
    h=H[k]; V=load(k); st=5.0; xs=np.arange(-345,346,st); ys=np.arange(-6,1010,st); zs=np.arange(-345,430,st); Y,X,Z=np.meshgrid(ys,xs,zs,indexing='ij'); aX=np.abs(X); yy=np.arange(1024)
    sf,ss,s45=skin(V['0']),skin(V['90']),skin(V['45'])
    def run(m,c,y):           # the skin that hangs together with column c in row y
        r=m[y]; 
        if not r[c]: return None
        a=c; b=c
        while a>0 and r[a-1]: a-=1
        while b<1023 and r[b+1]: b+=1
        return a-512,b-512
    med=lambda v,ok,s:gaussian_filter1d(np.interp(yy,yy[ok],v[ok]),s)
    cp0=I(h['cap'])(yy); rf=[]; so=cv2.morphologyEx(sf.astype('u1'),cv2.MORPH_OPEN,np.ones((5,5)))>0
    for y in range(1024):
        c=np.where(so[y])[0]-512; c=c[np.abs(c)<=(cp0[y]+4 if y<h['cap'][-1][0] else 400)]; rf.append(None if len(c)<20 else (c.min(),c.max()))
    w0=np.array([np.nan if r is None else (r[1]-r[0])/2 for r in rf]); ok=~np.isnan(w0)&(yy>h['brow']-60)&(yy<h['chin']-2); w=np.interp(yy,yy[ok],w0[ok]); cp=I(h['cap'])(yy); w=np.where(yy<h['cap'][-1][0],np.minimum(w,cp),w); w=np.where(yy<h['eye'][1]+20,np.maximum(w,cp-6),w); q=(h['chin']-yy)/60.; w=np.where(yy>h['chin']-60,np.minimum(w,w[h['chin']-60]*np.sqrt(np.clip(1-(1-np.clip(q,0,1))**2,0,1))+3),w); w=gaussian_filter1d(w,5)
    S=cv2.morphologyEx(ss.astype('u1'),cv2.MORPH_OPEN,np.ones((5,5)))>0; pf=np.array([np.where(r)[0].max()-512 if r.any() else np.nan for r in S]); n0,n1=h['nz']; ok=~np.isnan(pf)&(yy>n0-70)&(yy<h['chin']-1); pf=gaussian_filter1d(np.interp(yy,yy[ok],pf[ok]),1.6)
    # the face without nose and lips: a soft line through forehead, below the nose and chin
    base=np.interp(yy,[h['brow']-60,h['brow'],n0+30,h['eye'][1]+40,h['chin']-115,h['chin']-60,h['chin']],[pf[h['brow']-60],pf[h['brow']],pf[n0+30]-4,pf[n0+30]-2,min(pf[h['chin']-130],pf[h['chin']-60])-6,pf[h['chin']-50]-2,pf[h['chin']-14]-6]); base=gaussian_filter1d(base,16); s4=cv2.morphologyEx(s45.astype('u1'),cv2.MORPH_OPEN,np.ones((5,5)))>0; r45=[(lambda c:None if len(c)<20 else (c.min(),c.max()))(np.where(s4[y])[0]-512) for y in range(1024)]
    # how square the cheeks are: from the far outline of the 45-degree view
    P=np.full(1024,np.nan); t=np.linspace(0,1,300)
    for y in range(h['brow']-20,h['chin']-20,6):
        if r45[y] is None: continue
        s=r45[y][1]*1.41421; e=np.linspace(1.9,3.8,60); sup=(w[y]*t[None]+base[y]*np.power(1-np.power(t[None],e[:,None]),1/e[:,None])).max(1); P[y]=e[np.argmin(np.abs(sup-s))]
    ok=~np.isnan(P); P=gaussian_filter1d(np.interp(yy,yy[ok],P[ok]),22); print(k,'cheeks',P[[h['brow'],h['eye'][1],h['eye'][1]+90,h['chin']-60]].round(2),'width',w[[h['brow'],h['eye'][1],h['chin']-60]].round(),'depth',base[[h['brow'],h['eye'][1],h['chin']-60]].round())
    at=lambda f:np.interp(ys,yy,f)[:,None]; x1=np.abs(xs)[None,:]; W,BA,PF,PE=at(w),at(base),at(pf),at(P); F=[]; HP=[]
    sg=I(h['nose'])(ys)[:,None]; top=h['nose'][0][0]; m=np.clip((ys-top+10)/50,0,1)[:,None]*np.clip((h['chin']-16-ys)/14,0,1)[:,None]; D=BA+(PF-BA)*m*np.exp(-np.power(x1/sg,2.7)); ex,ey,rx,ry=h['eye']; xe=np.abs(xs)[None,:]-ex; q=(xe/rx)**2+((ys[:,None]-ey)/ry)**2; D=D-17*np.exp(-((xe/(rx*1.1))**2+((ys[:,None]-ey+5)/(ry*1.45))**2)**1.2)+12*np.sqrt(np.clip(1-q/1.3,0,1))
    R=np.power(np.clip(1-np.power(np.clip(x1/np.maximum(W,1),0,1),PE),0,1),1/PE); ZF=D*R; ZB=np.interp(ys,[h['brow'],h['chin']-200,h['chin']-80,h['chin']],[-200,-160,20,90])[:,None]*R; f=np.minimum(np.minimum(ZF[...,None]-Z,Z-ZB[...,None]),(W-x1)[...,None]); F.append(np.where(((ys>h['brow']-140)&(ys<h['chin']))[:,None,None],f,-99))
    def ell(W,Fr,B,cut,p=2.0,cx=0):
        W,Fr,B=[np.asarray(a,float)[:,None,None] for a in (W,Fr,B)]; cx=np.asarray(cx,float).reshape(-1,1,1) if np.ndim(cx) else cx; c=(Fr+B)/2; hz=np.maximum((Fr-B)/2,2); r=np.power(np.power(np.abs(X-cx)/np.maximum(W,2),p)+np.power(np.abs(Z-c)/hz,p),1/p); return np.minimum((1-r)*np.minimum(W,hz),cut)
    a=h['hair']; HP.append(len(F)); y0,y1=a['y']; F.append(ell(I(a['W'])(ys),I(a['F'])(ys),I(a['B'])(ys),np.minimum(Y-y0,y1-Y),2.15,I(a['lean'])(ys) if 'lean' in a else 0))
    if 'hat' in h:
        t=h['hat']; af,as_=V['0'][...,3]>128,V['90'][...,3]>128; ext=lambda m,i:np.array([(np.where(r)[0][i]-512) if r.any() else np.nan for r in m]); L,Rr=ext(af,0),ext(af,-1); wh=(Rr-L)/2; fh,bh=ext(as_,-1),ext(as_,0); (zf,yf),(zb,yb)=t['edge']; up=yy<t['F0']; fh=np.where(up,fh,fh[t['F0']-2]); 
        if 'Fk' in t: fh=np.minimum(fh,t['Fk'])
        o=t['top']
        if 'ball' in h:           # under the bobble the hat goes on as a round cap
            by=h['ball'][1]+h['ball'][4]+6; k0=int(by)+20; cap=lambda v,v0:np.where(yy<k0,v0+(v[k0]-v0)*np.sqrt(np.clip(1-((k0-yy)/(k0-o))**2,0,1)),v); wh=np.where(yy<230,wh[230]*np.sqrt(np.clip(1-((230-yy)/(230-o+18))**2,0,1)),wh); bh=cap(bh,-30.)
        g=lambda v:gaussian_filter1d(np.interp(yy,yy[~np.isnan(v)],v[~np.isnan(v)]),4); lim=int(yb)-4; wh=np.where(yy>yf+70,wh[int(yf)+70],wh); bh=np.where(yy>lim-30,bh[lim-30],bh); e=(yb+(yf-yb)*(Z-zb)/(zf-zb))-Y; F.append(ell(np.interp(ys,yy,g(wh)),np.interp(ys,yy,g(fh)),np.interp(ys,yy,g(bh)),np.minimum(Y-o,e),2.12))
    if 'peak' in h: p=h['peak']; yc=p['y0']+.00092*aX**2+.20*(Z-p['z0']); F.append(np.minimum(np.minimum(9-np.abs(Y-yc),(1-np.sqrt((aX/p['w'])**2+(np.clip(Z,0,None)/p['z1'])**2.2))*170),Z-60))
    ex,ey,ez,rt,rh,rw,an=h['ear']; an=np.radians(an); u=aX-ex; v=Z-ez; n=u*np.cos(an)+v*np.sin(an); tt=-u*np.sin(an)+v*np.cos(an); q=np.sqrt((n/rt)**2+((Y-ey)/rh)**2+(tt/rw)**2); IE=len(F); car=np.maximum((np.sqrt(((Y-ey)/(rh*1.03))**2+((Z-ez-4)/(rw*1.02))**2)-1)*70,(ex-46)-aX); F[HP[0]]=np.minimum(F[HP[0]],car)   # the hair leaves the ear free
    F.append((1-q)*rt-7*np.exp(-(((Y-ey+8)/(rh*.5))**2+((tt-6)/(rw*.46))**2))*(n>0))
    if 'bun' in h: x0,y0,z0,rx,ry,rz=h['bun']; HP.append(len(F)); F.append((1-np.sqrt((X/rx)**2+((Y-y0)/ry)**2+((Z-z0)/rz)**2))*90)
    if 'ball' in h: x0,y0,z0,rx,ry,rz=h['ball']; F.append((1-np.sqrt((X/rx)**2+((Y-y0)/ry)**2+((Z-z0)/rz)**2))*100+4*np.sin(X/8)*np.sin(Y/8)*np.sin(Z/8))
    a=h['neck']; F.append(ell(I(a['w'])(ys),I(a['f'])(ys),I(a['b'])(ys),np.minimum(Y-a['w'][0][0]+90,a['w'][-1][0]-4-Y),2.1))
    A=np.stack([np.clip(f,-60,60) for f in F]).astype('f4'); s=5.0; M=A.max(0); U=M+s*np.log(np.exp((A-M)/s).sum(0)); U=gaussian_filter(U,.75); sg_=lambda I_:(lambda d:1/(1+np.exp(-np.clip(d/2.5,-30,30))))(A[I_].max(0)-A[[i for i in range(len(F)) if i not in I_]].max(0)); QH=sg_(HP); QE=sg_([IE])
    v,t,_,_=marching_cubes(U,0.0); G=lambda f:np.stack([map_coordinates(f,v.T,order=1)],0)[0]; nrm=lambda q:q/(np.linalg.norm(q,axis=1,keepdims=True)+1e-9); N=nrm(-np.stack([G(g) for g in np.gradient(U)],1)); us=gaussian_filter(np.clip(U,-60,60),4.5); NS=nrm(-np.stack([G(g) for g in np.gradient(us)],1)); p=np.stack([v[:,1]*st+xs[0],v[:,0]*st+ys[0],v[:,2]*st+zs[0]],1); n,ns=[np.stack([q[:,1],q[:,0],q[:,2]],1) for q in (N,NS)]; qh,qe=G(QH),G(QE); print(k,len(p),'points',len(t),'triangles')
    # ---- the drawings are pulled onto the shape
    T={}
    for vv in VW:           # colours reach beyond the outline
        a=V[vv]; m=cv2.erode((a[...,3]>235).astype('u1'),np.ones((5,5)))>0; ii=distance_transform_edt(~m,return_distances=False,return_indices=True); c=a[...,:3][ii[0],ii[1]]; T[vv]=np.where(m[...,None],c,cv2.GaussianBlur(c,(0,0),3))
    az=np.degrees(np.arctan2(ns[:,0]+.0012*p[:,0]*ns[:,1]**2,ns[:,2]+.0012*p[:,2]*ns[:,1]**2)); smp=lambda im,u,y:np.stack([map_coordinates(im[...,c].astype('f4'),[np.clip(y,0,1023),np.clip(u+512,0,1023)],order=1) for c in range(3)],1)
    def shot(col,deg,mir=False):
        """the shape seen from deg, half size, with the colours col of its points"""
        th=np.radians(deg); x=-p[:,0] if mir else p[:,0]; nx=-n[:,0] if mir else n[:,0]; u=x*np.cos(th)+p[:,2]*np.sin(th); d=-x*np.sin(th)+p[:,2]*np.cos(th); f=(-nx*np.sin(th)+n[:,2]*np.cos(th))>-.05; o=np.argsort(d[f]); iu=((u[f][o]+512)/2).astype(int); iy=(p[f][o,1]/2).astype(int); c=col[f][o]; im=np.zeros((514,514,3),'f4'); im[:]=60; al=np.zeros((514,514),bool)
        zb=np.full((514,514),-1e9)
        for dy in (0,1,-1):
            for dx in (0,1,-1): jy=np.clip(iy+dy,0,511); jx=np.clip(iu+dx,0,511); dd=d[f][o]-(6 if dx or dy else 0); np.maximum.at(zb,(jy,jx),dd)
        for dy in (1,-1,0):
            for dx in (1,-1,0): jy=np.clip(iy+dy,0,511); jx=np.clip(iu+dx,0,511); dd=d[f][o]-(6 if dx or dy else 0); g=dd>=zb[jy,jx]-9; im[jy[g],jx[g]]=c[g]; al[jy[g],jx[g]]=True
        return cv2.GaussianBlur(im[:512,:512],(0,0),1.0),al[:512,:512]
    def pull(src,ref,al,face=None):
        a=src; m=a[...,3:]/255.; s=cv2.resize((a[...,:3]*m+60*(1-m)).astype('u1'),(512,512),interpolation=cv2.INTER_AREA); r=ref.astype('u1'); g=[cv2.createCLAHE(2.0,(6,6)).apply(cv2.cvtColor(q,cv2.COLOR_BGR2GRAY)) for q in (r,s)]; d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(1); fl=d.calc(g[0],g[1],None); w=al.astype('f4'); mg=np.hypot(fl[...,0],fl[...,1]); w*=(mg<26); w*=np.exp(-(mg/14)**2); f2=np.stack([gaussian_filter(fl[...,i]*w,19)/(gaussian_filter(w,19)+1e-3) for i in (0,1)],-1); 
        if face is not None:      # a second, finer look at the face alone: brows, eyes and mouth have to meet exactly
            x5,y5=np.meshgrid(np.arange(512,dtype='f4'),np.arange(512,dtype='f4')); s2=cv2.remap(s,x5+f2[...,0].astype('f4'),y5+f2[...,1].astype('f4'),cv2.INTER_LINEAR); fl2=d.calc(g[0],cv2.createCLAHE(2.0,(6,6)).apply(cv2.cvtColor(s2,cv2.COLOR_BGR2GRAY)),None); m2=np.hypot(fl2[...,0],fl2[...,1]); w2=face*al*(m2<12); f3=np.stack([gaussian_filter(fl2[...,i]*w2,6)/(gaussian_filter(w2.astype('f4'),6)+.05) for i in (0,1)],-1); f2=f2+f3
        full=cv2.resize(f2,(1024,1024),interpolation=cv2.INTER_LINEAR)*2; return full.astype('f4'),mg[al].mean()
    mx,my=np.meshgrid(np.arange(1024,dtype='f4'),np.arange(1024,dtype='f4')); warp=lambda im,fl:cv2.remap(im,mx+fl[...,0],my+fl[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    aa=np.abs(az); sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1)); fr=smp(T['0'],p[:,0],p[:,1]); sd=smp(T['90'],p[:,2],p[:,1]); bk=smp(T['180'],-p[:,0],p[:,1]); w1=(1-sm(38,52,aa))*(1-(qe>.5)); w3=sm(128,142,aa)*(1-(qe>.5)); col=(fr*w1[:,None]+bk*w3[:,None]+sd*(1-w1-w3)[:,None]); PIC=[]
    for vv,deg,mir,nm in (('45',45,True,'45r'),('45',45,False,'45l'),('135',135,True,'135')):
        # u of a view from the right side of the figure (left in the front picture): x is mirrored, so that both sides use the same drawing
        ref,al=shot(col,deg,mir) if vv=='45' else shot(col,deg,True); fc=None
        if vv=='45': yy5,xx5=np.mgrid[0:512,0:512]; ey5=h['eye'][1]/2; ce=(512+.707*250)/2; fc=(1/(1+np.exp((np.abs(xx5-ce+8)-62)/6)))*(1/(1+np.exp((np.abs(yy5-(ey5+42))-105)/6)))
        fl,q=pull(V[vv],ref,al); T[nm]=warp(T[vv],fl)
        # the same light and colour in the large as the drawings beside it: compared over soft, wide areas, skin with skin only
        w5=cv2.resize(T[nm],(512,512),interpolation=cv2.INTER_AREA).astype('f4'); sk=lambda a:((a[...,2]>125)&(a[...,2]-a[...,0]>38)&(a[...,0]>60)); mk=(sk(w5)&sk(ref)&al).astype('f4'); B=lambda a:np.stack([gaussian_filter(a[...,c]*mk,16) for c in range(3)],-1)/(gaussian_filter(mk,16)[...,None]+1e-3); con=np.clip(gaussian_filter(mk,16)*3,0,1)[...,None]; ra=1+(np.clip(B(ref)/(B(w5)+1e-3),.72,1.35)-1)*con*gaussian_filter(sk(w5).astype('f4'),2)[...,None]; T[nm]=np.clip(T[nm]*cv2.resize(ra.astype('f4'),(1024,1024)),0,255).astype('u1'); print(k,nm,'moved by',round(float(q)*2,1),'px'); PIC+=[ref,cv2.resize(warp((V[vv][...,:3]*(V[vv][...,3:]/255.)+60*(1-V[vv][...,3:]/255.)).astype('u1'),fl),(512,512))]
    cv2.imwrite(f'../ep06/look/w/fit_{k}.jpg',np.hstack([q[:,60:460].astype('u1') for q in PIC])); T['0']=T['0']; names=dict(front='0',v45r='45r',v45l='45l',side='90',v135='135',back='180')
    for a,b in names.items(): cv2.imwrite(OUT+f'{k}_{a}.webp',T[b],[cv2.IMWRITE_WEBP_QUALITY,91])
    open(OUT+f'{k}.bin','wb').write(np.array([len(p),t.size],np.uint32).tobytes()+p.astype('f4').tobytes()+(n*32767).astype('i2').tobytes()+(b'\0\0' if len(p)%2 else b'')+t.astype('u4').tobytes()+(np.stack([qh,qe],1)*255).clip(0,255).astype('u1').tobytes()+(ns*127).round().clip(-127,127).astype('i1').tobytes())
for k in (sys.argv[1:] or H): build(k)
