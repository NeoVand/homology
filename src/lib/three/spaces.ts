// Space seen from the inside (from the eighth film). Three spaces built of equal cubes, here called rooms: four around every edge (the
// flat space), five (the hyperbolic one of Bolyai and Lobachevsky), three (a closed one: eight rooms, the surface of a cube in four
// dimensions). The edges are beams, the corners are knots.
//
// The film follows a ray through the rooms for every dot of the picture, which takes minutes. Here the processor lists the beams near the
// eye once, and the graphics card moves them: a straight line of such a space is a straight line for whoever stands in it, so a beam is a
// thin flat ribbon, as wide as it looks from its distance. A point is four numbers (x, y, z, w): (x, y, z, 1) in the flat space,
// x² + y² + z² − w² = −1 in the hyperbolic one, x² + y² + z² + w² = 1 in the closed one. The eye is at (0, 0, 0, 1), and a point is seen
// in the direction (x, y, z), in all three. So the four numbers can go to the card as they are.
import * as THREE from 'three';
import { dayDefine } from './materials';

export type Space = 'flat' | 'hyperbolic' | 'closed';
/** how many rooms there are around every edge */
export const AROUND: Record<Space, number> = { flat: 4, hyperbolic: 5, closed: 3 };
/** from the middle of a room to the middle of a wall */
export const HALF: Record<Space, number> = { flat: 0.56, hyperbolic: Math.asinh(Math.sqrt(Math.cos((2 * Math.PI) / 5))), closed: Math.PI / 4 };

const cs = (s: Space, x: number) => (s === 'flat' ? 1 : s === 'hyperbolic' ? Math.cosh(x) : Math.cos(x));
const sn = (s: Space, x: number) => (s === 'flat' ? x : s === 'hyperbolic' ? Math.sinh(x) : Math.sin(x));
const tn = (s: Space, x: number) => sn(s, x) / cs(s, x);
const atn = (s: Space, x: number) => (s === 'flat' ? x : s === 'hyperbolic' ? Math.atanh(x) : Math.atan(x));

type Mat = THREE.Matrix4;
type V4 = THREE.Vector4;
const mat = () => new THREE.Matrix4();

/** one step of length d along the axis i (0, 1, 2) */
export function step(s: Space, i: number, d: number): Mat {
	const m = mat();
	const e = m.elements;
	e[5 * i] = e[15] = cs(s, d);
	e[12 + i] = sn(s, d);
	e[4 * i + 3] = s === 'flat' ? 0 : s === 'hyperbolic' ? sn(s, d) : -sn(s, d);
	return m;
}
export const turn = (x: number, y: number, z = 0): Mat => mat().makeRotationFromEuler(new THREE.Euler(x, y, z, 'YXZ'));
/** the last one is done first */
export const chain = (...m: Mat[]): Mat => m.reduce((a, b) => a.multiply(b), mat());
export function back(s: Space, m: Mat): Mat {
	if (s === 'flat') return m.clone().invert();
	// turning the rows into columns is enough, with a sign in the hyperbolic space
	const e = m.clone().transpose();
	if (s === 'hyperbolic') for (const i of [3, 7, 11, 12, 13, 14]) e.elements[i] *= -1;
	return e;
}
/** rounding errors out: the four columns are at right angles to each other again, in the measure of the space */
export function tidy(s: Space, m: Mat): Mat {
	const e = m.elements;
	const k = s === 'hyperbolic' ? -1 : s === 'closed' ? 1 : 0;
	const dot = (a: number, b: number) => e[4 * a] * e[4 * b] + e[4 * a + 1] * e[4 * b + 1] + e[4 * a + 2] * e[4 * b + 2] + k * e[4 * a + 3] * e[4 * b + 3];
	const scale = (a: number, f: number) => [0, 1, 2, 3].forEach((i) => (e[4 * a + i] *= f));
	const less = (a: number, b: number, f: number) => [0, 1, 2, 3].forEach((i) => (e[4 * a + i] -= f * e[4 * b + i]));
	if (k) scale(3, 1 / Math.sqrt(Math.abs(dot(3, 3))));
	for (let a = 0; a < 3; a++) {
		if (k) less(a, 3, dot(a, 3) / dot(3, 3));
		for (let b = 0; b < a; b++) less(a, b, dot(a, b));
		scale(a, 1 / Math.sqrt(dot(a, a)));
	}
	return m;
}
const MIDDLE = () => new THREE.Vector4(0, 0, 0, 1);
/** how far a point is from the middle of the first room */
export const distance = (s: Space, p: V4): number => {
	const l = Math.hypot(p.x, p.y, p.z);
	return s === 'flat' ? l : s === 'hyperbolic' ? Math.asinh(l) : Math.atan2(l, p.w);
};

