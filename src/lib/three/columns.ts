// A row of standing columns of glass, as many as one likes, drawn in one go (from the third film: a staircase of a
// hundred steps, and a hundred golden columns that come down on it).
import * as THREE from 'three';
import { dayDefine, pearlGLSL, washColor, type PaletteName } from './materials';

const vertex = /* glsl */ `
	attribute vec2 kq;
	varying vec2 K;
	varying vec3 N, P, O;
	void main() {
		K = kq;
		O = position;
		N = normalize(mat3(modelMatrix) * normal);
		vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
		P = w.xyz;
		gl_Position = projectionMatrix * viewMatrix * w;
	}
`;
const fragment = /* glsl */ `
	uniform vec3 uTint;
	uniform float uMix, uHue;
	varying vec2 K;
	varying vec3 N, P, O;
	vec3 film(float t) { return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62))); }
	${pearlGLSL}
	void main() {
		if (K.x < 0.004) discard;
		vec3 n = normalize(N), v = normalize(cameraPosition - P), L = normalize(vec3(0.45, 0.85, 0.55));
		float dv = clamp(dot(n, v), 0.0, 1.0), fr = pow(1.0 - dv, 2.2), df = 0.5 + 0.5 * dot(n, L);
		float rim = exp(-(1.0 - abs(O.x) * 2.0) / 0.35) * step(0.5, abs(n.z));
		vec3 sh = film(uHue + 0.1 + 0.7 * (1.0 - dv) + 0.1 * P.y + 0.06 * P.x);
		#ifdef DAY
		vec3 shade = mix(vec3(0.72, 0.75, 0.89), vec3(1.0), smoothstep(0.05, 0.95, df));
		vec3 glass = uTint / mix(1.0, max(uTint.r, max(uTint.g, uTint.b)), 0.6);
		vec3 c = mix(pearl(sh, dv, df, 0.2), mix(vec3(1.0), glass, 0.56 + 0.26 * rim + 0.4 * K.y) * mix(shade, vec3(dot(shade, vec3(0.3334))), 0.75), uMix);
		c = mix(c, uTint * 0.8, 0.45 * K.y);
		gl_FragColor = vec4(c, K.x);
		#else
		vec3 a = mix(vec3(0.05, 0.08, 0.2), vec3(0.16, 0.22, 0.52), df) + sh * (0.14 + 0.3 * rim + 0.5 * fr);
		vec3 b = mix(vec3(0.10, 0.08, 0.13), uTint, 0.62) * (0.42 + 0.55 * df) + uTint * rim * 0.22 + mix(uTint, sh, 0.4) * fr * 0.4 + sh * vec3(0.16, 0.09, 0.12) * (0.5 + rim);
		vec3 c = mix(a, b, uMix) + mix(sh, vec3(1.0, 0.86, 0.6), 0.6) * K.y * (0.35 + 0.5 * rim);
		gl_FragColor = vec4(c * mix(0.5, 1.0, K.x), K.x);
		#endif
	}
`;

export class Columns {
	mesh: THREE.InstancedMesh;
	private look: THREE.InstancedBufferAttribute;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion();
	private p = new THREE.Vector3();
	private s = new THREE.Vector3();

	/** `mix`: how much of the tint is in the glass */
	constructor(most: number, o: { tint?: PaletteName; mix?: number; hue?: number } = {}) {
		const g = new THREE.BoxGeometry(1, 1, 1);
		this.look = new THREE.InstancedBufferAttribute(new Float32Array(2 * most), 2);
		g.setAttribute('kq', this.look);
		this.mesh = new THREE.InstancedMesh(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				uniforms: {
					uTint: { value: washColor(o.tint ?? 'violet').convertLinearToSRGB() },
					uMix: { value: o.mix ?? 1 },
					uHue: { value: o.hue ?? 0 }
				},
				defines: dayDefine(),
				vertexShader: vertex,
				fragmentShader: fragment
			}),
			most
		);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = 2;
	}
	/** Column i stands at x and reaches from y0 to y1; k is how much of it is there, and `lit` how much light is in it. */
	set(i: number, x: number, y0: number, y1: number, w: number, d: number, k = 1, lit = 0) {
		const h = y1 - y0;
		this.M.compose(this.p.set(x, (y0 + y1) / 2, 0), this.q, this.s.set(Math.max(1e-4, w), Math.max(1e-4, h), d));
		this.mesh.setMatrixAt(i, this.M);
		this.look.setXY(i, h < 1e-3 ? 0 : k, lit);
		this.mesh.instanceMatrix.needsUpdate = this.look.needsUpdate = true;
	}
}
