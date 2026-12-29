// The line of numbers, and what becomes of it when it is turned (from the second film). Every number draws a thread, and
// all of them together make a winding band. It has two storeys or more, one below the other: each can be a half turn, or
// be folded away.
import * as THREE from 'three';
import { Spark, V } from './glassware';
import { dayDefine } from './materials';
import { clamp } from './motion';
import { Thread } from './thread';

export class Helicoid {
	g = new THREE.Group();
	/** the height at which each of its three bars lies, and how far it is turned there */
	bars: { y: number; turn: number; line: Thread; dots: Spark[] }[];
	private threads: { n: number; thread: Thread }[] = [];
	private skin: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private last = '';
	private static m = 40;
	private k: number;

	/** the numbers from -n to n, u apart */
	constructor(
		public n: number,
		public u: number,
		r = 0.055,
		public storeys = 2
	) {
		this.k = Math.max(64, 26 * storeys);
		this.bars = Array.from({ length: storeys + 1 }, () => ({ y: 0, turn: 0, line: new Thread(60, { width: 1.5, halo: 11, waves: 0.8, soft: 0.05 }), dots: [] as Spark[] }));
		for (let i = -n; i <= n; i++) {
			const thread = new Thread(Math.max(150, 60 * storeys), { width: 1.3, halo: 9, waves: 0.8, phase: 0.07 * (i + n), hue: i < 0 ? 0.42 : i ? 0 : 0.1 });
			this.g.add(thread.mesh);
			this.threads.push({ n: i, thread });
		}
		for (const bar of this.bars) {
			for (let i = -n; i <= n; i++) bar.dots.push(new Spark(i === 0 ? 'ivory' : i < 0 ? 'violet' : 'gold', r * (i ? 1 : 1.1), 5));
			this.g.add(bar.line.mesh, ...bar.dots);
		}
		const [m, k] = [Helicoid.m, this.k];
		const uv: number[] = [];
		const index: number[] = [];
		for (let j = 0; j <= k; j++)
			for (let i = 0; i <= m; i++) {
				uv.push(i / m, j / k);
				if (i === m || j === k) continue;
				const q = j * (m + 1) + i;
				index.push(q, q + 1, q + m + 2, q, q + m + 2, q + m + 1);
			}
		const G = new THREE.BufferGeometry();
		G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3 * (m + 1) * (k + 1)), 3));
		G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
		G.setIndex(index);
		this.skin = new THREE.Mesh(
			G,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				defines: dayDefine(),
				uniforms: { uTime: { value: 0 } },
				vertexShader: 'varying vec3 N, P; void main() { N = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); P = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
				fragmentShader: `uniform float uTime; varying vec3 N, P;
				void main() {
					vec3 n = normalize(N), v = normalize(cameraPosition - P);
					float d = abs(dot(n, v)), f = pow(1.0 - d, 1.8), g = 1.0 - d;
					#ifdef DAY
					vec3 c = mix(vec3(0.56, 0.62, 0.93), vec3(0.42, 0.72, 0.90), smoothstep(0.05, 0.55, g));
					c = mix(c, vec3(0.67, 0.54, 0.92), smoothstep(0.5, 0.85, g));
					c = mix(c, vec3(0.90, 0.52, 0.76), smoothstep(0.84, 1.0, g));
					#else
					vec3 c = mix(vec3(0.10, 0.13, 0.44), vec3(0.13, 0.40, 0.72), smoothstep(0.05, 0.55, g));
					c = mix(c, vec3(0.52, 0.36, 0.86), smoothstep(0.5, 0.85, g));
					c = mix(c, vec3(0.90, 0.46, 0.76), smoothstep(0.84, 1.0, g));
					#endif
					c *= 1.0 + 0.08 * sin(uTime * 0.3 + P.y * 2.0);
					gl_FragColor = vec4(c, 0.16 + 0.34 * f);
				}`
			})
		);
		this.skin.frustumCulled = false;
		this.skin.renderOrder = 1.8;
		this.g.add(this.skin);
	}
	/** where the number n is, at height y, turned by the angle a */
	at(n: number, y: number, a: number, out: THREE.Vector3) {
		return out.set(n * this.u * Math.cos(a), y, -n * this.u * Math.sin(a));
	}
	/** the heights of the two storeys, and how far each of them turns (in half turns); a number to be picked out, and how much */
	set(h1: number, h2: number, turn1: number, turn2: number, star = 0, how = 0) {
		this.stack([h1, h2], [turn1, turn2], star, how);
	}
	/** the same for any number of storeys, from the top down */
	stack(h: number[], turns: number[], star = 0, how = 0) {
		const { n: N, threads, bars, skin } = this;
		const top = h.reduce((a, b) => a + b, 0) / 2;
		const floor = bars.map((_, i) => top - h.slice(0, i).reduce((a, b) => a + b, 0));
		const now = [...h, ...turns].map((x) => x.toFixed(4)).join();
		if (now !== this.last) {
			this.last = now;
			const angle = (y: number) => Math.PI * h.reduce((a, x, i) => a + (x > 1e-3 ? turns[i] * clamp((floor[i] - y) / x) : 0), 0);
			for (const { n, thread } of threads)
				thread.lay((x, o) => {
					const y = top - x * 2 * top;
					this.at(n, y, angle(y), o);
				});
			bars.forEach((bar, i) => {
				bar.y = floor[i];
				bar.turn = angle(bar.y);
				bar.line.lay((x, o) => this.at((2 * x - 1) * (N + 0.45), bar.y, bar.turn, o));
				bar.dots.forEach((s, j) => this.at(j - N, bar.y, bar.turn, s.position));
			});
			const [m, k] = [Helicoid.m, this.k];
			const p = skin.geometry.attributes.position;
			const v = V();
			for (let j = 0; j <= k; j++) {
				const y = top - (j / k) * 2 * top;
				const a = angle(y);
				for (let i = 0; i <= m; i++) {
					this.at(((2 * i) / m - 1) * N, y, a, v);
					p.setXYZ(j * (m + 1) + i, v.x, v.y, v.z);
				}
			}
			p.needsUpdate = true;
			skin.geometry.computeVertexNormals();
		}
		for (const { n, thread } of threads) thread.at(1, (n ? 0.85 : 0.5) * (1 + how * (n === star ? 0.7 : -0.5)));
		bars.forEach((bar, i) => {
			const k = i < 2 ? 1 : clamp(8 * h[i - 1]);
			bar.line.at(1, k);
			for (const s of bar.dots) s.fade(k);
		});
	}
}
