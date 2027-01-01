// Space from the inside. Three spaces built of cubes: 4 around every edge (flat), 5 (hyperbolic), 3 (closed, only eight cubes in all).
// Every picture point follows the straightest way through that space, cube by cube; nothing is faked: what is far away looks as small as it would look to somebody in there.
// K = 0, -1, +1. Points are 4-vectors: (x, y, z, w) with x²+y²+z²+K⁻¹w² … : flat w = 1; hyperbolic x²+y²+z²-w² = -1; closed x²+y²+z²+w² = 1
import { THREE, type Stage } from './kit';
export type Kind = 'flat' | 'hyp' | 'ball';
/** half the width of a cube */
export const HALF: Record<Kind, number> = { flat: 0.56, hyp: Math.asinh(Math.sqrt(Math.cos((2 * Math.PI) / 5))), ball: Math.PI / 4 };
export const AROUND: Record<Kind, number> = { flat: 4, hyp: 5, ball: 3 };
const KN: Record<Kind, number> = { flat: 0, hyp: -1, ball: 1 }, C = (k: Kind, x: number) => (k === 'flat' ? 1 : k === 'hyp' ? Math.cosh(x) : Math.cos(x)), S = (k: Kind, x: number) => (k === 'flat' ? x : k === 'hyp' ? Math.sinh(x) : Math.sin(x));
/** a step of length d along axis i (0, 1, 2), as a matrix */
export function step(k: Kind, i: number, d: number) { const m = new THREE.Matrix4().identity(), e = m.elements, c = C(k, d), s = S(k, d); e[i * 4 + i] = c; e[12 + i] = s; e[i * 4 + 3] = k === 'hyp' ? s : k === 'ball' ? -s : 0; e[15] = c; return m; }
export const turn = (x: number, y: number, z = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
export const chain = (...M: THREE.Matrix4[]) => M.reduce((a, b) => a.multiply(b), new THREE.Matrix4());
/** where a point of the space (given by the matrix that takes the middle of the first cube there) stands in the picture of the camera M; straight sight */
export function look(k: Kind, M: THREE.Matrix4, P: THREE.Matrix4, fov = 62): [number, number, number] { const J = new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, k === 'hyp' ? -1 : 1), inv = k === 'flat' ? M.clone().invert() : J.clone().multiply(M.clone().transpose()).multiply(J), v = new THREE.Vector4(0, 0, 0, 1).applyMatrix4(inv.multiply(P)), f = 540 / Math.tan((fov * Math.PI) / 360); return [960 + (f * v.x) / -v.z, 540 - (f * v.y) / -v.z, -v.z]; }
const frag = `precision highp float; precision highp int;
uniform int kind; uniform float d, fov, k, t, fog, r, glow, px, headK, nE, rim, halo, knot_; uniform mat4 cam, headI; uniform vec4 lamp, head; uniform vec3 night, near_, mid_, far_; uniform float pane[5]; uniform vec4 cen[5];
varying vec2 q; float K, CD, SD, G, R2, RK;
float dt(vec4 a, vec4 b){ float w = a.w*b.w; return dot(a.xyz,b.xyz) + K*w; }
float cs(float x){ return kind==0 ? 1. : kind==1 ? cosh(x) : cos(x); } float sn(float x){ return kind==0 ? x : kind==1 ? sinh(x) : sin(x); }
float atn(float x){ return kind==0 ? x : kind==1 ? atanh(clamp(x,-.9999999,.9999999)) : atan(x); }
float asn(float x){ return kind==0 ? x : kind==1 ? asinh(x) : asin(clamp(x,-1.,1.)); }
float dist(vec4 a, vec4 b){ if(kind==0) return length(a.xyz-b.xyz); float c = dt(a,b); return kind==1 ? acosh(max(1.,-c)) : acos(clamp(c,-1.,1.)); }
void go(inout vec4 p, inout vec4 v, float x){ float c=cs(x), z=sn(x); vec4 a=p*c+v*z; v = kind==0 ? v : kind==1 ? p*z+v*c : v*c-p*z; p = a; }
void clean(inout vec4 p, inout vec4 v){ if(kind==1){ p/=sqrt(max(1e-9,-dt(p,p))); v+=p*dt(p,v); v/=sqrt(dt(v,v)); } else if(kind==2){ p/=length(p); v-=p*dot(p,v); v/=length(v); } else { p.w=1.; v.w=0.; v.xyz=normalize(v.xyz); } }
mat4 shift(int i, float s){ float c = cs(2.*d), z = s*sn(2.*d); mat4 m = mat4(1.); float b = kind==0 ? 0. : kind==1 ? z : -z; if(i==0){ m[0][0]=c; m[3][0]=z; m[0][3]=b; } else if(i==1){ m[1][1]=c; m[3][1]=z; m[1][3]=b; } else { m[2][2]=c; m[3][2]=z; m[2][3]=b; } m[3][3]=c; return m; }
// the way in (x), and the nearest point (y), of a ray to something whose sn²(distance) is (A+2Bx+Cx²)/(1+Kx²); z: that smallest sn²
vec3 hit(float A, float B, float C, float R, float far){ float D = C-K*A, w = sqrt(max(0.,D*D+4.*K*B*B)), x1 = abs(D)+w>1e-9 ? -2.*B/(D+(D<0.?-w:w)) : 0.; if(D<0.) x1 = abs(x1)>1e-6 ? -1./(K*x1) : 1e6; float mn = (A+2.*B*x1+C*x1*x1)/(1.+K*x1*x1); if(mn>far) return vec3(1e7,x1,mn); float a = C-K*R, c = A-R, q_ = B*B-a*c; float x0 = x1; if(q_>0. && mn<R) { float s_=sqrt(q_); float e1=(-B-s_)/a, e2=(-B+s_)/a; x0 = min(e1,e2); if(a<0.) x0 = (abs(e1-x1)<abs(e2-x1)) ? e1 : e2; if(x0>x1) x0 = min(e1,e2); } return vec3(x0, x1, mn); }
float el(vec3 p, vec3 c, vec3 s){ vec3 z=(p-c)/s; float l=length(z); return (l-1.)*min(s.x,min(s.y,s.z))*.9; }
float sm(float a, float b, float h_){ float x = clamp(.5+.5*(b-a)/h_,0.,1.); return mix(b,a,x) - h_*x*(1.-x); }
float headS(vec3 p){ p/=.15; vec3 s=vec3(abs(p.x),p.yz); float e = el(p,vec3(0.,.15,0.),vec3(.50,.48,.58)); e = sm(e, el(p,vec3(0.,-.02,-.62),vec3(.28,.24,.40)), .25); e = sm(e, el(p,vec3(0.,-1.15,.26),vec3(.42,1.1,.46)), .3); vec3 a=s-vec3(.30,.74,.08); float ca=cos(.22),sa=sin(.22); a.xy=mat2(ca,-sa,sa,ca)*a.xy; e = sm(e, el(a,vec3(0.),vec3(.12,.50,.085)), .07); return e*.15; }
void main(){
  K = kind==0 ? 0. : kind==1 ? -1. : 1.; CD = kind==0 ? 1. : cs(d); SD = kind==0 ? d : sn(d); G = kind==0 ? 0. : -K*-SD*SD; if(kind==1) G=-SD*SD; if(kind==2) G=SD*SD; R2 = sn(r)*sn(r); RK = r*knot_; float FAR = pow(sn(kind==0?.28:.28),2.);
  vec2 u = (q*2.-1.)*vec2(16./9.,1.)*tan(fov*.5); vec3 dir = normalize(vec3(u,-1.)); vec4 p = cam[3], v = cam[0]*dir.x + cam[1]*dir.y + cam[2]*dir.z;
  vec4 L = lamp, Hp = head; vec4 CC[5]; int NE=int(nE); for(int i=0;i<5;i++) CC[i]=cen[i]; mat4 HI = headI; clean(p,v);
  for(int i=0;i<6;i++){ int b=-1; float mh=1e-6, g=1.; for(int j=0;j<3;j++){ float h=abs(p[j])*CD-(kind==0?d:p.w*SD); if(h>mh){ mh=h; b=j; g=sign(p[j]); } } if(b<0) break; mat4 B=shift(b,-g); p=B*p; v=B*v; L=B*L; Hp=B*Hp; for(int n_=0;n_<5;n_++) CC[n_]=B*CC[n_]; if(headK>.001) HI=HI*shift(b,g); }
  int dbg=0; float l = 0., T = 1.; vec3 col = vec3(0.); float pix = px*tan(fov*.5), end = kind==2 ? 6.45 : fog*(kind==1?2.7:3.4);
  // corner: where three walls meet
  float be = G/((1.-G)*(1.+2.*G)), al = 1./(1.-G);
  for(int i=0;i<44;i++){
    // how far to the wall of this cube
    vec3 w0 = p.xyz*CD, w1 = v.xyz*CD; float pw = p.w*SD, vw = v.w*SD; if(kind==0){ pw = d; vw = 0.; } float ex = 1e5; int ax=-1; float sg=1.;
    for(int j=0;j<3;j++) for(int z=0;z<2;z++){ float s = z==0?1.:-1.; float a0 = s*w0[j]-pw, a1 = s*w1[j]-vw; float x = kind==0 ? (a1>1e-7 ? -a0/a1 : 1e5) : kind==1 ? (a1>-a0+1e-7*0.-0. && a1>1e-7 && -a0<a1 ? atanh(clamp(-a0/a1,-.9999999,.9999999)) : 1e5) : atan(-a0,a1); if(kind==2){ if(x<1e-5) x += 3.14159265; if(a0>-1e-6 && a1<0.) x = 1e5; } if(x<ex && x>-1e-4){ ex=x; ax=j; sg=s; } }
    if(ax<0) break; ex = max(ex,1e-5); float hf = ex*.5; go(p,v,hf); float X_ = kind==0 ? hf : kind==1 ? tanh(hf) : tan(hf);
    // everything in this cube, from the front to the back
    vec3 a0 = p.xyz*CD, a1 = v.xyz*CD; pw = kind==0 ? d : p.w*SD; vw = kind==0 ? 0. : v.w*SD; float last = -X_-1e-5;
    vec3 gw=vec3(0.); float T0=T; for(int e=0;e<4;e++){ float bx = 1e6, bm = 0., bc = 0.; int bt=-1; vec4 bn = vec4(0.);
      for(int j=0;j<3;j++){ int o = j==2?0:j+1; for(int z=0;z<4;z++){ float s1 = (z&1)==0?1.:-1., s2 = (z&2)==0?1.:-1.; float h0=s1*a0[j]-pw, h1=s1*a1[j]-vw, g0=s2*a0[o]-pw, g1=s2*a1[o]-vw; float iv=1./(1.-G*G);
        float A=(h0*h0+g0*g0-2.*G*h0*g0)*iv, B=(h0*h1+g0*g1-G*(h0*g1+h1*g0))*iv, C=(h1*h1+g1*g1-2.*G*h1*g1)*iv; vec3 H = hit(A,B,C,R2,FAR); if(H.x>1e6) continue; float lx = l+hf+atn(H.x), ft = max(2e-4, pix*abs(sn(lx))); float dm = asn(sqrt(max(0.,H.z))); float cv = clamp((r-dm)/ft+.5,0.,1.); if(r<ft*.5) cv = clamp(1.-dm/ft,0.,1.)*clamp(2.*r/ft,0.,1.); if(e==0 && H.y>-X_ && H.y<=X_){ float zf=lx/fog, F=exp(-pow(zf/1.9,2.)); vec3 b_=mix(mix(near_,mid_,smoothstep(0.,.9,zf)),far_,smoothstep(.8,2.0,zf)); gw += b_*F*halo*(exp(-dm/(.008+.006*lx))*.30+exp(-dm/.060)*(kind==0?.035:.055))*smoothstep(.10,.55,lx); } if(cv>.004 && H.x>last && H.x<=X_ && H.x<bx){ bx=H.x; bm=dm; bc=cv; bt=0; float ph=h0+h1*H.x, pg=g0+g1*H.x; bn=vec4(float(j),s1,s2,ph); } } }
      for(int z=0;z<8;z++){ vec3 s = vec3((z&1)==0?1.:-1.,(z&2)==0?1.:-1.,(z&4)==0?1.:-1.), h0=s*a0-pw, h1=s*a1-vw; float S0=h0.x+h0.y+h0.z, S1=h1.x+h1.y+h1.z; float A=al*dot(h0,h0)-be*S0*S0, B=al*dot(h0,h1)-be*S0*S1, C=al*dot(h1,h1)-be*S1*S1; float RR=sn(RK)*sn(RK); vec3 H=hit(A,B,C,RR,FAR*2.); if(H.x>1e6) continue; float lx=l+hf+atn(H.x), ft=max(2e-4,pix*abs(sn(lx))), dm=asn(sqrt(max(0.,H.z))), cv=clamp((RK-dm)/ft+.5,0.,1.); if(RK<ft*.5) cv=clamp(1.-dm/ft,0.,1.)*clamp(2.*RK/ft,0.,1.); if(cv>.004 && H.x>last && H.x<=X_ && H.x<bx){ bx=H.x; bm=dm; bc=cv; bt=1; bn=vec4(s,0.); } }
      if(bt<0) break; dbg++; last = bx+1e-5; float de = atn(bx), le = l+hf+de; vec4 P=p, V=v; go(P,V,de); vec4 N; float knot=0.;
      if(bt==0){ int j=int(bn.x+.5), o=j==2?0:j+1; vec4 n1=vec4(0.), n2=vec4(0.); n1[j]=bn.y*CD; n2[o]=bn.z*CD; if(kind!=0){ n1.w = kind==1 ? SD : -SD; n2.w=n1.w; } float h = bn.y*P[j]*CD-(kind==0?d:P.w*SD), g = bn.z*P[o]*CD-(kind==0?d:P.w*SD); N = (h*(n1-G*n2)+g*(n2-G*n1)); }
      else { knot=1.; vec3 h = bn.xyz*P.xyz*CD-(kind==0?d:P.w*SD); float S=h.x+h.y+h.z; vec3 cf = al*h-be*S; N = vec4(cf*bn.xyz*CD, kind==0?0.:(kind==1?SD:-SD)*(cf.x+cf.y+cf.z)); }
      float np = dt(N,P); if(kind!=0) N += (kind==1?1.:-1.)*np*P; float nl = sqrt(max(1e-12,dt(N,N))); N/=nl; float f = clamp(-dt(N,V),0.,1.);
      float dl = dist(P,L); vec4 tl = L-P*(kind==0?1.:cs(dl)); float tn = sqrt(max(1e-9,dt(tl,tl))); float ln = max(0.,dt(tl,N)/tn), la = glow/(.10+1.9*dl*dl);
      float zf = le/fog; vec3 base = mix(mix(near_,mid_,smoothstep(0.,1.,zf)),far_,smoothstep(.8,2.2,zf)); base = mix(base,vec3(1.,.79,.42),knot*.95); float own = 1./(1.+.5*le*le), fr = pow(1.-f,2.6);
      float em = smoothstep(.25,.9,zf); vec3 c = base*em*(1.0+.5*f) + base*(1.-.75*em)*(.13+.60*f*(own+.30)+1.1*ln*la) + vec3(1.,.84,.56)*ln*ln*la*.5 + base*fr*.60 + vec3(1.)*pow(f,60.)*.25*(own+.2) + knot*vec3(1.,.70,.32)*.40; float F = 1.-exp(-pow(le/fog/1.75,2.)); if(kind==2) F*=.72; c = mix(c,night,F); col += T*bc*c; T *= 1.-bc; if(T<.01) break; }
    col += gw*mix(T,T0,.35);
    if(T<.01) break;
    // somebody's own head
    if(headK>.001 && dist(p,Hp)<1.2){ vec4 P=p, V=v; go(P,V,-hf); float s=0., mn=1e3; for(int z=0;z<60;z++){ float dd=dist(P,Hp); float h; vec3 hl=vec3(0.); if(dd>.45) h=dd-.40; else { hl=(HI*P).xyz*dd/max(1e-4,sn(dd)); h=headS(hl); } float ft=max(2e-4,pix*abs(sn(l+s))); if(h<ft && l+s>.5 && dd<.45){ float e=.0015; vec3 n=normalize(vec3(headS(hl+vec3(e,0,0))-h,headS(hl+vec3(0,e,0))-h,headS(hl+vec3(0,0,e))-h)); vec3 w=normalize((HI*V).xyz); float f=max(0.,-dot(n,w)); float wl=.84+.16*sin(95.*hl.x+9.*sin(61.*hl.y))*sin(88.*hl.y+8.*sin(73.*hl.z)); vec3 c=vec3(.97,.90,.79)*(.20+.85*f)*wl+vec3(.45,.55,1.)*pow(1.-f,3.)*.4; col+=T*headK*c; T*=1.-headK; break; } s+=max(h*.9,ft); if(s>ex) break; go(P,V,max(h*.9,ft)); } }
    l += ex; if(l>end) break; go(p,v,hf);
    // through the wall; the walls around the marked edge are panes of coloured light
    for(int n_=0;n_<5;n_++){ if(n_>=NE) break; if(pane[n_]>.001 && dist(CC[n_],vec4(0.,0.,0.,1.))<.1){ vec3 c = n_==0?vec3(.98,.72,.34):n_==1?vec3(.30,.80,.78):n_==2?vec3(.66,.54,1.):n_==3?vec3(.95,.45,.66):vec3(.46,.70,1.); float a = pane[n_]*.15; col += T*a*c*1.25; T*=1.-a; } }
    mat4 B = shift(ax,-sg); p=B*p; v=B*v; L=B*L; Hp=B*Hp; for(int n_=0;n_<5;n_++) CC[n_]=B*CC[n_]; if(headK>.001) HI = HI*shift(ax,sg); clean(p,v);
  }
  col += T*night; if(px<0.) col=vec3(float(dbg)*.1,l*.15,T); gl_FragColor = vec4(col, k);
}`;
export function inside(s: Stage, order = 2) {
	const u: any = { kind: { value: 0 }, d: { value: 0.56 }, fov: { value: 1.1 }, k: { value: 1 }, t: { value: 0 }, fog: { value: 2.4 }, r: { value: 0.022 }, rim: { value: 0 }, halo: { value: 1 }, knot_: { value: 2.6 }, glow: { value: 0.5 }, px: { value: 2 / 2160 }, cam: { value: new THREE.Matrix4() }, lamp: { value: new THREE.Vector4(0, 0, 0, 1) }, head: { value: new THREE.Vector4(0, 0, 0, 1) }, night: { value: new THREE.Color(0.027, 0.045, 0.118) }, pane: { value: [0, 0, 0, 0, 0] }, cen: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 0, 1)) }, near_: { value: new THREE.Color(1.0, 0.86, 0.60) }, mid_: { value: new THREE.Color(0.36, 0.80, 0.92) }, far_: { value: new THREE.Color(0.50, 0.38, 1.0) }, headK: { value: 0 }, headI: { value: new THREE.Matrix4() }, nE: { value: 5 } };
	const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: frag })); m.frustumCulled = false; m.renderOrder = order; s.add(m);
	return { m, u, at(t: number, kind: Kind, k: number, cam: THREE.Matrix4, q: { halo?: number; fov?: number; fog?: number; r?: number; glow?: number; lamp?: THREE.Matrix4; pane?: number[]; cen?: THREE.Matrix4[]; head?: THREE.Matrix4; headK?: number } = {}) { m.visible = k > 0.003; u.kind.value = kind === 'flat' ? 0 : kind === 'hyp' ? 1 : 2; u.d.value = HALF[kind]; u.k.value = k; u.t.value = t; u.cam.value.copy(cam); u.fov.value = ((q.fov ?? 62) * Math.PI) / 180; u.fog.value = q.fog ?? (kind === 'flat' ? 3.2 : kind === 'hyp' ? 2.15 : 3.4); u.r.value = q.r ?? 0.013; u.halo.value = q.halo ?? 1; u.glow.value = q.glow ?? 0.5; const c0 = new THREE.Vector4(0, 0, 0, 1); u.lamp.value.copy(c0).applyMatrix4(q.lamp ?? cam); (q.pane ?? [0, 0, 0, 0, 0]).forEach((x, i) => (u.pane.value[i] = x)); (q.cen ?? []).forEach((M, i) => u.cen.value[i].copy(c0).applyMatrix4(M)); u.nE.value = (q.cen ?? []).length; u.headK.value = q.headK ?? 0; if (q.head) { u.head.value.copy(c0).applyMatrix4(q.head); const J = new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, kind === 'hyp' ? -1 : 1); u.headI.value.copy(kind === 'flat' ? q.head.clone().invert() : J.clone().multiply(q.head.clone().transpose()).multiply(J)); } const h = (s as any).gl?.domElement?.height ?? 2160; u.px.value = 2 / h; } };
}
/** the cubes around one edge (the one where the walls +x and +y meet), one after the other: how to get from the first cube to the n-th */
export function star(k: Kind) { const n = AROUND[k], d = HALF[k], R: THREE.Matrix4[] = [new THREE.Matrix4()]; /* turn about the edge: go to the edge, turn by 360°/n, come back */ let M = new THREE.Matrix4(); const e = C(k, 0) && edgeAt(k), rot = chain(e, new THREE.Matrix4().makeRotationZ((2 * Math.PI) / n), inverse(k, e)); for (let i = 1; i < n; i++) { M = M.clone().multiply(rot); R.push(M.clone()); } void d; return R; }
export const inverse = (k: Kind, M: THREE.Matrix4) => { if (k === 'flat') return M.clone().invert(); const J = new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, k === 'hyp' ? -1 : 1); return J.clone().multiply(M.clone().transpose()).multiply(J); };
/** the middle of that edge, seen from the middle of the cube: 45° between x and y, as far away as the edge is */
export function edgeAt(k: Kind) { const d = HALF[k], l = k === 'flat' ? d * Math.SQRT2 : k === 'hyp' ? Math.atanh(Math.tanh(d) * Math.SQRT2) : Math.atan(Math.tan(d) * Math.SQRT2), r = new THREE.Matrix4().makeRotationZ(Math.PI / 4); return chain(r, step(k, 0, l), r.clone().invert()); }
