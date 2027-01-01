// A line that lies in a surface. It is a thin ribbon, and every point of it is a point of the surface itself. So it ends
// exactly at the border of the surface and never sticks out, and where the surface is in front of it, it goes on dotted.
// A line along the edge of a surface can be given a hair in its middle (`least`), so that it doesn't vanish where one looks along it.
// From the eighth film. Use it for every line on a ball, a torus, a saddle or a sheet; a tube on top of it always bleeds.
import * as THREE from 'three';
import { theme } from '$lib/theme';
import { dayDefine, shaderColor, type PaletteName } from './materials';
import type { SurfaceFn } from './surfaces';

/** The surface: from two numbers to a place. */
export type Emb = (a: number, b: number, out: THREE.Vector3) => THREE.Vector3;
/** A way in the two numbers, x from 0 to 1. (It may give back the same pair every time: the numbers are copied at once.) */
export type Way = (x: number) => [number, number];

export interface LaidOptions {
	color?: PaletteName | number | string;
	/** how many pieces; more for a long or strongly bent line */
	n?: number;
	/** half the width, in units of the scene */
	width?: number | ((x: number) => number);
	/** how far it is drawn towards the eye, as a part of the way to it, so that it never fights with the surface */
	lift?: number;
	order?: number;
	intensity?: number;
	/** show which way it runs: pulses of light about this far apart drift along it (Scene3D advances them when it animates) */
	flow?: number;
	/**
	 * For a line that often runs along the outline of its surface, or along its edge: there the ribbon is seen edge on and would
	 * vanish. With this a hair in its middle stays, at least twice so many pixels wide (0.8, say; it then reaches over the outline by
	 * as much). Without it the line never leaves the surface.
	 */
	least?: number;
	/** dots per unit of length behind the surface; 0: an unbroken line there too, only fainter */
	dots?: number;
}
export interface LayOptions {
	/** how much of it is there, from 0 to 1, and from where */
	to?: number;
	from?: number;
	opacity?: number;
	/** how strong the part behind the surface is; 0: it is not seen */
	hidden?: number;
	/** half the width; a function of x (0 to 1 along the line) for a line that gets thinner */
	width?: number | ((x: number) => number);
	/** > 0 inside the surface, 0 on its border, in the two numbers; without it the line ends where the way ends */
	border?: (a: number, b: number) => number;
}

const ROWS = 7;
/** the ribbon reaches this many half widths to each side: the line itself, and its soft light */
const REACH = 4.2;
const STEP = 1e-3;