/** the corner of the first room in the direction (±1, ±1, ±1) */
export function corner(s: Space, x: number, y: number, z: number): V4 {
	const t = tn(s, HALF[s]);
	// in the directions of a flat picture of the space (x / w, y / w, z / w) the walls are flat, and the corner is at (t, t, t)
	const w = s === 'flat' ? 1 : 1 / Math.sqrt(s === 'hyperbolic' ? 1 - 3 * t * t : 1 + 3 * t * t);
	return new THREE.Vector4(x * t * w, y * t * w, z * t * w, w);
}
/** from the middle of a room to the middle of an edge */
export const TO_EDGE = (s: Space): number => atn(s, tn(s, HALF[s]) * Math.SQRT2);
const QUARTER = () => mat().makeRotationZ(Math.PI / 4);
/** from the middle of the first room towards the edge between its walls +x and +y, by this much */
export const towardsEdge = (s: Space, d: number): Mat => chain(QUARTER(), step(s, 0, d), QUARTER().invert());

/** The rooms around that edge, one after the other: how to get from the first one to each of them. */
export function star(s: Space): Mat[] {
	const go = towardsEdge(s, TO_EDGE(s));
	const on = chain(go, mat().makeRotationZ((2 * Math.PI) / AROUND[s]), back(s, go));
	const out = [mat()];
	for (let i = 1; i < AROUND[s]; i++) out.push(out[i - 1].clone().multiply(on));
	return out;
}

// ── which rooms there are ──────────────────────────────────────────────────
/** two places are the same if their numbers are, up to rounding errors (moved a little, so that no round number lies on the border) */
const key = (p: V4) => `${Math.round(p.x * 200 + 0.317)} ${Math.round(p.y * 200 + 0.317)} ${Math.round(p.z * 200 + 0.317)} ${Math.round(p.w * 200 + 0.317)}`;
const steps = (s: Space) => [0, 1, 2].flatMap((i) => [step(s, i, 2 * HALF[s]), step(s, i, -2 * HALF[s])]);

/** All rooms that can be reached through at most n walls; the room in which one begins is the first one, and it is counted. */
export function roomsWithin(s: Space, n: number): Mat[] {
	const seen = new Set([key(MIDDLE())]);
	const out = [mat()];
	let layer = [mat()];
	for (let i = 0; i < n && layer.length; i++) {
		const next: Mat[] = [];
		for (const m of layer)
			for (const t of steps(s)) {
				const r = m.clone().multiply(t);
				const k = key(MIDDLE().applyMatrix4(r));
				if (seen.has(k)) continue;
				seen.add(k);
				next.push(r);
			}
		out.push(...next);
		layer = next;
	}
	return out;
}

