# model.py : one hand as ONE surface. A distance field (palm, ball of the thumb, web, four fingers, thumb, wrist, forearm) with soft joins, posed by its joints.
# Units: cm. A right hand: the wrist at 0, fingers along +x, the back of the hand up (+y), the thumb at -z. A left hand is the mirror picture (z -> -z), made at the very end.
import numpy as np
from numba import njit,prange
from scipy.interpolate import PchipInterpolator as PI
def unit(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
def rot(ax,a):
    x,y,z=unit(ax); c,s=np.cos(a),np.sin(a); C=1-c; return np.array([[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]])
def frame(T,U): T=unit(T); U=np.asarray(U,float); U=unit(U-T*(U@T)); return np.stack([T,U,np.cross(T,U)])      # rows: along, up (to the back of the hand), side
# a person's hand: fingers in the order first, middle, ring, little. L = lengths of the three bones, r = half width at [knuckle, middle of bone 1, joint, middle of bone 2, joint, middle of bone 3, tip]
YOUNG=dict(L=np.array([[4.35,2.55,2.15],[4.80,2.95,2.25],[4.40,2.75,2.25],[3.50,2.05,2.00]]),r=np.array([.92,.965,.955,.905,.885,.84,.67]),k=np.array([1.,1.02,.97,.87]),knob=0.,bone=0.,tL=(4.5,3.3,2.75),tr=np.array([1.30,1.18,1.10,1.02,1.03,1.01,.74]),wrist=1.)
OLD=dict(YOUNG,L=YOUNG['L']*.99,r=np.array([.96,.80,.935,.725,.84,.735,.575]),knob=1.,bone=1.,tr=np.array([1.25,1.08,1.13,.95,1.05,.97,.70]),wrist=.97)
MCP=np.array([[7.75,.02,-2.58],[8.15,.20,-.74],[7.70,.10,1.13],[6.85,-.20,2.80]])
def seg(a,F,L,w,up,dn,e0,e1,g): return np.r_[a,F.ravel(),L,w,up,dn,e0,e1,g]     # w, up, dn : 4 values along it (half width, height to the back, height to the palm); e0,e1 = how far the ends reach
def fingers(H,pose):
    """the bones of the four fingers and of the thumb: lists of segments, and frames of the joints"""
    S=[]; J=[]
    for i in range(4):
        q=pose['f'][i]; F=frame([1,0,0],[0,1,0]); b=MCP[i]+np.array(pose.get('mcp',np.zeros((4,3)))[i]); sp=np.radians(q[3]); ro=np.radians(q[4] if len(q)>4 else 0); F=F@np.eye(3); F=(rot(F[1],-sp)@F.T).T; F=(rot(F[0],ro)@F.T).T; r=H['r']*H['k'][i]; fs=[]; js=[]
        for j in range(3):
            a=np.radians(q[j]); T=np.cos(a)*F[0]-np.sin(a)*F[1]; F=frame(T,np.cos(a)*F[1]+np.sin(a)*F[0]); L=H['L'][i][j]
            if j<2: w=np.interp([0,1/3,2/3,1],[0,.5,1],r[2*j:2*j+3]); up=w*np.array([[.88+.06*min(1,q[0]/55),.95,.96,.98],[.98,.95,.95,.98]][j]) ; dn=w*np.array([1,1.06,1.06,1.]) ; e0,e1=w[0],w[3]
            else: L=L-r[6]*.95; w=np.array([r[4],r[5]*1.01,r[5]*.97,r[6]*1.14]); up=w*np.array([1,.90,.80,.72]); dn=w*np.array([1,1.06,1.10,1.02]); e0,e1=w[0],r[6]*.95
            fs.append(seg(b,F,L,w,up,dn,e0,e1,0)); js.append((b.copy(),F.copy(),L,w,up)); b=b+F[0]*L
        S.append(np.array(fs)); J.append(js)
    c=np.array([1.7,-.75,-1.65])+np.array(pose.get('cmc',[0,0,0])); fs=[]; js=[]; r=H['tr']
    for j,(T,U) in enumerate(pose['t']):
        F=frame(T,U); L=H['tL'][j]
        if j<2: w=np.interp([0,1/3,2/3,1],[0,.5,1],r[2*j:2*j+3]); up=w*np.array([[.95,.9,.9,.93],[.93,.88,.87,.90]][j]); dn=w*np.array([1,1.02,1.02,.98]); e0,e1=w[0],w[3]
        else: L=L-r[6]*.95; w=np.array([r[4],r[5]*1.05,r[5]*1.02,r[6]*1.18]); up=w*np.array([.90,.76,.66,.60]); dn=w*np.array([.98,1.0,1.0,.90]); e0,e1=w[0],r[6]*.95
        fs.append(seg(c,F,L,w,up,dn,e0,e1,0)); js.append((c.copy(),F.copy(),L,w,up)); c=c+F[0]*L
    S.append(np.array(fs)); J.append(js); return S,J
@njit(fastmath=True)
def smin(a,b,k):
    if k<1e-6: return min(a,b)
    h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*h*k/6.
@njit(fastmath=True)
def cub(v,t):       # four values at 0,1/3,2/3,1, soft
    x=t*3.; i=min(2,int(x)); f=x-i; a=v[i]; b=v[i+1]; m0=(v[i+1]-v[i-1])*.5 if i>0 else v[1]-v[0]; m1=(v[i+2]-v[i])*.5 if i<2 else v[3]-v[2]; f2=f*f; f3=f2*f; return (2*f3-3*f2+1)*a+(f3-2*f2+f)*m0+(3*f2-2*f3)*b+(f3-f2)*m1
@njit(fastmath=True)
def dseg(s,x,y,z):
    x-=s[0]; y-=s[1]; z-=s[2]; a=x*s[3]+y*s[4]+z*s[5]; u=x*s[6]+y*s[7]+z*s[8]; v=x*s[9]+y*s[10]+z*s[11]; L=s[12]; t=min(1.,max(0.,a/L)); e=a-t*L
    w=cub(s[13:17],t); h=cub(s[17:21],t) if u>0 else cub(s[21:25],t); q=s[25] if e<0 else s[26]; rr=np.sqrt(e*e+u*u+v*v)+1e-9; R=rr/np.sqrt((e/q)**2+(u/h)**2+(v/w)**2+1e-12); return rr-R,t
@njit(fastmath=True)
def ell(c,x,y,z):
    x-=c[0]; y-=c[1]; z-=c[2]; a=(x*c[3]+y*c[4]+z*c[5])/c[12]; u=(x*c[6]+y*c[7]+z*c[8])/c[13]; v=(x*c[9]+y*c[10]+z*c[11])/c[14]; r=np.sqrt(x*x+y*y+z*z)+1e-9; q=np.sqrt(a*a+u*u+v*v)+1e-9; return r-r/q
@njit(fastmath=True)
def tri(t,x,y,z):
    # distance to a flat triangle
    def dot(a0,a1,a2,b0,b1,b2): return a0*b0+a1*b1+a2*b2
    best=1e9; ax,ay,az,bx,by,bz,cx,cy,cz=t[0],t[1],t[2],t[3],t[4],t[5],t[6],t[7],t[8]
    ux,uy,uz=bx-ax,by-ay,bz-az; vx,vy,vz=cx-ax,cy-ay,cz-az; nx,ny,nz=uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx; nn=nx*nx+ny*ny+nz*nz; px,py,pz=x-ax,y-ay,z-az
    d=dot(px,py,pz,nx,ny,nz); qx,qy,qz=px-nx*d/nn,py-ny*d/nn,pz-nz*d/nn; uu=dot(ux,uy,uz,ux,uy,uz); vv=dot(vx,vy,vz,vx,vy,vz); uv=dot(ux,uy,uz,vx,vy,vz); wu=dot(qx,qy,qz,ux,uy,uz); wv=dot(qx,qy,qz,vx,vy,vz); D=uu*vv-uv*uv; s=(vv*wu-uv*wv)/D; r=(uu*wv-uv*wu)/D
    if s>=0 and r>=0 and s+r<=1: return abs(d)/np.sqrt(nn)
    E=((ax,ay,az,bx,by,bz),(bx,by,bz,cx,cy,cz),(cx,cy,cz,ax,ay,az))
    for e in E:
        ex,ey,ez=e[3]-e[0],e[4]-e[1],e[5]-e[2]; wx,wy,wz=x-e[0],y-e[1],z-e[2]; h=min(1.,max(0.,(wx*ex+wy*ey+wz*ez)/(ex*ex+ey*ey+ez*ez))); best=min(best,(wx-ex*h)**2+(wy-ey*h)**2+(wz-ez*h)**2)
    return np.sqrt(best)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
@njit(fastmath=True)
def sst(a,b,x): t=min(1.,max(0.,(x-a)/(b-a))); return t*t*(3-2*t)
@njit(fastmath=True)
def tab(T,c,t):     # table over 0..1
    n=T.shape[0]-1; x=t*n; i=min(n-1,max(0,int(x))); f=x-i; return T[i,c]*(1-f)+T[i+1,c]*f
@njit(parallel=True,fastmath=True)
def field(xs,ys,zs,Fg,Th,Pt,Pl,arch,Wt,Wm,El,Ek,Tr,Tk,Ca,Cr,bk):
    """Fg: 4 fingers x 3 bones; Th: thumb; Pt: the palm (table over its length), Pl: its x range; Wt: forearm (table), Wm: its frame+length; El: ellipsoids, Ek: how softly each joins; Tr: web between thumb and first finger; Ca: tendons (capsules)"""
    nx,ny,nz=len(xs),len(ys),len(zs); D=np.empty((nx,ny,nz),np.float32)
    for i in prange(nx):
        x=xs[i]
        for j in range(ny):
            y=ys[j]
            for k in range(nz):
                z=zs[k]
                # the palm
                zc=z-.15; yy=y+arch*zc*zc; xx=x+(.105*zc*zc if zc>0 else .042*zc*zc); t=min(1.,max(0.,(xx-Pl[0])/(Pl[1]-Pl[0]))); e=(xx-Pl[0])-t*(Pl[1]-Pl[0]); w=tab(Pt,0,t); v=z-tab(Pt,1,t); u=yy-tab(Pt,4,t); h=tab(Pt,2,t) if u>0 else tab(Pt,3,t); rr=np.sqrt(e*e+u*u+v*v)+1e-9; q=(abs(v/w)**2.6+abs(u/h)**2.6)**(2/2.6)+(e/(1.3 if e<0 else .8))**2; d=rr-rr/np.sqrt(q+1e-12)
                # the forearm
                X=x-Wm[0]; Y=y-Wm[1]; Z=z-Wm[2]; a=X*Wm[3]+Y*Wm[4]+Z*Wm[5]; u=X*Wm[6]+Y*Wm[7]+Z*Wm[8]; v=X*Wm[9]+Y*Wm[10]+Z*Wm[11]; t=min(1.,max(0.,a/Wm[12])); e=a-t*Wm[12]; w=tab(Wt,0,t); h=tab(Wt,1,t) if u>0 else tab(Wt,2,t); rr=np.sqrt(e*e+u*u+v*v)+1e-9; q=(abs(v/w)**2.3+abs(u/h)**2.3)**(2/2.3)+(e/1.6)**2; d=smin(d,rr-rr/np.sqrt(q+1e-12),2.3)
                for m in range(El.shape[0]): d=smin(d,ell(El[m],x,y,z),Ek[m])
                for m in range(Ca.shape[0]):
                    c=Ca[m]; X=x-c[0]; Y=y-c[1]; Z=z-c[2]; h=min(1.,max(0.,(X*c[3]+Y*c[4]+Z*c[5])/(c[3]**2+c[4]**2+c[5]**2))); d=smin(d,np.sqrt((X-h*c[3])**2+(Y-h*c[4])**2+(Z-h*c[5])**2)-(c[6]*(1-h)+c[7]*h),Cr)
                d=smin(d,tri(Tr,x,y,z)-Tk[0],Tk[1])
                # the thumb
                a0,t0=dseg(Th[0],x,y,z); a1,t1=dseg(Th[1],x,y,z); a2,t2=dseg(Th[2],x,y,z); b=smin(smin(a1,a2,.22),a0,.5); kk=1.1*(1-sst(.0,.5,t1))+.07; d=smin(d,b,kk)
                for f in range(4):
                    a0,t0=dseg(Fg[f,0],x,y,z); a1,t1=dseg(Fg[f,1],x,y,z); a2,t2=dseg(Fg[f,2],x,y,z); b=smin(smin(a0,a1,.20),a2,.20); kk=bk*(1-sst(.18,.56,t0))+.07; d=smin(d,b,kk)
                D[i,j,k]=d
    return D
def parts(H,pose):
    S,J=fingers(H,pose); A=pose.get('arch',.045); X=np.linspace(0,1,41); st=[-1.6,.2,1.2,2.5,4.0,5.5,7.0,7.95]
    P=[PI(st,v)(st[0]+X*(st[-1]-st[0])) for v in ([2.00,2.44,2.70,3.06,3.38,3.58,3.64,3.42],[0.,0.,.03,.10,.14,.16,.16,.16],[.95,1.20,1.25,1.20,1.12,1.08,1.02,.80],[1.0,1.32,1.42,1.42,1.28,1.15,1.05,.82],[0,0,.02,.05,.06,.08,.10,.10])]
    # the forearm runs back from the wrist: its direction in the hand's frame
    k=H['wrist']; fd=unit(pose.get('arm',[-1,0,0])); fu=np.array(pose.get('armup',[0,1,0.])); Fm=frame(fd,fu); Lf=pose.get('len',9.); g=np.linspace(0,1,41); wt=np.stack([PI([0,.12,.3,.6,1],np.array(v)*k)(g) for v in ([2.20,2.42,2.56,2.76,2.95],[1.05,1.34,1.54,1.80,2.05],[1.15,1.40,1.56,1.80,2.05])],1); Wm=np.r_[np.zeros(3),Fm.ravel(),Lf]
    tm=J[4][0]; mc,mF,mL=tm[0],tm[1],tm[2]; El=[]; Ek=[]
    # ball of the thumb: along its first bone, towards the palm
    c=mc+mF[0]*mL*.40-mF[1]*.35+np.array([0,-.10,.35]); El.append(np.r_[c,mF.ravel(),[2.75,1.22,1.45]]); Ek.append(1.3)
    El.append(np.r_[[3.0,-.95,2.35],np.stack([unit([1,.05,.10]),unit([-.05,1,0]),unit([-.1,0,1])]).ravel(),[3.2,1.10,1.22]]); Ek.append(1.3)
    # the muscle between the thumb and the first finger
    c0=mc+mF[0]*2.0+np.array([.5,.55,.35]); c1=MCP[0]+np.array([-.55,.02,.02]); dd=c1-c0; El.append(np.r_[(c0+c1)/2,frame(dd,[0,1,0]).ravel(),[np.linalg.norm(dd)/2+.9,.86,.84]]); Ek.append(1.0)
    # the soft pads in front of the knuckles, on the side of the palm
    for i in range(4): a,F,L=J[i][0][:3]; El.append(np.r_[a+F[0]*.55*H['k'][i]-F[1]*.32,F.ravel(),[1.35,.82*H['k'][i],.95*H['k'][i]]]); Ek.append(.8)
    if H['bone']: 
        for i in range(4): a,F,L=J[i][0][:3]; El.append(np.r_[a+np.array([-.05,.50,0]),F.ravel(),[.62,.56,.55]]); Ek.append(.55)
    else:
        for i in range(4): a,F,L=J[i][0][:3]; g_=min(1,max(0,-F[0][1])/.75); El.append(np.r_[a+np.array([-.10,-.06+.20*g_,0]),F.ravel(),[.90,.58,.70]]); Ek.append(.9)
    ia,iF,iL=J[0][0][:3]; pa,pF,pL=J[4][1][:3]; w=pose.get('web',(.10,.16)); Tr=np.r_[mc+mF[0]*.9+np.array([.4,.35,.2]),ia+iF[0]*w[0]*iL-iF[1]*.15+iF[2]*.1,pa+pF[0]*w[1]*pL]
    Ca=[]
    for i in range(4): a=J[i][0][0]; z0=a[2]*.42+.1; b=np.array([2.6,1.06+.02*H['bone']-A*(z0-.15)**2,z0]); e=a+np.array([-.5,.62,0]); Ca.append(np.r_[b,e-b,.22,.36] if H['bone'] else np.r_[b-[0,.10,0],e-b-[0,.12,0],.06,.16])
    return dict(Fg=np.array(S[:4]),Th=S[4],Pt=np.stack(P,1),Pl=np.array([st[0],st[-1]]),arch=float(A),Wt=wt,Wm=Wm,El=np.array(El),Ek=np.array(Ek),Tr=Tr,Tk=np.array([.52,1.25]),Ca=np.array(Ca),Cr=.36 if H['bone'] else .5,bk=1.25),J
