// things several scenes share
import { THREE } from './eng';
import { glassMesh } from '$lib/three/materials';
import { genusShape, surfaceNets } from '$lib/figures/topology/manifolds/implicit';
/** the closed surface of genus g, lying in the plane of the picture's width */
export function genusMesh(g: number, k = 1, o: any = {}) {
	const S = genusShape(g), n = surfaceNets(S.f, S.min, S.max, 0.045), geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.BufferAttribute(n.positions, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(n.normals, 3)); geo.setIndex(new THREE.BufferAttribute(n.indices, 1));
	const m = glassMesh(geo, { film: 1.15, gridStrength: 0.2, grid: [28, 12], implicitGrid: { centres: S.centres, R: S.R }, ...o }), G: any = new THREE.Group(); m.scale.setScalar(k); G.add(m); G.userData = m.userData; m.userData = {}; return G;
}

import { surfaceGeometry, sphere, torus, type SurfaceFn } from '$lib/three/surfaces';
/** one normal for all vertices in the same place, so that a kneaded surface has no seam */
export function weld(g: THREE.BufferGeometry) {
	const P = g.attributes.position as THREE.BufferAttribute, N = g.attributes.normal as THREE.BufferAttribute, M = new Map<string, number[]>();
	for (let i = 0; i < P.count; i++) { const k = `${Math.round(P.getX(i) * 2e4)},${Math.round(P.getY(i) * 2e4)},${Math.round(P.getZ(i) * 2e4)}`; const L = M.get(k); if (L) L.push(i); else M.set(k, [i]); }
	const v = new THREE.Vector3(), u = new THREE.Vector3(); for (const L of M.values()) if (L.length > 1) { v.set(0, 0, 0); for (const i of L) v.add(u.fromBufferAttribute(N, i)); if (v.lengthSq() < 1e-9) continue; v.normalize(); for (const i of L) N.setXYZ(i, v.x, v.y, v.z); }
	return g;
}
export const geoOf = (f: SurfaceFn, a = 160, b = 80) => weld(surfaceGeometry(f, a, b));
const G = { film: 1.15, gridStrength: 0.2, wobble: true };
export const ball = (r = 1.12, o: any = {}, a = 160, b = 96) => glassMesh(geoOf(sphere(r), a, b), { ...G, grid: [24, 12], hue: 0.02, ...o });
export const ring = (R = 1.12, r = 0.47, o: any = {}, a = 200, b = 90) => glassMesh(geoOf(torus(R, r), a, b), { ...G, grid: [32, 12], hue: 0.12, ...o });
/** bends a glass surface: amplitude, and a slow time */
export const knead = (g: THREE.Object3D, amp: number, t: number) => { const u = g.userData.materials[0].uniforms; u.uWobble.value = amp; u.uWobbleT.value = t; };

/** the Klein bottle as a bottle: v runs round the tube, u once along it, and the way round v comes back reversed */
export function bottle(k = 0.62): SurfaceFn {
	return ((U: number, V: number, t: THREE.Vector3) => { const u = U * Math.PI, v = V * 2 * Math.PI, c = Math.cos(u), s = Math.sin(u), C = Math.cos(v), c2 = c * c, c3 = c2 * c, c4 = c2 * c2, c5 = c4 * c, c6 = c4 * c2, c7 = c6 * c;
		const x = (-2 / 15) * c * (3 * C - 30 * s + 90 * c4 * s - 60 * c6 * s + 5 * c * C * s), y = (-1 / 15) * s * (3 * C - 3 * c2 * C - 48 * c4 * C + 48 * c6 * C - 60 * s + 5 * c * C * s - 5 * c3 * C * s - 80 * c5 * C * s + 80 * c7 * C * s), z = (2 / 15) * (3 + 5 * c * s) * Math.sin(v); t.set(x * k, (y - 2.05) * k, z * k); }) as SurfaceFn;
}

