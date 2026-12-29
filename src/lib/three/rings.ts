// From the third film: rings of flat stones to walk around (a week, a clock, even and odd), beads of light that mark
// the steps, and lamps of glass that are on or off.
import * as THREE from 'three';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';
import { Stone, V } from './glassware';
import { color, dayDefine, glowBlending, haloTexture, shaderColor, type PaletteName } from './materials';
import { TAU, clamp, lerp } from './motion';
import { Tag } from './tags';
import { Thread, type Path } from './thread';

// ── a ring of stones ───────────────────────────────────────────────────────

export interface DialOptions {
	n: number;
	/** the radius of the ring, and of a stone */
	R: number;
	r?: number;
	/** what stands on the stones: formulas, or words */
	names?: string[];
	words?: boolean;
	size?: number;
	/** place 0 is at the far side and one goes round like the hand of a clock; otherwise 0 is in front */
	clock?: boolean;
	hue?: (k: number) => number;
}

export class Dial {
	g = new THREE.Group();
	stones: Stone[] = [];
	tags: Tag[] = [];
	line: Thread;

	constructor(
		ctx: SceneContext,
		public q: DialOptions
	) {
		this.line = new Thread(240, { width: 1.1, halo: 9, waves: 2, order: 1.5, closed: true });
		this.line.lay((x, o) => o.copy(this.pos(x * q.n)));
		this.g.add(this.line.mesh);
		for (let k = 0; k < q.n; k++) {
			const s = new Stone(q.r ?? 0.56, q.hue?.(k) ?? 0.3);
			s.position.copy(this.pos(k));
			this.g.add(s);
			this.stones.push(s);
			if (q.names) this.tags.push(new Tag(ctx, q.names[k], { size: q.size ?? 1, words: q.words }));
		}
	}
	/** A place on the ring, on a stone or between two of them; `f` times as far from the middle. */
	pos(k: number, y = 0, f = 1, out = V()) {
		const { n, R, clock } = this.q;
		const a = (k / n) * TAU;
		return out.set(f * R * Math.sin(a), y, (clock ? -f : f) * R * Math.cos(a));
	}
	/** the inner edge of the stones: a thread that ends there never runs across a name */
	get inner() {
		return (this.q.R - (this.q.r ?? 0.56) - 0.16) / this.q.R;
	}
	/** straight across, from the inner edge of one stone to that of another */
	chord(a: number, b: number, y = 0.1): Path {
		const [A, B] = [this.pos(a, y, this.inner), this.pos(b, y, this.inner)];
		return (x, o) => o.copy(A).lerp(B, x);
	}
	/** along the ring in a low arch */
	hop(a: number, b: number, h = 0.5, y = 0.1, f = 1): Path {
		return (x, o) => this.pos(lerp(a, b, x), y + h * Math.sin(Math.PI * x), f, o);
	}
	/** Call it after the camera has been placed: how much of the stone k is there, how brightly it shines, how much of its name is there. */
	place(f: { shown?: (k: number) => number; lit?: (k: number) => number; named?: (k: number) => number; line?: number } = {}) {
		this.line.at(1, 0.7 * (f.line ?? 1));
		this.stones.forEach((s, k) => {
			const on = f.shown?.(k) ?? 1;
			s.set(on, f.lit?.(k) ?? 0, this.tags.length ? 0.35 : 1);
			this.tags[k]?.pin(TOP, s).show(on * (f.named?.(k) ?? 1));
		});
	}
	dispose() {
		for (const t of this.tags) t.h.remove();
	}
}
const TOP = V(0, 0.05, 0.02);

// ── lamps ──────────────────────────────────────────────────────────────────

let ball: THREE.BufferGeometry | null = null;
const ballGeometry = () => (ball ??= new THREE.SphereGeometry(1, 48, 32));