const vertex = /* glsl */ `
	attribute vec3 q, c, t;
	varying vec3 vQ;
	varying float vHair;
	uniform float uLift, uLeast;
	uniform vec2 uSize;
	void main() {
		vQ = q;
		vHair = 1.0;
		vec4 v = modelViewMatrix * vec4(position, 1.0);
		v.xyz *= 1.0 - uLift; // straight towards the eye: the place in the picture stays the same
		gl_Position = projectionMatrix * v;
		if (abs(q.x) > 50.0) {
			// the hair: c is the middle of the line here, t its direction, and position the side of the ribbon
			vec4 a = modelViewMatrix * vec4(c, 1.0);
			a.xyz *= 1.0 - uLift;
			vec4 b = a + vec4(1e-3 * length(a.xyz) * normalize(mat3(modelViewMatrix) * t), 0.0);
			vec4 A = projectionMatrix * a;
			vec4 B = projectionMatrix * b;
			vec2 here = 0.5 * uSize * A.xy / A.w;
			vec2 along = 0.5 * uSize * B.xy / B.w - here;
			vec2 across = length(along) > 1e-6 ? normalize(vec2(-along.y, along.x)) : vec2(0.0);
			float wide = abs(dot(0.5 * uSize * gl_Position.xy / gl_Position.w - here, across)); // of the ribbon, in pixels
			vHair = uLeast > 0.0 ? 1.0 - smoothstep(0.75 * uLeast, 1.1 * uLeast, wide) : 0.0;
			float room = 1.0 + 0.8 / max(uLeast, 0.1);
			vQ.x = sign(q.x) * room;
			gl_Position = A;
			gl_Position.xy += sign(q.x) * room * uLeast * across * 2.0 / uSize * A.w;
		}
	}
`;
// vQ.x: beside the line, in half widths; vQ.y: along it, 0 to 1; vQ.z: inside the border
const fragment = /* glsl */ `
	uniform float uOpacity, uIntensity, uLength, uDots;
	uniform vec2 uPart;
	uniform vec3 uColor;
	varying vec3 vQ;
	varying float vHair;
	#ifdef FLOW
		uniform float uTime, uFlow;
	#endif
	void main() {
		float f = fwidth(vQ.x) + 1e-5;
		float d = abs(vQ.x);
		// a line finer than the pixels is drawn as wide as they are, and fainter instead
		float fine = min(1.0, 1.35 / f + 0.3);
		float a = clamp((max(1.0, 0.85 * f) - d) / f + 0.5, 0.0, 1.0) * fine;
		#ifndef DAY
			a += 0.20 * exp(-1.25 * max(d - 1.0, 0.0)) * smoothstep(4.2, 2.6, d);
		#endif
		#ifdef BEHIND
			a = clamp((max(1.0, 0.85 * f) - d) / f + 0.5, 0.0, 1.0) * fine;
			if (uDots > 0.0) {
				float s = vQ.y * uLength * uDots;
				float w = min(fwidth(s), 0.4) + 0.02;
				s = fract(s);
				a *= smoothstep(0.0, w, s) * (1.0 - smoothstep(0.5, 0.5 + w, s));
			}
		#endif
		float g = fwidth(vQ.y) + 1e-6;
		a *= smoothstep(uPart.x - g, uPart.x + g, vQ.y) * (1.0 - smoothstep(uPart.y - g, uPart.y + g, vQ.y));
		a *= clamp(vQ.z / (fwidth(vQ.z) + 1e-7) + 0.5, 0.0, 1.0);
		a *= uOpacity * min(1.0, uIntensity) * vHair;
		if (a < 0.004) discard;
		vec3 c = mix(uColor, vec3(1.0), 0.6 * clamp(uIntensity - 1.0, 0.0, 0.6));
		#ifdef FLOW
			// each pulse brightens slowly towards a sharp head, whose middle is a little ahead of its sides
			float x = fract(vQ.y * max(1.0, floor(uLength / uFlow + 0.5)) - 0.3 * uTime + 0.16 * min(d, 1.0));
			c = mix(c, mix(uColor, vec3(1.0), 0.75), 0.8 * pow(x, 3.0) * (1.0 - smoothstep(0.8, 1.0, x)) * step(d, 1.5));
		#endif
		gl_FragColor = vec4(c, a);
	}
`;

export class Laid {
	group = new THREE.Group();
	private near: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private far: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private P: Float32Array;
	private Q: Float32Array;
	/** for the hair: the middle of the line, and its direction there */
	private M: Float32Array;
	private T: Float32Array;
	private n: number;
	private width: number | ((x: number) => number);
	private S: Float32Array;
	/** the way itself: two numbers for every step */
	private C: Float64Array;
	private v = Array.from({ length: 9 }, () => new THREE.Vector3());

