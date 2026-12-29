// Pictures as lists of numbers, from the fourth film: small tiles of dark glass with light in them, a few large tiles
// that are a whole photo, and the rays of a space with very many directions.
import * as THREE from 'three';
import { dayDefine, glowBlending, shaderColor, type PaletteName } from './materials';
import { clamp } from './motion';
import { lightGLSL } from './thread';
import { theme } from '$lib/theme';

/** How bright a tile looks for its number: the dark ones a little brighter than they are, or a face would be mostly night. */
export const shine = (g: number) => 0.55 * Math.max(0, g) ** 0.55 + 0.45 * Math.max(0, g) ** 5;

/** Many small tiles, each with its own place, size, height and brightness. */
export class Mosaic {
	mesh: THREE.InstancedMesh<THREE.BoxGeometry, THREE.ShaderMaterial>;
	private a: THREE.InstancedBufferAttribute;
	private sheet?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion();
	private z = new THREE.Vector3();
	constructor(
		/** the side of a tile, with the gap to the next one */
		public size = 0.15,
		public n = 784,
		tone: PaletteName = 'gold',
		order = 2,
		/** by day: a photograph (dark tiles are ink), or how much of something there is (nothing is paper) */
		look: 'photo' | 'amount' = 'photo'
	) {
		const g = new THREE.BoxGeometry(1, 1, 1);
		this.a = new THREE.InstancedBufferAttribute(new Float32Array(2 * n), 2);
		g.setAttribute('aLook', this.a);
		this.mesh = new THREE.InstancedMesh(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				defines: dayDefine(),
				uniforms: { uFade: { value: 1 }, uTone: { value: shaderColor(tone) }, uAmount: { value: look === 'amount' ? 1 : 0 } },
				vertexShader: /* glsl */ `
					attribute vec2 aLook;
					varying vec2 B;
					varying vec3 N, P, O;
					void main() {
						B = aLook;
						O = position;
						mat4 I = modelMatrix * instanceMatrix;
						N = normalize(mat3(I) * normal);
						vec4 w = I * vec4(position, 1.0);
						P = w.xyz;
						gl_Position = projectionMatrix * viewMatrix * w;
					}`,
				fragmentShader: /* glsl */ `
					uniform float uFade, uAmount;
					uniform vec3 uTone;
					varying vec2 B;
					varying vec3 N, P, O;
					void main() {
						if (B.y * uFade < 0.004) discard;
						vec3 n = normalize(N), v = normalize(cameraPosition - P), L = normalize(vec3(-0.35, 0.75, 0.6));
						float d = 0.5 + 0.5 * dot(n, L), f = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 2.4), b = clamp(B.x, 0.0, 1.0);
						float rim = smoothstep(0.74, 1.0, 2.0 * max(abs(O.x), abs(O.y))) * step(0.5, abs(n.z));
						float sp = pow(max(dot(n, normalize(L + v)), 0.0), 40.0);
						#ifdef DAY
						// a photograph that lies on paper: ink for the dark, warm light for the bright
						vec3 dk = mix(vec3(0.16, 0.19, 0.36), vec3(0.24, 0.28, 0.48), d) + vec3(0.10, 0.12, 0.2) * (f + 0.5 * rim);
						vec3 lt = mix(uTone, vec3(1.0, 0.93, 0.76), 0.35 + 0.65 * b) * (0.8 + 0.22 * d);
						vec3 c = mix(dk, lt, smoothstep(0.0, 1.0, b * 1.06)) + 0.12 * sp;
						c = mix(c, mix(vec3(0.89, 0.89, 0.94) * (0.93 + 0.1 * d) - 0.07 * rim, uTone * (0.86 + 0.26 * d), min(1.0, 1.15 * b)), uAmount);
						#else
						vec3 dk = vec3(0.055, 0.075, 0.17) * (0.6 + 0.8 * d) + vec3(0.20, 0.26, 0.55) * (0.35 * f + 0.16 * rim);
						vec3 lt = uTone * (0.42 + 0.62 * d) + uTone * f * 0.3 + vec3(1.0, 0.95, 0.8) * sp * 0.35;
						vec3 c = mix(dk, lt, b) + uTone * rim * 0.10 * b;
						#endif
						gl_FragColor = vec4(c, B.y * uFade);
					}`
			}),
			n
		);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = order;
	}
	/** Tile i: the middle of it, its size (1: as made), its height, how bright, and how much of it is there. Then call done(). */
	set(i: number, p: THREE.Vector3, size: number, height: number, bright: number, k = 1) {
		const s = size * this.size * 0.93;
		this.M.compose(p, this.q, this.z.set(s, s, height));
		this.mesh.setMatrixAt(i, this.M);
		this.a.setXY(i, bright, k);
		return this;
	}
	/** By day: a dark sheet behind a picture of so many tiles, or the paper would shine through between them. */
	back(columns: number, rows: number) {
		if (!theme.day) return this;
		const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0x333c68), transparent: true, depthWrite: false });
		this.sheet = new THREE.Mesh(new THREE.PlaneGeometry(columns * this.size, rows * this.size), m);
		this.sheet.renderOrder = this.mesh.renderOrder - 0.1;
		this.mesh.add(this.sheet);
		return this;
	}
	under(k: number) {
		if (!this.sheet) return this;
		this.sheet.material.opacity = k;
		this.sheet.visible = k > 0.003;
		return this;
	}
	done() {
		this.mesh.instanceMatrix.needsUpdate = this.a.needsUpdate = true;
		return this;
	}
	fade(k: number) {
		this.mesh.material.uniforms.uFade.value = k;
		this.mesh.visible = k > 0.003;
		return this;
	}
}

