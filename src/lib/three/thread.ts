// A thread of light, from the films: a hair-thin line of an even width with a soft halo, along which a slow
// gradient of colour and brightness travels. By day it is a line of coloured ink with a breath of colour round it.
import * as THREE from 'three';
import { dayDefine, glowBlending, shaderColor, type PaletteName } from './materials';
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

const vertex = /* glsl */ `
	attribute vec3 aDir;
	attribute vec2 aS;
	uniform vec2 uSize;
	uniform float uHalo, uScale;
	varying float U, X;
	void main() {
		mat4 M = projectionMatrix * modelViewMatrix;
		vec4 p = M * vec4(position, 1.0);
		vec4 q = M * vec4(position + aDir, 1.0);
		vec2 d = (q.xy / q.w - p.xy / p.w) * uSize;
		float l = length(d);
		d = l > 1e-6 ? d / l : vec2(1.0, 0.0);
		p.xy += vec2(-d.y, d.x) * aS.y * uHalo * uScale / uSize * 2.0 * p.w;
		U = aS.x;
		X = aS.y * uHalo;
		gl_Position = p;
	}
`;

const fragment = /* glsl */ `
	uniform float uTime, uTo, uFrom, uStrength, uPhase, uSpeed, uWaves, uHue, uWidth, uHalo, uScale, uOwn, uClosed;
	uniform vec3 uTone;
	varying float U, X;
	${lightGLSL}
	${spectrumGLSL}
	void main() {
		if (U > uTo + 0.03 || U < uFrom - 0.03) discard;
		float k = 6.2831853;
		// where the light is strongest, wandering along the thread
		float w = 0.5 + 0.5 * cos(k * (U * uWaves - uTime * uSpeed - uPhase));
		w = w * w * w;
		float w2 = 0.5 + 0.5 * cos(k * (U * uWaves * mix(1.7, 2.0, uClosed) - uTime * uSpeed * 1.37 - uPhase * 2.3));
		float I = mix(0.34 + w, 0.60 + 0.42 * w, uOwn) + 0.18 * w2;
		// the head of a thread that is still growing
		float head = exp(-pow((U - uTo) / 0.02, 2.0)) * step(uTo, 0.9995);
		I += 1.1 * head;
		// its ends are soft; a closed one has none once it has come round
		float ends = mix(smoothstep(0.0, 0.05, U) * smoothstep(1.0, 0.95, U), 1.0, uClosed * smoothstep(0.96, 1.0, uTo));
		float e = ends * (1.0 - smoothstep(uTo, uTo + 0.02, U)) * smoothstep(uFrom - 0.02, uFrom + 0.02, U);
		// (never thinner than the finest line a screen can show)
		float cw = max(uWidth, 0.55 / uScale);
		float core = exp(-X * X / (2.0 * cw * cw));
		float halo = exp(-abs(X) / (uHalo * 0.20)) * (1.0 - smoothstep(0.75 * uHalo, uHalo, abs(X)));
		vec3 c = mix(spectrum(uHue + 0.55 * U - uTime * 0.045 * step(1e-5, uSpeed) + uPhase * 0.35), uTone, uOwn);
		#ifdef DAY
		float ink = core * min(1.0, 0.55 + 0.4 * I) + (1.0 - core) * halo * 0.13 * min(1.0, I);
		gl_FragColor = vec4(c * (1.0 - 0.12 * core), clamp(ink * e * uStrength, 0.0, 1.0));
		#else
		vec3 col = mix(c, vec3(1.0, 0.97, 0.9), mix(0.45 * w + 0.4 * head, 0.08 * w + 0.3 * head, uOwn)) * core * 0.95;
		col += c * halo * 0.42 * (0.4 + w + head);
		gl_FragColor = light(col * I * e * uStrength);
		#endif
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
	/** it comes back to where it began (give it a whole number of waves) */
	closed?: boolean;
	order?: number;
}

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Thread {
	mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	u: Record<string, THREE.IUniform>;
	private P: THREE.BufferAttribute;
	private D: THREE.BufferAttribute;
	private c = new THREE.Vector3();
	private d = new THREE.Vector3();

	constructor(
		public n = 120,
		o: ThreadOptions = {}
	) {
		const g = new THREE.BufferGeometry();
		const S: number[] = [];
		const I: number[] = [];
		for (let i = 0; i <= n; i++) {
			S.push(i / n, -1, i / n, 1);
			if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3);
		}
		this.P = new THREE.BufferAttribute(new Float32Array(6 * (n + 1)), 3);
		this.D = new THREE.BufferAttribute(new Float32Array(6 * (n + 1)), 3);
		g.setAttribute('position', this.P);
		g.setAttribute('aDir', this.D);
		g.setAttribute('aS', new THREE.Float32BufferAttribute(S, 2));
		g.setIndex(I);
		this.u = {
			uSize: { value: new THREE.Vector2(1, 1) },
			uScale: { value: 1 },
			uHalo: { value: o.halo ?? 11 },
			uWidth: { value: o.width ?? 1.3 },
			uTime: { value: 0 }, // (Scene3D lets it run while the scene moves)
			uTo: { value: 1 },
			uFrom: { value: o.closed ? -1 : 0 },
			uStrength: { value: 1 },
			uPhase: { value: o.phase ?? 0 },
			uSpeed: { value: calm() ? 0 : (o.speed ?? 0.16) },
			uWaves: { value: o.waves ?? 1 },
			uHue: { value: o.hue ?? 0 },
			uTone: { value: shaderColor(o.tone ?? 'gold') },
			uOwn: { value: o.tone ? 1 : 0 },
			uClosed: { value: o.closed ? 1 : 0 }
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
				side: THREE.DoubleSide,
				blending: glowBlending()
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
		const { n, P, D, c, d } = this;
		const h = 0.5 / n;
		for (let i = 0; i <= n; i++) {
			const x = i / n;
			f(Math.min(1, x + h), c);
			f(Math.max(0, x - h), d);
			const [dx, dy, dz] = [c.x - d.x, c.y - d.y, c.z - d.z];
			f(x, c);
			for (const j of [2 * i, 2 * i + 1]) {
				P.setXYZ(j, c.x, c.y, c.z);
				D.setXYZ(j, dx, dy, dz);
			}
		}
		P.needsUpdate = D.needsUpdate = true;
		return this;
	}

	/** How much of it is drawn (up to `to`, from `from` on), and how strong it is. */
	at(to = 1, strength = 1, from = 0) {
		this.u.uTo.value = to;
		// (a thread that has come round has no beginning either)
		this.u.uFrom.value = this.u.uClosed.value && to >= 1 && from <= 0 ? -1 : from;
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