	constructor(o: LaidOptions = {}) {
		const n = (this.n = o.n ?? 240);
		this.width = o.width ?? 0.012;
		const N = (n + 1) * (ROWS + 2); // (first the whole ribbon, then the two sides of the hair)
		this.P = new Float32Array(3 * N);
		this.Q = new Float32Array(3 * N);
		this.M = new Float32Array(3 * N);
		this.T = new Float32Array(3 * N);
		this.S = new Float32Array(n + 1);
		this.C = new Float64Array(2 * (n + 1));
		const index: number[] = [];
		for (let i = 0; i < n; i++)
			for (let j = 0; j < ROWS - 1; j++) {
				const a = i * ROWS + j;
				index.push(a, a + ROWS, a + 1, a + 1, a + ROWS, a + ROWS + 1);
			}
		for (let i = 0; i < n; i++) {
			const a = (n + 1) * ROWS + 2 * i;
			index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
		}
		const geometry = new THREE.BufferGeometry();
		for (const [name, numbers] of [['position', this.P], ['q', this.Q], ['c', this.M], ['t', this.T]] as const)
			geometry.setAttribute(name, new THREE.BufferAttribute(numbers, 3).setUsage(THREE.DynamicDrawUsage));
		geometry.setIndex(index);
		const half = (behind: boolean) => {
			const mesh = new THREE.Mesh(
				geometry,
				new THREE.ShaderMaterial({
					defines: { ...dayDefine(), ...(behind ? { BEHIND: '' } : {}), ...(o.flow ? { FLOW: '' } : {}) },
					uniforms: {
						uColor: { value: shaderColor(o.color ?? 'gold') },
						uOpacity: { value: 1 },
						uIntensity: { value: o.intensity ?? 1 }, // (as with the tubes: below 1 it is fainter, above 1 brighter)
						uLength: { value: 1 },
						uDots: { value: o.dots ?? 7.5 },
						uTime: { value: 0 },
						uFlow: { value: o.flow ?? 1 },
						uPart: { value: new THREE.Vector2(-1, 2) },
						uLift: { value: o.lift ?? 0.0025 },
						uSize: { value: new THREE.Vector2(1, 1) },
						uLeast: { value: 0 }
					},
					vertexShader: vertex,
					fragmentShader: fragment,
					side: THREE.DoubleSide,
					transparent: true,
					depthWrite: false,
					depthFunc: behind ? THREE.GreaterDepth : THREE.LessEqualDepth
				})
			);
			mesh.frustumCulled = false;
			mesh.onBeforeRender = (renderer) => {
				const u = mesh.material.uniforms;
				renderer.getDrawingBufferSize(u.uSize.value);
				u.uLeast.value = (o.least ?? 0) * renderer.getPixelRatio();
			};
			mesh.renderOrder = (o.order ?? 8) - (behind ? 0.01 : 0);
			this.group.add(mesh);
			return mesh;
		};
		this.far = half(true);
		this.near = half(false);
	}

	/** Another colour; with a second one and a part, so much of the way to it. */
	setColor(c: PaletteName | number | string, to?: PaletteName | number | string, part = 0) {
		const mixed = shaderColor(c);
		if (to && part > 0) mixed.lerp(shaderColor(to), part);
		for (const m of [this.near, this.far]) (m.material.uniforms.uColor.value as THREE.Color).copy(mixed);
	}

	/** Show more or less of a line that lies already. */
	show(o: { to?: number; from?: number; opacity?: number; hidden?: number }) {
		const k = o.opacity ?? 1;
		const to = Math.min(1, Math.max(0, o.to ?? 1));
		const from = Math.min(1, Math.max(0, o.from ?? 0));
		this.near.visible = k > 0.003 && to - from > 1e-4;
		this.far.visible = this.near.visible && (o.hidden ?? 1) > 0;
		this.near.material.uniforms.uOpacity.value = k;
		this.far.material.uniforms.uOpacity.value = k * (o.hidden ?? 1) * (theme.day ? 0.5 : 0.42);
		// a line that is there from end to end has hard ends of its own
		for (const m of [this.near, this.far]) (m.material.uniforms.uPart.value as THREE.Vector2).set(from <= 0 ? -1 : from, to >= 1 ? 2 : to);
	}