/** the beams and the knots with their middle at most `reach` away, the near ones first; as numbers for the card */
export interface Frame {
	/** two ends for each beam, four numbers each */
	beams: Float32Array;
	knots: Float32Array;
	/** how many beams and knots there are up to a distance */
	upTo(d: number): [beams: number, knots: number];
}
export function frameOf(s: Space, reach: number): Frame {
	// plain numbers and no objects: in the hyperbolic space there are tens of thousands of beams
	const rooms = s === 'closed' ? roomsWithin(s, 2).map((m) => m.elements) : near(s, reach + 0.9 * HALF[s]);
	const corners = Array.from({ length: 8 }, (_, i) => corner(s, i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1).toArray());
	const pairs = corners.flatMap((_, i) => [1, 2, 4].filter((b) => !(i & b)).map((b) => [i, i | b]));
	const way = (x: number, y: number, z: number, w: number) => {
		const l = Math.sqrt(x * x + y * y + z * z);
		return s === 'flat' ? l : s === 'hyperbolic' ? Math.asinh(l) : Math.atan2(l, w);
	};
	const beams = new Listed(8);
	const knots = new Listed(4);
	const c = new Float64Array(32);
	for (const m of rooms) {
		for (let i = 0; i < 8; i++) {
			const [x, y, z, w] = corners[i];
			for (let k = 0; k < 4; k++) c[4 * i + k] = m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k] * w;
			const d = way(c[4 * i], c[4 * i + 1], c[4 * i + 2], c[4 * i + 3]);
			if (d <= reach && knots.isNew(c[4 * i], c[4 * i + 1], c[4 * i + 2], c[4 * i + 3])) knots.add(d, c, 4 * i);
		}
		for (let e = 0; e < pairs.length; e++) {
			const [i, j] = [4 * pairs[e][0], 4 * pairs[e][1]];
			const x = c[i] + c[j];
			const y = c[i + 1] + c[j + 1];
			const z = c[i + 2] + c[j + 2];
			const w = c[i + 3] + c[j + 3];
			const n = s === 'flat' ? 2 : Math.sqrt(Math.abs(x * x + y * y + z * z + (s === 'hyperbolic' ? -w * w : w * w)));
			const d = way(x / n, y / n, z / n, w / n);
			if (d <= reach && beams.isNew(x / n, y / n, z / n, w / n)) beams.add(d, c, i, j);
		}
	}
	const [B, K] = [beams.sorted(), knots.sorted()];
	return { beams: B.data, knots: K.data, upTo: (d) => [B.upTo(d), K.upTo(d)] };
}
/** Things with a place, each of them once, in the order of their distance. */
class Listed {
	private seen = new Set<number>();
	private d: number[] = [];
	private at: number[] = [];
	constructor(private size: 4 | 8) {}
	/** Two different middles or corners differ by more than 0.3 in one of their numbers, so a coarse grid tells them apart. */
	isNew(x: number, y: number, z: number, w: number) {
		const q = (v: number) => Math.round(8 * v + 0.317) + 4096;
		const k = ((q(x) * 8192 + q(y)) * 8192 + q(z)) * 2 + (w < -1e-6 ? 1 : 0);
		const n = this.seen.size;
		return this.seen.add(k).size > n;
	}
	add(d: number, c: ArrayLike<number>, i: number, j = -1) {
		this.d.push(d);
		this.at.push(c[i], c[i + 1], c[i + 2], c[i + 3]);
		if (j >= 0) this.at.push(c[j], c[j + 1], c[j + 2], c[j + 3]);
	}
	sorted() {
		const { d, at, size } = this;
		const order = Uint32Array.from(d, (_, i) => i).sort((a, b) => d[a] - d[b]);
		const data = new Float32Array(at.length);
		const far = new Float32Array(d.length);
		order.forEach((i, n) => {
			far[n] = d[i];
			for (let k = 0; k < size; k++) data[size * n + k] = at[size * i + k];
		});
		const upTo = (x: number) => {
			let [lo, hi] = [0, far.length];
			while (lo < hi) {
				const m = (lo + hi) >> 1;
				if (far[m] <= x) lo = m + 1;
				else hi = m;
			}
			return lo;
		};
		return { data, upTo };
	}
}
/** all rooms whose middle is at most this far away, as the sixteen numbers of their motions */
function near(s: Space, reach: number): ArrayLike<number>[] {
	const seen = new Listed(4);
	seen.isNew(0, 0, 0, 1);
	const out: ArrayLike<number>[] = [mat().elements];
	const T = steps(s).map((m) => m.elements);
	const wide = sn(s, reach);
	for (let i = 0; i < out.length; i++) {
		const m = out[i];
		for (const t of T) {
			const x = m[0] * t[12] + m[4] * t[13] + m[8] * t[14] + m[12] * t[15];
			const y = m[1] * t[12] + m[5] * t[13] + m[9] * t[14] + m[13] * t[15];
			const z = m[2] * t[12] + m[6] * t[13] + m[10] * t[14] + m[14] * t[15];
			const l = Math.sqrt(x * x + y * y + z * z);
			if (l > wide || !seen.isNew(x, y, z, 1)) continue;
			const r = new Float64Array(16);
			for (let c = 0; c < 4; c++) for (let k = 0; k < 4; k++) r[4 * c + k] = m[k] * t[4 * c] + m[4 + k] * t[4 * c + 1] + m[8 + k] * t[4 * c + 2] + m[12 + k] * t[4 * c + 3];
			out.push(r);
		}
	}
	return out;
}

/** Bring the eye back into the first room by the motions that fit the rooms onto themselves. Returns the motion that was needed. */
export function home(s: Space, eye: Mat): Mat {
	const all = mat();
	const t = tn(s, HALF[s]) * (1 + 1e-9);
	for (let n = 0; n < 60; n++) {
		const e = eye.elements;
		const p = [e[12] / e[15], e[13] / e[15], e[14] / e[15]];
		const i = [0, 1, 2].sort((a, b) => Math.abs(p[b]) - Math.abs(p[a]))[0];
		if (Math.abs(p[i]) <= t && e[15] > 0) break;
		// (in the closed space the far half has w < 0, and its picture is turned inside out)
		const m = step(s, i, -2 * HALF[s] * Math.sign(p[i]) * (e[15] > 0 ? 1 : -1));
		eye.premultiply(m);
		all.premultiply(m);
	}
	tidy(s, eye);
	return all;
}

// ── the picture ────────────────────────────────────────────────────────────
/** how thick a beam is (half of it), and a knot */
const BEAM: Record<Space, number> = { flat: 0.013, hyperbolic: 0.013, closed: 0.019 };
const KNOT = 2.6;
/** the way in which the beams turn from warm to cool */
const FOG: Record<Space, number> = { flat: 3.2, hyperbolic: 2.15, closed: 4.4 };
/** where the beams that are listed end, and with them the sight */
const REACH: Record<Space, number> = { flat: 9, hyperbolic: 5.3, closed: 4 };
/** the same for small machines: less than half as many beams in the hyperbolic space (40 000) */
const REACH_SMALL: Record<Space, number> = { flat: 8, hyperbolic: 4.9, closed: 4 };