/** A lamp of dark glass, on or off. */
export class Lamp extends THREE.Group {
	private u: Record<string, THREE.IUniform>;
	private glass: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private halo: THREE.Sprite;
	constructor(
		public r = 0.2,
		c: PaletteName = 'gold',
		order = 2.2
	) {
		super();
		this.u = { uFade: { value: 1 }, uOn: { value: 0 }, uTint: { value: shaderColor(c) } };
		this.glass = new THREE.Mesh(
			ballGeometry(),
			new THREE.ShaderMaterial({
				transparent: true,
				uniforms: this.u,
				defines: dayDefine(),
				vertexShader: 'varying vec3 N, P; void main() { N = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); P = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
				fragmentShader: `uniform vec3 uTint; uniform float uFade, uOn; varying vec3 N, P;
				vec3 film(float t) { return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62))); }
				void main() {
					vec3 n = normalize(N), v = normalize(cameraPosition - P), L = normalize(vec3(0.45, 0.85, 0.55));
					float d = clamp(dot(n, v), 0.0, 1.0), f = pow(1.0 - d, 2.2), s = pow(max(dot(n, normalize(L + v)), 0.0), 60.0), b = 0.5 + 0.5 * dot(n, L);
					#ifdef DAY
					// off: a ball of milk glass; on: amber with the light in it
					vec3 off = mix(vec3(0.70, 0.73, 0.84), vec3(0.97, 0.98, 1.0), b) + (film(0.12 + 0.75 * (1.0 - d)) - 0.6) * (0.05 + 0.3 * f);
					vec3 g = uTint / max(max(uTint.r, max(uTint.g, uTint.b)), 0.01);
					vec3 lit = mix(g * vec3(0.95, 0.9, 0.85), vec3(1.0, 0.95, 0.78), 0.75 * pow(d, 1.6)) - 0.1 * f;
					vec3 q = mix(off, lit, uOn);
					q += (1.0 - q) * 0.8 * s;
					gl_FragColor = vec4(q, uFade);
					#else
					vec3 off = mix(vec3(0.06, 0.09, 0.22), vec3(0.13, 0.18, 0.42), b) + film(0.12 + 0.75 * (1.0 - d)) * (0.08 + 0.62 * f);
					vec3 lit = uTint * (0.36 + 0.42 * b) + uTint * uTint * 0.4 * pow(d, 2.0) + mix(uTint, vec3(1.0, 0.93, 0.78), 0.5) * f * 0.75;
					gl_FragColor = vec4((mix(off, lit, uOn) + vec3(1.0, 0.97, 0.9) * s * 0.7) * mix(0.6, 1.0, uFade), uFade);
					#endif
				}`
			})
		);
		this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: color(c), transparent: true, depthWrite: false, blending: glowBlending(), opacity: 0 }));
		this.glass.scale.setScalar(r);
		this.glass.renderOrder = order;
		this.halo.scale.setScalar(r * 6.5);
		this.halo.renderOrder = 1.4;
		this.add(this.glass, this.halo);
	}
	/** How much of it is there, and how far it is switched on (always through all that lies between). */
	set(k: number, on = 0) {
		this.u.uFade.value = k;
		this.u.uOn.value = on;
		this.glass.material.depthWrite = k > 0.999;
		this.halo.material.opacity = 0.3 * k * on;
		this.halo.visible = k * on > 0.01;
		this.visible = k > 0.003;
		return this;
	}
}

// ── beads ──────────────────────────────────────────────────────────────────