	/** Lay the line along a way of the surface. */
	lay(surface: Emb, way: Way, o: LayOptions = {}) {
		this.show(o);
		if (!this.near.visible) return this;
		const { n, P, Q, S, C } = this;
		const [p, pa, pb, t, m, side, x, last] = this.v;
		const wide = o.width ?? this.width;
		let w = typeof wide === 'number' ? wide : 0;
		let length = 0;
		for (let i = 0; i <= n; i++) {
			const at = way(i / n);
			C[2 * i] = at[0];
			C[2 * i + 1] = at[1];
			surface(C[2 * i], C[2 * i + 1], p);
			if (i) length += p.distanceTo(last);
			S[i] = length;
			last.copy(p);
		}
		length ||= 1;
		this.near.material.uniforms.uLength.value = length;
		this.far.material.uniforms.uLength.value = length;
		for (let i = 0; i <= n; i++) {
			if (typeof wide !== 'number') w = Math.max(1e-5, wide(i / n));
			const before = 2 * Math.max(0, i - 1);
			const after = 2 * Math.min(n, i + 1);
			const a = C[2 * i];
			const b = C[2 * i + 1];
			surface(a, b, p);
			// (at the very end backwards: a curve need not go on beyond it)
			const h = i === n ? -STEP : STEP;
			surface(a + h, b, pa).sub(p).divideScalar(h);
			surface(a, b + STEP, pb).sub(p).divideScalar(STEP);
			t.copy(pa)
				.multiplyScalar(C[after] - C[before])
				.addScaledVector(pb, C[after + 1] - C[before + 1])
				.normalize();
			side.crossVectors(m.crossVectors(pa, pb).normalize(), t);
			// which step in the two numbers leads to the side by one unit
			const aa = pa.dot(pa);
			const ab = pa.dot(pb);
			const bb = pb.dot(pb);
			const ra = pa.dot(side);
			const rb = pb.dot(side);
			const det = aa * bb - ab * ab || 1e-9;
			const sa = (ra * bb - rb * ab) / det;
			const sb = (rb * aa - ra * ab) / det;
			for (let j = 0; j < ROWS; j++) {
				const s = ((2 * j) / (ROWS - 1) - 1) * REACH;
				const u = a + sa * s * w;
				const v = b + sb * s * w;
				const k = 3 * (i * ROWS + j);
				surface(u, v, x);
				P[k] = x.x;
				P[k + 1] = x.y;
				P[k + 2] = x.z;
				Q[k] = s;
				Q[k + 1] = S[i] / length;
				Q[k + 2] = o.border ? o.border(u, v) : 1;
			}
			// (a line along the border is the border's own line: its hair is not cut in half)
			const in_ = o.border ? o.border(a, b) : 1;
			this.hair(i, p, t, Math.abs(in_) < 1e-9 ? 1 : in_, S[i] / length);
		}
		return this.changed();
	}
	/** The hair at step i, from the middle p of the line and its direction t; the side of the ribbon is there already. */
	private hair(i: number, p: THREE.Vector3, t: THREE.Vector3, inside: number, part: number) {
		const { P, Q, M, T, n } = this;
		const from = 3 * (i * ROWS + Math.round(((1 / REACH + 1) * (ROWS - 1)) / 2));
		const share = REACH * ((2 * Math.round(((1 / REACH + 1) * (ROWS - 1)) / 2)) / (ROWS - 1) - 1);
		for (let j = 0; j < 2; j++) {
			const k = 3 * ((n + 1) * ROWS + 2 * i + j);
			// a place in the surface one half width to the side (that row is `share` half widths away)
			P[k] = p.x + (P[from] - p.x) / share;
			P[k + 1] = p.y + (P[from + 1] - p.y) / share;
			P[k + 2] = p.z + (P[from + 2] - p.z) / share;
			Q[k] = j ? 100 : -100;
			Q[k + 1] = part;
			Q[k + 2] = inside;
			p.toArray(M, k);
			t.toArray(T, k);
		}
	}
	private changed() {
		for (const a of ['position', 'q', 'c', 't']) this.near.geometry.attributes[a].needsUpdate = true;
		return this;
	}

