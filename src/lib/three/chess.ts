// The king of the fifth film and a board for him, made light enough for a page: many kings in one go, and a floor of squares with fine
// golden seams that has no end. One square is one unit, and its middle lies on whole numbers. By day the board is of pale stone.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dayDefine } from './materials';
import { clamp } from './motion';

/** half of his outline, from the foot to the top of the crown */
const OUTLINE = [[0, 0], [0.355, 0], [0.375, 0.03], [0.375, 0.085], [0.345, 0.125], [0.325, 0.15], [0.33, 0.175], [0.3, 0.205], [0.225, 0.245], [0.18, 0.33], [0.152, 0.48], [0.136, 0.68], [0.13, 0.84], [0.14, 0.905], [0.205, 0.93], [0.225, 0.955], [0.205, 0.98], [0.165, 0.995], [0.172, 1.015], [0.16, 1.04], [0.135, 1.06], [0.15, 1.14], [0.19, 1.29], [0.218, 1.385], [0.205, 1.415], [0.14, 1.44], [0.06, 1.47], [0.04, 1.49], [0, 1.49]] as const;

const VERTEX = /* glsl */ `
	attribute float aK;
	varying vec3 vP, vN, vO;
	varying float K;
	void main() {
		K = aK;
		vO = position;
		mat4 m = modelMatrix * instanceMatrix;
		vec4 w = m * vec4(position, 1.0);
		vP = w.xyz;
		vN = mat3(m) * normal;
		gl_Position = projectionMatrix * viewMatrix * w;
	}
`;

/** Kings of dark rose glass with golden rings and a golden cross, about 1.7 high. */
export class Kings {
	mesh: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private a: THREE.InstancedBufferAttribute;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion();
	private z = new THREE.Vector3();
	private e = new THREE.Euler();
	constructor(
		public n: number,
		order = 20
	) {
		const lathe = new THREE.LatheGeometry(
			OUTLINE.map(([x, y]) => new THREE.Vector2(x, y)),
			36
		);
		const g = mergeGeometries([lathe, new THREE.BoxGeometry(0.052, 0.21, 0.052).translate(0, 1.585, 0), new THREE.BoxGeometry(0.15, 0.052, 0.052).translate(0, 1.61, 0)]);
		this.a = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
		g.setAttribute('aK', this.a);
		this.mesh = new THREE.InstancedMesh(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				defines: dayDefine(),
				vertexShader: VERTEX,
				fragmentShader: /* glsl */ `
					varying vec3 vP, vN, vO;
					varying float K;
					void main() {
						if (K < 0.004) discard;
						vec3 n = normalize(vN), v = normalize(cameraPosition - vP);
						if (dot(n, v) < 0.0) n = -n;
						float y = vO.y, w = max(fwidth(y), 1e-4);
						// the rings at the foot and the neck, and the crown
						float gold = max(smoothstep(0.905 - w, 0.905 + w, y) * (1.0 - smoothstep(1.056 - w, 1.056 + w, y)), max(1.0 - smoothstep(0.104 - w, 0.104 + w, y), smoothstep(1.39 - w, 1.39 + w, y)));
						vec3 l = normalize(vec3(-0.45, 0.72, 0.52)), h = normalize(l + v);
						float d = 0.5 + 0.5 * dot(n, l), s = pow(max(dot(n, h), 0.0), 46.0), f = pow(1.0 - max(dot(n, v), 0.0), 2.6);
						#ifdef DAY
						vec3 c = mix(vec3(0.76, 0.22, 0.44), vec3(0.80, 0.55, 0.16), gold) * mix(0.55, 1.12, d * d) + 0.4 * s;
						c = mix(c, c * vec3(0.55, 0.5, 0.7), 0.5 * f);
						#else
						vec3 c = mix(vec3(0.42, 0.10, 0.23), vec3(0.86, 0.58, 0.22), gold) * mix(0.30, 1.15, d * d) + vec3(1.0, 0.93, 0.85) * 0.65 * s;
						c += mix(vec3(1.0, 0.45, 0.68), vec3(1.0, 0.8, 0.5), gold) * f * 0.45;
						#endif
						gl_FragColor = vec4(min(c, 1.0), K);
					}`
			}),
			n
		);
		this.mesh.frustumCulled = false;
		this.mesh.renderOrder = order;
		for (let i = 0; i < n; i++) this.set(i, this.z, 0);
	}
	/** King i: where he stands, how much of him is there, his size, and how far he leans back (from above one would not know him) */
	set(i: number, p: THREE.Vector3, k = 1, size = 1, lean = 0) {
		this.M.compose(p, this.q.setFromEuler(this.e.set(-lean, 0, 0)), this.z.setScalar(Math.max(1e-4, size)));
		this.mesh.setMatrixAt(i, this.M);
		this.a.setX(i, clamp(k));
		this.mesh.instanceMatrix.needsUpdate = this.a.needsUpdate = true;
		return this;
	}
}

/** A chessboard without an end: it goes out between the two distances from its middle. */
export class Squares {
	mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
	constructor(size: number, far: [number, number], order = 0) {
		this.mesh = new THREE.Mesh(
			new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				defines: dayDefine(),
				uniforms: { uK: { value: 0 }, uF: { value: new THREE.Vector2(...far) } },
				vertexShader: 'varying vec2 q; void main() { q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform float uK;
					uniform vec2 uF;
					varying vec2 q;
					float h1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
					float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
					void main() {
						vec2 id = floor(q + 0.5), e = 0.5 - abs(q - id);
						float d = min(e.x, e.y), px = max(fwidth(q.x), fwidth(q.y));
						float pale = mod(id.x + id.y, 2.0), v = vn(q * vec2(2.1, 3.3) + 5.7 * id) * 0.6 + vn(q * 9.0 + 3.1 * id) * 0.4;
						float seam = smoothstep(max(0.016, 1.1 * px), 0.0, d);
						#ifdef DAY
						vec3 c = mix(vec3(0.80, 0.83, 0.905), vec3(0.972, 0.97, 0.955), pale) + (v - 0.5) * 0.035;
						c = mix(c, vec3(0.74, 0.60, 0.36), 0.40 * seam);
						#else
						vec3 c = mix(vec3(0.024, 0.032, 0.080) * (0.8 + 0.4 * v), vec3(0.092, 0.108, 0.196) * (0.78 + 0.4 * v), pale);
						c += vec3(0.55, 0.38, 0.16) * 0.30 * seam;
						#endif
						gl_FragColor = vec4(c, uK * (1.0 - smoothstep(uF.x, uF.y, length(q))));
					}`
			})
		);
		this.mesh.renderOrder = order;
		this.mesh.frustumCulled = false;
	}
	fade(k: number) {
		this.mesh.material.uniforms.uK.value = clamp(k);
		this.mesh.visible = k > 0.003;
		return this;
	}
}
