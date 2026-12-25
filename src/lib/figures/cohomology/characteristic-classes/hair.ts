// Combed hair on a surface: several thousand thin strands that lie along a
// tangent vector field and stand up where the field vanishes. All strands are
// one mesh of ribbons that face the reader (so a hair is equally thick on every
// screen); changing the field re-combs them on the GPU.
import { dayDefine } from '$lib/three/materials';
import { theme } from '$lib/theme';
import * as THREE from 'three';
import { normalAt, roots, toSurface, vec, type Field, type Vec } from './comb';

const SEG = 7; // points along a strand
const smooth = (a: number, b: number, x: number) => {
	const s = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return s * s * (3 - 2 * s);
};

export interface Strands {
	/** positions of the points, SEG per strand */
	pos: Float32Array;
	/** unit tangent of the strand at each point */
	tan: Float32Array;
}

/** Grow every strand from its root along the field f. */
export function comb(f: Field, rs: { p: Vec; r: number }[], length: number): Strands {
	const pos = new Float32Array(rs.length * SEG * 3);
	const tan = new Float32Array(rs.length * SEG * 3);
	rs.forEach(({ p: root, r }, i) => {
		let q: Vec = [...root];
		const step = (length * (0.78 + 0.4 * r)) / (SEG - 1);
		for (let k = 0; k < SEG; k++) {
			const base = toSurface(f, q);
			const n = normalAt(f, base);
			const v = vec(f, base);
			const m = Math.hypot(v[0], v[1], v[2]);
			// how firmly the comb presses the hair down: not at all at a zero
			const press = smooth(0.015, 0.2, f === 'dipole' ? Math.sqrt(m) * 0.9 : m);
			const s = k / (SEG - 1);
			const up = (1 - press) * 1 + press * (0.75 * (1 - s) ** 3 + 0.03);
			const a = m > 1e-9 ? press / m : 0;
			const d: Vec = [v[0] * a + n[0] * up, v[1] * a + n[1] * up, v[2] * a + n[2] * up];
			const l = Math.hypot(d[0], d[1], d[2]) || 1;
			const j = 3 * (i * SEG + k);
			pos.set(q, j);
			tan.set([d[0] / l, d[1] / l, d[2] / l], j);
			q = [q[0] + (d[0] / l) * step, q[1] + (d[1] / l) * step, q[2] + (d[2] / l) * step];
		}
	});
	return { pos, tan };
}

const vertex = /* glsl */ `
	attribute vec3 aFrom;
	attribute vec3 aFromTan;
	attribute vec3 aTan;
	attribute vec3 aRoot;
	attribute vec3 aStrand; // (place along the strand, random number of the strand, edge of the ribbon: −1 or 1)
	uniform float uMix;
	uniform float uWidth;
	varying vec3 vTan;
	varying vec3 vNor;
	varying vec3 vPos;
	varying vec2 vStrand;
	void main() {
		float w = smoothstep(0.0, 1.0, clamp(uMix * 1.35 - 0.35 * aStrand.y, 0.0, 1.0));
		vec3 p = mix(aFrom, position, w);
		p += aRoot * (0.07 * sin(3.14159 * w) * aStrand.x);
		vTan = normalize(mix(aFromTan, aTan, w) + 1e-4 * aRoot);
		vNor = aRoot;
		vStrand = aStrand.xy;
		vec4 wp = modelMatrix * vec4(p, 1.0);
		vec3 across = cross(vTan, normalize(cameraPosition - wp.xyz));
		wp.xyz += across * (aStrand.z * uWidth * (1.0 - 0.65 * aStrand.x) / max(0.35, length(across)));
		vPos = wp.xyz;
		gl_Position = projectionMatrix * viewMatrix * wp;
	}
`;
const fragment = /* glsl */ `
	uniform float uTime;
	uniform float uRun;
	uniform vec3 uDark;
	uniform vec3 uMid;
	uniform vec3 uTip;
	varying vec3 vTan;
	varying vec3 vNor;
	varying vec3 vPos;
	varying vec2 vStrand;
	void main() {
		vec3 T = normalize(vTan);
		vec3 V = normalize(cameraPosition - vPos);
		vec3 L = normalize(vec3(0.35, 0.9, 0.55));
		vec3 H = normalize(L + V);
		float s = vStrand.x;
		float tl = dot(T, L);
		float th = dot(T, H);
		// strands scatter light like thin cylinders (Kajiya and Kay)
		float diff = sqrt(max(0.0, 1.0 - tl * tl));
		float spec = pow(sqrt(max(0.0, 1.0 - th * th)), 60.0);
		float form = 0.42 + 0.58 * smoothstep(-0.55, 0.9, dot(vNor, L));
		#ifdef DAY
		form = 0.72 + 0.36 * smoothstep(-0.55, 0.9, dot(vNor, L));
		#endif
		vec3 c = mix(uDark, uMid, smoothstep(0.0, 0.55, s));
		c = mix(c, uTip, smoothstep(0.55, 1.0, s) * (0.55 + 0.45 * vStrand.y));
		c *= (0.4 + 0.6 * diff) * form * (0.62 + 0.5 * vStrand.y);
		c += uTip * spec * 0.3 * s * form;
		// a glint runs from the root to the tip, the way the hair is combed
		float g = fract(uTime * 0.32 + vStrand.y * 7.0) * 2.6 - 0.3;
		c += uRun * uTip * 0.5 * exp(-pow((s - g) * 5.0, 2.0)) * form;
		gl_FragColor = vec4(c, 1.0);
	}
`;

