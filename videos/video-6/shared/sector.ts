// a slice of a circle as ONE drawing: the glass, its two sides and its rim are one outline of light. The rim stops flush with the outer edge of
// the sides, the corners are true corners, nothing sticks out and nothing is drawn twice; the rest of the circle goes on where the slice ends.
import { THREE } from './kit5';
import { SPEC, LINE2 } from '../v1/thread';
import { color, type PaletteName } from '$lib/three/materials';
const col = (c: PaletteName) => { const q = color(c).convertLinearToSRGB(); return new THREE.Vector3(q.r, q.g, q.b); };
export interface SectorOpts { tint?: PaletteName; /** width of the sides and of the rim, px */ side?: number; arc?: number; halo?: number; /** the circle itself */ ring?: PaletteName | null; ringWidth?: number; order?: number }
export class Sector {
	m: THREE.Mesh; u: any;
	constructor(public R = 1, o: SectorOpts = {}) {
		const pad = 1.3 * R; this.u = { R: { value: R }, a0: { value: 0 }, a1: { value: 0 }, col: { value: col(o.tint ?? 'violet') }, rc: { value: col(o.ring ?? 'blue') }, ws: { value: o.side ?? 2 }, wa: { value: o.arc ?? 3.2 }, wr: { value: o.ringWidth ?? 1.7 }, hw: { value: o.halo ?? 16 }, k: { value: 1 }, f: { value: 1 }, sd: { value: 1 }, ar: { value: 1 }, rk: { value: o.ring === null ? 0 : 1 }, rg: { value: 1 }, t: { value: 0 } };
		this.m = new THREE.Mesh(new THREE.PlaneGeometry(2 * pad, 2 * pad), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
			vertexShader: 'varying vec2 q; varying vec4 C; void main(){ q=position.xy; C=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=C; }',
			fragmentShader: `uniform float R,a0,a1,ws,wa,wr,hw,k,f,sd,ar,rk,rg,t; uniform vec3 col,rc; varying vec2 q; varying vec4 C; ${SPEC} ${LINE2}
			const float T=6.28318530718;
			float band(float d,float w,float e){ return 1.-smoothstep(w-e,w+e,d); }
			void main(){ vec2 S=(C.xy/C.w*.5+.5)*vec2(1920.,1080.); float px=max(length(vec2(dFdx(S.x),dFdy(S.x))),1e-4), e=.75*px+.2; mat2 J=mat2(dFdx(q),dFdy(q)), I=inverse(J)*px; /* I: from the plane of the circle to px */
			 #define PX(n,s) ((s)*px/max(length((n)*J),1e-9))
			 float r=length(q); vec2 er=r>1e-6?q/r:vec2(1.,0.); float rr=PX(er,r-R), th=atan(q.y,q.x), sp=a1-a0, full=step(T-1e-4,sp), u=mod(th-a0,T), isin=full>.5?1.:step(u,sp);
			 vec2 e0=vec2(cos(a0),sin(a0)), e1=vec2(cos(a1),sin(a1)), n0=vec2(-e0.y,e0.x), n1=vec2(e1.y,-e1.x); float s0=PX(n0,dot(q,n0)), s1=PX(n1,dot(q,n1)), l0=dot(q,e0), l1=dot(q,e1);
			 float Ws=1.05*ws+.25, Wa=1.05*wa+.25, Wr=1.05*wr+.25; /* how far beyond the slice: 0 inside */ float near0=step(T-u,u-sp), out_=isin>.5?-1e3:(near0>.5?(l0>0.?-s0:1e3):(l1>0.?-s1:1e3));
			 float y=dot(q,vec2(.83,.61))/R, w=.5+.5*cos(T*(y*.34-t*.16)); w=w*w; float Q=.74+.22*w;
			 /* the rim of the slice */ float cutA=1.-smoothstep(Ws-e,Ws+e,out_); vec2 p0=I*(q-R*e0), p1=I*(q-R*e1), c0=I*q; float dA=isin>.5?abs(rr):min(length(p0),length(p1));
			 /* the sides, from the middle to the outer edge of the rim */ float end=1.-smoothstep(-e,e,rr-Wa), ff=smoothstep(T-.45,T-1e-3,sp), on=sd*(1.-ff); /* ff: just before the round is complete, the light of the sides goes out softly */ float d0=l0<=0.?length(c0):(l0>=R?length(p0):abs(s0)), d1=l1<=0.?length(c0):(l1>=R?length(p1):abs(s1)); float k0=(l0<=0.?length(c0):abs(s0)), k1=(l1<=0.?length(c0):abs(s1));
			 float kA=ar*band(abs(rr),Wa,e)*(full>.5?1.:cutA), kS=on*max(band(k0,Ws,e),band(k1,Ws,e))*end, core=max(kA,kS);
			 #define HALO(d,W,h) (exp(-max((d)-.4*W,0.)/((h)*.17))*(1.-smoothstep(.7*(h),(h),(d))))
			 float hA=ar*HALO(dA,Wa,hw*1.25), h0=on*HALO(d0,Ws,hw), h1=on*HALO(d1,Ws,hw), ha=1.-(1.-.42*hA)*(1.-.34*h0)*(1.-.34*h1);
			 float hot=max(kA*exp(-rr*rr/(.55*Wa*Wa)),kS*exp(-pow(min(k0,k1),2.)/(.55*Ws*Ws)));
			 vec3 L=mix(col,vec3(1.,.97,.95),clamp((.42+.16*w)*hot,0.,.92))*core*.94+col*ha*(1.-.55*core)*(.75+.4*w); L*=Q*step(1e-3,sp);
			 /* the glass inside */ float ins=isin*step(r,R), dg=max(-rr,0.), ds=min(k0,k1); float rim=max(exp(-dg/46.),exp(-ds/46.)*(1.-ff)), G=ins*f*step(1e-3,sp); vec3 g=col*col*(.26+.06*sin(3.*u+2.4*r/R-t*.5))+col*(.03+.20*rim); float ga=G*(.40+.22*rim);
			 /* the circle itself, wherever the slice is not */ float cR=rk*rg*band(abs(rr),Wr,e)*(1.-(sp>1e-3?(full>.5?1.:cutA)*ar:0.))*(1.-kS), hR=rk*rg*HALO(abs(rr),Wr,11.)*(1.-(sp>1e-3?isin*ar:0.)); vec3 B=mix(rc,vec3(1.,.97,.92),(.30+.15*w)*exp(-rr*rr/(.55*Wr*Wr)))*cR*.94*Q+rc*hR*(1.-.55*cR)*.26*Q;
			 vec3 c=g*ga+L+B; float al=ga; gl_FragColor=vec4(c,al)*k; }` }));
		this.m.renderOrder = o.order ?? 4; this.m.frustumCulled = false;
	}
	/** opened from a0 to a1; k: strength of everything, f: of the glass, sd: of the sides, rg: of the circle itself */
	set(t: number, a0: number, a1: number, k = 1, o: { f?: number; sd?: number; rg?: number; ar?: number } = {}) { const u = this.u; u.t.value = t; u.a0.value = Math.min(a0, a1); u.a1.value = Math.max(a0, a1); u.k.value = k; u.f.value = o.f ?? 1; u.sd.value = o.sd ?? 1; u.rg.value = o.rg ?? 1; u.ar.value = o.ar ?? 1; this.m.visible = k > 0.003; return this; }
	add(g: { add: (o: any) => any }) { g.add(this.m); return this; }
}