import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { color, type PaletteName, glowPoint } from '$lib/three/materials';
/** many straight pieces of one width in px, set one by one; pieces that are not drawn have length 0 far away */
export class Lines {
	obj: LineSegments2; mat: LineMaterial; private p: Float32Array; private c: Float32Array | null; private g: LineSegmentsGeometry; private nA?: THREE.InstancedBufferAttribute; private nB?: THREE.InstancedBufferAttribute;
	constructor(public n: number, o: { color?: PaletteName | number | string; width?: number; opacity?: number; colors?: boolean; order?: number; facing?: boolean } = {}) {
		this.g = new LineSegmentsGeometry(); this.p = new Float32Array(6 * n).fill(1e4); this.c = o.colors ? new Float32Array(6 * n).fill(1) : null; this.g.setPositions(this.p); if (this.c) this.g.setColors(this.c);
		this.mat = new LineMaterial({ color: o.colors ? 0xffffff : color(o.color ?? 'gold').getHex(), linewidth: o.width ?? 4, transparent: true, opacity: o.opacity ?? 1, vertexColors: !!o.colors, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -900 }); this.obj = new LineSegments2(this.g, this.mat); this.obj.frustumCulled = false; this.obj.renderOrder = o.order ?? 5;
		{ // while a line fades, its short pieces must not overlap, or their round ends would show as a row of dots
			const m = this.mat as any, fs = m.fragmentShader as string, end = 'gl_FragColor = vec4( diffuseColor.rgb, alpha );'; if (!fs.includes(end)) throw new Error('line shader'); m.fragmentShader = fs.replace(end, 'if ( opacity < 0.996 && abs( vUv.y ) > 1.0 ) discard;\n' + end); }
		if (o.facing) { // a line that lies on a surface is seen only where the surface looks at us, so nothing from the far side ever peeps over the rim
			this.nA = new THREE.InstancedBufferAttribute(new Float32Array(3 * n), 3); this.nB = new THREE.InstancedBufferAttribute(new Float32Array(3 * n), 3); this.g.setAttribute('nA', this.nA); this.g.setAttribute('nB', this.nB);
			const m = this.mat as any, vs = m.vertexShader as string, fs = m.fragmentShader as string, cut = 'vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );'; if (!vs.includes(cut) || !fs.includes('gl_FragColor = vec4( diffuseColor.rgb, alpha );')) throw new Error('line shader');
			m.vertexShader = vs.replace('void main() {', 'attribute vec3 nA, nB; varying float vFace;\nvoid main() {').replace(cut, cut + '\n vec4 wF = position.y < 0.5 ? start : end; vFace = dot( normalize( mat3( modelViewMatrix ) * ( position.y < 0.5 ? nA : nB ) ), - normalize( wF.xyz ) );'); m.fragmentShader = fs.replace('void main() {', 'varying float vFace;\nvoid main() {').replace('gl_FragColor = vec4( diffuseColor.rgb, alpha );', 'gl_FragColor = vec4( diffuseColor.rgb, alpha * smoothstep( 0.03, 0.2, vFace ) );').replace('opacity < 0.996', 'opacity * smoothstep( 0.03, 0.2, vFace ) < 0.996'); if (!m.fragmentShader.includes('vFace ) < 0.996')) throw new Error('line shader');
		}
	}
	face(i: number, a: THREE.Vector3, b: THREE.Vector3) { this.nA!.setXYZ(i, a.x, a.y, a.z); this.nB!.setXYZ(i, b.x, b.y, b.z); this.nA!.needsUpdate = this.nB!.needsUpdate = true; }
	set(i: number, a: THREE.Vector3, b: THREE.Vector3) { const q = this.g.attributes.instanceStart as any, A = q.data.array as Float32Array; A[6 * i] = a.x; A[6 * i + 1] = a.y; A[6 * i + 2] = a.z; A[6 * i + 3] = b.x; A[6 * i + 4] = b.y; A[6 * i + 5] = b.z; q.data.needsUpdate = true; }
	hide(i: number) { const q = this.g.attributes.instanceStart as any; (q.data.array as Float32Array).fill(1e4, 6 * i, 6 * i + 6); q.data.needsUpdate = true; }
	paint(i: number, c: THREE.Color, k = 1) { const q = this.g.attributes.instanceColorStart as any, A = q.data.array as Float32Array; for (const j of [0, 3]) { A[6 * i + j] = c.r * k; A[6 * i + j + 1] = c.g * k; A[6 * i + j + 2] = c.b * k; } q.data.needsUpdate = true; }
}
/** edges on a surface, each drawn from its first end at its own time: P(u, v) places a point, E lists [u0, v0, u1, v1, birth, seconds] */
export class Net {
	lines: Lines; private a = new THREE.Vector3(); private b = new THREE.Vector3();
	constructor(public E: number[][], public P: (u: number, v: number, o: THREE.Vector3) => void, public k = 8, o: any = {}) { this.nrm = o.nrm; this.sink = o.sink ?? 0; this.lines = new Lines(E.length * k, { width: 3.2, ...o, facing: !!o.nrm }); }
	/** how far the line is let down onto its surface from the points P gives: a line that floats above it would stick out over the rim */
	sink: number;
	/** the outward direction of the surface at the point p = P(u, v) */
	nrm?: (p: THREE.Vector3, o: THREE.Vector3, u: number, v: number) => void; private m = new THREE.Vector3(); private n = new THREE.Vector3();
	at(t: number) { const { E, P, k, a, b } = this; E.forEach((e, i) => { const g = Math.max(0, Math.min(1, (t - e[4]) / (e[5] ?? 0.8))), G = g * g * (3 - 2 * g); for (let j = 0; j < k; j++) { const s0 = (j / k) * G, s1 = ((j + 1) / k) * G; if (G <= 0) { this.lines.hide(i * k + j); continue; } P(e[0] + (e[2] - e[0]) * s0, e[1] + (e[3] - e[1]) * s0, a); P(e[0] + (e[2] - e[0]) * s1, e[1] + (e[3] - e[1]) * s1, b); if (!this.nrm) this.lines.set(i * k + j, a, b); else { this.nrm(a, this.m, e[0] + (e[2] - e[0]) * s0, e[1] + (e[3] - e[1]) * s0); this.nrm(b, this.n, e[0] + (e[2] - e[0]) * s1, e[1] + (e[3] - e[1]) * s1); a.addScaledVector(this.m.normalize(), -this.sink); b.addScaledVector(this.n.normalize(), -this.sink); this.lines.set(i * k + j, a, b); this.lines.face(i * k + j, this.m, this.n); } } }); }
}
/** a face with paper-like shading: a tint of a colour, lit from above, that can fade */
export function face(pts: THREE.Vector3[], c: PaletteName, o = 0.55) {
	const g = new THREE.BufferGeometry(), P: number[] = []; for (let i = 1; i < pts.length - 1; i++) for (const q of [pts[0], pts[i], pts[i + 1]]) P.push(q.x, q.y, q.z); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals();
	const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: color(c).convertLinearToSRGB() }, k: { value: 0 }, o: { value: o } }, vertexShader: `varying vec3 N; void main(){ N=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform vec3 c; uniform float k,o; varying vec3 N; void main(){ vec3 n=normalize(N); if(!gl_FrontFacing) n=-n; float l=.5+.5*dot(n,normalize(vec3(-.35,.8,.55))); gl_FragColor=vec4(c*(.42+.62*l)+vec3(.05,.06,.10)*l,k*o*(gl_FrontFacing?1.:.45)); }` });
	const x = new THREE.Mesh(g, m); x.renderOrder = 1; return x;
}
/** a bead on a drawing: always over the lines that meet in it, and gone where the solid hides it */
export const bead = (p: THREE.Vector3, c: PaletteName, size = 0.06, xray = 0) => { const g = glowPoint(p, { color: c, size, halo: 6, xray }); ((g.children[0] as THREE.Mesh).material as THREE.Material).transparent = true; const h = (g.children[1] as THREE.Sprite).material; h.opacity = 0.4; ahead(h, 2.5 * size); return g; };
/** the light round a point is measured a little nearer to the eye, so that the surface it sits on does not slice it; what stands in front of it still hides it */
export function ahead(m: THREE.SpriteMaterial, d: number) { m.onBeforeCompile = (s) => { const a = 'gl_Position = projectionMatrix * mvPosition;'; if (!s.vertexShader.includes(a)) throw new Error('sprite'); s.vertexShader = s.vertexShader.replace(a, a + ` { vec4 q_ = projectionMatrix * vec4( mvPosition.xy, mvPosition.z + ${d.toFixed(4)}, 1.0 ); gl_Position.z = q_.z / q_.w * gl_Position.w; }`); }; m.customProgramCacheKey = () => 'ahead' + d.toFixed(4); }
/** outward from a ring of radius R (lying in the plane y = 0), and from a ball */
export const offRing = (R: number) => (p: THREE.Vector3, o: THREE.Vector3) => { const q = R / Math.hypot(p.x, p.z); o.set(p.x - q * p.x, p.y, p.z - q * p.z); };
export const offBall = (p: THREE.Vector3, o: THREE.Vector3) => { o.copy(p); };

