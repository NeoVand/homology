// The staircase of a line of reasoning, from the eighth film: wide steps of polished dark glass with golden edges (by day: of ivory),
// each with a formula on its front, and a pearl that really jumps from step to step. The formulas are not textures but KaTeX itself,
// laid into the fronts by the matrix of the camera (plate), so that they are sharp on every screen.
import * as THREE from 'three';
import { spectrumGLSL } from '$lib/components/home/stardust';
import { theme } from '$lib/theme';
import { color, dayDefine, dotTexture, glowBlending, glowOpacity } from './materials';
import { lerp } from './motion';

/** how far a step goes forward, and how far down */
export const RUN = 1.5;
export const RISE = 1;
/** how high a wall is before it has sunk into the dark */
const THICK = 2.6;

const stepVertex = /* glsl */ `
	attribute vec3 aCell; // place on the face, from 0 to 1, and the number of the step
	attribute vec2 aSize; // width and height of the face
	attribute float aKind; // 0 the tread, 1 the front, 2 the side walls
	varying vec2 vUv, vSize;
	varying vec3 vPos;
	varying float vStep, vKind;
	void main() {
		vUv = aCell.xy;
		vStep = aCell.z;
		vSize = aSize;
		vKind = aKind;
		vPos = position;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;
const stepFragment = /* glsl */ `
	uniform float uAt; // where the pearl is, in steps
	uniform float uPearl, uShow;
	uniform vec2 uUntil; // beyond these steps the staircase fades away
	varying vec2 vUv, vSize;
	varying vec3 vPos;
	varying float vStep, vKind;
	${spectrumGLSL}
	// distance to an edge in pixels, for lines of an even width
	float edge(float d, float w) { return 1.0 - smoothstep(w, w + 1.2, d / fwidth(d)); }
	void main() {
		bool top = vKind < 0.5;
		vec2 at = vUv * vSize;
		float depth = top ? 0.0 : vSize.y - at.y; // below the tread
		// slow bands of colour, lying differently on every face
		float s = 0.5 + 0.5 * sin(1.9 * vPos.x - 1.4 * vPos.z + 2.2 * vPos.y + vKind * 2.1 + 1.2);
		float s2 = 0.5 + 0.5 * sin(-1.1 * vPos.x - 2.3 * vPos.z + 0.8 * vPos.y + 1.3 * vStep - 0.8);
		vec3 sheen = spectrum(0.36 + 0.05 * vPos.x - 0.06 * vPos.z + 0.22 * s2 + 0.08 * vKind);
		float away = vStep - uAt;
		float near = exp(-0.9 * away * away) * uPearl;
		#ifdef DAY
		vec3 col = top ? mix(vec3(1.0, 0.996, 0.985), sheen, 0.05 + 0.13 * s * s2) : mix(vKind < 1.5 ? vec3(0.925, 0.925, 0.965) : vec3(0.8, 0.81, 0.895), sheen, 0.05 + 0.07 * s);
		col = mix(col, vec3(0.97, 0.76, 0.3), (top ? 0.34 : 0.24 * exp(-2.0 * depth)) * near);
		vec3 gold = vec3(0.67, 0.46, 0.08);
		#else
		vec3 col = top ? vec3(0.045, 0.06, 0.14) + sheen * (0.15 + 0.32 * s * s2) : vec3(0.018, 0.026, 0.065) + sheen * (vKind < 1.5 ? 0.16 : 0.07) * (0.35 + s) * exp(-0.9 * depth);
		col += vec3(1.0, 0.8, 0.48) * (top ? 0.17 : 0.12 * exp(-2.0 * depth)) * near;
		vec3 gold = vec3(0.95, 0.76, 0.44);
		#endif
		// golden edges: all round the tread, and down the walls until they fade
		vec2 q = min(at, vSize - at);
		float g = top ? max(edge(q.x, 0.55), edge(q.y, 0.55)) : max(edge(depth, 0.55), 0.55 * edge(q.x, 0.3)) * exp(-1.1 * depth);
		col = mix(col, gold * (0.85 + 0.5 * near), g * 0.85);
		// the walls sink into the dark
		float a = top ? 1.0 : 1.0 - smoothstep(${(0.35 * THICK).toFixed(2)}, ${(0.97 * THICK).toFixed(2)}, depth);
		a *= 1.0 - smoothstep(uUntil.x, uUntil.y, vStep + (top ? vUv.x : 0.0));
		a *= uShow;
		gl_FragColor = vec4(col * a, a);
	}