	/**
	 * The same for a line that moves in every frame. It asks for each place only once, together with the direction that stands on
	 * the surface there, and is flat from side to side (on a line of this width nobody can tell).
	 */
	run(place: (x: number, p: THREE.Vector3, normal: THREE.Vector3) => unknown, o: LayOptions = {}, closed = true) {
		this.show(o);
		if (!this.near.visible) return this;
		const { n, P, Q, S } = this;
		const [p, m, t, side] = this.v;
		const wide = o.width ?? this.width;
		const row = 3 * ROWS;
		const middle = 3 * ((ROWS - 1) / 2);
		// first the places, and the directions in the row beside them
		let length = 0;
		for (let i = 0; i <= n; i++) {
			place(closed && i === n ? 0 : i / n, p, m);
			const k = i * row + middle;
			if (i) length += Math.hypot(p.x - P[k - row], p.y - P[k - row + 1], p.z - P[k - row + 2]);
			S[i] = length;
			p.toArray(P, k);
			m.toArray(P, k + 3);
		}
		length ||= 1;
		this.near.material.uniforms.uLength.value = length;
		this.far.material.uniforms.uLength.value = length;
		for (let i = 0; i <= n; i++) {
			const k = i * row + middle;
			const before = (i ? i - 1 : closed ? n - 1 : 0) * row + middle;
			const after = (i < n ? i + 1 : closed ? 1 : n) * row + middle;
			p.fromArray(P, k);
			m.fromArray(P, k + 3);
			t.set(P[after] - P[before], P[after + 1] - P[before + 1], P[after + 2] - P[before + 2]);
			side.crossVectors(m, t).normalize();
			const w = typeof wide === 'number' ? wide : Math.max(1e-5, wide(i / n));
			for (let j = 0; j < ROWS; j++) {
				const s = ((2 * j) / (ROWS - 1) - 1) * REACH;
				const q = i * row + 3 * j;
				// (the place beside the middle still holds the direction that the next steps do not need any more)
				P[q] = p.x + side.x * s * w;
				P[q + 1] = p.y + side.y * s * w;
				P[q + 2] = p.z + side.z * s * w;
				Q[q] = s;
				Q[q + 1] = S[i] / length;
				Q[q + 2] = 1;
			}
			this.hair(i, p, t.normalize(), 1, S[i] / length);
		}
		return this.changed();
	}

	/** The place on the line after the part x of its length. */
	at(x: number, out: THREE.Vector3) {
		const { n, S, P } = this;
		const want = Math.min(1, Math.max(0, x)) * S[n];
		let [lo, hi] = [0, n];
		while (hi - lo > 1) {
			const m = (lo + hi) >> 1;
			if (S[m] <= want) lo = m;
			else hi = m;
		}
		const f = S[hi] > S[lo] ? (want - S[lo]) / (S[hi] - S[lo]) : 0;
		const [a, b] = [3 * (lo * ROWS + (ROWS - 1) / 2), 3 * (hi * ROWS + (ROWS - 1) / 2)];
		return out.set(P[a] + f * (P[b] - P[a]), P[a + 1] + f * (P[b + 1] - P[a + 1]), P[a + 2] + f * (P[b + 2] - P[a + 2]));
	}
}

/**
 * The depth of a glass surface. Glass doesn't write its depth, so a line behind it doesn't know that it is behind.
 * Add this with the same geometry and the same place, before the lines (`order` below theirs). With `late` it comes after the
 * glass and after points of light (give it the order 9.1, and the lines 9.2): then the far walls and the lights still show through the
 * near walls. (What glassMesh makes has its depth already.)
 */
export function depthOf(geometry: THREE.BufferGeometry, order = 1, late = false): THREE.Mesh {
	const mesh = new THREE.Mesh(
		geometry,
		new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, transparent: late, depthWrite: true })
	);
	mesh.renderOrder = order;
	mesh.frustumCulled = false;
	return mesh;
}

