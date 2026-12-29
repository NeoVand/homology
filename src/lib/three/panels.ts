// Flat sides that move, and wedges for angles, from the fourth film. A panel is a polygon of glass whose corners may go
// anywhere from one frame to the next: the light gathers along its edges and never along the lines inside it.
import * as THREE from 'three';
import { dayDefine, shaderColor, washColor, type PaletteName } from './materials';
import { seg } from './motion';

const V = () => new THREE.Vector3();

const basis = new THREE.Matrix4();
/**
 * Lay a group into the plane through o that holds the directions u and v: its x axis runs along the first of the two,
 * its z axis to the side of `out`, and `lift` keeps it that far off the plane.
 */
export function stand(g: THREE.Object3D, o: THREE.Vector3, u: THREE.Vector3, v: THREE.Vector3, out: THREE.Vector3, lift = 0.012) {
	const n = u.clone().cross(v).normalize();
	let x = u;
	if (n.dot(out) < 0) {
		x = v;
		n.negate();
	}
	x = x.clone().normalize();
	basis.makeBasis(x, n.clone().cross(x), n);
	g.quaternion.setFromRotationMatrix(basis);
	g.position.copy(o).addScaledVector(n, lift);
	return n;
}

const eye = V();
const way = V();
/**
 * How far the z axis of a group looks towards the eye, from 0 to 1: light that lies on a side of a solid goes out just
 * before the side turns away.
 */
export function facing(camera: THREE.Camera, g: THREE.Object3D) {
	g.updateWorldMatrix(true, false);
	way.set(0, 0, 1).transformDirection(g.matrixWorld);
	g.getWorldPosition(eye).sub(camera.position).normalize();
	return seg(-way.dot(eye), 0.02, 0.2);
}

export interface PanelOptions {
	tint?: PaletteName;
	/** how much of the tint (0 to 1) */
	mix?: number;
	opacity?: number;
	/** how far the light along its edges reaches inside */
	edge?: number;
	order?: number;
	/** it hides what lies behind it (for the sides of a solid) */
	write?: boolean;
	/** only the sides that look at the reader */
	front?: boolean;
	/** for each side: how far its corners count as lying from an edge, where a side is one piece of a larger one */
	depth?: (number[] | null)[];
}

