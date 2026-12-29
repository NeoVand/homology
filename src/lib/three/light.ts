// Light from straight above, and what it throws on the floor (from the fifth film): a pool of light with soft dark spots in it.
import * as THREE from 'three';
import { dayDefine } from './materials';
import { clamp } from './motion';

/** A floor at the height y with a pool of light on it, and up to `n` soft shadows of small round things. */
export class LitFloor {
	g = new THREE.Group();
	private u = { uK: { value: 1 } };
	private spots: THREE.InstancedMesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
	private z = new THREE.Vector3();
	private p = new THREE.Vector3();
	constructor(
		public y: number,
		public n: number,
		/** how wide the pool is */
		w = 3.4,
		order = 1
	) {
		const pool = new THREE.Mesh(
			new THREE.PlaneGeometry(5 * w, 5 * w),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				uniforms: this.u,
				defines: dayDefine(),
				vertexShader: `varying vec2 q; void main() { q = position.xy / ${w.toFixed(2)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
				fragmentShader: /* glsl */ `
					uniform float uK;
					varying vec2 q;
					void main() {
						float r = length(q * vec2(1.0, 1.15));
						#ifdef DAY
						gl_FragColor = vec4(mix(vec3(0.86, 0.885, 0.95), vec3(1.0, 0.985, 0.93), exp(-r * r * 1.1)), uK * exp(-0.62 * r * r));
						#else
						gl_FragColor = vec4(vec3(0.36, 0.42, 0.86) * 0.62 * exp(-1.15 * r * r) + vec3(0.02, 0.025, 0.06), uK * exp(-0.62 * r * r));
						#endif
					}`
			})
		);
		pool.rotation.x = -Math.PI / 2;
		pool.position.y = y;
		pool.renderOrder = order;
		this.spots = new THREE.InstancedMesh(
			new THREE.CircleGeometry(1, 28),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				depthTest: false,
				uniforms: this.u,
				defines: dayDefine(),
				vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform float uK;
					varying vec2 q;
					void main() {
						float a = uK * (1.0 - smoothstep(0.15, 1.0, length(q)));
						#ifdef DAY
						gl_FragColor = vec4(0.22, 0.27, 0.45, 0.5 * a);
						#else
						gl_FragColor = vec4(0.02, 0.03, 0.085, 0.7 * a);
						#endif
					}`
			}),
			n
		);
		this.spots.frustumCulled = false;
		this.spots.renderOrder = order + 0.2;
		this.g.add(pool, this.spots);
	}
	/** The shadow of thing i, which hangs over (x, z). */
	set(i: number, x: number, z: number, r: number) {
		this.spots.setMatrixAt(i, this.M.compose(this.p.set(x, this.y + 0.002, z), this.q, this.z.setScalar(Math.max(1e-4, r))));
		this.spots.instanceMatrix.needsUpdate = true;
		return this;
	}
	fade(k: number) {
		this.u.uK.value = clamp(k);
		this.g.visible = k > 0.003;
		return this;
	}
}