const common = /* glsl */ `
	uniform mat4 uEye;      // from the space to the eye
	uniform vec2 uLens;     // how many half pictures a slope of 1 is, sideways and up
	uniform float uFocus;   // and how many dots
	uniform float uTurned;  // the closed space once more: whatever lies beyond the opposite point is seen the other way round
	const float PI = 3.14159265;
	#if SPACE == 0
		#define SN(x) (x)
		#define CS(x) 1.0
	#elif SPACE == 1
		#define SN(x) sinh(x)
		#define CS(x) cosh(x)
	#else
		#define SN(x) sin(x)
		#define CS(x) cos(x)
	#endif
	float far(vec4 X) {
		float l = length(X.xyz);
		#if SPACE == 0
			return l;
		#elif SPACE == 1
			return asinh(l);
		#else
			float a = atan(l, X.w);
			return uTurned > 0.5 ? 2.0 * PI - a : a;
		#endif
	}
	vec4 seen(vec4 X) {
		#if SPACE == 2
			if (uTurned > 0.5) X.xyz = -X.xyz;
		#endif
		return X;
	}
	// how far it is from a lamp that floats a little way before us
	float lamp(vec4 X) {
		vec4 L = vec4(0.0, 0.0, -SN(0.8), CS(0.8));
		#if SPACE == 0
			return distance(X.xyz, L.xyz);
		#elif SPACE == 1
			return acosh(max(1.0, X.w * L.w - dot(X.xyz, L.xyz)));
		#else
			return acos(clamp((uTurned > 0.5 ? -1.0 : 1.0) * dot(X.xyz, L.xyz) + X.w * L.w, -1.0, 1.0));
		#endif
	}
	// straight on to the screen; the depth only has to grow with the distance along each ray
	vec4 put(vec4 P) {
		#if SPACE == 0
			float z = (-P.z) * 1.002 - 0.04 * P.w;
		#elif SPACE == 1
			float z = (-P.z) * 1.02 - 0.02 * P.w;
		#else
			float z = (uTurned > 0.5 ? 0.02 : -0.02) * P.w;
		#endif
		#ifdef CORE
			// a little farther away than what is drawn on top of it
			z += (-P.z) * (SPACE == 0 ? 0.0002 : 0.0001);
		#endif
		return vec4(uLens * P.xy, z, -P.z);
	}
`;
const beamVertex = /* glsl */ `
	attribute vec2 at;   // along the beam, and to which side
	attribute vec4 a;
	attribute vec4 b;
	uniform float uLong, uThick;
	varying float vQ;
	varying float vFar, vLamp, vEnd;
	${common}
	void main() {
		vec4 A = seen(uEye * a);
		vec4 B = seen(uEye * b);
		if (A.z > 0.0 && B.z > 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
		#if SPACE == 0
			vec4 X = mix(A, B, at.x);
		#else
			vec4 X = (SN((1.0 - at.x) * uLong) * A + SN(at.x * uLong) * B) / SN(uLong);
		#endif
		// to the side: at a right angle to the beam and to the way we look
		vec3 side = normalize(cross(A.xyz, B.xyz));
		float r = SN(uThick);
		float dots = uFocus * r / max(length(X.xyz), 1e-4);
		#ifdef CORE
			float wide = 1.0;
		#else
			// room for the soft edge, and for the light around it
			float wide = 1.0 + 1.8 / dots + GLOW * smoothstep(0.6, 3.0, dots);
		#endif
		vQ = at.y * wide;
		vEnd = at.x * uLong;
		vLamp = lamp(X);
		vec4 P = X;
		P.xyz += side * (at.y * wide * r);
		vFar = far(X);
		gl_Position = put(P);
	}
`;
const knotVertex = /* glsl */ `
	attribute vec2 at;
	attribute vec4 a;
	uniform float uThick;
	varying vec2 vQ;
	varying float vFar, vLamp;
	${common}
	void main() {
		vec4 X = seen(uEye * a);
		if (X.z > 0.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
		float l = length(X.xyz);
		vec3 u = X.xyz / max(l, 1e-5);
		vec3 e = normalize(cross(u, vec3(0.03, 1.0, 0.02)));
		vec3 f = cross(u, e);
		float r = SN(uThick);
		float dots = uFocus * r / max(l, 1e-4);
		#ifdef CORE
			float wide = 1.0;
		#else
			float wide = 1.0 + 1.8 / dots + 2.2 * smoothstep(1.5, 6.0, dots);
		#endif
		vQ = at * wide;
		vLamp = lamp(X);
		vFar = far(X);
		#if SPACE == 2
			float d = atan(l, X.w) + (uTurned > 0.5 ? uThick : -uThick);
		#else
			float d = max(vFar - uThick, 0.002);
		#endif
		// it stands a little before the ends of its beams
		float k = SN(d) / max(l, 1e-5);
		vec4 P = vec4(X.xyz * k + (e * at.x + f * at.y) * (wide * r * k), CS(d));
		gl_Position = put(P);
	}
`;
const shade = /* glsl */ `
	uniform float uFog, uEnd, uShow;
	// what a beam looks like from this far, seen this steeply (1: straight on); the light is a lamp a little way before us
	vec4 look(float far, float facing, float cover, float gold) {
		float z = far / uFog;
		#ifdef DAY
			const vec3 NEAR = vec3(0.68, 0.49, 0.20);
			const vec3 MID = vec3(0.16, 0.50, 0.66);
			const vec3 FAR_ = vec3(0.52, 0.45, 0.80);
		#else
			const vec3 NEAR = vec3(1.0, 0.86, 0.60);
			const vec3 MID = vec3(0.36, 0.80, 0.92);
			const vec3 FAR_ = vec3(0.50, 0.38, 1.0);
		#endif
		vec3 base = mix(mix(NEAR, MID, smoothstep(0.0, 1.0, z)), FAR_, smoothstep(0.8, 2.2, z));
		float near = 1.0 / (1.0 + 0.5 * far * far);
		#if SPACE == 2
			float fade = 0.28 + 0.72 * exp(-pow(z / 1.75, 2.0));
		#else
			float fade = exp(-pow(z / 1.75, 2.0)) * (1.0 - smoothstep(0.84 * uEnd, uEnd, far));
		#endif
		#ifdef DAY
			vec3 c = base * (0.70 + 0.38 * facing) + vec3(0.30) * pow(facing, 24.0) * near;
			c = mix(c, vec3(0.76, 0.52, 0.16) * (0.66 + 0.42 * facing) + 0.25 * pow(facing, 18.0), gold);
		#else
			base = mix(base, vec3(1.0, 0.79, 0.42), 0.95 * gold);
			float own = smoothstep(0.25, 0.9, z);
			float lamp = 0.5 / (0.10 + 1.9 * vLamp * vLamp);
			float edge = pow(1.0 - facing, 2.6);
			vec3 c = base * own * (1.0 + 0.5 * facing) + base * (1.0 - 0.75 * own) * (0.20 + 0.66 * facing * (near + 0.36) + 0.32 * facing * lamp);
			c += vec3(1.0, 0.84, 0.56) * facing * facing * lamp * 0.15 + base * edge * 0.45 + 0.25 * pow(facing, 60.0) * (near + 0.2) + gold * vec3(1.0, 0.70, 0.32) * 0.4;
		#endif
		return vec4(c, 1.0) * (cover * fade * uShow);
	}
`;
const beamFragment = /* glsl */ `
	varying float vQ;
	varying float vFar, vLamp, vEnd;
	uniform float uThick, uLong;
	${shade}
	void main() {
		float q = abs(vQ);
		#ifdef CORE
			if (vFar > uEnd * 0.9) discard;
			gl_FragColor = vec4(1.0);
		#else
			float f = fwidth(vQ) + 1e-5;
			float half_ = max(1.0, 0.85 * f);
			// thinner than a dot: a line one dot wide, and so much fainter (a little less than it should be, or one would not see how many there are)
			float cover = clamp((half_ - q) / f + 0.5, 0.0, 1.0) * pow(min(1.0, 1.0 / (0.85 * f)), 0.62);
			vec4 c = look(vFar, sqrt(max(0.0, 1.0 - min(q, 1.0) * min(q, 1.0))), cover, 0.0);
			#ifndef DAY
				float d = max(q - 1.0, 0.0) * uThick;
				// (it goes out towards the ends, where the light of the knot takes over: no corners)
				float ends = smoothstep(0.0, 0.12, min(vEnd, uLong - vEnd));
				vec4 g = look(vFar, 0.4, 1.0, 0.0);
				c.rgb += g.rgb * (0.30 * ends * exp(-d / (0.006 + 0.006 * vFar)) * smoothstep(0.10, 0.55, vFar) * smoothstep(2.4, 1.0, f) * smoothstep(1.0 + GLOW, 1.0 + 0.5 * GLOW, q)) * (1.0 - cover);
			#endif
			if (c.a + c.r + c.b < 0.003) discard;
			gl_FragColor = c;
		#endif
	}
`;
const knotFragment = /* glsl */ `
	varying vec2 vQ;
	varying float vFar, vLamp;
	${shade}
	void main() {
		float q = length(vQ);
		#ifdef CORE
			if (q > 1.0 || vFar > uEnd * 0.9) discard;
			gl_FragColor = vec4(1.0);
		#else
			float f = fwidth(q) + 1e-5;
			float half_ = max(1.0, 0.7 * f);
			float cover = clamp((half_ - q) / f + 0.5, 0.0, 1.0) * min(1.0, 1.0 / (0.5 * f * f));
			vec4 c = look(vFar, sqrt(max(0.0, 1.0 - min(q, 1.0) * min(q, 1.0))), cover, 1.0);
			#ifndef DAY
				c.rgb += look(vFar, 0.4, 1.0, 0.5).rgb * 0.26 * (1.0 - cover) * exp(-1.9 * max(q - 1.0, 0.0)) * smoothstep(3.2, 2.0, q) * smoothstep(0.10, 0.55, vFar) * smoothstep(0.7, 0.2, f);
			#endif
			if (c.a + c.r < 0.003) discard;
			gl_FragColor = c;
		#endif
	}
`;

