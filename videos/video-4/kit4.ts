// what the scenes of video 4 share: the sheet with its two lines of numbers, walks over it, addresses
import { THREE, type Stage, type Item, type TexOpts, clamp, seg, lerp, TAU } from '../v1/eng';
import { Thread } from '../v1/thread';
import { Wire, chain, boxWire } from '../v1/wire';
export { Wire, chain, boxWire };
import { V, stone, toned, pin, block, onGlass, pebble } from '../v2/parts';
import { Beads, line, straight } from '../v3/kit3';
import { color, type PaletteName } from '$lib/three/materials';
export { V, pin, line, straight, Beads, block, pebble, onGlass, toned, stone, clamp, seg, lerp, TAU, Thread };
export const GO = '#f3c46c', TE = '#5fd6cf', VI = '#b0a2ff', RO = '#f28db6';
const COL = [GO, TE, VI];
/** an address, each number in the colour of its direction: gold across, teal up, violet for the height */
export const addr = (...n: (number | string)[]) => `(${n.map((x, i) => `\\textcolor{${COL[i]}}{${x}}`).join(',\\,')})`;
/** a number with a fixed width, so that nothing beside it moves while it runs */
/** a number that moves through zero: its minus sign and the room for it come together, so nothing jumps and no room ever stands empty; `w` is how close to zero that happens, `keep` leaves the rest of the room behind the number, so a row keeps its width */
export const signed = (x: number, d = 1, w = 0.6 * 10 ** -d, keep = false) => { const g = clamp(-x / (1.25 * w)) /* a number that rests at zero has no sign at all */, k = g * g * (3 - 2 * g), n = Math.abs(x).toFixed(d), r = keep && k < 0.999 ? `\\hspace{${(0.778 * (1 - k)).toFixed(3)}em}` : ''; return `${k > 0.999 ? '{-}' : k < 0.001 ? '' : `\\mathrlap{\\htmlStyle{display:inline-block;transform-origin:left;transform:scaleX(${k.toFixed(3)});opacity:${Math.min(1, 1.6 * k).toFixed(3)}}{{-}}}\\hspace{${(0.778 * k).toFixed(3)}em}`}${n}${r}`; };
/** an address that moves */
export const liveAddr = (n: number[], d = 1) => `(${n.map((x, i) => `\\textcolor{${COL[i]}}{${signed(x, d)}}`).join(',\\,')})`;

/** the same for numbers that are never negative */
export const pos1 = (n: number[], d = 1) => `(${n.map((x, i) => `\\textcolor{${COL[i]}}{${x.toFixed(d)}}`).join(',\\,')})`;