const beadVertex = 'attribute vec2 aK; varying vec2 K; varying vec3 N, P; void main() { K = aK; mat4 I = modelMatrix * instanceMatrix; N = normalize(mat3(I) * normal); vec4 w = I * vec4(position, 1.0); P = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const beadFragment = `uniform vec3 uA, uB; varying vec2 K; varying vec3 N, P;
	void main() {
		if (K.x < 0.004) discard;
		vec3 T = mix(uB, uA, K.y), n = normalize(N), v = normalize(cameraPosition - P), L = normalize(vec3(0.45, 0.85, 0.55));
		float q = clamp(dot(n, v), 0.0, 1.0), b = 0.5 + 0.5 * dot(n, L);
		#ifdef DAY
		vec3 g = T / max(max(T.r, max(T.g, T.b)), 0.45);
		vec3 C = mix(g * 0.82, vec3(1.0), 0.45 * b * q) - 0.12 * pow(1.0 - q, 2.4);
		C += (1.0 - C) * 0.8 * pow(max(dot(n, normalize(L + v)), 0.0), 50.0);
		gl_FragColor = vec4(C, K.x);
		#else
		vec3 C = T * (0.4 + 0.45 * b) + T * T * 0.4 * q * q + mix(T, vec3(1.0), 0.4) * pow(1.0 - q, 2.4) * 0.5;
		gl_FragColor = vec4(C * mix(0.95, 1.1, K.y), K.x);
		#endif
	}`;
const haloVertex = 'attribute vec2 aK; varying vec2 K, q; void main() { K = aK; q = position.xy; vec4 w = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0); w.xy += position.xy * length(instanceMatrix[0].xyz) * 5.0; gl_Position = projectionMatrix * w; }';
const haloFragment = `uniform vec3 uA, uB; varying vec2 K, q;
	void main() {
		float r = length(q);
		if (r > 1.0) discard;
		float a = pow(1.0 - r, 3.0) * 0.34 * K.x * mix(0.35, 1.0, K.y);
		vec3 c = mix(uB, uA, K.y);
		#ifdef DAY
		gl_FragColor = vec4(c, 0.55 * a);
		#else
		// (added to the night, it says how much of it there is)
		gl_FragColor = vec4(c, a);
		#endif
	}`;

/** Many beads of light in one go. Each has a strength, a warmth from `cool` (0) to `warm` (1), and a size of its own. */
export class Beads {
	g = new THREE.Group();
	private balls: THREE.InstancedMesh;
	private halos: THREE.InstancedMesh;
	private a: THREE.InstancedBufferAttribute;
	private M = new THREE.Matrix4();
	private q = new THREE.Quaternion();
	private s = V();

	constructor(
		public n: number,
		public r = 0.05,
		warm: PaletteName = 'gold',
		cool: PaletteName = 'teal',
		order = 4,
		/** for very many small ones: how many sides a ball has, and whether they ask if something hides them */
		{ sides = 24, onTop = false } = {}
	) {
		const uniforms = { uA: { value: shaderColor(warm) }, uB: { value: shaderColor(cool) } };
		this.a = new THREE.InstancedBufferAttribute(new Float32Array(2 * n), 2);
		const make = (g: THREE.BufferGeometry, m: THREE.ShaderMaterialParameters, at: number) => {
			g.setAttribute('aK', this.a);
			const x = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ transparent: true, depthTest: !onTop, uniforms, defines: dayDefine(), ...m }), n);
			x.renderOrder = at;
			x.frustumCulled = false;
			this.g.add(x);
			return x;
		};
		this.halos = make(new THREE.PlaneGeometry(2, 2), { depthWrite: false, blending: glowBlending(), vertexShader: haloVertex, fragmentShader: haloFragment }, order - 0.1);
		this.balls = make(new THREE.SphereGeometry(1, sides, Math.round(sides / 1.5)), { vertexShader: beadVertex, fragmentShader: beadFragment }, order);
		for (let i = 0; i < n; i++) this.set(i, V(), 0);
	}
	set(i: number, p: THREE.Vector3, k = 1, warm = 0, size = 1) {
		this.M.compose(p, this.q, this.s.setScalar(this.r * size * (0.6 + 0.4 * clamp(k))));
		this.balls.setMatrixAt(i, this.M);
		this.halos.setMatrixAt(i, this.M);
		this.a.setXY(i, k, warm);
		this.balls.instanceMatrix.needsUpdate = this.halos.instanceMatrix.needsUpdate = this.a.needsUpdate = true;
		return this;
	}
}