// what fills the rooms: in the closed space every room has a colour of its own, and we look through them, all the way round to our own back
const skyVertex = /* glsl */ `
	varying vec2 vU;
	void main() {
		vU = position.xy;
		gl_Position = vec4(position.xy, 1.0, 1.0);
	}
`;
/** eight colours for the eight rooms: +x, −x, +y, −y, +z, −z, the own one's opposite, the own one */
const HUES = [
	[0.98, 0.72, 0.34], [0.26, 0.78, 0.76], [0.62, 0.5, 1.0], [0.95, 0.42, 0.62], [0.42, 0.66, 1.0], [0.55, 0.85, 0.45], [1.0, 0.52, 0.34], [0.86, 0.84, 0.95]
];
const skyFragment = /* glsl */ `
	varying vec2 vU;
	uniform mat4 uFrom;     // from the eye to the space
	uniform mat4 uColour;   // from there to the rooms as they were numbered first
	uniform vec2 uLens;
	uniform float uShow, uHead;
	uniform sampler2D uPicture;
	const float PI = 3.14159265;
	const vec3 HUE[8] = vec3[8](${HUES.map((c) => `vec3(${c.map((x) => x.toFixed(2)).join(', ')})`).join(', ')});
	void main() {
		vec2 u = vU / uLens;
		vec3 d = normalize(vec3(u, -1.0));
		mat4 m = uColour * uFrom;
		vec4 p = m[3];
		vec4 v = m * vec4(d, 0.0);
		vec3 col = vec3(0.0);
		float T = 1.0;
		float l = 0.0;
		for (int i = 0; i < 9; i++) {
			// which room we are in: the one whose middle is nearest, the largest of the four numbers
			vec4 x = p * cos(l + 0.002) + v * sin(l + 0.002);
			vec4 s = abs(x);
			int k = s.x > s.y ? (s.x > s.z ? (s.x > s.w ? 0 : 3) : (s.z > s.w ? 2 : 3)) : (s.y > s.z ? (s.y > s.w ? 1 : 3) : (s.z > s.w ? 2 : 3));
			float sign_ = x[k] < 0.0 ? -1.0 : 1.0;
			// and where the ray leaves it: where another one of the numbers, or its opposite, gets as large
			float next = 7.0;
			for (int j = 0; j < 4; j++) {
				if (j == k) continue;
				for (int e = 0; e < 2; e++) {
					float g = e == 0 ? 1.0 : -1.0;
					// the difference goes up and down like a wave, and falls through zero a quarter of a turn after its top
					float q = atan(sign_ * v[k] - g * v[j], sign_ * p[k] - g * p[j]) + 0.5 * PI;
					if (q < l + 0.003) q += 2.0 * PI;
					if (q < l + 0.003) q += 2.0 * PI;
					next = min(next, q);
				}
			}
			float to = min(next, 2.0 * PI);
			vec3 hue = HUE[k == 3 ? (sign_ > 0.0 ? 7 : 6) : 2 * k + (sign_ < 0.0 ? 1 : 0)];
			float a = i == 0 ? 0.0 : (1.0 - exp(-(to - l) * 1.25)) * exp(-max(l - 1.0, 0.0) * 0.75) * 0.80;
			#ifdef DAY
				col += T * a * 0.55 * mix(hue, vec3(1.0), 0.42);
				T *= 1.0 - a * 0.55;
			#else
				col += T * a * hue * (0.36 + 0.26 * exp(-l * 0.6));
				T *= 1.0 - a * 0.72;
			#endif
			l = to;
			if (l > 6.28) break;
		}
		float cover = 1.0 - T;
		// one's own head, from behind: the light has crossed the opposite point, so up is down and left is right
		if (uHead > 0.002) {
			vec2 w = u / 0.78;
			w.y -= 0.17;
			vec2 uv = 0.5 - 0.5 * w;
			if (uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0) {
				vec4 h = texture2D(uPicture, uv);
				float a = h.a * uHead;
				a *= mix(T, 1.0, 0.72);
				// (the picture comes with its transparency multiplied in)
				col = mix(col, h.rgb / max(h.a, 1e-3), a);
				cover = mix(cover, 1.0, a);
			}
		}
		gl_FragColor = vec4(col, cover) * uShow;
	}
`;

