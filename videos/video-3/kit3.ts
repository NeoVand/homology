// what the scenes of video 3 share: rings of stones, lamps that are on or off, chains of beads, plates that can be cut
import { THREE, type Stage, type Item, clamp, seg, lerp, TAU } from '../v1/eng';
import { Thread } from '../v1/thread';
import { V, stone, toned, pin, block, onGlass } from '../v2/parts';
import { color, haloTexture, type PaletteName } from '$lib/three/materials';
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** a ring of n flat stones: the week, a clock, even and odd. Place 0 is in front (or, for a clock, at the top) */
export class Dial {
	g = new THREE.Group(); st: ReturnType<typeof stone>[] = []; it: Item[] = []; line: Thread;
	constructor(public s: Stage, public q: { n: number; R: number; r?: number; names?: string[]; size?: number; clock?: boolean; tex?: boolean; hue?: (k: number) => number }) {
		const { n, R } = q; s.add(this.g); this.line = new Thread(240, { width: 1.1, halo: 9, waves: 2 }); this.line.lay((x, o) => o.copy(this.pos(x * n))); this.line.mesh.renderOrder = 1.5; this.g.add(this.line.mesh);
		for (let k = 0; k < n; k++) { const m = stone(q.r ?? 0.56, { hue: q.hue?.(k) ?? 0.3 }); m.position.copy(this.pos(k)); this.g.add(m); this.st.push(m); if (q.names) this.it.push(q.tex ? s.tex(q.names[k], { x: 0, y: 0, s: q.size ?? 50 }) : s.word(q.names[k], { x: 0, y: 0, s: q.size ?? 50 })); }
	}
	/** a place on the ring, whole or between two stones */
	pos(k: number, y = 0, f = 1) { const { n, R, clock } = this.q, a = (k / n) * TAU; return clock ? V(f * R * Math.sin(a), y, -f * R * Math.cos(a)) : V(f * R * Math.sin(a), y, f * R * Math.cos(a)); }
	/** call after the camera has been placed */
	place(t: number, f: { shown?: (k: number) => number; lit?: (k: number) => number; named?: (k: number) => number; line?: number } = {}) { this.g.updateMatrixWorld(); this.line.at(t, 1, 0.7 * (f.line ?? 1)); this.st.forEach((m, k) => { const l = f.lit?.(k) ?? 0; m.set(f.shown?.(k) ?? 1, l); m.u.uBrightness.value = 1 + (this.q.names ? 0.16 : 0.6) * l; }); this.it.forEach((i, k) => { pin(this.s, i, this.st[k], V(0, 0.05, 0.02)); i.o = (f.shown?.(k) ?? 1) * (f.named?.(k) ?? 1); }); }
	/** the inner edge of the stones: a thread that ends there never runs across a name */
	get inner() { return (this.q.R - (this.q.r ?? 0.56) - 0.07) / this.q.R; }
	/** straight across from the inner edge of one stone to that of another */
	chord(a: number, b: number, y = 0.1) { const A = this.pos(a, y, this.inner), B = this.pos(b, y, this.inner); return (x: number, o: THREE.Vector3) => o.copy(A).lerp(B, x); }
	/** along the ring in a low arch */
	hop(a: number, b: number, h = 0.5, y = 0.1, f = 1) { return (x: number, o: THREE.Vector3) => o.copy(this.pos(lerp(a, b, x), y + h * Math.sin(Math.PI * x), f)); }
}
/** a lamp of dark glass, on or off */
let BALL: THREE.BufferGeometry | null = null;
export function lamp(r = 0.2, c: PaletteName = 'gold') {
	BALL ??= new THREE.SphereGeometry(1, 48, 32); const u: any = { k: { value: 1 }, on: { value: 0 }, c: { value: color(c).convertLinearToSRGB() } }, g: any = new THREE.Group(), m = new THREE.Mesh(BALL, new THREE.ShaderMaterial({ transparent: true, uniforms: u, vertexShader: 'varying vec3 N,P; void main(){ N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: `uniform vec3 c; uniform float k,on; varying vec3 N,P; vec3 film(float t){ return .52+.48*cos(6.28318*(t+vec3(.02,.36,.62))); } void main(){ vec3 n=normalize(N),v=normalize(cameraPosition-P),L=normalize(vec3(.45,.85,.55)); float d=clamp(dot(n,v),0.,1.), f=pow(1.-d,2.2), s=pow(max(dot(n,normalize(L+v)),0.),60.), b=.5+.5*dot(n,L);
	 vec3 off=mix(vec3(.06,.09,.22),vec3(.13,.18,.42),b)+film(.12+.75*(1.-d))*(.08+.62*f); vec3 lit=c*(.36+.42*b)+c*c*.4*pow(d,2.)+mix(c,vec3(1.,.93,.78),.5)*f*.75; vec3 q=mix(off,lit,on)+vec3(1.,.97,.9)*s*.7; gl_FragColor=vec4(q*mix(.6,1.,k),k); }` })), h = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: color(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
	m.scale.setScalar(r); m.renderOrder = 2.2; h.scale.setScalar(r * 6.5); h.renderOrder = 1.4; g.add(m, h); g.ball = m; g.halo = h;
	/** how much of it is there, and how far it is switched on */
	g.set = (k: number, on = 0) => { u.k.value = k; u.on.value = on; (m.material as any).depthWrite = k > 0.999; h.material.opacity = 0.26 * k * on; h.visible = k * on > 0.01; g.visible = k > 0.003; }; return g as THREE.Group & { set: (k: number, on?: number) => void; ball: THREE.Mesh };
}
/** many beads of light in one go */
export class Beads {
	m: THREE.InstancedMesh; h: THREE.InstancedMesh; private a: THREE.InstancedBufferAttribute; private M = new THREE.Matrix4(); private q = new THREE.Quaternion();
	constructor(public n: number, public r = 0.05, c: PaletteName = 'gold', c2: PaletteName = 'teal', /** beads that lie on a surface: their glow is never cut by it; the scene lets them go out as they turn away from us */ private free = false) {
		const u: any = { c: { value: color(c).convertLinearToSRGB() }, d: { value: color(c2).convertLinearToSRGB() } }; this.a = new THREE.InstancedBufferAttribute(new Float32Array(2 * n), 2);
		const g = new THREE.SphereGeometry(1, 24, 16); g.setAttribute('kq', this.a); this.m = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: u, vertexShader: 'attribute vec2 kq; varying vec2 K; varying vec3 N,P; void main(){ K=kq; mat4 I=modelMatrix*instanceMatrix; N=normalize(mat3(I)*normal); vec4 w=I*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'uniform vec3 c,d; varying vec2 K; varying vec3 N,P; void main(){ if(K.x<.004) discard; vec3 T=mix(d,c,K.y),n=normalize(N),v=normalize(cameraPosition-P),L=normalize(vec3(.45,.85,.55)); float q=clamp(dot(n,v),0.,1.); vec3 C=T*(.4+.45*(.5+.5*dot(n,L)))+T*T*.4*q*q+mix(T,vec3(1.),.4)*pow(1.-q,2.4)*.5; gl_FragColor=vec4(C*mix(.95,1.1,K.y),K.x); }' }), n);
		const p = new THREE.PlaneGeometry(2, 2); p.setAttribute('kq', this.a); this.h = new THREE.InstancedMesh(p, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: 'attribute vec2 kq; varying vec2 K,q; void main(){ K=kq; q=position.xy; vec4 w=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.); float s=length(instanceMatrix[0].xyz); w.xy+=position.xy*s*5.; gl_Position=projectionMatrix*w; }', fragmentShader: 'uniform vec3 c,d; varying vec2 K,q; void main(){ float r=length(q); if(r>1.) discard; gl_FragColor=vec4(mix(d,c,K.y)*pow(1.-r,3.)*.34*K.x*mix(.35,1.,K.y),1.); }' }), n); if (free) { (this.h.material as THREE.ShaderMaterial).depthTest = false; }
		this.m.renderOrder = 4; this.h.renderOrder = 3.9; this.m.frustumCulled = this.h.frustumCulled = false; for (let i = 0; i < n; i++) this.set(i, V(), 0);
	}
	add(g: THREE.Object3D) { g.add(this.h, this.m); return this; }
	/** place, strength, 0 = cool … 1 = gold, size */
	set(i: number, p: THREE.Vector3, k = 1, gold = 0, z = 1) { const m = Math.min(1, Math.max(0, k)); /* a bead comes and goes by its size: a pale one would still hide the line behind it */ this.M.compose(p, this.q, new THREE.Vector3().setScalar(this.r * z * (this.free ? 0.6 + 0.4 * m : Math.max(m, 1e-4)))); this.m.setMatrixAt(i, this.M); this.h.setMatrixAt(i, this.M); this.a.setXY(i, this.free ? k : k > 1 ? k : Math.min(1, 8 * m), gold); this.m.instanceMatrix.needsUpdate = this.h.instanceMatrix.needsUpdate = this.a.needsUpdate = true; }
}
/** a thread of one colour through a path */
export const line = (s: { add: (o: any) => any }, f: (x: number, o: THREE.Vector3) => void, c: PaletteName | null = 'gold', o: any = {}, n = 60) => { const T = new Thread(n, { width: 1.7, halo: 12, waves: 0.7, ...o }); if (c) toned(T, c); T.lay(f); s.add(T.mesh); return T; };
export const straight = (a: THREE.Vector3, b: THREE.Vector3) => (x: number, o: THREE.Vector3) => o.copy(a).lerp(b, x);
/** a cube of glass for building */
export const cube = (a: number, o: any = {}) => block(a, a, a, { r: a * 0.09, ...o });
/** the week, as in the last scene of video 2 */
export const week = (s: Stage, o: any = {}) => new Dial(s, { n: 7, R: 2.35, r: 0.56, names: [1, 2, 3, 4, 5, 6, 0].map((k) => DAYS[k]), size: 50, hue: (k) => (k === 0 ? 0.02 : 0.3), ...o });
export { V, pin, onGlass, clamp, seg, lerp, TAU };
/** a picture of the day as a card with a fine edge */
export function sheet(T: THREE.Texture, W: number) { const u = { t: { value: T }, k: { value: 0 } }, m: any = new THREE.Mesh(new THREE.PlaneGeometry(W, (W * 9) / 16), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 q; void main(){ vec2 d=min(q,1.-q)*vec2(16.,9.),z=max(.7-d,0.); float r=length(z),a=1.-smoothstep(.64,.72,r),e=max(1.-smoothstep(.03,.1,min(d.x,d.y)),smoothstep(.56,.64,r))*a; vec3 c=texture2D(t,q).rgb*1.15; gl_FragColor=vec4(mix(c,vec3(.42,.52,.78),.5*e),a*k); }' })); m.k = (x: number) => { u.k.value = x; m.visible = x > 0.003; }; return m as THREE.Mesh & { k: (x: number) => void }; }
