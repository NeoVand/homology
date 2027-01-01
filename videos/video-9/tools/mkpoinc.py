p='../film/v1/src/routes/v9/poinc.ts'; s=open('ep09/poinc.old.ts').read(); L=s.split('\n')
i0=next(i for i,l in enumerate(L) if l.startswith('void main(){ vec2 u=(q*2.-1.)')); i1=next(i for i,l in enumerate(L) if l.startswith(' col+=T*night; o_=vec4(col,k); }`;'))
old=L[i0:i1+1]
dom=next(l for l in old if 'the domino that floats in the room' in l); gal0=next(l for l in old if l.strip().startswith('if(gal>.003)')); stars=next(l for l in old if 'for(int j=0;j<9;j++)' in l)
# the march to the domino finds only the place; what it looks like there is worked out once, afterwards
hitp=dom[dom.index('float e=.0006;'):dom.index('dx=tan(s); da=domK; break; }')]
DOM='''for(int z_=dOn?1:0;z_>0;z_--){ float a=dot(pm,D0),b=dot(vm,D0); vec3 H=hit(1.-a*a,-a*b,1.-b*b,.0150); int go=H.z<.0150&&H.x<X&&H.y>-X-.3?40:0; float s0=max(atan(H.x),-hf),s=s0,s9=atan(H.y)+.14; bool found=false; for(;go>0;go--){ vec4 P=pm*cos(s)+vm*sin(s); float cc=dot(P,D0); vec3 y=vec3(dot(P,D1),dot(P,D2),dot(P,D3))/max(.5,cc); float h=rb(y/domS)*domS,ft=max(1.5e-4,pix*abs(sin(l+hf+s))*.7); if(h<ft){ found=true; break; } s+=max(h*.9,ft*.5); if(s>hf||s>s9) break; }
   for(int z2=found?1:0;z2>0;z2--){ vec4 P=pm*cos(s)+vm*sin(s); float cc=dot(P,D0); vec3 y=vec3(dot(P,D1),dot(P,D2),dot(P,D3))/max(.5,cc); @HITP@ dx=tan(s); da=domK; } }'''.replace('@HITP@',hitp)