const paneVertex = /* glsl */ `
	attribute vec4 a;
	attribute vec4 tint;
	varying vec4 vTint;
	${common}
	void main() {
		vTint = tint;
		gl_Position = put(uEye * a);
	}
`;
const paneFragment = /* glsl */ `
	varying vec4 vTint;
	void main() {
		#ifdef DAY
			gl_FragColor = vec4(mix(vTint.rgb, vec3(1.0), 0.25), 1.0) * vTint.a * 1.5;
		#else
			gl_FragColor = vec4(vTint.rgb * 1.25, 1.0) * vTint.a;
		#endif
	}
`;
/** the colours of the rooms around an edge */
export const PANES: [number, number, number][] = [
	[0.98, 0.72, 0.34], [0.3, 0.8, 0.78], [0.66, 0.54, 1.0], [0.95, 0.45, 0.66], [0.46, 0.7, 1.0]
];

const SPACE_NUMBER: Record<Space, number> = { flat: 0, hyperbolic: 1, closed: 2 };
/** light that is added and matter that covers, in one go: colour + (1 − cover) × what is behind it */
const mixed = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation } as const;

export interface Look {
	/** where the eye stands, and how it is turned */
	eye: THREE.Matrix4;
	/** the angle of view from top to bottom, in degrees */
	fov: number;
	opacity?: number;
	/** the rooms around an edge (see `star`), and how strongly each is coloured */
	rooms?: { at: THREE.Matrix4; k: number }[];
	/** the closed space: the motion back to the rooms as they were numbered first; how clearly one sees oneself */
	colours?: THREE.Matrix4;
	head?: number;
	/** how far one sees, from 0 to 1: less is faster */
	sight?: number;
}