/** Every point twice: once for each edge of the ribbon. */
function double(a: Float32Array): Float32Array {
	const out = new Float32Array(2 * a.length);
	for (let i = 0; i < a.length; i += 3) {
		const p = a.subarray(i, i + 3);
		out.set(p, 2 * i);
		out.set(p, 2 * i + 3);
	}
	return out;
}

/** A hairy surface: `set` combs it along another field of the same surface. */
export class Hair {
	readonly mesh: THREE.Mesh;
	private readonly material: THREE.ShaderMaterial;
	private readonly roots: { p: Vec; r: number }[];
	private readonly length: number;
	private now: Strands;

	constructor(f: Field, count: number, length: number, run: boolean) {
		this.roots = roots(f, count);
		this.length = length;
		this.now = comb(f, this.roots, length);
		const n = this.roots.length;
		const g = new THREE.BufferGeometry();
		const at = (a: Float32Array) => new THREE.BufferAttribute(a, 3);
		g.setAttribute('position', at(double(this.now.pos)));
		g.setAttribute('aTan', at(double(this.now.tan)));
		g.setAttribute('aFrom', at(double(this.now.pos)));
		g.setAttribute('aFromTan', at(double(this.now.tan)));
		const nor = new Float32Array(n * SEG * 6);
		const strand = new Float32Array(n * SEG * 6);
		const index = new Uint32Array(n * (SEG - 1) * 6);
		this.roots.forEach(({ p, r }, i) => {
			const nn = normalAt(f, p);
			for (let k = 0; k < SEG; k++) {
				const v = 2 * (i * SEG + k);
				nor.set([...nn, ...nn], 3 * v);
				strand.set([k / (SEG - 1), r, -1, k / (SEG - 1), r, 1], 3 * v);
				if (k) index.set([v - 2, v - 1, v, v, v - 1, v + 1], 6 * (i * (SEG - 1) + k - 1));
			}
		});
		g.setAttribute('aRoot', at(nor));
		g.setAttribute('aStrand', at(strand));
		g.setIndex(new THREE.BufferAttribute(index, 1));
		const rgb = (h: number) => new THREE.Color(h).convertLinearToSRGB();
		this.material = new THREE.ShaderMaterial({
			vertexShader: vertex,
			fragmentShader: fragment,
			defines: dayDefine(),
			side: THREE.DoubleSide,
			uniforms: {
				uTime: { value: 0 },
				uRun: { value: run ? 1 : 0 },
				uMix: { value: 1 },
				uWidth: { value: 0.0052 },
				// by day it is fairer, and stands before the paper
				uDark: { value: rgb(theme.day ? 0x8a5a1c : 0x3a2410) },
				uMid: { value: rgb(theme.day ? 0xdca043 : 0xb98035) },
				uTip: { value: rgb(theme.day ? 0xffe9b8 : 0xffe2a6) }
			}
		});
		this.mesh = new THREE.Mesh(g, this.material);
		this.mesh.frustumCulled = false;
	}

	/** Start combing along f; call `progress` with 0 → 1 to play it. */
	set(f: Field) {
		const g = this.mesh.geometry;
		const next = comb(f, this.roots, this.length);
		const put = (name: string, a: Float32Array) => {
			const b = g.getAttribute(name) as THREE.BufferAttribute;
			b.copyArray(double(a));
			b.needsUpdate = true;
		};
		put('aFrom', this.now.pos);
		put('aFromTan', this.now.tan);
		put('position', next.pos);
		put('aTan', next.tan);
		this.now = next;
		this.material.uniforms.uMix.value = 0;
	}
	progress(x: number) {
		this.material.uniforms.uMix.value = x;
	}
}

/** The scalp under the hair: dark, opaque, with a soft blue edge. */
export function scalp(geometry: THREE.BufferGeometry): THREE.Mesh {
	const m = new THREE.ShaderMaterial({
		defines: dayDefine(),
		vertexShader: /* glsl */ `
			varying vec3 vN;
			varying vec3 vP;
			void main() {
				vN = normalize(mat3(modelMatrix) * normal);
				vec4 w = modelMatrix * vec4(position, 1.0);
				vP = w.xyz;
				gl_Position = projectionMatrix * viewMatrix * w;
			}
		`,
		fragmentShader: /* glsl */ `
			varying vec3 vN;
			varying vec3 vP;
			void main() {
				vec3 N = normalize(vN);
				vec3 V = normalize(cameraPosition - vP);
				if (dot(N, V) < 0.0) N = -N;
				float rim = pow(1.0 - max(0.0, dot(N, V)), 2.5);
				float top = 0.5 + 0.5 * N.y;
				#ifdef DAY
				vec3 c = mix(vec3(0.5, 0.34, 0.14), vec3(0.72, 0.52, 0.25), top) + rim * vec3(0.2, 0.18, 0.12);
				#else
				vec3 c = mix(vec3(0.035, 0.04, 0.1), vec3(0.09, 0.1, 0.24), top) + rim * vec3(0.1, 0.2, 0.4);
				#endif
				gl_FragColor = vec4(c, 1.0);
			}
		`,
		side: THREE.DoubleSide
	});
	return new THREE.Mesh(geometry, m);
}
