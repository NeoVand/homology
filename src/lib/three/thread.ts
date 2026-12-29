// A thread of light, from the films: a hair-thin line of an even width with a soft halo, along which a slow
// gradient of colour and brightness travels. By day it is a line of coloured ink with a breath of colour round it.
// Its ends are round and solid, and it stops exactly where it should. Where lines meet, use Wire (wire.ts): there every
// pixel belongs to exactly one line.
import * as THREE from 'three';
import { dayDefine, shaderColor, type PaletteName } from './materials';
import { clamp, lerp } from './motion';

export type Path = (x: number, out: THREE.Vector3) => unknown;

/** Light that is added to the night must say how much of it there is, or the canvas turns black under it. */
export const lightGLSL = /* glsl */ `
	vec4 light(vec3 c) {
		float m = clamp(max(c.r, max(c.g, c.b)), 1e-4, 1.0);
		return vec4(c / m, m);
	}
`;

/** The colours that travel along a line: x goes round once from 0 to 1. */
export const spectrumGLSL = /* glsl */ `
	vec3 spectrum(float x) {
		#ifdef DAY
		vec3 G = vec3(0.72, 0.47, 0.03), R = vec3(0.83, 0.20, 0.50), V = vec3(0.43, 0.33, 0.90), B = vec3(0.18, 0.44, 0.88), T = vec3(0.05, 0.58, 0.55);
		#else
		vec3 G = vec3(1.0, 0.80, 0.46), R = vec3(0.98, 0.50, 0.68), V = vec3(0.64, 0.54, 1.0), B = vec3(0.40, 0.66, 1.0), T = vec3(0.38, 0.86, 0.82);
		#endif
		x = fract(x) * 5.0;
		vec3 c = mix(G, R, smoothstep(0.0, 1.0, x));
		c = mix(c, V, smoothstep(1.0, 2.0, x));
		c = mix(c, B, smoothstep(2.0, 3.0, x));
		c = mix(c, T, smoothstep(3.0, 4.0, x));
		return mix(c, G, smoothstep(4.0, 5.0, x));
	}
`;

/**
 * How a line lies on the picture: it covers what is under it, so a crossing is never brighter than its lines and the
 * two halves of a line are alike on the edge of a glass. `q` is the light, `k` how far the body of the line covers.
 */
export const coverGLSL = /* glsl */ `
	vec4 cover(vec3 q, float k) {
		float a = clamp(max(max(q.r, q.g), max(q.b, k)), 1e-4, 1.0);
		return vec4(min(q / a, 1.0), a);
	}
`;

/**
 * The profile of every line: a clean core of one width, white-hot along the middle, and a halo that dies away.
 * dc = distance from the line for its core, cut = how much of the core is there, d = distance for the halo (all in the
 * pixels of a film picture), aa = one real pixel, w = how bright it is here, hd = the light at a tip on its way,
 * I = strength, k = how far it is there at all.
 */
export const lineGLSL = /* glsl */ `
	vec4 line(float dc, float cut, float d, float aa, float cw, float hw, vec3 c, float w, float hd, float I, float k) {
		float r = 1.05 * cw + 0.25;
		float core = (1.0 - smoothstep(r - 0.75 * aa - 0.2, r + 0.75 * aa + 0.2, dc)) * cut;
		float hot = exp(-dc * dc / (0.55 * r * r));
		float halo = exp(-max(d - 0.4 * r, 0.0) / (hw * 0.17)) * (1.0 - smoothstep(0.7 * hw, hw, d));
		#ifdef DAY
		// coloured ink, a little deeper along the middle, and a breath of the colour round it
		float ink = core * min(1.0, 0.62 + 0.34 * I) + (1.0 - core) * halo * 0.16 * min(1.0, I);
		return vec4(c * (1.0 - 0.14 * core * hot), clamp(ink * k, 0.0, 1.0));
		#else
		// (a faint line is not white-hot: it keeps its colour)
		float z = min(1.0, k);
		vec3 q = mix(c, vec3(1.0, 0.97, 0.92), clamp((0.56 + 0.30 * w + 0.4 * hd) * hot * mix(0.1, 1.0, z * z), 0.0, 0.94)) * core * 1.16;
		q += c * halo * (1.0 - 0.55 * core) * (0.20 + 0.22 * w + 0.4 * hd);
		return cover(q * I * k, core * z * z);
		#endif
	}
`;