/** One of the three spaces as a thing in a scene; it fills the picture, wherever the camera is. */
export class SpaceView extends THREE.Group {
	private list: Frame;
	private reach: number;
	private uniforms: Record<string, THREE.IUniform>;
	private beams: THREE.InstancedBufferGeometry[] = [];
	private knots: THREE.InstancedBufferGeometry;
	private panes: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private sky: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null = null;
	/** up to this many beams are drawn in pieces, with a depth of their own; the others are thin lines */
	private close: number;

	constructor(
		readonly space: Space,
		/** the closed space: the back of one's own head */
		picture?: THREE.Texture,
		small = false
	) {
		super();
		this.reach = (small ? REACH_SMALL : REACH)[space];
		const list = (this.list = frameOf(space, this.reach));
		const defines = { ...dayDefine(), SPACE: SPACE_NUMBER[space], GLOW: '5.0' };
		const [p, q] = [corner(space, 1, 1, 1), corner(space, 1, 1, -1)];
		const long = space === 'flat' ? 2 * HALF.flat : space === 'hyperbolic' ? Math.acosh(p.w * q.w - p.x * q.x - p.y * q.y - p.z * q.z) : Math.acos(p.dot(q));
		const u = (this.uniforms = {
			uEye: { value: new THREE.Matrix4() },
			uLens: { value: new THREE.Vector2(1, 1) },
			uFocus: { value: 400 },
			uLong: { value: long },
			uFog: { value: FOG[space] },
			uEnd: { value: this.reach },
			uShow: { value: 1 }
		});
		const beams = new THREE.InstancedInterleavedBuffer(list.beams, 8);
		this.close = list.upTo(space === 'closed' ? 9 : 2.1)[0];
		const strip = (pieces: number) => {
			const g = new THREE.InstancedBufferGeometry();
			const at: number[] = [];
			const index: number[] = [];
			for (let i = 0; i <= pieces; i++) at.push(i / pieces, -1, i / pieces, 1);
			for (let i = 0; i < pieces; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
			g.setAttribute('at', new THREE.Float32BufferAttribute(at, 2));
			g.setIndex(index);
			return g;
		};
		const near = strip(8);
		near.setAttribute('a', new THREE.InterleavedBufferAttribute(beams, 4, 0));
		near.setAttribute('b', new THREE.InterleavedBufferAttribute(beams, 4, 4));
		near.instanceCount = this.close;
		const rest = new THREE.InstancedInterleavedBuffer(list.beams.subarray(8 * this.close), 8);
		const thin = strip(1);
		thin.setAttribute('a', new THREE.InterleavedBufferAttribute(rest, 4, 0));
		thin.setAttribute('b', new THREE.InterleavedBufferAttribute(rest, 4, 4));
		thin.instanceCount = list.beams.length / 8 - this.close;
		this.beams = [near, thin];
		const disc = (this.knots = new THREE.InstancedBufferGeometry());
		disc.setAttribute('at', new THREE.Float32BufferAttribute([-1, -1, 1, -1, -1, 1, 1, 1], 2));
		disc.setIndex([0, 1, 2, 2, 1, 3]);
		disc.setAttribute('a', new THREE.InstancedBufferAttribute(list.knots, 4));
		disc.instanceCount = list.knots.length / 4;

		const thick = { value: BEAM[space] };
		const knot = { value: BEAM[space] * KNOT };
		const add = (g: THREE.BufferGeometry, vertexShader: string, fragmentShader: string, uThick: THREE.IUniform, order: number, turned: number, core: boolean) => {
			const m = new THREE.Mesh(
				g,
				new THREE.ShaderMaterial({
					defines: core ? { ...defines, CORE: '' } : defines,
					uniforms: { ...u, uThick, uTurned: { value: turned } },
					vertexShader,
					fragmentShader,
					side: THREE.DoubleSide,
					// (also the depth is a matter of order here, and only see-through things are drawn in the order that they are given)
					...(core ? { colorWrite: false, transparent: true } : mixed)
				})
			);
			m.frustumCulled = false;
			m.renderOrder = order;
			this.add(m);
			return m;
		};
		// the closed space is seen twice: straight on, and past the opposite point, from behind; the far picture comes first
		for (const turned of space === 'closed' ? [1, 0] : [0]) {
			const o = turned ? 1 : 3;
			const first = add(near, beamVertex, beamFragment, thick, o, turned, true);
			if (space === 'closed' && !turned) first.onBeforeRender = (r) => r.clearDepth();
			add(disc, knotVertex, knotFragment, knot, o + 0.1, turned, true);
			if (thin.instanceCount) add(thin, beamVertex, beamFragment, thick, o + 0.2, turned, false);
			add(near, beamVertex, beamFragment, thick, o + 0.3, turned, false);
			add(disc, knotVertex, knotFragment, knot, o + 0.4, turned, false);
		}

		const n = AROUND[space] * 36;
		const g = new THREE.BufferGeometry();
		g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(4 * n), 4).setUsage(THREE.DynamicDrawUsage));
		g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(4 * n), 4).setUsage(THREE.DynamicDrawUsage));
		this.panes = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines, uniforms: { ...u, uTurned: { value: 0 } }, vertexShader: paneVertex, fragmentShader: paneFragment, side: THREE.DoubleSide, ...mixed }));
		this.panes.frustumCulled = false;
		this.panes.renderOrder = 4;
		this.add(this.panes);

		if (space === 'closed') {
			const s = new THREE.BufferGeometry();
			s.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
			this.sky = new THREE.Mesh(
				s,
				new THREE.ShaderMaterial({
					defines,
					uniforms: { ...u, uFrom: { value: mat() }, uColour: { value: mat() }, uHead: { value: 0 }, uPicture: { value: picture ?? new THREE.DataTexture(new Uint8Array(4), 1, 1) } },
					vertexShader: skyVertex,
					fragmentShader: skyFragment,
					depthTest: false,
					...mixed
				})
			);
			this.sky.frustumCulled = false;
			this.sky.renderOrder = 0;
			this.add(this.sky);
		}
	}

	/** aspect: width over height; high: the height of the picture in dots of the screen */
	draw(o: Look, aspect: number, high: number) {
		const u = this.uniforms;
		const s = this.space;
		const f = 1 / Math.tan((o.fov * Math.PI) / 360);
		u.uEye.value.copy(back(s, o.eye));
		u.uLens.value.set(f / aspect, f);
		u.uFocus.value = (f * high) / 2;
		u.uShow.value = o.opacity ?? 1;
		if (s !== 'closed') {
			const k = o.sight ?? 1;
			const reach = this.reach * k;
			// whatever is listed is seen from every place in the first room: nothing comes up out of nowhere
			u.uEnd.value = reach - 0.75 * distance(s, corner(s, 1, 1, 1));
			const [b, n] = this.list.upTo(reach);
			this.beams[1].instanceCount = Math.max(0, b - this.close);
			this.knots.instanceCount = n;
		}
		if (this.sky) {
			const m = this.sky.material.uniforms;
			m.uFrom.value.copy(o.eye);
			m.uColour.value.copy(o.colours ?? mat());
			m.uHead.value = o.head ?? 0;
		}
		this.pane(o.rooms ?? []);
	}

	/** Each room is a box of six walls; a ray is coloured where it comes in, so only the walls that face us are drawn. */
	private pane(rooms: { at: THREE.Matrix4; k: number }[]) {
		const on = rooms.some((r) => r.k > 0.002);
		this.panes.visible = on;
		if (!on) return;
		const s = this.space;
		const g = this.panes.geometry;
		const [A, C] = [g.attributes.a as THREE.BufferAttribute, g.attributes.tint as THREE.BufferAttribute];
		const t = tn(s, HALF[s]);
		const p = new THREE.Vector4();
		let n = 0;
		rooms.forEach(({ at, k }, r) => {
			const e = p.set(0, 0, 0, 1).applyMatrix4(back(s, chain(this.uniforms.uEye.value, at))).clone();
			for (let i = 0; i < 6; i++) {
				const [axis, sign] = [i >> 1, i % 2 ? 1 : -1];
				if (sign * e.getComponent(axis) <= t * e.w) continue;
				const [j, l] = [(axis + 1) % 3, (axis + 2) % 3];
				for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) {
					const c = [0, 0, 0] as [number, number, number];
					[c[axis], c[j], c[l]] = [sign, x, y];
					p.copy(corner(s, ...c)).applyMatrix4(at);
					A.setXYZW(n, p.x, p.y, p.z, p.w);
					C.setXYZW(n++, ...PANES[r % PANES.length], 0.15 * k);
				}
			}
		});
		g.setDrawRange(0, n);
		A.needsUpdate = C.needsUpdate = true;
	}

	/** where a place is in the picture, from −1 to 1 sideways and up, or null behind us */
	spot(at: THREE.Matrix4): [number, number] | null {
		const p = new THREE.Vector4(0, 0, 0, 1).applyMatrix4(at).applyMatrix4(this.uniforms.uEye.value);
		const l = this.uniforms.uLens.value as THREE.Vector2;
		return p.z < -1e-3 ? [(l.x * p.x) / -p.z, (l.y * p.y) / -p.z] : null;
	}
}