import { theme } from '$lib/theme';
/** a coloured piece of a surface, P(a, b) with a, b in [0, 1], redrawn whenever it changes */
export class Patch {
	mesh: THREE.Mesh; private g = new THREE.BufferGeometry(); private v = new THREE.Vector3(); private u: any;
	constructor(public na: number, public nb: number, c: PaletteName, o = 0.6, order = 3) {
		const n = (na + 1) * (nb + 1), I: number[] = [], U: number[] = []; for (let j = 0; j <= nb; j++) for (let i = 0; i <= na; i++) { U.push(i / na, j / nb); if (i < na && j < nb) { const q = j * (na + 1) + i; I.push(q, q + 1, q + na + 2, q, q + na + 2, q + na + 1); } }
		this.g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * n), 3)); this.g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); this.g.setIndex(I); this.u = { c: { value: color(c).convertLinearToSRGB() }, k: { value: 1 }, o: { value: o } };
		this.mesh = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: `varying vec3 N,P; void main(){ N=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); P=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`, fragmentShader: `uniform vec3 c; uniform float k,o; varying vec3 N,P; void main(){ vec3 n=normalize(N),v=normalize(cameraPosition-P); float d=abs(dot(n,v)); vec3 L=normalize(vec3(-.4,.8,.5)); if(dot(n,v)<0.) n=-n; float s=pow(max(dot(n,normalize(L+v)),0.),40.), o_=1.; ${theme.day ? 'vec3 q=mix(c,vec3(1.),.25+.25*max(dot(n,L),0.))+.35*s;' : 'float f=pow(1.-d,1.7); vec3 q=mix(c*c*.40+vec3(.0,.01,.13),c,clamp(.05+.26*max(dot(n,L),0.)+.80*f,0.,1.))+vec3(.85,.96,1.)*.6*s; o_=1.18+.34*f+.3*s;'} gl_FragColor=vec4(q,min(1.,k*o*o_)); }` })); this.mesh.renderOrder = order; this.mesh.frustumCulled = false; { const m = this.mesh.material as THREE.ShaderMaterial; m.polygonOffset = true; m.polygonOffsetFactor = -3; m.polygonOffsetUnits = -300; }
	}
	set k(x: number) { this.u.k.value = x; this.mesh.visible = x > 0.003; }
	put(P: (a: number, b: number, o: THREE.Vector3) => void) { const A = this.g.attributes.position as THREE.BufferAttribute; let q = 0; for (let j = 0; j <= this.nb; j++) for (let i = 0; i <= this.na; i++) { P(i / this.na, j / this.nb, this.v); A.setXYZ(q++, this.v.x, this.v.y, this.v.z); } A.needsUpdate = true; this.g.computeVertexNormals(); return this; }
}
/** the torus, lifted by e off its surface */
export const onTorus = (R: number, r: number, e = 0) => (u: number, v: number, o: THREE.Vector3) => { const a = 2 * Math.PI * u, b = 2 * Math.PI * v, q = r + e, z = R + q * Math.cos(b); return o.set(z * Math.cos(a), q * Math.sin(b), z * Math.sin(a)); };
export const onBall = (R: number) => (lon: number, col: number, o: THREE.Vector3) => { const a = 2 * Math.PI * lon, b = Math.PI * col; return o.set(R * Math.sin(b) * Math.cos(a), R * Math.cos(b), R * Math.sin(b) * Math.sin(a)); };
import { curveOf } from '$lib/three/surfaces';
import { glowTube, arrowHead } from '$lib/three/materials';
/** a glowing curve f(s), s in [0, 1] */
export const wire = (f: (s: number, o: THREE.Vector3) => any, c: PaletteName, radius = 0.026, o: any = {}) => glowTube(curveOf(f), { color: c, radius, segments: 260, closed: false, ...o });
export const tip = (f: (s: number, o: THREE.Vector3) => any, at: number, c: PaletteName, size = 0.2) => arrowHead(curveOf(f), at, { color: c, size });

