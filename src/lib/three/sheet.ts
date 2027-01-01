// A round sheet of paper with a printed grid and a golden edge, which can be bent, cut and joined (from the eighth film), and the rules by
// which it is bent: every length on the paper stays what it was. Also the straightest lines on a hilly sheet y = f(x, z).
// Lines on the paper are made with `Laid` ($lib/three/lay): they lie in it.
import * as THREE from 'three';
import { dayDefine } from './materials';
import { clamp } from './motion';

const TAU = 2 * Math.PI;

/** From a place on the paper (the angle a, from the side that faces us, and the way r from the middle) to a place in space. */
export type Bend = (a: number, r: number, out: THREE.Vector3) => THREE.Vector3;

export const flat: Bend = (a, r, out) => out.set(r * Math.sin(a), 0, r * Math.cos(a));

/**
 * A piece of paper with the angle `paper` around its middle, bent around so that it takes the angle `taken`: the gap in front closes, and
 * a hat rises. With taken = 2π the two edges touch. The angle a runs from −paper/2 to paper/2 and is 0 at the back.
 */
export const hat = (paper: number, taken: number): Bend => {
	const s = Math.min(1, paper / taken);
	const c = Math.sqrt(Math.max(0, 1 - s * s));
	return (a, r, out) => {
		const t = Math.PI + (a * taken) / paper;
		return out.set(r * s * Math.sin(t), -r * c, r * s * Math.cos(t));
	};
};

/** the saddle: on the way round, the paper goes `b` cos 2f down and up again, twice */
const N = 720;
class Wave {
	/** how much paper there is round the middle up to N · i: the length of the curve on the unit ball */
	private S = new Float64Array(N + 1);
	constructor(readonly b: number) {
		const d = TAU / N;
		for (let i = 0; i < N; i++) {
			// Simpson
			const [p, q, r] = [this.speed(i * d), this.speed((i + 0.5) * d), this.speed((i + 1) * d)];
			this.S[i + 1] = this.S[i] + ((p + 4 * q + r) * d) / 6;
		}
	}
	get total() {
		return this.S[N];
	}
	private speed(f: number) {
		const y = -this.b * Math.cos(2 * f);
		return Math.hypot(2 * this.b * Math.sin(2 * f), Math.cos(y));
	}
	/** how far round one is after the angle a on the paper */
	private round(a: number) {
		const turns = Math.floor(a / this.total);
		const s = a - turns * this.total;
		let [lo, hi] = [0, N];
		while (hi - lo > 1) {
			const m = (lo + hi) >> 1;
			if (this.S[m] <= s) lo = m;
			else hi = m;
		}
		const d = TAU / N;
		const h = this.S[hi] - this.S[lo];
		const x = (s - this.S[lo]) / h;
		// a cubic through both ends with the right slopes, so that nothing has corners
		const [m0, m1] = [h / this.speed(lo * d), h / this.speed(hi * d)];
		return turns * TAU + lo * d + x * m0 + x * x * (3 * d - 2 * m0 - m1) + x * x * x * (m0 + m1 - 2 * d);
	}
	bend: Bend = (a, r, out) => {
		const f = this.round(a);
		const y = -this.b * Math.cos(2 * f);
		return out.set(r * Math.cos(y) * Math.sin(f), r * Math.sin(y), r * Math.cos(y) * Math.cos(f));
	};
}
/** how deep the saddle is that has room for the angle `paper` around its middle */
export function depthFor(paper: number): number {
	if (paper <= TAU + 1e-9) return 0;
	let [lo, hi] = [0, 1.5];
	for (let i = 0; i < 36; i++) {
		const m = (lo + hi) / 2;
		if (new Wave(m).total < paper) lo = m;
		else hi = m;
	}
	return (lo + hi) / 2;
}
/** A saddle of this depth. In front (a = 0) and at the back it goes down, at the sides up. */
export const saddle = (depth: number): Bend => new Wave(depth).bend;