const vertex = /* glsl */ `
	attribute vec3 aDir, aBend, aS;
	uniform vec2 uSize;
	uniform float uHalo, uWidth, uScale, uClosed;
	varying float U, X, L, H;
	void main() {
		mat4 M = projectionMatrix * modelViewMatrix;
		vec4 p = M * vec4(position, 1.0);
		vec4 q = M * vec4(position + aDir, 1.0);
		vec2 d = (q.xy / q.w - p.xy / p.w) * uSize;
		float l = length(d);
		d = l > 1e-6 ? d / l : vec2(1.0, 0.0);
		// where the line bends more tightly than its halo is wide, the halo draws in: a ribbon that folds over itself throws sparks
		vec4 a4 = M * vec4(aDir * 0.5, 0.0), b4 = M * vec4(aBend, 0.0);
		vec2 s0 = p.xy / p.w, s1 = (a4.xy - s0 * a4.w) / p.w, s2 = (b4.xy - s0 * b4.w - 2.0 * s1 * a4.w) / p.w;
		s1 *= uSize * 0.5 / uScale;
		s2 *= uSize * 0.5 / uScale;
		float v = length(s1), bend = abs(s1.x * s2.y - s1.y * s2.x) / max(v * v * v, 1e-12);
		H = clamp(0.86 / max(bend, 1e-6), min(uHalo, 1.05 * max(uWidth, 0.55 / uScale) + 2.4), uHalo);
		// a line that has ends goes on a little beyond them, so that they are round
		L = abs(aS.z) * H * (1.0 - uClosed);
		p.xy += (vec2(-d.y, d.x) * aS.y * H + d * sign(aS.z) * L) * uScale / uSize * 2.0 * p.w;
		U = aS.x;
		X = aS.y * H;
		gl_Position = p;
	}
`;

const fragment = /* glsl */ `
	uniform float uTime, uTo, uFrom, uStrength, uPhase, uSpeed, uWaves, uHue, uWidth, uScale, uOwn, uClosed, uSoft;
	uniform vec2 uCut;
	uniform vec3 uTone;
	varying float U, X, L, H;
	${coverGLSL}
	${spectrumGLSL}
	${lineGLSL}
	void main() {
		// how much of the line lies under one pixel, and how far this one is from where it begins and ends
		float across = max(length(vec2(dFdx(X), dFdy(X))), 1e-4);
		float per = max(length(vec2(dFdx(U), dFdy(U))) / across, 1e-7);
		float lo = 0.0, hi = 0.0, rest = (1.0 - uTo + (uClosed > 0.5 ? uFrom : 0.0)) / per;
		if (uClosed > 0.5) {
			// a circle on its way: what is not drawn yet lies between its two ends, and every pixel belongs to the nearer one, so they meet without a bump
			float s = uTo - uFrom, u = fract(U - uFrom);
			if (s < 0.9999 && u > s) {
				hi = (u - s) / per;
				lo = (1.0 - u) / per;
				if (hi < lo) lo = 0.0;
				else hi = 0.0;
			}
		} else {
			lo = U < 0.5 ? L : 0.0;
			hi = U < 0.5 ? 0.0 : L;
			if (uTo < 0.9999) hi = max(hi, (U - uTo) / per);
			if (uFrom > 0.0001) lo = max(lo, (uFrom - U) / per);
		}
		float d = length(vec2(X, max(lo, hi)));
		if (d > H) discard;
		// ends that are cut straight across, for lines that stop at another one
		float dc = d, cut = 1.0, aa = across, soft = 0.75 * aa + 0.2;
		if (uCut.x < 90.0 && uClosed < 0.5) {
			float z = lo > 0.0 ? lo : (uFrom - U) / per;
			if (lo > 0.0) dc = abs(X);
			cut *= 1.0 - smoothstep(-soft, soft, z - uCut.x);
		}
		if (uCut.y < 90.0 && uClosed < 0.5) {
			float z = hi > 0.0 ? hi : (U - uTo) / per;
			if (hi > 0.0) dc = abs(X);
			cut *= 1.0 - smoothstep(-soft, soft, z - uCut.y);
		}
		// where the light is strongest, wandering along the thread
		const float k = 6.2831853;
		float waves = uClosed > 0.5 ? max(1.0, floor(uWaves + 0.5)) : uWaves;
		float w = 0.5 + 0.5 * cos(k * (U * waves - uTime * uSpeed - uPhase));
		w *= w;
		float w2 = 0.5 + 0.5 * cos(k * (U * (uClosed > 0.5 ? waves + 1.0 : waves * 1.7) - uTime * uSpeed * 1.37 - uPhase * 2.3));
		// the bright tip of a line that is still growing goes out before it has arrived
		float tip = uTo < 0.9999 ? exp(-pow((uTo - U) / per / 26.0, 2.0)) * smoothstep(2.0, 90.0, rest) : 0.0;
		float I = 0.66 + mix(0.42, 0.26, uOwn) * w + 0.10 * w2 + 0.55 * tip;
		float ends = uSoft > 0.0 ? smoothstep(0.0, uSoft, U) * smoothstep(0.0, uSoft, 1.0 - U) : 1.0;
		// the colours of a closed line go there and back, so that they have no seam either
		float y = uClosed > 0.5 ? 1.0 - abs(2.0 * U - 1.0) : U;
		vec3 c = mix(spectrum(uHue + 0.55 * y - uTime * 0.045 * step(1e-5, uSpeed) + uPhase * 0.35), uTone, uOwn);
		// (never thinner than the finest line a screen can show)
		gl_FragColor = line(dc, cut, d, aa, max(uWidth, 0.55 / uScale), H, c, w * mix(1.0, 0.45, uOwn), tip, I, ends * uStrength);
	}
`;