/** a sheet lying on the floor: the line of numbers from video 2, the same line once more and turned upright, and a fine grid. x runs to the right, y away from us, h up */
/** moves a layer d units towards the eye (or, with a minus, away from it) and makes it smaller by just as much: nothing in the picture changes its place, only who covers whom. G hangs in a parent whose place is already known */
export const toEye = (s: Stage, G: THREE.Object3D, d: number) => { const p = G.parent!; p.updateWorldMatrix(true, false); const c = p.worldToLocal(s.cam.position.clone()), k = 1 - d / c.length(); G.scale.setScalar(k); G.position.copy(c).multiplyScalar(1 - k); };
export class Board {
	g = new THREE.Group(); g2 = new THREE.Group(); st: [Map<number, ReturnType<typeof stone>>, Map<number, ReturnType<typeof stone>>] = [new Map(), new Map()]; nm: [Map<number, Item>, Map<number, Item>] = [new Map(), new Map()]; ax: Thread[] = []; grid: { T: Thread; d: number }[] = [];
	constructor(public s: Stage, public q: { X: [number, number]; Y: [number, number]; u: number; r?: number; size?: number; names?: boolean; stones?: boolean; end?: number; /** other words for the numbers, axis 0 or 1 */ label?: (n: number, axis: number) => string; /** the names of the second line stand to its left */ left?: boolean }) {
		const { X, Y, u } = q, r = q.r ?? 0.105 * u, e = q.end ?? 0.55; s.add(this.g); this.g.add(this.g2);
		const mk = (f: (x: number, o: THREE.Vector3) => void, w: number, h: number, g: THREE.Object3D, wv: number, c: PaletteName | null) => { const T = new Thread(60, { width: w, halo: h, waves: wv, soft: 0.055 }); if (c) toned(T, c); T.lay(f); T.mesh.renderOrder = 1.5; g.add(T.mesh); return T; };
		/* the grid is whole: every line runs all the way across, and the numbers stand beside the crossings, in the corner of a square */ const L = (A: THREE.Vector3, B: THREE.Vector3, d: number) => this.grid.push({ T: mk(straight(A, B), 0.72, 6, this.g, 0.5, 'blue'), d });
		for (let x = X[0]; x <= X[1]; x++) if (x) L(V(x * u, 0, -(Y[0] - e) * u), V(x * u, 0, -(Y[1] + e) * u), Math.abs(x));
		for (let y = Y[0]; y <= Y[1]; y++) if (y) L(V((X[0] - e) * u, 0, -y * u), V((X[1] + e) * u, 0, -y * u), Math.abs(y));
		this.ax = [mk(straight(V((X[0] - e) * u), V((X[1] + e) * u)), 1.7, 11, this.g, 0.8, null), mk(straight(V((Y[0] - e) * u), V((Y[1] + e) * u)), 1.7, 11, this.g2, 0.8, null)];
		if (q.stones !== false) [X, Y].forEach((R, i) => { for (let n = R[0]; n <= R[1]; n++) { if (i && !n) continue; const b = stone(r, n < 0 ? { hue: 0.3 } : n === 0 ? { hue: 0.16 } : { hue: 0.02 }); b.position.set(n * u, 0, 0); (i ? this.g2 : this.g).add(b); this.st[i].set(n, b); if (q.names !== false && (n || !i)) this.nm[i].set(n, s.tex(q.label?.(n, i) ?? `${n}`, { x: 0, y: 0, s: q.size ?? 40, c: n < 0 ? VI : 'var(--ink)' })); } });
	}
	/** a layer in front of the sheet. It is the same sheet, only drawn smaller towards the eye: what lies on it stands exactly over its crossing, to the pixel, and nothing of the sheet can cover it */
	front(d = 0.22) { const G = new THREE.Group(); this.g.add(G); this.fr.push({ G, d }); return G; }
	private fr: { G: THREE.Group; d: number }[] = [];
	P(x: number, y: number, h = 0) { const u = this.q.u; return V(x * u, h * u, -y * u); }
	/** call after the camera has been placed. turn: 0 = the second line lies on the first, 1 = it stands upright */
	place(t: number, f: { k?: number; one?: number; two?: number; turn?: number; lift?: number; shift?: number; grid?: number; named?: number; named2?: number; lit?: (n: number, axis: number) => number; shown?: (n: number, axis: number) => number; /** a stone that is not shown gets small instead of dark */ sink?: boolean } = {}) {
		const k = f.k ?? 1, one = (f.one ?? 1) * k, two = (f.two ?? 1) * k, u = this.q.u, r = this.q.r ?? 0.105 * u; this.g2.rotation.y = ((f.turn ?? 1) * Math.PI) / 2; this.g2.position.set(0, f.lift ?? 0, -(f.shift ?? 0) * u); for (const { G, d } of this.fr) toEye(this.s, G, d); this.g.updateMatrixWorld(true); this.ax[0].at(t, 1, 0.75 * one); this.ax[1].at(t, 1, 0.75 * two); const G = f.grid ?? 1; for (const { T, d } of this.grid) T.at(t, 1, 0.5 * k * clamp(G * 1.6 - 0.1 * d));
		this.st.forEach((M, i) => M.forEach((b, n) => { const z = f.shown?.(n, i) ?? 1; if (f.sink) b.scale.setScalar(Math.max(z, 1e-3)); b.set((i ? two : one) * (f.sink ? clamp(4 * z) : z), f.lit?.(n, i) ?? 0); }));
		this.nm.forEach((M, i) => M.forEach((it, n) => { const g = i ? this.g2 : this.g, q = this.q.size ?? 40, W = g.localToWorld(V(n * u, 0, 0)), c = this.s.px(W), lo = this.g.worldToLocal(W.clone()), d = this.s.px(this.g.localToWorld(lo.clone().add(V(0, 0, 0.4 * u)))), R = Math.hypot(...(this.s.px(this.g.localToWorld(lo.clone().add(V(r, 0, 0)))).map((x, k) => x - c[k]) as [number, number])), y = 0.42 * R + 0.50 * q, w = (n < 0 ? 0.64 : 0.25) * q; it.q.y = c[1] + y; it.q.x = c[0] + ((d[0] - c[0]) * y) / Math.max(1, d[1] - c[1]) - 0.62 * R - 0.13 * q - w; if (i && this.q.left) { it.q.y = c[1]; it.q.x = c[0] - R - 0.42 * q - it.el.offsetWidth / 2; } it.o = (i ? two : one) * (i ? (f.named2 ?? f.named ?? 1) : (f.named ?? 1)) * (f.shown?.(n, i) ?? 1); }));
	}
}
/** a walk over the sheet, step by step along the lines, with true corners; a light walks it and leaves the line behind. T[i] is when step i begins */
export class Path {
	W: Wire; light = pebble(V(), 'gold', 0.085, 7); private n: number;
	constructor(public g: { add: (...o: any[]) => any }, public P: THREE.Vector3[], public T: number[], public C: PaletteName[], public d = 0.5, _h = 0, size = 0.085, w = 1.9) { this.n = P.length - 1; this.light = pebble(V(), 'gold', size, 7); this.W = chain(P, false, { width: w, halo: 13, tint: C, order: 4 }); g.add(this.W.mesh); g.add(this.light); }
	at(t: number, o = 1, glow = 1) { const v = this.light.position; v.copy(this.P[0]); for (let i = 0; i < this.n; i++) { const x = clamp((t - this.T[i]) / Math.min(this.d, (this.T[i + 1] ?? 1e9) - this.T[i])), k = x * x * (3 - 2 * x); this.W.p1[i] = k; if (x > 0) v.copy(this.P[i]).lerp(this.P[i + 1], k); } this.W.set(); this.W.at(t, 1.1 * o); this.light.fade(clamp(o * glow)); }
}
/** a label that keeps its distance (px) from a point of the world */
export const by = (s: Stage, it: Item, p: THREE.Vector3, dx = 0, dy = 0) => { const q = s.px(p); it.q.x = q[0] + dx; it.q.y = q[1] + dy; };
/** points whose colour is black are really gone */
export const unseen = <T extends { obj: THREE.Points }>(C: T): T => { const m = C.obj.material as THREE.ShaderMaterial, a = 'vec3(.35)*smoothstep'; if (!m.fragmentShader.includes(a)) throw new Error('cloud'); m.fragmentShader = m.fragmentShader.replace(a, 'vec3(.35)*clamp(4.*max(C.r,max(C.g,C.b)),0.,1.)*smoothstep'); return C; };
/** glass that is still coming (k from 0 to 1) hides what lies behind it only as far as it is there itself: threads and points behind it go out softly instead of all at once. Call it after everything has been added */
export const veil = (s: Stage, root: THREE.Object3D, k: (t: number) => number) => {
	const L: { o: any; c: any; q: string }[] = []; root.traverse((o: any) => { const u = o.material?.uniforms; if (u?.cw && u?.sk) L.push({ o, c: null, q: 'a' }); else if (o.isPoints && u?.k) L.push({ o, c: null, q: 'k' }); });
	for (const x of L) { const m = x.o.material as THREE.ShaderMaterial, n = m.clone(); n.uniforms = { ...m.uniforms, [x.q]: { value: 0 } }; n.depthFunc = THREE.GreaterDepth; x.c = x.o.isPoints ? new THREE.Points(x.o.geometry, n) : new THREE.Mesh(x.o.geometry, n); x.c.frustumCulled = false; x.c.renderOrder = x.o.renderOrder; x.o.parent.add(x.c); }
	s.on((t) => { const z = k(t); for (const { o, c, q } of L) { c.position.copy(o.position); c.quaternion.copy(o.quaternion); c.scale.copy(o.scale); c.visible = o.visible && z > 0 && z < 0.999; c.material.uniforms[q].value = o.material.uniforms[q].value * (1 - z); } });
};
export const rnd = (i: number, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
/** a slice of a disk of dark glass, lying in the plane z = 0 of its group: from angle a, opened by b (radians) */
export class Wedge {
	m: THREE.Mesh; u: any; private pos: Float32Array; private g = new THREE.BufferGeometry(); private e: Float32Array;
	constructor(public R = 1, c: PaletteName = 'gold', public n = 48, order = 3) { const N = 2 * (n + 1); this.pos = new Float32Array(3 * N); this.e = new Float32Array(2 * N); const I: number[] = []; for (let i = 0; i < n; i++) { const a = 2 * i; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } this.g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.g.setAttribute('q', new THREE.BufferAttribute(this.e, 2)); this.g.setIndex(I);
		this.u = { k: { value: 1 }, c: { value: color(c).convertLinearToSRGB() }, b: { value: 1 }, R: { value: R }, uTime: { value: 0 } }; this.m = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: 'attribute vec2 q; varying vec2 Q; void main(){ Q=q; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform float k,b,R,uTime; uniform vec3 c; varying vec2 Q; void main(){ float r=Q.x*R, s=Q.y*b, d=min(R-r, min(r*s, r*(b-s))+1.2*smoothstep(5.7,6.283,b)); float rim=exp(-d/(.10*R)), hair=exp(-pow(d/(.022*R),2.)), sw=.5+.5*sin(3.*Q.y+2.4*Q.x-uTime*.5); vec3 C=c*c*(.30+.16*sw)+c*(.05+.42*rim)+mix(c,vec3(1.),.35)*hair*.6; gl_FragColor=vec4(C,k*(.42+.30*rim+.55*hair)); }` })); this.m.renderOrder = order; this.m.frustumCulled = false; }
	set(a: number, b: number, k = 1, f = 0) { this.u.k.value = k; this.u.b.value = Math.max(1e-4, b); this.m.visible = k > 0.003 && b > 1e-3; if (!this.m.visible) return this; for (let i = 0; i <= this.n; i++) { const z = i / this.n, w = a + b * z, j = 6 * i; void f; this.pos[j] = this.pos[j + 1] = this.pos[j + 2] = 0; this.pos[j + 3] = this.R * Math.cos(w); this.pos[j + 4] = this.R * Math.sin(w); this.pos[j + 5] = 0; const e = 4 * i; this.e[e] = 0; this.e[e + 1] = z; this.e[e + 2] = 1; this.e[e + 3] = z; } this.g.attributes.position.needsUpdate = this.g.attributes.q.needsUpdate = true; return this; }
}
/** flat faces of dark glass with a rim of light, any polygons; their corners may move */
export class Panels {
	m: THREE.Mesh; u: any; private pos: Float32Array; private nor: Float32Array; private D: Float32Array; private g = new THREE.BufferGeometry(); private n: number; private W: (number[] | null)[];
	constructor(public F: number[][], o: { tint?: PaletteName; mix?: number; op?: number; ed?: number; order?: number; write?: boolean; front?: boolean; D?: (number[] | null)[] } = {}) { this.W = o.D ?? []; this.n = F.reduce((q, f) => q + f.length, 0); this.pos = new Float32Array(9 * this.n); this.nor = new Float32Array(9 * this.n); this.D = new Float32Array(3 * this.n); this.g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); this.g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); this.g.setAttribute('d', new THREE.BufferAttribute(this.D, 1));
		this.u = { uTime: { value: 0 }, k: { value: 1 }, op: { value: o.op ?? 0.9 }, ed: { value: o.ed ?? 0.14 }, mixT: { value: o.mix ?? (o.tint ? 0.6 : 0) }, tint: { value: color(o.tint ?? 'violet').convertLinearToSRGB() } }; this.m = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: o.write ?? true, side: o.front ? THREE.FrontSide : THREE.DoubleSide, uniforms: this.u, vertexShader: 'attribute float d; varying float D; varying vec3 N,P; void main(){ D=d; N=normalize(mat3(modelMatrix)*normal); vec4 q=modelMatrix*vec4(position,1.); P=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }', fragmentShader: `uniform float uTime,k,op,ed,mixT; uniform vec3 tint; varying float D; varying vec3 N,P; vec3 film(float t){ return .52+.48*cos(6.28318*(t+vec3(.02,.36,.62))); } void main(){ vec3 n=normalize(N), v=normalize(cameraPosition-P); if(dot(n,v)<0.) n=-n; float dv=clamp(dot(n,v),0.,1.), fr=pow(1.-dv,2.2), rim=exp(-D/ed), hair=exp(-pow(D/(ed*.16),2.)); vec3 L=normalize(vec3(.45,.85,.55)), L2=normalize(vec3(-.75,.15,-.45)); float df=.5+.5*dot(n,L), sp=pow(max(dot(n,normalize(L+v)),0.),60.), sq=pow(max(dot(n,normalize(L2+v)),0.),24.); vec3 sh=film(.12+.72*(1.-dv)+.30*rim+.06*sin(P.x*1.3+P.y*1.9+uTime*.3)); vec3 body=mix(vec3(.05,.08,.2),vec3(.16,.22,.52),df)*(.5+.5*df), c=body+sh*(.13+.32*rim+.5*fr)*.85; vec3 t2=tint*tint; c=mix(c,mix(vec3(.03,.05,.15),t2,.42)*(.3+.62*df)+t2*tint*rim*.8+sh*.08*rim,mixT); c+=mix(sh,mix(tint,vec3(1.),.3),mixT)*hair*.4+vec3(1.,.96,.88)*sp*.5+sh*sq*.2; gl_FragColor=vec4(c*mix(.45,1.,k),clamp(op+.3*rim+.3*fr,0.,1.)*k); }` })); this.m.renderOrder = o.order ?? 2; this.m.frustumCulled = false; }
	put(P: THREE.Vector3[]) { let q = 0; const c = V(), a = V(), b = V(), n = V(), { pos, nor, D } = this; for (let z = 0; z < this.F.length; z++) { const f = this.F[z], W = this.W[z]; c.set(0, 0, 0); for (const i of f) c.addScaledVector(P[i], 1 / f.length); n.set(0, 0, 0); f.forEach((i, j) => n.add(a.copy(P[i]).sub(c).cross(b.copy(P[f[(j + 1) % f.length]]).sub(c)))); n.normalize(); f.forEach((i, j) => { const A = P[i], B = P[f[(j + 1) % f.length]], e = a.copy(B).sub(A).length() || 1, h = b.copy(c).sub(A).cross(a).length() / e; [c, A, B].forEach((p, k) => { const o = 9 * q + 3 * k; pos[o] = p.x; pos[o + 1] = p.y; pos[o + 2] = p.z; nor[o] = n.x; nor[o + 1] = n.y; nor[o + 2] = n.z; D[3 * q + k] = W ? (k ? W[(j + k - 1) % f.length] : W.reduce((x, y) => x + y, 0) / f.length) : k ? 0 : h; }); q++; }); } for (const k of ['position', 'normal', 'd']) this.g.attributes[k].needsUpdate = true; return this; }
	fade(k: number) { this.u.k.value = k; this.m.visible = k > 0.003; return this; }
}
export type { Item, Stage, TexOpts };

/** one thread along straight sides with true corners */
export const bent = (s: { add: (o: any) => any }, Q: THREE.Vector3[], c: PaletteName | null = 'gold', o: any = {}) => { const W = chain(Q, false, { width: 1.7, halo: 12, tint: c, ...o }); s.add(W.mesh); return { W, mesh: W.mesh, u: W.u, at: (t: number, g = 1, a = 1, g0 = 0) => W.trace(t, g, a, g0) }; };