/** A few large tiles with rounded corners, a very small photo: 0 is black, 1 is white, and in between there is every gray. */
export class Photo {
	mesh: THREE.InstancedMesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
	private a: THREE.InstancedBufferAttribute;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion();
	private z = new THREE.Vector3();
	constructor(
		public n: number,
		public size = 1,
		order = 3
	) {
		const g = new THREE.PlaneGeometry(1, 1);
		this.a = new THREE.InstancedBufferAttribute(new Float32Array(3 * n), 3);
		g.setAttribute('aLook', this.a);
		this.mesh = new THREE.InstancedMesh(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				depthTest: false,
				defines: dayDefine(),
				vertexShader: /* glsl */ `
					attribute vec3 aLook;
					varying vec3 B;
					varying vec2 q;
					void main() {
						B = aLook;
						q = (uv * 2.0 - 1.0) * 1.16;
						gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position * 1.16, 1.0);
					}`,
				fragmentShader: /* glsl */ `
					varying vec3 B;
					varying vec2 q;
					void main() {
						if (B.y < 0.004) discard;
						vec2 d = abs(q) - 0.80;
						float s = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - 0.17, w = max(fwidth(s), 1e-4);
						float inside = 1.0 - smoothstep(-w, w, s), rim = exp(-pow((s + 0.022) / 0.018, 2.0)), g = B.x;
						#ifdef DAY
						vec3 c = mix(vec3(0.075, 0.085, 0.13), vec3(1.0, 0.995, 0.975), pow(g, 1.05)) * (0.97 + 0.03 * q.y);
						c = mix(c, vec3(0.22, 0.26, 0.42), rim * (0.35 + 0.5 * g));
						c = mix(c, vec3(0.72, 0.45, 0.04), B.z * rim);
						float shade = exp(-max(s, 0.0) / 0.06) * (1.0 - smoothstep(0.08, 0.16, s)) * 0.22;
						gl_FragColor = vec4(mix(vec3(0.2, 0.22, 0.34), c, inside), max(inside, shade) * B.y);
						#else
						vec3 c = mix(vec3(0.030, 0.040, 0.085), vec3(0.965, 0.945, 0.90), pow(g, 1.05)) * (0.94 + 0.10 * q.y + 0.05 * q.x);
						c += vec3(0.05, 0.06, 0.10) * (1.0 - g) * smoothstep(0.2, 1.0, q.y);
						vec3 r = mix(mix(vec3(0.36, 0.46, 0.86), vec3(1.0, 0.97, 0.9), g), vec3(1.0, 0.8, 0.42), B.z) * rim * (0.75 + 0.25 * g + 0.5 * B.z);
						float glow = exp(-max(s, 0.0) / 0.05) * (1.0 - inside) * (0.10 + 0.55 * g * g + 0.3 * B.z) * (1.0 - smoothstep(0.10, 0.18, s));
						gl_FragColor = vec4(mix(c * inside + r * inside * 0.8, vec3(1.0, 0.96, 0.88), 1.0 - inside), max(inside, glow * 0.5) * B.y);
						#endif
					}`
			}),
			n
		);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = order;
	}
	/** Tile i: its middle, its gray, how much of it is there, its size, and how warm its edge shines. */
	set(i: number, p: THREE.Vector3, gray: number, k = 1, size = 1, warm = 0) {
		this.M.compose(p, this.q, this.z.setScalar(this.size * size));
		this.mesh.setMatrixAt(i, this.M);
		this.a.setXYZ(i, clamp(gray), k, warm);
		this.mesh.instanceMatrix.needsUpdate = this.a.needsUpdate = true;
		return this;
	}
}