export class Panels extends THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
	private at: Record<'position' | 'normal' | 'd', THREE.BufferAttribute>;
	constructor(
		/** the sides, each a list of corners in order */
		public F: number[][],
		private o: PanelOptions = {}
	) {
		const n = 3 * F.reduce((q, f) => q + f.length, 0);
		const g = new THREE.BufferGeometry();
		const u: Record<string, THREE.IUniform> = {
			uTime: { value: 0 },
			uFade: { value: 1 },
			uOpacity: { value: o.opacity ?? 0.9 },
			uEdge: { value: o.edge ?? 0.14 },
			uTintMix: { value: o.mix ?? (o.tint ? 0.6 : 0) },
			uTint: { value: washColor(o.tint ?? 'violet').convertLinearToSRGB() }
		};
		super(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: o.write ?? false,
				side: o.front ? THREE.FrontSide : THREE.DoubleSide,
				uniforms: u,
				defines: dayDefine(),
				vertexShader: /* glsl */ `
					attribute float d;
					varying float D;
					varying vec3 N, P;
					void main() {
						D = d;
						N = normalize(mat3(modelMatrix) * normal);
						vec4 q = modelMatrix * vec4(position, 1.0);
						P = q.xyz;
						gl_Position = projectionMatrix * viewMatrix * q;
					}`,
				fragmentShader: /* glsl */ `
					uniform float uTime, uFade, uOpacity, uEdge, uTintMix;
					uniform vec3 uTint;
					varying float D;
					varying vec3 N, P;
					vec3 film(float t) { return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62))); }
					void main() {
						vec3 n = normalize(N), v = normalize(cameraPosition - P);
						if (dot(n, v) < 0.0) n = -n;
						float dv = clamp(dot(n, v), 0.0, 1.0), fr = pow(1.0 - dv, 2.2), rim = exp(-D / uEdge), hair = exp(-pow(D / (uEdge * 0.16), 2.0));
						vec3 L = normalize(vec3(0.45, 0.85, 0.55)), L2 = normalize(vec3(-0.75, 0.15, -0.45));
						float df = 0.5 + 0.5 * dot(n, L), sp = pow(max(dot(n, normalize(L + v)), 0.0), 60.0), sq = pow(max(dot(n, normalize(L2 + v)), 0.0), 24.0);
						vec3 sh = film(0.12 + 0.72 * (1.0 - dv) + 0.30 * rim + 0.06 * sin(P.x * 1.3 + P.y * 1.9 + uTime * 0.3));
						float al = clamp(uOpacity + 0.3 * rim + 0.3 * fr, 0.0, 1.0);
						#ifdef DAY
						vec3 shade = mix(vec3(0.74, 0.77, 0.9), vec3(1.0), smoothstep(0.05, 0.95, df));
						vec3 c = mix(vec3(1.0), 0.45 + 0.6 * sh, 0.34 + 0.2 * fr) * shade;
						c = mix(c, sh * vec3(0.62, 0.6, 0.74), 0.28 * rim);
						vec3 glass = uTint / mix(1.0, max(uTint.r, max(uTint.g, uTint.b)), 0.6);
						c = mix(c, mix(vec3(1.0), glass, 0.5 + 0.3 * rim) * mix(shade, vec3(dot(shade, vec3(0.3334))), 0.75), uTintMix);
						c = mix(c, mix(sh * 0.62, uTint * 0.92, uTintMix), hair * 0.55);
						c += (1.0 - c) * (0.6 * sp + 0.2 * sq);
						gl_FragColor = vec4(c, al * uFade);
						#else
						vec3 body = mix(vec3(0.05, 0.08, 0.2), vec3(0.16, 0.22, 0.52), df) * (0.5 + 0.5 * df), c = body + sh * (0.13 + 0.32 * rim + 0.5 * fr) * 0.85, t2 = uTint * uTint;
						c = mix(c, mix(vec3(0.03, 0.05, 0.15), t2, 0.42) * (0.3 + 0.62 * df) + t2 * uTint * rim * 0.8 + sh * 0.08 * rim, uTintMix);
						c += mix(sh, mix(uTint, vec3(1.0), 0.3), uTintMix) * hair * 0.4 + vec3(1.0, 0.96, 0.88) * sp * 0.5 + sh * sq * 0.2;
						gl_FragColor = vec4(c * mix(0.45, 1.0, uFade), al * uFade);
						#endif
					}`
			})
		);
		const put = (name: string, size: number) => {
			const a = new THREE.BufferAttribute(new Float32Array(size * n), size);
			g.setAttribute(name, a);
			return a;
		};
		this.at = { position: put('position', 3), normal: put('normal', 3), d: put('d', 1) };
		this.renderOrder = o.order ?? 2;
		this.frustumCulled = false;
	}
	/** Put the corners somewhere else, all at once. */
	put(P: THREE.Vector3[]) {
		const { position, normal, d } = this.at;
		const [c, a, b, n] = [V(), V(), V(), V()];
		let q = 0;
		this.F.forEach((f, z) => {
			const W = this.o.depth?.[z];
			c.set(0, 0, 0);
			for (const i of f) c.addScaledVector(P[i], 1 / f.length);
			n.set(0, 0, 0);
			f.forEach((i, j) => n.add(a.copy(P[i]).sub(c).cross(b.copy(P[f[(j + 1) % f.length]]).sub(c))));
			n.normalize();
			// (a fan round the middle: in each of its triangles the distance to the edge is linear)
			f.forEach((i, j) => {
				const [A, B] = [P[i], P[f[(j + 1) % f.length]]];
				const e = a.copy(B).sub(A).length() || 1;
				const h = b.copy(c).sub(A).cross(a).length() / e;
				[c, A, B].forEach((p, k) => {
					position.setXYZ(q, p.x, p.y, p.z);
					normal.setXYZ(q, n.x, n.y, n.z);
					d.setX(q, W ? (k ? W[(j + k - 1) % f.length] : W.reduce((x, y) => x + y, 0) / f.length) : k ? 0 : h);
					q++;
				});
			});
		});
		for (const x of [position, normal, d]) x.needsUpdate = true;
		return this;
	}
	fade(k: number) {
		this.material.uniforms.uFade.value = k;
		this.visible = k > 0.003;
		return this;
	}
}

