// A ball made of flat triangles of glass that gets finer and finer until it is round (from the fourth film). A finer net
// starts exactly on the faces of the coarser one and grows out from there.
import * as THREE from 'three';
import { icosphere, type TriMesh } from '$lib/figures/cohomology/characteristic-classes/mesh';
import { dayDefine, pearlGLSL } from './materials';
import { lerp, seg } from './motion';

const at = (m: TriMesh, i: number) => new THREE.Vector3(m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]);

const vertex = /* glsl */ `
	attribute vec3 aFrom, aOwn, aPar;
	uniform float uGrow;
	varying vec3 A, B, P, S;
	void main() {
		A = aOwn;
		B = aPar;
		vec3 p = mix(aFrom, position, uGrow);
		S = normalize(mat3(modelMatrix) * p);
		vec4 q = modelMatrix * vec4(p, 1.0);
		P = q.xyz;
		gl_Position = projectionMatrix * viewMatrix * q;
	}`;
const fragment = /* glsl */ `
	uniform float uTime, uSeam, uRound, uEdge;
	varying vec3 A, B, P, S;
	${pearlGLSL}
	vec3 film(float t) { return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62))); }
	void main() {
		float a = min(A.x, min(A.y, A.z)), b = min(B.x, min(B.y, B.z));
		vec3 flat_ = normalize(cross(dFdx(P), dFdy(P)));
		vec3 n = normalize(mix(flat_, normalize(S), uRound)), v = normalize(cameraPosition - P);
		float dv = clamp(dot(n, v), 0.0, 1.0), fr = pow(1.0 - dv, 2.2), el = 1.0 - uRound;
		// the old seams are there from the start, the new ones come in
		float rim = max(exp(-b / uEdge), exp(-a / uEdge) * uSeam) * el;
		float w = max(uEdge * 0.16, 0.8 * fwidth(a));
		float hair = max(exp(-pow(b / w, 2.0)), exp(-pow(a / w, 2.0)) * uSeam) * el;
		vec3 L = normalize(vec3(0.45, 0.85, 0.55)), L2 = normalize(vec3(-0.75, 0.15, -0.45));
		float df = 0.5 + 0.5 * dot(n, L), sp = pow(max(dot(n, normalize(L + v)), 0.0), 60.0), sq = pow(max(dot(n, normalize(L2 + v)), 0.0), 24.0);
		vec3 sh = film(0.12 + 0.72 * (1.0 - dv) + 0.30 * rim + 0.06 * sin(P.x * 1.3 + P.y * 1.9 + uTime * 0.3));
		#ifdef DAY
		vec3 c = pearl(sh, dv, df, 0.22);
		c = mix(c, sh * vec3(0.62, 0.6, 0.74), 0.32 * rim);
		c = mix(c, sh * 0.55, hair * 0.55);
		c += (1.0 - c) * (0.6 * sp + 0.1 * sq);
		#else
		vec3 body = mix(vec3(0.05, 0.08, 0.2), vec3(0.16, 0.22, 0.52), df) * (0.5 + 0.5 * df);
		vec3 c = body + sh * (0.13 + 0.32 * rim + 0.5 * fr) * 0.85;
		c += sh * hair * 0.4 + vec3(1.0, 0.96, 0.88) * sp * 0.5 + sh * sq * 0.2;
		#endif
		gl_FragColor = vec4(c, 1.0);
	}`;

export class NetBall extends THREE.Group {
	/** the corners of every net, on the ball, and where they start from on the net before */
	nets: { corners: THREE.Vector3[]; from: THREE.Vector3[] }[] = [];
	private balls: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>[] = [];

	constructor(
		public R = 1.95,
		/** how often the triangles are cut into four */
		public levels = 4
	) {
		super();
		let before: TriMesh | null = null;
		for (let l = 0; l <= levels; l++) {
			const m = icosphere(l);
			const n = m.pos.length / 3;
			const corners = Array.from({ length: n }, (_, i) => at(m, i).multiplyScalar(R));
			const from = corners.map((p) => p.clone());
			const old = before;
			if (old)
				for (let i = 0; i < old.tri.length; i += 3) {
					const [a, b, c] = [0, 1, 2].map((k) => old.tri[i + k]);
					// (the last of the four small triangles has the three middles for its corners)
					const [x, y, z] = [0, 1, 2].map((k) => m.tri[4 * i + 9 + k]);
					for (const [k, p, q] of [[x, a, b], [y, b, c], [z, c, a]]) from[k].copy(corners[p]).add(corners[q]).multiplyScalar(0.5);
				}
			this.nets.push({ corners, from });
			const far = (p: THREE.Vector3, a: THREE.Vector3, b: THREE.Vector3) => {
				const e = b.clone().sub(a);
				return p.clone().sub(a).cross(e).length() / e.length();
			};
			const [pos, start, own, par] = [[], [], [], []] as number[][];
			for (let i = 0; i < m.tri.length; i += 3) {
				const f = [0, 1, 2].map((k) => m.tri[i + k]);
				const T = f.map((k) => from[k]);
				const O = old ? [0, 1, 2].map((k) => corners[old.tri[3 * Math.floor(i / 12) + k]]) : T;
				f.forEach((k, j) => {
					pos.push(...corners[k]);
					start.push(...from[k]);
					for (let e = 0; e < 3; e++) {
						own.push(far(T[j], T[e], T[(e + 1) % 3]));
						par.push(far(T[j], O[e], O[(e + 1) % 3]));
					}
				});
			}
			const g = new THREE.BufferGeometry();
			for (const [name, list] of [['position', pos], ['aFrom', start], ['aOwn', own], ['aPar', par]] as [string, number[]][])
				g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
			const ball = new THREE.Mesh(
				g,
				new THREE.ShaderMaterial({
					defines: dayDefine(),
					uniforms: { uTime: { value: 0 }, uGrow: { value: 0 }, uSeam: { value: 0 }, uRound: { value: 0 }, uEdge: { value: 0.2 } },
					vertexShader: vertex,
					fragmentShader: fragment
				})
			);
			ball.renderOrder = 2;
			ball.frustumCulled = false;
			this.balls.push(ball);
			this.add(ball);
			before = m;
		}
	}
	/** Where it is at step x: a whole number is a finished net, and after the last but one it becomes round. */
	where(x: number) {
		const last = this.levels;
		const level = Math.min(last, Math.max(0, Math.ceil(x - 1e-6)));
		const k = level ? x - (level - 1) : 1;
		const [seam, grow] = level === last ? [0, seg(k, 0, 0.4)] : level ? [seg(k, 0, 0.5), seg(k, 0.2, 1)] : [1, 1];
		return { level, seam, grow, round: level === last ? seg(k, 0.35, 1) : 0 };
	}
	at(x: number, time: number) {
		const { level, seam, grow, round } = this.where(x);
		this.balls.forEach((b, i) => {
			b.visible = i === level;
			if (i !== level) return;
			const u = b.material.uniforms;
			[u.uTime.value, u.uGrow.value, u.uSeam.value, u.uRound.value] = [time, grow, seam, round];
			u.uEdge.value = 0.2 * lerp(0.62 ** Math.max(0, level - 1), 0.62 ** Math.min(3, level), grow);
		});
	}
}