const rnd = (i: number, k = 0) => {
	const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
	return x - Math.floor(x);
};

/** Very many directions from one point: hair-thin rays that go out at their ends. */
export class Rays {
	mesh: THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>;
	/** where each of them points */
	d: THREE.Vector3[] = [];
	constructor(
		public n = 784,
		length = 1.5
	) {
		const g = new THREE.InstancedBufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 0, 1, 0, 1, 1, 0], 3));
		g.setIndex([0, 1, 2, 2, 1, 3]);
		g.instanceCount = n;
		const D: number[] = [];
		for (let i = 0; i < n; i++) {
			// evenly over the ball, by the golden angle
			const y = 1 - (2 * (i + 0.5)) / n;
			const q = Math.sqrt(1 - y * y);
			const v = new THREE.Vector3(q * Math.cos(2.39996 * i), y, q * Math.sin(2.39996 * i));
			const l = length * (0.82 + 0.36 * rnd(i, 4));
			this.d.push(v);
			D.push(v.x * l, v.y * l, v.z * l, rnd(i, 5));
		}
		g.setAttribute('aRay', new THREE.InstancedBufferAttribute(new Float32Array(D), 4));
		this.mesh = new THREE.Mesh(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				blending: glowBlending(),
				defines: dayDefine(),
				uniforms: { uSize: { value: new THREE.Vector2(1, 1) }, uGrown: { value: 1 }, uFade: { value: 1 }, uTime: { value: 0 } },
				vertexShader: /* glsl */ `
					attribute vec4 aRay;
					uniform vec2 uSize;
					uniform float uGrown;
					varying float U, X, R, Z;
					void main() {
						mat4 M = projectionMatrix * modelViewMatrix;
						vec4 a = M * vec4(0.0, 0.0, 0.0, 1.0), b = M * vec4(aRay.xyz * uGrown, 1.0);
						vec2 e = (b.xy / b.w - a.xy / a.w) * uSize;
						float l = length(e);
						e = l > 1e-4 ? e / l : vec2(1.0, 0.0);
						vec4 p = mix(a, b, position.x);
						p.xy += vec2(-e.y, e.x) * position.y * 2.0 / uSize * 2.0 * p.w;
						U = position.x;
						X = position.y * 2.0;
						R = aRay.w;
						Z = 0.5 + 0.5 * normalize((modelViewMatrix * vec4(aRay.xyz, 0.0)).xyz).z;
						gl_Position = p;
					}`,
				fragmentShader: /* glsl */ `
					uniform float uFade, uTime;
					varying float U, X, R, Z;
					${lightGLSL}
					void main() {
						float c = exp(-X * X * 1.6), f = pow(1.0 - U, 1.4) * smoothstep(0.04, 0.30, U), w = 0.55 + 0.45 * sin(uTime * 0.9 + R * 40.0 - U * 5.0);
						#ifdef DAY
						gl_FragColor = vec4(mix(vec3(0.16, 0.36, 0.82), vec3(0.42, 0.28, 0.86), R), c * f * w * (0.16 + 0.4 * Z) * uFade);
						#else
						gl_FragColor = light(mix(vec3(0.42, 0.62, 1.0), vec3(0.72, 0.58, 1.0), R) * c * f * w * (0.12 + 0.38 * Z) * uFade);
						#endif
					}`
			})
		);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = 4;
		this.mesh.onBeforeRender = (renderer) => {
			renderer.getSize(this.mesh.material.uniforms.uSize.value);
			this.mesh.material.uniformsNeedUpdate = true;
		};
	}
	/** how far they have grown, and how strong they are */
	at(grown: number, k: number) {
		this.mesh.material.uniforms.uGrown.value = grown;
		this.mesh.material.uniforms.uFade.value = k;
		this.mesh.visible = k > 0.003 && grown > 0.003;
		return this;
	}
}
