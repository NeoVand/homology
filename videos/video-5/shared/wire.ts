// lines that meet: polygons, boxes, solids, stairs, paths. Every pixel belongs to exactly one line, the one it is closest to, so a corner is
// neither open nor twice as bright: it is the joint of the two strokes, exact at any size and from any side.
import * as THREE from 'three';
import { SPEC, LINE, OVER } from './thread';
import { color, type PaletteName } from '$lib/three/materials';
const NB = 4;
export interface WireOpts { width?: number; halo?: number; /** one colour, or one for every line; without it the slow gradient of the film travels over the whole figure */ tint?: PaletteName | (PaletteName | null)[] | null; hue?: number; speed?: number; /** how fast the gradient changes from place to place */ flow?: number; waves?: number; order?: number; depth?: boolean; /** lifts the lines towards us, for lines that lie on a surface */ bias?: number; /** 0: the same width everywhere, 1: thinner the further away */ far?: number }
export class Wire {
	mesh: THREE.Mesh; u: any; A: THREE.InstancedBufferAttribute[]; near: number[][] = []; k: Float32Array; p0: Float32Array; p1: Float32Array; P: THREE.Vector3[]; private col: Float32Array; private own: THREE.InstancedBufferAttribute; private C: THREE.InstancedBufferAttribute; private S: THREE.InstancedBufferAttribute;
	constructor(P: THREE.Vector3[], public E: [number, number][], public o: WireOpts = {}) {
		const n = E.length, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 2, 1, 3]); g.instanceCount = n; this.P = P.map((p) => p.clone());
		const at = (s: number) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); return a; }; this.A = Array.from({ length: 2 + 2 * NB }, () => at(3)); ['iA', 'iB', 'a1', 'a2', 'a3', 'a4', 'b1', 'b2', 'b3', 'b4'].forEach((s, i) => g.setAttribute(s, this.A[i])); g.setAttribute('iO', (this.own = at(4))); g.setAttribute('iC', (this.C = at(4))); g.setAttribute('iS', (this.S = at(2)));
		this.k = new Float32Array(n).fill(1); this.p0 = new Float32Array(n); this.p1 = new Float32Array(n).fill(1); this.col = new Float32Array(4 * n); E.forEach((_, i) => { const c = Array.isArray(o.tint) ? o.tint[i] : o.tint; if (c) this.paint(i, c); });
		this.u = { res: { value: new THREE.Vector2(1920, 1080) }, hw: { value: o.halo ?? 11 }, cw: { value: o.width ?? 1.4 }, t: { value: 0 }, a: { value: 1 }, hu: { value: o.hue ?? 0 }, sp: { value: o.speed ?? 0.16 }, fl: { value: o.flow ?? 0.13 }, wv: { value: o.waves ?? 0.22 }, bz: { value: o.bias ?? 0 }, fr: { value: o.far ?? 0 }, sk: { value: 0 }, px: { value: 1 } };
		const nb = (q: string) => ['1', '2', '3', '4'].map((i) => q + i);
		this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, depthTest: o.depth ?? true, side: THREE.DoubleSide, ...OVER,
			vertexShader: `attribute vec3 iA,iB,${nb('a').join(',')},${nb('b').join(',')}; attribute vec4 iO,iC; attribute vec2 iS; uniform vec2 res; uniform float hw,bz,fr; flat varying vec4 sAB,n1,n2,n3,n4; flat varying vec4 O,C; flat varying vec2 Q; flat varying vec2 WW; flat varying float Z;
			mat4 M; vec2 s(vec3 p){ vec4 q=M*vec4(p,1.); return (q.xy/max(q.w,1e-4)*.5+.5)*res; }
			void main(){ M=projectionMatrix*modelViewMatrix; vec4 p=M*vec4(iA,1.),q=M*vec4(iB,1.); vec4 mid=modelMatrix*vec4(0.,0.,0.,1.); vec2 a=s(iA),b=s(iB); sAB=vec4(a,b); n1=vec4(s(a1),s(b1)); n2=vec4(s(a2),s(b2)); n3=vec4(s(a3),s(b3)); n4=vec4(s(a4),s(b4)); O=iO; C=iC; Q=iS; WW=vec2(p.w,q.w); float d0=distance(cameraPosition,mid.xyz); Z=1.;
			 vec2 d=b-a; float l=length(d); d=l>1e-5?d/l:vec2(1.,0.); vec2 nn=vec2(-d.y,d.x), c=mix(a,b,position.x)+d*(position.x*2.-1.)*hw+nn*position.y*hw; float za=p.z/p.w,zb=q.z/q.w; if(bz!=0.){ vec4 pv=modelViewMatrix*vec4(iA,1.),qv=modelViewMatrix*vec4(iB,1.); pv.xyz*=1.-bz/length(pv.xyz); qv.xyz*=1.-bz/length(qv.xyz); pv=projectionMatrix*pv; qv=projectionMatrix*qv; za=pv.z/pv.w; zb=qv.z/qv.w; }
			 gl_Position=(p.w<.01||q.w<.01||iO.z<.002)?vec4(9.,9.,9.,1.):vec4(c/res*2.-1.,mix(za,zb,position.x),1.); }`,
			fragmentShader: `uniform float t,a,hu,sp,fl,wv,cw,hw,fr,px; flat varying vec4 sAB,n1,n2,n3,n4; flat varying vec4 O,C; flat varying vec2 Q; flat varying vec2 WW; flat varying float Z; ${SPEC} ${LINE}
			/* always worked out from the same end, whoever asks: two lines at a joint get the very same numbers, bit for bit, and every pixel belongs to exactly one of them */
			float sd(vec2 p,vec2 a,vec2 b,out float h){ bool f=a.x>b.x||(a.x==b.x&&a.y>b.y); if(f){ vec2 c=a; a=b; b=c; } vec2 e=b-a; float l=dot(e,e); h=l>1e-6?clamp(dot(p-a,e)/l,0.,1.):0.; float d=h<=0.?distance(p,a):h>=1.?distance(p,b):distance(p,a+h*e); if(f) h=1.-h; return d; }
			void main(){ vec2 S=gl_FragCoord.xy/px; float h,z; float d=sd(S,sAB.xy,sAB.zw,h); if(d>hw) discard; vec2 A=sAB.xy,B=sAB.zw;
			 /* who draws this pixel? the nearest line, and at a joint of equals the one that comes first. Along the seam, a hundredth of a pixel wide, the two share it, and their shares add up to one: no gap, no spark */
			 float m=1.; if(O.x>-.5){ vec2 N[4]; N[0]=n1.xy;N[1]=n2.xy;N[2]=n3.xy;N[3]=n4.xy; for(int i=0;i<4;i++) if(distance(N[i],A)>1e-3){ float r=float(i)<O.x-.5?float(i):float(i)+1.; m+=exp(min(60.,(d-sd(S,A,N[i],z)+.012*(O.x-r))/.0015)); } }
			 if(O.y>-.5){ vec2 N[4]; N[0]=n1.zw;N[1]=n2.zw;N[2]=n3.zw;N[3]=n4.zw; for(int i=0;i<4;i++) if(distance(N[i],B)>1e-3){ float r=float(i)<O.y-.5?float(i):float(i)+1.; m+=exp(min(60.,(d-sd(S,B,N[i],z)+.012*(O.y-r))/.0015)); } } if(m>400.) discard;
			 float v=(h/WW.y)/((1.-h)/WW.x+h/WW.y), y=mix(Q.x,Q.y,v), aa=1./px, k=6.2831853, w=.5+.5*cos(k*(y*wv-t*sp)); w=w*w; vec3 c=mix(spec(hu+y*fl-t*.045),C.rgb,C.a); float I=.74+mix(.34,.2,C.a)*w; vec3 q=line(d,aa,cw,hw,c,w*mix(1.,.45,C.a),0.)*I*O.z*a/m; float s1=min(1.,O.z*a); gl_FragColor=vec4(q,Kc*s1*s1/m); }` }));
		this.mesh.onBeforeRender = (r) => { this.u.px.value = r.getPixelRatio(); }; this.mesh.frustumCulled = false; this.mesh.renderOrder = o.order ?? 5; this.set();
	}
	paint(i: number, c: PaletteName | null) { const q = c ? color(c).convertLinearToSRGB() : { r: 0, g: 0, b: 0 }; this.col.set([q.r, q.g, q.b, c ? 1 : 0], 4 * i); return this; }
	/** places of the corners (all at once), after k, p0, p1 have been set: strength of every line, and the part of it that is drawn */
	set(P?: THREE.Vector3[]) {
		if (P) P.forEach((p, i) => this.P[i].copy(p)); const { E, k, p0, p1, A, own, C, S, col } = this, n = E.length, Q = this.P, at: number[][] = Q.map(() => []), a = new THREE.Vector3(), b = new THREE.Vector3();
		for (let i = 0; i < n; i++) if (k[i] > 0.002 && p1[i] > p0[i]) { if (p0[i] <= 0) at[E[i][0]].push(i); if (p1[i] >= 1) at[E[i][1]].push(i); }
		const flow = (p: THREE.Vector3) => p.x * 0.83 + p.y * 0.61 + p.z * 0.47;
		for (let i = 0; i < n; i++) { const [u, v] = E[i], on = k[i] > 0.002 && p1[i] > p0[i]; a.copy(Q[u]); if (p0[i] > 0) a.lerp(Q[v], p0[i]); b.copy(Q[v]); if (p1[i] < 1) b.copy(Q[u]).lerp(Q[v], p1[i]); A[0].setXYZ(i, a.x, a.y, a.z); A[1].setXYZ(i, b.x, b.y, b.z); S.setXY(i, flow(a), flow(b)); C.setXYZW(i, col[4 * i], col[4 * i + 1], col[4 * i + 2], col[4 * i + 3]); let oa = -1, ob = -1;
			for (const [node, end, off] of [[u, 0, 2], [v, 1, 2 + NB]] as const) { const p = end ? b : a, R = (end ? p1[i] >= 1 : p0[i] <= 0) ? at[node].filter((j) => j !== i) : []; for (let q = 0; q < NB; q++) { const j = R[q]; let z = p; if (j !== undefined) { const o = E[j][0] === node ? E[j][1] : E[j][0]; z = Q[o]; } A[off + q].setXYZ(i, z.x, z.y, z.z); } /* a tie goes to the line that comes first: how many neighbours come before this one */ const own1 = R.slice(0, NB).filter((j) => j < i).length; if (end) ob = R.length ? own1 : -1; else oa = R.length ? own1 : -1; }
			own.setXYZW(i, oa, ob, on ? k[i] : 0, 0); }
		for (const x of [...A, own, C, S]) x.needsUpdate = true; return this;
	}
	/** a path that is being drawn, at an even pace along its whole length: how far (g), strength, and from where (g0) */
	trace(t: number, g = 1, a = 1, g0 = 0) { const { E, P } = this, L = E.map(([i, j]) => P[i].distanceTo(P[j])), S = L.reduce((x, y) => x + y, 0) || 1; let q = 0; const c = (x: number) => Math.min(1, Math.max(0, x)); E.forEach((_, i) => { const w = L[i] / S || 1e-9; this.p0[i] = c((g0 - q) / w); this.p1[i] = c((g - q) / w); q += w; }); this.set(); this.u.t.value = t; this.u.a.value = a; this.mesh.visible = a > 0.002 && g > g0 + 1e-5; return this; }
	/** the place at the fraction g of the whole length */
	spot(g: number, o = new THREE.Vector3()) { const { E, P } = this, L = E.map(([i, j]) => P[i].distanceTo(P[j])), S = L.reduce((x, y) => x + y, 0); let q = Math.min(1, Math.max(0, g)) * S; for (let i = 0; i < E.length; i++) { if (q <= L[i] || i === E.length - 1) return o.copy(P[E[i][0]]).lerp(P[E[i][1]], L[i] ? Math.min(1, q / L[i]) : 0); q -= L[i]; } return o; }
	/** time, strength; g: how much of the figure is drawn, its lines one after the other in the order given (ov: how much they overlap) */
	at(t: number, a = 1, g?: number, ov = 0) { this.u.t.value = t; this.u.a.value = a; this.mesh.visible = a > 0.002 && (g === undefined || g > 0.0005); if (g !== undefined) { const n = this.E.length, L = 1 / (1 + (n - 1) * (1 - ov)); for (let i = 0; i < n; i++) this.p1[i] = Math.min(1, Math.max(0, (g - i * L * (1 - ov)) / L)); this.set(); } return this; }
}
/** a line through given places, with true corners; closed: it comes back to the first one */
export const chain = (P: THREE.Vector3[], closed = false, o: WireOpts = {}) => new Wire(P, P.slice(closed ? 0 : 1).map((_, i) => (closed ? [i, (i + 1) % P.length] : [i, i + 1]) as [number, number]), o);
/** the twelve edges of a box from a to b */
export const boxWire = (a: THREE.Vector3, b: THREE.Vector3, o: WireOpts = {}) => { const P = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, i & 4 ? b.z : a.z)), E: [number, number][] = []; for (let i = 0; i < 8; i++) for (const q of [1, 2, 4]) if (!(i & q)) E.push([i, i | q]); return new Wire(P, E, o); };