/** An angle: a sector of coloured light in the plane z = 0, with its corner at the origin. */
export class Wedge extends THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
	private at: { position: THREE.BufferAttribute; q: THREE.BufferAttribute };
	constructor(
		public R = 1,
		tone: PaletteName = 'gold',
		order = 3,
		private n = 60
	) {
		const g = new THREE.BufferGeometry();
		super(
			g,
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				depthTest: false,
				side: THREE.DoubleSide,
				uniforms: { uFade: { value: 1 }, uTone: { value: shaderColor(tone) }, uBy: { value: 1 }, uR: { value: R }, uTime: { value: 0 } },
				defines: dayDefine(),
				vertexShader: 'attribute vec2 q; varying vec2 Q; void main() { Q = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform float uFade, uBy, uR, uTime;
					uniform vec3 uTone;
					varying vec2 Q;
					void main() {
						// how far it is to the nearest of its three sides; a whole turn has no sides and no seam, only its rim
						float r = Q.x * uR, s = Q.y * uBy, d = min(uR - r, min(r * s, r * (uBy - s)) + 1.2 * smoothstep(5.7, 6.283, uBy));
						float rim = exp(-d / (0.10 * uR)), hair = exp(-pow(d / (0.022 * uR), 2.0)), sw = 0.5 + 0.5 * sin(mix(3.0, 6.28318, smoothstep(4.0, 6.283, uBy)) * Q.y + 2.4 * Q.x - uTime * 0.5);
						#ifdef DAY
						gl_FragColor = vec4(uTone, uFade * clamp(0.2 + 0.05 * sw + 0.2 * rim + 0.5 * hair, 0.0, 1.0));
						#else
						vec3 c = uTone * uTone * (0.30 + 0.16 * sw) + uTone * (0.05 + 0.42 * rim) + mix(uTone, vec3(1.0), 0.35) * hair * 0.6;
						gl_FragColor = vec4(c, uFade * (0.42 + 0.30 * rim + 0.55 * hair));
						#endif
					}`
			})
		);
		const N = 2 * (n + 1);
		const I: number[] = [];
		for (let i = 0; i < n; i++) I.push(2 * i, 2 * i + 1, 2 * i + 3, 2 * i, 2 * i + 3, 2 * i + 2);
		g.setIndex(I);
		this.at = { position: new THREE.BufferAttribute(new Float32Array(3 * N), 3), q: new THREE.BufferAttribute(new Float32Array(2 * N), 2) };
		g.setAttribute('position', this.at.position);
		g.setAttribute('q', this.at.q);
		this.renderOrder = order;
		this.frustumCulled = false;
	}
	/** It starts in the direction a and opens by b (both in radians). */
	set(a: number, b: number, k = 1) {
		this.material.uniforms.uFade.value = k;
		this.material.uniforms.uBy.value = Math.max(1e-4, b);
		this.visible = k > 0.003 && b > 1e-3;
		if (!this.visible) return this;
		const { position, q } = this.at;
		for (let i = 0; i <= this.n; i++) {
			const z = i / this.n;
			position.setXYZ(2 * i + 1, this.R * Math.cos(a + b * z), this.R * Math.sin(a + b * z), 0);
			q.setXY(2 * i, 0, z);
			q.setXY(2 * i + 1, 1, z);
		}
		position.needsUpdate = q.needsUpdate = true;
		return this;
	}
}