GR='float gr=.75+.25*sin(61.*y.x+37.*sin(53.*y.y))*sin(67.*y.y+31.*sin(47.*y.x));'; assert GR in gal0; gal0=gal0.replace(GR,'float gr=.52+.62*vn(y*120.)+.40*vn(y*310.+9.);')  # clouds of stars instead of a regular ripple
g1=gal0.strip(); assert g1.startswith('if(gal>.003){'); GAL='  for(int z_=gal>.003?1:0;z_>0;z_--){'+g1[len('if(gal>.003){'):]
st=stars.strip(); h0=st.index('for(int j=0;j<9;j++){ vec3 z='); head='for(int j=0;j<9;j++){ '
body=st[h0+len(head):].replace('ft=max(1e-4,pix*abs(sin(lx))*1.3)','ft=max(2e-5,pix*abs(sin(lx))*1.7)').replace('*exp(-pow(dm/max(ft,.0009),2.))*.9*clamp(.0011/ft,0.,1.)*1.2','*exp(-pow(dm/ft,2.))*(.30+.65*exp(-.9*lx))*smoothstep(.10,.35,lx)*smoothstep(.06,.22,abs(sin(lx)))'); zc=body[:body.index('float a1=dot(pm,Cn)')]
STARS='   int sb=0; for(int j=0;j<9;j++){ '+zc+'float a1=dot(pm,Cn),b1=dot(vm,Cn); if(a1*a1+b1*b1>.9988) sb|=1<<j; }\n   for(int z9=0;z9<9&&sb!=0;z9++){ int j=low(sb); sb&=sb-1; '+body
new=r'''// the nearest things on the way through one room, sorted (at most four). Note for the drawing on machines without a graphics card: there an "if" saves no time, only a loop that isn't entered does
float h0[12],h1[12],kx[4],kc[4]; int kt[4],ki[4]; vec3 gw; float g_X,g_l,g_R2,g_pix,g_RK,g_RK2;
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
int low(int b){ return int(log2(float(b&-b))+.5); }
float mnof(float A,float B,float C){ float D=C-A; return .5*(A+C-sqrt(D*D+4.*B*B)); }
void put(float x,float c,int t,int i){ for(int n=0;n<4;n++) if(x<kx[n]){ float x_=kx[n],c_=kc[n]; int t_=kt[n],i_=ki[n]; kx[n]=x; kc[n]=c; kt[n]=t; ki[n]=i; x=x_; c=c_; t=t_; i=i_; } }
vec3 eq(int j){ float a=h0[E[j].x],b=h0[E[j].y],a1=h1[E[j].x],b1=h1[E[j].y]; return vec3(a*a+b*b-a*b,a*a1+b*b1-.5*(a*b1+a1*b),a1*a1+b1*b1-a1*b1)*1.33333333; }
vec3 cq(int j){ vec3 a=vec3(h0[Cc[j].x],h0[Cc[j].y],h0[Cc[j].z]),b=vec3(h1[Cc[j].x],h1[Cc[j].y],h1[Cc[j].z]); float Sa=a.x+a.y+a.z,Sb=b.x+b.y+b.z; return vec3(2.*dot(a,a)-.5*Sa*Sa,2.*dot(a,b)-.5*Sa*Sb,2.*dot(b,b)-.5*Sb*Sb); }
void edge(int i){ vec3 e_=eq(i),H=hit(e_.x,e_.y,e_.z,g_R2); float lx=g_l+atan(H.x),ft=max(1.5e-4,g_pix*abs(sin(lx))),dm=asin(sqrt(max(0.,H.z))),cv=clamp((r-dm)/ft+.5,0.,1.); if(r<ft*.5) cv=clamp(1.-dm/ft,0.,1.)*clamp(2.*r/ft,0.,1.); cv*=wire;
 if(H.y>-g_X&&H.y<=g_X) gw+=mix(vec3(1.,.80,.50),(hue(HU[E[i].x])+hue(HU[E[i].y]))*.5,.35)*halo*wire*(exp(-dm/(.0040+.003*lx))*.20+exp(-dm/.030)*.030*smoothstep(.110,.075,dm))*smoothstep(.03,.25,lx)*exp(-pow(lx/fog,2.)); if(cv>.004&&H.x>-g_X-1e-5&&H.x<=g_X) put(H.x,cv,0,i); }
void corn(int i){ vec3 e_=cq(i),H=hit(e_.x,e_.y,e_.z,g_RK2); float lx=g_l+atan(H.x),ft=max(1.5e-4,g_pix*abs(sin(lx))),dm=asin(sqrt(max(0.,H.z))),cv=clamp((g_RK-dm)/ft+.5,0.,1.); if(g_RK<ft*.5) cv=clamp(1.-dm/ft,0.,1.)*clamp(2.*g_RK/ft,0.,1.); cv*=wire; if(cv>.004&&H.x>-g_X-1e-5&&H.x<=g_X) put(H.x,cv,1,i); }
void main(){ vec2 u=(q*2.-1.)*vec2(asp,1.)*tan(fov*.5); vec3 dir=normalize(vec3(u,-1.)); vec4 p=cam[3], v=cam[0]*dir.x+cam[1]*dir.y+cam[2]*dir.z; v=normalize(v-p*dot(p,v));
 float l=0.,T=1.,pix=px*tan(fov*.5); vec3 col=vec3(0.); vec4 D0=dom[3],D1=dom[0],D2=dom[1],D3=dom[2]; g_R2=sin(r)*sin(r); g_pix=pix; g_RK=r*2.3; g_RK2=sin(g_RK)*sin(g_RK); bool dOn=domK>.003;
 for(int i=0;i<20;i++){ vec3 P1=p.xyz*@W1@,P2=p.xyz*@W2@,V1=v.xyz*@W1@,V2=v.xyz*@W2@; float pw=p.w*SD,vw=v.w*SD; float s_;
  float @AB@; float tx=1e5; int ax=-1; @EXIT@ if(ax<0) break; tx=max(tx,1e-5);
  /* everything is measured from the middle of the way through this room */ float c_=inversesqrt(1.+tx*tx),ch=sqrt(.5+.5*c_),sh=tx*c_/(2.*ch),ex=atan(tx),hf=ex*.5; vec4 pm=p*ch+v*sh, vm=v*ch-p*sh; float X=sh/ch; @MID@
  for(int n=0;n<4;n++){ kx[n]=1e6; kc[n]=0.; kt[n]=-1; ki[n]=0; } g_X=X; g_l=l+hf; gw=vec3(0.); float T0=T; float dx=1e6; vec3 dc=vec3(0.); float da=0.;
  /* the domino that floats in the room */ @DOM@ if(dx>-X-1e-5&&dx<X) put(dx,da,3,0);
@GAL@
@STARS@
  /* which edges and corners come near at all */ int nr=@NEAR@,nc=@NEAC@,eb=wire>.003?@EDGES@:0,cb=wire>.003?@CORN@:0,e2=0,c2=0;
  for(int z=0;z<30&&eb!=0;z++){ int j=low(eb); eb&=eb-1; vec3 w=eq(j); if(mnof(w.x,w.y,w.z)<.0122) e2|=1<<j; } for(int z=0;z<30&&e2!=0;z++){ int j=low(e2); e2&=e2-1; edge(j); }
  for(int z=0;z<20&&cb!=0;z++){ int j=low(cb); cb&=cb-1; vec3 w=cq(j); if(mnof(w.x,w.y,w.z)<g_RK2*4.) c2|=1<<j; } for(int z=0;z<20&&c2!=0;z++){ int j=low(c2); c2&=c2-1; corn(j); }
  for(int z=thA>.003?1:0;z>0;z--){ /* the thread: the straight way through one door and back in through the other: a great circle, spanned by thP and thQ */ float a1=dot(pm,thP),a2=dot(pm,thQ),b1=dot(vm,thP),b2=dot(vm,thQ); float RT=sin(th)*sin(th); vec3 H=hit(1.-a1*a1-a2*a2,-a1*b1-a2*b2,1.-b1*b1-b2*b2,RT); float lx=l+hf+atan(H.x),ft=max(1.5e-4,pix*abs(sin(lx))),dm=asin(sqrt(max(0.,H.z))),cv=clamp((th-dm)/ft+.5,0.,1.)*thA; if(th<ft*.5) cv=clamp(1.-dm/ft,0.,1.)*clamp(2.*th/ft,0.,1.)*thA; if(H.y>-X&&H.y<=X) gw+=vec3(1.,.36,.56)*thA*(exp(-dm/(.004+.004*lx))*.5+exp(-dm/.03)*.10)*exp(-pow(lx/fog,2.)*.5)*smoothstep(.01,.15,lx); if(cv>.004&&H.x>-X-1e-5&&H.x<=X) put(H.x,cv,2,0); }
  for(int e=0;e<4;e++){ float bx=kx[e],bc=kc[e]; int bt=kt[e],bi=ki[e]; if(bt<0) break; float de=atan(bx),le=l+hf+de; vec4 P=pm*cos(de)+vm*sin(de),V=vm*cos(de)-pm*sin(de),N; vec3 base; float em=.06;
@SHADE@
   vec3 c; if(bt==3) c=dc; else { N-=P*dot(N,P); N/=max(1e-6,length(N)); c=shade(base,N,P,V,lamp,le,em); }
   float F=1.-exp(-pow(le/fog,2.)); c=mix(c,night,F*far_); col+=T*bc*c; T*=1.-bc; if(T<.01) break; }
  col+=gw*mix(T,T0,.35); if(T<.01) break;
  /* on through the wall: a pane of very thin coloured light, and the frame of the door; the door across has the same colour */
  p=pm*ch+vm*sh; v=vm*ch-pm*sh; l+=ex; vec3 Wx=W[ax]; { float m=1e3; @PANE@ int hi=HU[ax]; vec3 c=hue(hi); float a=pane*hueK[hi]*(.040+.34*exp(-m/.010)+.09*exp(-m/.040)),F=exp(-pow(l/fog,2.)*far_),nr=smoothstep(.0,.22,l); a*=F*mix(.25,1.,nr)*wire; /* doors that are still closed */ float cl=clamp(float(i)+1.-open_,0.,1.); if(i==0&&ax!=door) cl=max(cl,rest); if(cl>.001){ vec4 Nn=vec4(Wx*CD,-SD); col+=T*cl*wallc(c,m,abs(dot(Nn,v))); T*=1.-cl; } col+=T*a*c*1.05; T*=1.-a*.72; }
  if(l>6.28318||T<.01) break; vec4 B=vec4(-Wx*SR,CR); p=qm(B,p); v=qm(B,v); p/=length(p); v-=p*dot(p,v); v/=length(v); }
 col+=T*night; o_=vec4(col,k); }`;'''