export interface ThreadOptions {
	/** half the width of the line and of its halo, in the pixels of a film picture (1920 wide); see fit() */
	width?: number;
	halo?: number;
	/** where along the thread its light begins, how fast it wanders, and how many bright places there are */
	phase?: number;
	speed?: number;
	waves?: number;
	/** where its colours begin (0 to 1) */
	hue?: number;
	/** one colour of its own instead: then only the brightness travels */
	tone?: PaletteName;
	/** the share of the line, at either end, over which it goes out softly: only for lines that run on for ever */
	soft?: number;
	/**
	 * Its ends are round. For a line that stops at another one they are cut straight across instead: how many of those
	 * pixels past its last point (minus: before it). One number, or one for the start and one for the end; null: round.
	 */
	cut?: number | [start: number | null, end: number | null];
	order?: number;
}

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A line along any path. If the path comes back to where it began, the line is closed and has no seam. */
export class Thread {
	mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	u: Record<string, THREE.IUniform>;
	private P: THREE.BufferAttribute;
	private D: THREE.BufferAttribute;
	private B: THREE.BufferAttribute;
	private c = new THREE.Vector3();
	private d = new THREE.Vector3();

	constructor(
		public n = 120,
		o: ThreadOptions = {}
	) {
		const g = new THREE.BufferGeometry();
		const S: number[] = [];
		const I: number[] = [];
		// (one more piece at either end, for the round ends)
		const m = n + 3;
		for (let i = 0; i < m; i++) {
			const [x, end] = [clamp((i - 1) / n), i === 0 ? -1 : i === m - 1 ? 1 : 0];
			S.push(x, -1, end, x, 1, end);
			if (i < m - 1) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
		}
		const make = (name: string) => {
			const a = new THREE.BufferAttribute(new Float32Array(6 * m), 3);
			g.setAttribute(name, a);
			return a;
		};
		[this.P, this.D, this.B] = [make('position'), make('aDir'), make('aBend')];
		g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 3));
		g.setIndex(I);
		const cut = Array.isArray(o.cut) ? o.cut : [o.cut, o.cut];
		this.u = {
			uSize: { value: new THREE.Vector2(1, 1) },
			uScale: { value: 1 },
			uHalo: { value: o.halo ?? 11 },
			uWidth: { value: o.width ?? 1.3 },
			uTime: { value: 0 }, // (Scene3D lets it run while the scene moves)
			uTo: { value: 1 },
			uFrom: { value: 0 },
			uStrength: { value: 1 },
			uPhase: { value: o.phase ?? 0 },
			uSpeed: { value: calm() ? 0 : (o.speed ?? 0.16) },
			uWaves: { value: o.waves ?? 1 },
			uHue: { value: o.hue ?? 0 },
			uTone: { value: shaderColor(o.tone ?? 'gold') },
			uOwn: { value: o.tone ? 1 : 0 },
			uSoft: { value: o.soft ?? 0 },
			uCut: { value: new THREE.Vector2(cut[0] ?? 99, cut[1] ?? 99) },
			uClosed: { value: 0 }
		};
		this.mesh = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: dayDefine(),
				vertexShader: vertex,
				fragmentShader: fragment,
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide
			})
		);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = o.order ?? 5;
		this.mesh.onBeforeRender = (renderer, _scene, _camera, _geometry, material) => {
			const size = this.u.uSize.value as THREE.Vector2;
			const [w, h] = [size.x, size.y];
			renderer.getSize(size);
			if (w === size.x && h === size.y) return;
			this.u.uScale.value = clamp(size.x / 1250, 0.5, 0.75);
			(material as THREE.ShaderMaterial).uniformsNeedUpdate = true;
		};
	}

	/** Lay the thread along a path: x from 0 to 1. */
	lay(f: Path) {
		const { n, P, D, B, c, d } = this;
		const h = 0.5 / n;
		const m = n + 3;
		f(0, c);
		f(1, d);
		const [gap, x0, y0, z0] = [c.distanceTo(d), c.x, c.y, c.z];
		let far = 0;
		for (let i = 0; i < m; i++) {
			const x = clamp((i - 1) / n);
			f(Math.min(1, x + h), c);
			f(Math.max(0, x - h), d);
			const [dx, dy, dz] = [c.x - d.x, c.y - d.y, c.z - d.z];
			const [ex, ey, ez] = [c.x + d.x, c.y + d.y, c.z + d.z];
			f(x, c);
			far = Math.max(far, Math.abs(c.x - x0) + Math.abs(c.y - y0) + Math.abs(c.z - z0));
			const inside = x - h >= 0 && x + h <= 1;
			for (const j of [2 * i, 2 * i + 1]) {
				P.setXYZ(j, c.x, c.y, c.z);
				D.setXYZ(j, dx, dy, dz);
				if (inside) B.setXYZ(j, ex - 2 * c.x, ey - 2 * c.y, ez - 2 * c.z);
				else B.setXYZ(j, 0, 0, 0);
			}
		}
		const closed = far > 1e-6 && gap < 1e-4 * far;
		this.u.uClosed.value = closed ? 1 : 0;
		if (closed) {
			// on both sides of the seam it goes the same way
			f(h, c);
			f(1 - h, d);
			for (const i of [0, 1, m - 2, m - 1]) for (const j of [2 * i, 2 * i + 1]) D.setXYZ(j, c.x - d.x, c.y - d.y, c.z - d.z);
		}
		P.needsUpdate = D.needsUpdate = B.needsUpdate = true;
		return this;
	}

	/** How much of it is drawn (up to `to`, from `from` on), and how strong it is. */
	at(to = 1, strength = 1, from = 0) {
		this.u.uTo.value = to;
		this.u.uFrom.value = from;
		this.u.uStrength.value = strength;
		this.mesh.visible = strength > 0.002 && to > 0.0005 && from < 0.9995;
	}
}

/** An arch over the line of numbers, from a to b and h high. */
export const arch =
	(a: number, b: number, h: number, y = 0, z = 0): Path =>
	(x, out) =>
		out.set(lerp(a, b, x), y + h * Math.sin(Math.PI * x), z);

/** A straight line. */
export const straight =
	(a: THREE.Vector3, b: THREE.Vector3): Path =>
	(x, out) =>
		out.copy(a).lerp(b, x);

/** The same path at an even pace: a light that walks it is never in a hurry, and never waits. */
export function evenly(f: Path, n = 900): Path {
	const L = [0];
	const [p, q] = [new THREE.Vector3(), new THREE.Vector3()];
	f(0, p);
	for (let i = 1; i <= n; i++) {
		f(i / n, q);
		L.push(L[i - 1] + p.distanceTo(q));
		p.copy(q);
	}
	return (x, out) => {
		const d = clamp(x) * L[n];
		let [lo, hi] = [0, n];
		while (hi - lo > 1) {
			const m = (lo + hi) >> 1;
			if (L[m] <= d) lo = m;
			else hi = m;
		}
		return f((lo + (d - L[lo]) / Math.max(1e-9, L[hi] - L[lo])) / n, out);
	};
}