import { angleDefects, vertexAreas, icosphere, shapeSphere } from '$lib/figures/cohomology/characteristic-classes/mesh';
import GB from '$lib/figures/cohomology/characteristic-classes/GaussBonnetSculptor.svelte?raw';
import { dayDefine } from '$lib/three/materials';
/** the book's shader that colours a surface by its curvature (attribute aK, between -1 and 1) */
export const curved = () => { const sh = (n: string) => { const i = GB.indexOf('const ' + n + ' = /* glsl */ `'), a = GB.indexOf('`', i) + 1; return GB.slice(a, GB.indexOf('`', a)); }; return new THREE.ShaderMaterial({ defines: dayDefine(), vertexShader: sh('vert'), fragmentShader: sh('frag'), uniforms: { uTime: { value: 0 } }, side: THREE.DoubleSide }); };
/** the book's sculpted sphere: d is how far it is pulled out of shape; plus and minus are its positive and negative curvature */
export class Sculpt {
	mesh: THREE.Mesh; plus = 0; minus = 0; private ico; private pos; private df; private ar; private g = new THREE.BufferGeometry(); mat = curved();
	constructor(level = 6, private R = 1.42) { const m = (this.ico = icosphere(level)), n = m.pos.length / 3; this.pos = new Float64Array(3 * n); this.df = new Float64Array(n); this.ar = new Float64Array(n); this.g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * n), 3)); this.g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(n), 1)); this.g.setIndex(new THREE.BufferAttribute(m.tri, 1)); this.mesh = new THREE.Mesh(this.g, this.mat); this.mesh.frustumCulled = false; }
	shape(d: number, t: number) {
		const dir = (lo: number, la: number): [number, number, number] => [Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo)], B = [{ at: dir(0.5, 0.75), amp: 0.62, width: 0.34 }, { at: dir(3.4, -0.35), amp: -0.42, width: 0.42 }, { at: dir(2.0, 0.2), amp: 0.4, width: 0.24 }, { at: dir(5.1, -0.9), amp: 0.3, width: 0.3 }], { ico, pos, df, ar } = this;
		shapeSphere(ico.pos, pos, { R: this.R, bumps: B.map((b, i) => ({ ...b, amp: b.amp * (1.5 * d + 0.5 * Math.min(1, 2 * d) * Math.sin(0.8 * t + 1.9 * i)) })), waves: 0.18 * d, squash: 1 - 0.4 * Math.sin(2.4 * d), twist: 1.3 * d }); angleDefects({ pos, tri: ico.tri }, df); vertexAreas({ pos, tri: ico.tri }, ar); this.plus = this.minus = 0; const P = this.g.attributes.position.array as Float32Array, K = this.g.attributes.aK.array as Float32Array;
		for (let i = 0; i < df.length; i++) { df[i] > 0 ? (this.plus += df[i]) : (this.minus += df[i]); K[i] = Math.tanh(df[i] / Math.max(ar[i], 1e-9) / 1.15); } P.set(pos); this.g.attributes.position.needsUpdate = this.g.attributes.aK.needsUpdate = true; this.g.computeVertexNormals(); this.mat.uniforms.uTime.value = t;
	}
}
/** soft points of light (or of ink, by day) that can be moved and coloured one by one */
export class Cloud {
	obj: THREE.Points; p: Float32Array; c: Float32Array; s: Float32Array; private g = new THREE.BufferGeometry(); private u: any;
	constructor(public n: number, size = 0.05, ahead = 0) {
		this.p = new Float32Array(3 * n); this.c = new Float32Array(3 * n).fill(1); this.s = new Float32Array(n).fill(1); this.g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); this.g.setAttribute('aC', new THREE.BufferAttribute(this.c, 3)); this.g.setAttribute('aS', new THREE.BufferAttribute(this.s, 1)); this.u = { size: { value: size }, k: { value: 1 }, h: { value: 1080 * devicePixelRatio } };
		this.obj = new THREE.Points(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: theme.day ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: this.u, vertexShader: `attribute vec3 aC; attribute float aS; varying vec3 C; uniform float size,h; void main(){ C=aC; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; ${ahead ? `{ vec4 q_=projectionMatrix*vec4(m.xy,m.z+${ahead.toFixed(4)},1.); gl_Position.z=q_.z/q_.w*gl_Position.w; }` : ''} gl_PointSize=aS*size*h*projectionMatrix[1][1]/gl_Position.w; }`, fragmentShader: `varying vec3 C; uniform float k; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,0.,r); ${theme.day ? 'gl_FragColor=vec4(C,k*smoothstep(.55,.42,r));' : 'gl_FragColor=vec4(C*(pow(a,2.2)*.55+smoothstep(.34,.2,r))+vec3(.35)*smoothstep(.22,.05,r),k);'} }` })); this.obj.frustumCulled = false; this.obj.renderOrder = 6;
	}
	set k(x: number) { this.u.k.value = x; this.obj.visible = x > 0.003; if (!theme.day) (this.obj.material as THREE.ShaderMaterial).opacity = x; }
	color(i: number, c: THREE.Color, m = 1) { this.c[3 * i] = c.r * m; this.c[3 * i + 1] = c.g * m; this.c[3 * i + 2] = c.b * m; }
	done() { for (const a of ['position', 'aC', 'aS']) this.g.attributes[a].needsUpdate = true; }
}
/** a closed rope of glass that is laid out anew in every picture */
export class Rope {
	mesh: THREE.Object3D; private g = new THREE.BufferGeometry(); private P: THREE.Vector3[]; private N: THREE.Vector3[];
	constructor(public n: number, public m: number, public r: number, o: any = {}) { const U: number[] = [], I: number[] = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { U.push(i / n, j / m); if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } } this.g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * (n + 1) * (m + 1)), 3)); this.g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(3 * (n + 1) * (m + 1)), 3)); this.g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); this.g.setIndex(I); this.mesh = glassMesh(this.g, { film: 1.2, grid: [0, 0], gridStrength: 0, ...o }); this.mesh.traverse((q) => (q.frustumCulled = false)); this.P = Array.from({ length: n + 1 }, () => new THREE.Vector3()); this.N = Array.from({ length: n + 1 }, () => new THREE.Vector3()); }
	lay(f: (s: number, o: THREE.Vector3) => void) {
		const { n, m, r, P, N } = this, t = new THREE.Vector3(), t2 = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), A = this.g.attributes.position as THREE.BufferAttribute, B = this.g.attributes.normal as THREE.BufferAttribute; for (let i = 0; i < n; i++) f(i / n, P[i]); P[n].copy(P[0]); const T = (i: number, o: THREE.Vector3) => o.copy(P[(i + 1) % n]).sub(P[(i - 1 + n) % n]).normalize();
		T(0, t); N[0].set(0.3, 0.2, 1).addScaledVector(t, -(0.3 * t.x + 0.2 * t.y + t.z)).normalize(); for (let i = 1; i <= n; i++) { T(i % n, t2); q.setFromUnitVectors(t, t2); N[i].copy(N[i - 1]).applyQuaternion(q); t.copy(t2); } T(0, t); b.crossVectors(t, N[0]); const an = Math.atan2(N[n].dot(b), N[n].dot(N[0]));
		for (let i = 0; i <= n; i++) { T(i % n, t); const w = N[i].clone().applyAxisAngle(t, (-an * i) / n); b.crossVectors(t, w); for (let j = 0; j <= m; j++) { const a = (2 * Math.PI * j) / m, c = Math.cos(a), s = Math.sin(a), k = i * (m + 1) + j, x = w.x * c + b.x * s, y = w.y * c + b.y * s, z = w.z * c + b.z * s; A.setXYZ(k, P[i].x + r * x, P[i].y + r * y, P[i].z + r * z); B.setXYZ(k, x, y, z); } } A.needsUpdate = B.needsUpdate = true;
	}
}
/** pictures of the book's figures: atlas c of three, seven across and sixteen down */
const LOADED = new Map<string, Promise<THREE.Texture>>();
export const atlasUrl = (c: number) => `/@fs/tmp/claude-0/s/522685247607/scratchpad/film2/atlas/deep${c}.jpg`;
export const atlas = (c: number, day = theme.day) => { const f = `/@fs/tmp/claude-0/s/522685247607/scratchpad/film2/atlas/${day ? 'day' : 'deep'}${c}.jpg`; if (!LOADED.has(f)) LOADED.set(f, new THREE.TextureLoader().loadAsync(f).then((t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; })); return LOADED.get(f)!; };
export async function card(n: number, width = 1): Promise<THREE.Mesh> { const c = Math.floor((n % 336) / 112), k = n % 112, i = k % 7, j = Math.floor(k / 7), T = await atlas(c), m = new THREE.Mesh(new THREE.PlaneGeometry(width, (width * 9) / 16), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: T }, k: { value: 0 }, e: { value: 0.5 }, b: { value: new THREE.Vector4(i / 7, 1 - (j + 1) / 16, 1 / 7, 1 / 16) } }, vertexShader: `varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform sampler2D t; uniform float k,e; uniform vec4 b; varying vec2 q; void main(){ vec2 d=min(q,1.-q)*vec2(16.,9.); float r=.7; vec2 z=max(r-d,0.); float a=1.-smoothstep(r-.06,r+.02,length(z)); vec3 c=texture2D(t,b.xy+b.zw*(.02+.96*q)).rgb; float edge=(1.-smoothstep(.03,.1,min(min(d.x,d.y),r-length(z)+.0)))*a; c=mix(c,${theme.day ? 'vec3(.66,.44,.03)' : 'vec3(.42,.51,.90)'},edge*e*.75); gl_FragColor=vec4(c,a*k); }` })); m.frustumCulled = false; return m; }
export const show = (m: THREE.Mesh, k: number, e?: number) => { const u = (m.material as THREE.ShaderMaterial).uniforms; u.k.value = k; if (e !== undefined) u.e.value = e; m.visible = k > 0.003; };