sh0=next(i for i,l in enumerate(old) if l.strip().startswith('if(bt==0){')); SHADE='\n'.join(old[sh0:sh0+3])
g={'@W1@':'${(Math.cos(INR)/L0).toFixed(9)}','@W2@':'${(Math.cos(INR)*PH/L0).toFixed(9)}',
'@AB@':"${WALL.map((w,j)=>`a${j}=${lin(w,'P')}-pw,b${j}=${lin(w,'V')}-vw`).join(',')}",
'@EXIT@':"${WALL.map((_,j)=>`s_=b${j}>1e-7?-a${j}/b${j}:1e6; if(s_<tx&&s_>-1e-4){ tx=s_; ax=${j}; }`).join(' ')}",
'@MID@':"${WALL.map((_,j)=>`h0[${j}]=a${j}*ch+b${j}*sh; h1[${j}]=b${j}*ch-a${j}*sh;`).join(' ')}",
'@NEAR@':"${WALL.map((_,j)=>`(abs(h0[${j}])*ch-abs(h1[${j}])*sh<.112?${1<<j}:0)`).join('|')}",
'@NEAC@':"${WALL.map((_,j)=>`(abs(h0[${j}])*ch-abs(h1[${j}])*sh<g_RK*2.2?${1<<j}:0)`).join('|')}",
'@EDGES@':"(${EDGES.map(([a,b],i)=>`((nr&${(1<<a)|(1<<b)})==${(1<<a)|(1<<b)}?${1<<i}:0)`).join('|')})",
'@CORN@':"(${CORNERS.map(([a,b,c],i)=>`((nc&${(1<<a)|(1<<b)|(1<<c)})==${(1<<a)|(1<<b)|(1<<c)}?${1<<i}:0)`).join('|')})",
'@PANE@':"${WALL.map((w,j)=>`if(ax!=${j}&&dot(Wx,vec3(${[w.x,w.y,w.z].map(x=>x.toFixed(9)).join(',')}))>.2) m=min(m,-(h0[${j}]*ch+h1[${j}]*sh));`).join(' ')}",
'@DOM@':DOM,'@GAL@':GAL,'@STARS@':STARS,'@SHADE@':SHADE}
for k_,v_ in g.items(): new=new.replace(k_,v_)
import re; assert not re.search(r'@[A-Z0-9]+@',new)
L[i0:i1+1]=new.split('\n'); s='\n'.join(L); k="const arr = (v: number[][], t: string)"; assert s.count(k)==1
s=s.replace(k,"/** a wall's direction times a point, written out: every wall has one coordinate 0, one ±1 and one ±PH (P1 and P2 are the point times those two) */\nconst lin = (w: THREE.Vector3, P: string) => (['x', 'y', 'z'] as const).filter((c) => Math.abs(w[c]) > 1e-9).map((c) => `${w[c] < 0 ? '-' : '+'}${P}${Math.abs(w[c]) * L0 > 1.3 ? 2 : 1}.${c}`).join('');\n"+k)
# lists that are looked up with a changing number are uniforms: a constant list would be copied as a whole at every look
def r(x,y):
    global s
    assert s.count(x)==1,(s.count(x),x[:60]); s=s.replace(x,y)
r("const vec3 W[12]=vec3[12](${arr(WALL.map((v) => [v.x, v.y, v.z]), 'vec3')}); const int HU[12]=int[12](${HUE.join(',')});","uniform vec3 W[12]; uniform int HU[12];")
r("const ivec2 E[30]=ivec2[30](${EDGES.map((e) => `ivec2(${e})`).join(',')}); const ivec3 Cc[20]=ivec3[20](${CORNERS.map((e) => `ivec3(${e})`).join(',')});","uniform ivec2 E[30]; uniform ivec3 Cc[20];")
r("const u: any = { domS: { value: 0.75 },","const u: any = { W: { value: WALL.flatMap((v) => [v.x, v.y, v.z]) }, HU: { value: new Int32Array(HUE) }, E: { value: new Int32Array(EDGES.flat()) }, Cc: { value: new Int32Array(CORNERS.flat()) }, domS: { value: 0.75 },")
open(p,'w').write(s)