/** The ball with radius R: the first number goes round the axis n (from the direction e), the second one towards it. */
export const ball = (R: number, n: THREE.Vector3, e: THREE.Vector3): Emb => {
	const f = n.clone().cross(e);
	return (a, b, out) =>
		out
			.copy(e)
			.multiplyScalar(Math.cos(a) * Math.cos(b))
			.addScaledVector(f, Math.sin(a) * Math.cos(b))
			.addScaledVector(n, Math.sin(b))
			.multiplyScalar(R);
};
/** The great circle around the axis n, as a surface and a way: `line.lay(...greatCircle(n, R))`. */
export const greatCircle = (n: THREE.Vector3, R = 1, start?: THREE.Vector3): [Emb, Way] => {
	const e = start
		? start.clone().addScaledVector(n, -start.dot(n)).normalize()
		: (Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).cross(n).normalize();
	return [ball(R, n, e), (x) => [2 * Math.PI * x, 0]];
};

/** A surface of `$lib/three/surfaces` as one that a line can lie in. */
export const on =
	(f: SurfaceFn): Emb =>
	(a, b, out) => {
		f(a, b, out);
		return out;
	};

/** A curve, as three.js has them or as a function that writes the place at x (0 to 1). */
export type Along = THREE.Curve<THREE.Vector3> | ((x: number, out: THREE.Vector3) => unknown);

/**
 * Any curve on any surface: `line.lay(...onSurface(curve, bring))`. `bring` takes a place near the surface onto it and writes the
 * direction that stands on it there. The first number runs along the curve (which need not lie on the surface exactly), the second
 * one to its side.
 */
export function onSurface(curve: Along, bring: (p: THREE.Vector3, normal: THREE.Vector3) => unknown, closed = true): [Emb, Way] {
	const point = typeof curve === 'function' ? curve : (x: number, out: THREE.Vector3) => curve.getPoint(closed ? x - Math.floor(x) : Math.min(1, Math.max(0, x)), out);
	const at = new THREE.Vector3();
	const beside = new THREE.Vector3();
	const n = new THREE.Vector3();
	let last = NaN;
	return [
		(a, b, out) => {
			if (a !== last) {
				// where the curve is, and which way is to its side; often asked for the same a several times
				last = a;
				const back = !closed && a > 0.999;
				point(a, at);
				point(back ? a - 1e-3 : a + 1e-3, beside);
				bring(at, n);
				beside.sub(at);
				if (back) beside.negate();
				beside.cross(n).negate().normalize();
			}
			out.copy(at);
			if (b === 0) return out;
			out.addScaledVector(beside, b);
			bring(out, aside);
			return out;
		},
		(x) => [x, 0]
	];
}
const aside = new THREE.Vector3();

/** Any curve on the ball with radius R about the origin: `line.lay(...onBall(curve, R))`. */
export const onBall = (curve: Along, R = 1, closed = true): [Emb, Way] => onSurface(curve, (p, n) => p.copy(n.copy(p).normalize()).multiplyScalar(R), closed);

/**
 * A line that stays as it is, in place of a tube: it comes as a group, and can be shown, moved, faded (setGlowFade) and coloured
 * (setGlowColor) as a glow tube can.
 */
export function laidLine(surface: Emb, way: Way, o: LaidOptions & LayOptions = {}): THREE.Group {
	const line = new Laid(o).lay(surface, way, o);
	line.group.userData.laid = line;
	return line.group;
}

/** A flat arrowhead that lies in the surface, on a way at x and pointing along it. `size` is its length, in units of the scene. */
export function laidHead(surface: Emb, way: Way, x: number, o: LaidOptions & LayOptions & { size?: number } = {}): THREE.Group {
	const size = o.size ?? 0.2;
	const e = 1e-3;
	const p = surface(...way(x - e), new THREE.Vector3());
	const speed = p.distanceTo(surface(...way(x + e), new THREE.Vector3())) / (2 * e) || 1;
	return laidLine(surface, (s) => way(x + ((s - 0.5) * size) / speed), { n: 14, dots: 0, order: 9, ...o, least: 0, width: (s) => 0.42 * size * (1 - s) });
}