`;

/** A straight flight of n steps. The tread of step i lies at the height -i · RISE, from x = i · RUN on; the width runs along z. */
export class Flight {
	root = new THREE.Group();
	u = { uAt: { value: 0 }, uPearl: { value: 0 }, uShow: { value: 1 }, uUntil: { value: new THREE.Vector2(1e3, 2e3) } };
	constructor(
		public n: number,
		public wide: number,
		/** land: how far the highest step reaches back; floor: below the last step there is a floor */
		o: { land?: number; floor?: boolean } = {}
	) {
		const [P, cell, size, kind]: number[][] = [[], [], [], []];
		const quad = (p: number[], u: number[], v: number[], k: number, step: number) => {
			for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
				P.push(p[0] + a * u[0] + b * v[0], p[1] + a * u[1] + b * v[1], p[2] + a * u[2] + b * v[2]);
				cell.push(a, b, step);
				size.push(Math.hypot(...u), Math.hypot(...v));
				kind.push(k);
			}
		};
		const z = wide / 2;
		for (let i = 0; i < n; i++) {
			const [x0, x1, y1] = [i * RUN - (i ? 0 : (o.land ?? 0)), (i + 1) * RUN, -i * RISE];
			const h = o.floor ? Math.min(THICK, y1 + n * RISE) : THICK;
			quad([x0, y1, z], [x1 - x0, 0, 0], [0, 0, -wide], 0, i);
			quad([x1, y1 - h, z], [0, 0, -wide], [0, h, 0], 1, i);
			quad([x0, y1 - h, z], [x1 - x0, 0, 0], [0, h, 0], 2, i);
			quad([x1, y1 - h, -z], [x0 - x1, 0, 0], [0, h, 0], 2, i);
		}
		const g = new THREE.BufferGeometry();
		for (const [name, list, k] of [['position', P, 3], ['aCell', cell, 3], ['aSize', size, 2], ['aKind', kind, 1]] as [string, number[], number][]) g.setAttribute(name, new THREE.Float32BufferAttribute(list, k));
		const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ defines: dayDefine(), vertexShader: stepVertex, fragmentShader: stepFragment, uniforms: this.u, transparent: true, premultipliedAlpha: true, side: THREE.FrontSide }));
		m.renderOrder = 1;
		this.root.add(m);
	}
}

// ── the floor ──────────────────────────────────────────────────────────────

/** A dark, quiet floor with a fine net, which can open: a rectangle from x0 to x1, `half` to either side. */
export class Floor {
	mesh: THREE.Mesh;
	private u = { uShow: { value: 0 }, uOpen: { value: 0 }, uAt: { value: new THREE.Vector2() }, uRing: { value: new THREE.Vector2(0, 0) }, uFree: { value: new THREE.Vector2(1e5, 2e5) } };
	constructor(y: number, x0: number, x1: number, half: number) {
		const R = 46;
		const c = `vec2(${((x0 + x1) / 2).toFixed(3)}, 0.0)`;
		const h = `vec2(${((x1 - x0) / 2).toFixed(3)}, ${half.toFixed(3)})`;
		this.mesh = new THREE.Mesh(
			new THREE.PlaneGeometry(2 * R, 2 * R).rotateX(-Math.PI / 2),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				defines: dayDefine(),
				uniforms: this.u,
				vertexShader: `varying vec2 p; void main() { vec4 w = vec4(position, 1.0); p = position.xz + vec2(${x0.toFixed(2)}, 0.0); gl_Position = projectionMatrix * modelViewMatrix * w; }`,
				fragmentShader: /* glsl */ `
					uniform float uShow, uOpen;
					uniform vec2 uFree; // where a text stands beside it: between these two places of the picture (in its own pixels) the floor fades away
					uniform vec2 uAt, uRing; // the pearl; the ring of light that runs out from it: how far, how strong
					varying vec2 p;
					float net(float x) {
						float f = fwidth(x);
						return (1.0 - smoothstep(0.7 * f, 1.7 * f, abs(fract(x - 0.5) - 0.5))) * clamp(1.2 - 7.0 * f, 0.0, 1.0);
					}
					void main() {
						float d = length(p - uAt);
						float far = 1.0 - smoothstep(8.0, 30.0, length(p - vec2(${(x0 - 2).toFixed(1)}, 0.0)));
						float line = max(net(p.x), net(p.y));
						float ring = exp(-pow((d - uRing.x) / 0.22, 2.0)) * uRing.y;
						// the opening, and its golden border
						vec2 q = abs(p - ${c}) - ${h};
						float s = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0), f = fwidth(s) + 1e-5;
						float inside = (1.0 - smoothstep(-f, f, s)) * uOpen;
						float border = (1.0 - smoothstep(0.022, 0.022 + 1.5 * f, abs(s))) * uOpen;
						#ifdef DAY
						vec3 col = mix(vec3(0.42, 0.5, 0.74), vec3(0.72, 0.48, 0.06), clamp(ring, 0.0, 1.0));
						float a = far * max(0.06 + 0.3 * line, 0.5 * ring);
						col = mix(col, vec3(0.6, 0.42, 0.08), border);
						#else
						vec3 gold = vec3(0.96, 0.76, 0.42);
						vec3 col = vec3(0.03, 0.044, 0.105) + vec3(0.05, 0.07, 0.15) * exp(-0.06 * d * d);
						col += line * mix(vec3(0.085, 0.12, 0.27), vec3(0.25, 0.32, 0.58), exp(-0.012 * d * d)) + gold * ring;
						float a = far * 0.96;
						col = mix(col, gold * 1.15, border);
						#endif
						a = max(a * (1.0 - inside), border);
						gl_FragColor = vec4(col, a * uShow * (1.0 - smoothstep(0.0, 1.0, (gl_FragCoord.x - uFree.x) / (uFree.y - uFree.x))));
					}
				`
			})
		);
		this.mesh.position.set(x0, y, 0);
		this.mesh.renderOrder = 0;
	}
	/** keep it out of the part of the picture beyond b; from a on it fades (in pixels of the drawing) */
	free(a: number, b: number) {
		this.u.uFree.value.set(a, b);
	}
	set(show: number, open: number, at: THREE.Vector3, ring = 0, strong = 0) {
		const u = this.u;
		[u.uShow.value, u.uOpen.value] = [show, open];
		u.uAt.value.set(at.x, at.z);
		u.uRing.value.set(ring, strong);
		this.mesh.visible = show > 0.003;
	}
}

// ── the pearl ──────────────────────────────────────────────────────────────

const RADIUS = 0.19;
/** The one who asks: it rests on a step, jumps to the next one, and bounces a little when it lands. */
export class Pearl {
	root = new THREE.Group();
	/** the step on which it rests, or from which it has jumped */
	at = 0;
	/** how far the jump has come, 0 to 1; 1: it has landed */
	x = 1;
	private next = 0;
	private since = 9;
	private ball = new THREE.Group();
	private core: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private halo: THREE.Sprite;
	private pool: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private trail: THREE.Sprite[];
	private p = new THREE.Vector3();
	private q = new THREE.Vector3();

	constructor(private place: (step: number, out: THREE.Vector3) => THREE.Vector3) {
		this.core = new THREE.Mesh(
			new THREE.SphereGeometry(RADIUS, 32, 24),
			new THREE.ShaderMaterial({
				transparent: true,
				defines: dayDefine(),
				uniforms: { k: { value: 1 } },
				vertexShader: 'varying vec3 N, E; void main() { N = normalize(normalMatrix * normal); vec4 v = modelViewMatrix * vec4(position, 1.0); E = normalize(-v.xyz); gl_Position = projectionMatrix * v; }',
				fragmentShader: /* glsl */ `
					uniform float k;
					varying vec3 N, E;
					void main() {
						float d = max(0.0, dot(normalize(N), normalize(E)));
						#ifdef DAY
						float l = 0.5 + 0.5 * dot(normalize(N), normalize(vec3(-0.35, 0.8, 0.5)));
						vec3 c = mix(vec3(0.62, 0.38, 0.03), vec3(1.0, 0.8, 0.36), l) + 0.6 * pow(max(0.0, dot(normalize(N), normalize(vec3(-0.25, 0.6, 0.75)))), 30.0);
						#else
						vec3 c = mix(vec3(1.0, 0.66, 0.26), vec3(1.0, 0.97, 0.86), pow(d, 0.9));
						#endif
						gl_FragColor = vec4(c, k);
					}
				`
			})
		);
		const shine = (size: number, c: number) => {
			const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: theme.day ? color('gold') : color(c), transparent: true, depthWrite: false, blending: glowBlending() }));
			s.scale.setScalar(size);
			return s;
		};
		this.halo = shine(1.8, 0xffd890);
		this.core.renderOrder = 9;
		this.halo.renderOrder = 8;
		this.ball.add(this.core, this.halo);
		this.trail = Array.from({ length: 18 }, (_, i) => {
			const s = shine(0.46 * (1 - (0.7 * i) / 18), 0xf6c869);
			s.renderOrder = 7;
			return s;
		});
		this.pool = new THREE.Mesh(
			new THREE.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				blending: glowBlending(),
				defines: dayDefine(),
				uniforms: { k: { value: 1 } },
				vertexShader: 'varying vec2 q; void main() { q = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z -= 0.0004 * gl_Position.w; }',
				fragmentShader: /* glsl */ `
					uniform float k;
					varying vec2 q;
					void main() {
						float r = length(q);
						float a = exp(-5.0 * r * r) * (1.0 - smoothstep(0.8, 1.0, r)) * k;
						#ifdef DAY
						gl_FragColor = vec4(0.45, 0.3, 0.1, 0.4 * a);
						#else
						gl_FragColor = vec4(1.0, 0.74, 0.36, 0.55 * a);
						#endif
					}
				`
			})
		);
		this.pool.renderOrder = 3;
		this.root.add(this.ball, this.pool, ...this.trail);
	}
	get rests() {
		return this.x >= 1 && this.since > 1.2;
	}
	/** where it is, counted in steps */
	get steps() {
		return this.x >= 1 ? this.at : lerp(this.at, this.next, this.x);
	}
	put(step: number) {
		[this.at, this.x, this.since] = [step, 1, 9];
	}
	/** One moment further on its way to the step `goal`. Says on which step it has just landed, or null. */
	step(goal: number, dt: number): number | null {
		if (this.x >= 1) {
			this.since += dt;
			// (it takes a breath between two jumps)
			if (goal === this.at || this.since < 0.05) return null;
			this.next = this.at + Math.sign(goal - this.at);
			this.x = 0;
		}
		const left = Math.abs(goal - this.at);
		this.x = Math.min(1, this.x + dt / (left > 2 ? 0.36 : left > 1 ? 0.44 : 0.6));
		if (this.x < 1) return null;
		[this.at, this.since] = [this.next, 0];
		return this.at;
	}
	private fly(x: number, out: THREE.Vector3) {
		this.place(this.at, this.p);
		this.place(this.next, this.q);
		const down = this.q.y <= this.p.y;
		out.lerpVectors(this.p, this.q, x);
		out.y = lerp(this.p.y, this.q.y, down ? x * x : 1 - (1 - x) ** 2) + 3.1 * x * (1 - x);
		return out;
	}
	/** draw it; k: how much of it is there */
	draw(k: number) {
		this.root.visible = k > 0.003;
		const c = this.ball.position;
		let squash = 0;
		const flying = this.x < 1;
		if (flying) {
			this.fly(this.x, c);
			squash = 0.2;
		} else {
			this.place(this.at, c);
			// lower and lower, until it lies still
			let [s, h, T] = [this.since, 0.34, 0.46];
			while (s > T && h > 0.02) [s, h, T] = [s - T, 0.36 * h, 0.62 * T];
			if (h > 0.02) c.y += 4 * h * (s / T) * (1 - s / T);
			squash = -0.42 * Math.exp(-9 * this.since) * Math.cos(20 * this.since);
		}
		this.place(Math.round(this.steps), this.p);
		this.pool.position.set(c.x, this.p.y + 0.004, c.z);
		this.pool.material.uniforms.k.value = k * Math.exp(-2.2 * Math.max(0, c.y - this.p.y));
		this.core.scale.set(1 - 0.5 * squash, 1 + squash, 1 - 0.5 * squash);
		this.core.material.uniforms.k.value = k;
		this.halo.material.opacity = glowOpacity(0.42, 0.16) * k;
		const ground = c.y;
		this.trail.forEach((s, i) => {
			const x = this.x - 0.03 * (i + 1);
			s.visible = flying && x > 0;
			if (!s.visible) return;
			this.fly(x, s.position);
			s.position.y += RADIUS;
			s.material.opacity = glowOpacity(0.42, 0.3) * (1 - i / 18) ** 2 * k;
		});
		c.y = ground + RADIUS * (1 + squash);
	}
}

// ── a formula on the front of a step ───────────────────────────────────────

const M = new THREE.Matrix4();
/**
 * Lay an HTML element into a plane of the scene: its upper left corner at `corner`, its lines running along `right` and its height
 * along -`up`, with `unit` units of length for each of its pixels. The element has transform-origin 0 0.
 */
export function lay(el: HTMLElement, camera: THREE.PerspectiveCamera, W: number, H: number, corner: THREE.Vector3, right: THREE.Vector3, up: THREE.Vector3, unit: number) {
	const e = M.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements;
	// what the camera makes of a direction (w = 0) or of a point (w = 1): left, top and the divisor, in pixels of the picture
	const see = (v: THREE.Vector3, k: number, w: number) => {
		const [x, y, z] = [v.x * k, v.y * k, v.z * k];
		const d = e[3] * x + e[7] * y + e[11] * z + e[15] * w;
		return [(W / 2) * (e[0] * x + e[4] * y + e[8] * z + e[12] * w + d), (H / 2) * (d - (e[1] * x + e[5] * y + e[9] * z + e[13] * w)), d];
	};
	const [a, b, o] = [see(right, unit, 0), see(up, -unit, 0), see(corner, 1, 1)];
	// (divided by the last number, so that the values stay small)
	const f = (x: number) => (x / o[2]).toPrecision(7);
	el.style.transform = `matrix3d(${f(a[0])},${f(a[1])},0,${f(a[2])},${f(b[0])},${f(b[1])},0,${f(b[2])},0,0,1,0,${f(o[0])},${f(o[1])},0,1)`;
}