// ── straightest lines on a hilly sheet ─────────────────────────────────────
export type Height = (x: number, z: number) => number;
/**
 * A saddle that goes on for ever and is a saddle around each of its points. With h(r) = 0.36 r² (1 + 0.3 r²)^−0.4 and the angle φ seen
 * from above it is y = h(r) cos 2φ, and its curvature is below 0 everywhere because h″ > 0 and r h′ < 4 h.
 * (With the power −0.5, as in the film, it would be curved like a ball again from r = 2.6 on, though hardly.)
 */
export const endlessSaddle: Height = (x, z) => 0.36 * (x * x - z * z) * (1 + 0.3 * (x * x + z * z)) ** -0.4;

/**
 * The straightest line on y = f(x, z) that leaves p in the direction a (0: along x, seen from above): whoever walks along it turns
 * neither left nor right. Given are its places above (x, z), one after the other, `step` apart at first and then, if asked, farther and farther.
 */
export function straightest(f: Height, p: readonly [number, number], a: number, length: number, step = 0.02, stretch = 0): [number, number][] {
	const h = 1e-3;
	const pull = (q: number[]) => {
		const [x, z, u, v] = q;
		const f0 = f(x, z);
		const [e, w, n, s] = [f(x + h, z), f(x - h, z), f(x, z + h), f(x, z - h)];
		const [fx, fz] = [(e - w) / (2 * h), (n - s) / (2 * h)];
		const [xx, zz] = [(e - 2 * f0 + w) / (h * h), (n - 2 * f0 + s) / (h * h)];
		const xz = (f(x + h, z + h) - f(x + h, z - h) - f(x - h, z + h) + f(x - h, z - h)) / (4 * h * h);
		const k = (xx * u * u + 2 * xz * u * v + zz * v * v) / (1 + fx * fx + fz * fz);
		return [u, v, -fx * k, -fz * k];
	};
	const plus = (q: number[], k: number[], d: number) => q.map((x, i) => x + d * k[i]);
	const [c, s] = [Math.cos(a), Math.sin(a)];
	const slope = ((f(p[0] + h, p[1]) - f(p[0] - h, p[1])) * c + (f(p[0], p[1] + h) - f(p[0], p[1] - h)) * s) / (2 * h);
	const n = Math.hypot(1, slope);
	let y = [p[0], p[1], c / n, s / n];
	const out: [number, number][] = [[p[0], p[1]]];
	for (let l = 0; l < length; ) {
		const d = step * (1 + stretch * l);
		const k1 = pull(y);
		const k2 = pull(plus(y, k1, d / 2));
		const k3 = pull(plus(y, k2, d / 2));
		const k4 = pull(plus(y, k3, d));
		y = y.map((x, i) => x + (d / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
		l += d;
		out.push([y[0], y[1]]);
	}
	return out;
}

// ── the sheet ──────────────────────────────────────────────────────────────
export interface SheetOptions {
	/** pieces around and outwards */
	around?: number;
	out?: number;
	/** the print: rings this far apart, rays with this angle between them; or a square grid of this width, over x and z */
	ring?: number;
	ray?: number;
	square?: number;
	golden?: boolean;
	/** how strongly the film of colours shines towards the edges, from 0 to 1; less where coloured lines have to stand out */
	sheen?: number;
	order?: number;
}
export interface SheetState {
	/** the part of the paper, as angles */
	from: number;
	to: number;
	radius: number;
	opacity?: number;
}

const vertex = /* glsl */ `
	attribute vec2 paper;
	varying vec3 vN, vE;
	varying vec2 vPaper;
	varying vec3 vAt;
	void main() {
		vPaper = paper;
		vAt = position;
		vN = normalMatrix * normal;
		vec4 v = modelViewMatrix * vec4(position, 1.0);
		vE = -v.xyz;
		gl_Position = projectionMatrix * v;
	}
`;
const fragment = /* glsl */ `
	uniform float uOpacity, uRadius, uGolden, uSheen;
	uniform vec3 uGrid; // ring, ray, square (0: not printed)
	varying vec3 vN, vE;
	varying vec2 vPaper; // the angle, and the way from the middle
	varying vec3 vAt;
	vec3 film(float x) { return 0.52 + 0.48 * cos(6.28318 * (x + vec3(0.02, 0.36, 0.62))); }
	float print(float x) {
		float f = fwidth(x);
		float d = 0.5 - abs(fract(x) - 0.5);
		return (1.0 - smoothstep(f * 0.5, f * 1.6, d)) * clamp(1.3 - 3.0 * f, 0.0, 1.0);
	}
	void main() {
		vec3 N = normalize(vN);
		vec3 E = normalize(vE);
		if (dot(N, E) < 0.0) N = -N;
		float facing = dot(N, E);
		float edge = pow(1.0 - facing, 2.2);
		vec3 L = normalize(vec3(-0.35, 0.75, 0.6));
		float light = max(0.0, dot(N, L));
		float spark = max(0.0, dot(N, normalize(E + normalize(vec3(-0.35, 0.8, 0.65)))));
		float g = uGrid.z > 0.0
			? max(print(vAt.x / uGrid.z), print(vAt.z / uGrid.z))
			: max(print(vPaper.x / uGrid.y) * smoothstep(0.05, 0.16, vPaper.y), print(vPaper.y / uGrid.x));
		float rim = uRadius - vPaper.y;
		float fr = min(fwidth(rim), 0.2);
		rim = 1.0 - smoothstep(0.011, 0.011 + 1.5 * fr, rim);
		#ifdef DAY
			vec3 c = mix(vec3(0.87, 0.905, 0.985), film(0.24 + 0.4 * (1.0 - facing)), uSheen * (0.13 + 0.2 * edge)) * (0.74 + 0.3 * light);
			vec3 gold = vec3(0.965, 0.83, 0.56) * (0.76 + 0.28 * light);
			c = mix(c, gold, uGolden);
			c += 0.10 * pow(spark, 46.0);
			c = mix(c, mix(vec3(0.30, 0.40, 0.72), vec3(0.58, 0.40, 0.12), uGolden), 0.42 * g);
			c = mix(c, vec3(0.69, 0.50, 0.19), rim);
		#else
			vec3 tint = vec3(0.10, 0.13, 0.36);
			vec3 c = mix(tint, tint * 1.5 + vec3(0.06, 0.02, 0.10), 0.5 + 0.5 * N.y);
			c = mix(c, film(0.24 + 0.40 * (1.0 - facing)), uSheen * (0.22 + 0.45 * edge)) * (0.42 + 0.66 * light);
			c += vec3(0.75, 0.82, 1.0) * 0.40 * pow(spark, 46.0);
			c += vec3(0.50, 0.62, 0.98) * 0.26 * g;
			vec3 gold = vec3(0.80, 0.56, 0.24) * (0.50 + 0.62 * light) + vec3(1.0, 0.9, 0.7) * 0.4 * pow(spark, 40.0) + vec3(1.0, 0.8, 0.45) * 0.22 * g;
			c = mix(c, gold, 0.92 * uGolden);
			c = mix(c, vec3(0.97, 0.78, 0.44), rim);
		#endif
		gl_FragColor = vec4(c, uOpacity);
	}
`;

/** A round sheet, or a slice of one. `lay` bends it; its depth is drawn first, so that lines on the far side know that they are behind it. */
export class Sheet extends THREE.Group {
	private geometry = new THREE.BufferGeometry();
	private face: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private P: Float32Array;
	private N: Float32Array;
	private Q: Float32Array;
	private nu: number;
	private nv: number;

	constructor(o: SheetOptions = {}) {
		super();
		const nu = (this.nu = o.around ?? 160);
		const nv = (this.nv = o.out ?? 24);
		const n = (nu + 1) * (nv + 1);
		this.P = new Float32Array(3 * n);
		this.N = new Float32Array(3 * n);
		this.Q = new Float32Array(2 * n);
		const index: number[] = [];
		for (let i = 0; i < nu; i++)
			for (let j = 0; j < nv; j++) {
				const k = i * (nv + 1) + j;
				index.push(k, k + nv + 1, k + 1, k + 1, k + nv + 1, k + nv + 2);
			}
		const put = (name: string, a: Float32Array, size: number) => this.geometry.setAttribute(name, new THREE.BufferAttribute(a, size).setUsage(THREE.DynamicDrawUsage));
		put('position', this.P, 3);
		put('normal', this.N, 3);
		put('paper', this.Q, 2);
		this.geometry.setIndex(index);
		this.face = new THREE.Mesh(
			this.geometry,
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: {
					uOpacity: { value: 1 },
					uRadius: { value: 1 },
					uGolden: { value: o.golden ? 1 : 0 },
					uSheen: { value: o.sheen ?? 1 },
					uGrid: { value: new THREE.Vector3(o.ring ?? 0.25, o.ray ?? TAU / 24, o.square ?? 0) }
				},
				vertexShader: vertex,
				fragmentShader: fragment,
				side: THREE.DoubleSide,
				transparent: true
			})
		);
		const depth = new THREE.Mesh(
			this.geometry,
			new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })
		);
		this.face.renderOrder = o.order ?? 3;
		depth.renderOrder = (o.order ?? 3) - 0.1;
		this.add(depth, this.face);
	}

	lay(bend: Bend, s: SheetState) {
		const { nu, nv, P, N, Q } = this;
		this.visible = (s.opacity ?? 1) > 0.003 && s.to - s.from > 1e-4;
		if (!this.visible) return this;
		const u = this.face.material.uniforms;
		u.uOpacity.value = s.opacity ?? 1;
		u.uRadius.value = s.radius;
		const o = new THREE.Vector3();
		for (let i = 0; i <= nu; i++)
			for (let j = 0; j <= nv; j++) {
				const k = i * (nv + 1) + j;
				const [a, r] = [s.from + ((s.to - s.from) * i) / nu, (s.radius * j) / nv];
				bend(a, r, o);
				P[3 * k] = o.x;
				P[3 * k + 1] = o.y;
				P[3 * k + 2] = o.z;
				Q[2 * k] = a;
				Q[2 * k + 1] = r;
			}
		// a full turn: the first and the last column lie in one place, and have one normal
		const whole = Math.hypot(P[3 * nv] - P[3 * (nu * (nv + 1) + nv)], P[3 * nv + 1] - P[3 * (nu * (nv + 1) + nv) + 1], P[3 * nv + 2] - P[3 * (nu * (nv + 1) + nv) + 2]) < 1e-6 * s.radius;
		const at = (i: number, j: number) => 3 * (i * (nv + 1) + j);
		for (let i = 0; i <= nu; i++)
			for (let j = 0; j <= nv; j++) {
				const [i0, i1] = whole ? [i === 0 ? nu - 1 : i - 1, i === nu ? 1 : i + 1] : [Math.max(0, i - 1), Math.min(nu, i + 1)];
				// the middle has no direction of its own: it takes the one of the ring around it
				const jj = Math.max(1, j);
				const [p, q] = [at(i0, jj), at(i1, jj)];
				const [r, t] = [at(i, jj - 1), at(i, Math.min(nv, jj + 1))];
				const [ax, ay, az] = [P[q] - P[p], P[q + 1] - P[p + 1], P[q + 2] - P[p + 2]];
				const [bx, by, bz] = [P[t] - P[r], P[t + 1] - P[r + 1], P[t + 2] - P[r + 2]];
				const [x, y, z] = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
				const l = Math.hypot(x, y, z) || 1;
				const k = at(i, j);
				N[k] = x / l;
				N[k + 1] = y / l;
				N[k + 2] = z / l;
			}
		for (const name of ['position', 'normal', 'paper']) this.geometry.attributes[name].needsUpdate = true;
		return this;
	}
	fade(k: number) {
		this.visible = k > 0.003;
		this.face.material.uniforms.uOpacity.value = clamp(k);
		return this;
	}
}
