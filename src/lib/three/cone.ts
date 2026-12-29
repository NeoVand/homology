// A double cone of glass that can be cut exactly, the sheet of glass that cuts it, and a lamp with a shade in front
// of a wall, whose light is cut in the same way. From the fourth film.
import * as THREE from 'three';
import { color, dayDefine, glassMesh, glowBlending, haloTexture, setGlassFade, shaderColor, type PaletteName } from './materials';
import { Spark, V } from './glassware';
import { TAU, lerp, seg } from './motion';
import { surfaceGeometry, weldNormals, type SurfaceFn } from './surfaces';
import { Thread, lightGLSL } from './thread';
import { chain, type Wire } from './wire';

/** The cones are x² + y² = z² for z between −2 and 2: in this file up to the height Z. */
export const Z = 2;

/** One of the two halves (d = 1: above, −1: below). A point of it is given by its direction a and its height. */
export class HalfCone {
	g: THREE.Group;
	private pos: THREE.BufferAttribute;
	private uv: THREE.BufferAttribute;
	private U: Float32Array;
	private W: Float32Array;
	constructor(
		/** the length of one unit */
		public u: number,
		public d: 1 | -1
	) {
		const geo = weldNormals(
			surfaceGeometry(
				((a: number, w: number, o: THREE.Vector3) => {
					const h = lerp(0.02, Z, w);
					o.set(u * h * Math.cos(TAU * a), d * u * h, -d * u * h * Math.sin(TAU * a));
				}) as SurfaceFn,
				192,
				40
			)
		);
		this.pos = geo.attributes.position as THREE.BufferAttribute;
		this.uv = geo.attributes.uv as THREE.BufferAttribute;
		this.U = Float32Array.from({ length: this.pos.count }, (_, i) => this.uv.getX(i));
		this.W = Float32Array.from({ length: this.pos.count }, (_, i) => this.uv.getY(i));
		this.g = glassMesh(geo, { film: 1.15, grid: [24, 8], gridStrength: 0.16, hue: d > 0 ? 0.12 : 0.3 });
		(this.g.userData.prepass.material as THREE.Material).transparent = true;
		// the lower half is the upper one turned inside out: its triangles are turned back, so that outside is outside
		if (d < 0) {
			const I = Array.from(geo.index!.array);
			for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
			geo.setIndex(I);
		}
		const N = geo.attributes.normal as THREE.BufferAttribute;
		for (let i = 0; i < this.pos.count; i++) {
			const [a, q] = [TAU * this.U[i], Math.SQRT1_2];
			N.setXYZ(i, d * q * Math.cos(a), -d * q, -d * q * Math.sin(a));
		}
		N.needsUpdate = true;
		this.set(
			() => 0.012,
			() => Z
		);
	}
	/** It reaches from the height `from` to the height `to` in the direction a: its edge follows any cut exactly, and the circles of its grid stay where they are. */
	set(from: (a: number) => number, to: (a: number) => number) {
		const { u, d, pos, uv, U, W } = this;
		for (let i = 0; i < pos.count; i++) {
			const a = TAU * U[i];
			const z = lerp(from(a), to(a), W[i]);
			pos.setXYZ(i, d * u * z * Math.cos(a), d * u * z, -d * u * z * Math.sin(a));
			uv.setXY(i, U[i], z / 2);
		}
		pos.needsUpdate = uv.needsUpdate = true;
		return this;
	}
	fade(k: number) {
		setGlassFade(this.g, k);
		return this;
	}
}

/** A sheet of very clear glass, w wide and h deep, lying flat; its frame is one closed line with four true corners. */
export class Sheet {
	g = new THREE.Group();
	rim: Wire;
	private u: Record<string, THREE.IUniform>;
	constructor(
		public w: number,
		public h: number,
		tone: PaletteName = 'teal'
	) {
		this.u = { uFade: { value: 1 }, uTime: { value: 0 }, uTone: { value: shaderColor(tone) } };
		const m = new THREE.Mesh(
			new THREE.PlaneGeometry(w, h),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				uniforms: this.u,
				defines: dayDefine(),
				vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform float uFade, uTime;
					uniform vec3 uTone;
					varying vec2 q;
					void main() {
						float s = 0.5 + 0.5 * sin((q.x * 0.8 + q.y * 1.6) * 5.0 - uTime * 0.35);
						#ifdef DAY
						gl_FragColor = vec4(uTone, (0.07 + 0.05 * s * s) * uFade);
						#else
						gl_FragColor = vec4(mix(uTone, vec3(0.72, 0.86, 1.0), 0.5) * 0.8, (0.055 + 0.05 * s * s) * uFade);
						#endif
					}`
			})
		);
		m.rotation.x = -Math.PI / 2;
		m.renderOrder = 4.4;
		m.frustumCulled = false;
		const [X, Y] = [w / 2, h / 2];
		this.rim = chain([V(X, 0, Y), V(X, 0, -Y), V(-X, 0, -Y), V(-X, 0, Y)], true, { width: 1.7, halo: 11, tone });
		this.g.add(m, this.rim.mesh);
	}
	fade(k: number) {
		this.g.visible = k > 0.003;
		this.u.uFade.value = k;
		this.rim.fade(0.95 * k);
		return this;
	}
}

/**
 * The curve in which a sheet cuts the cones. The sheet rises by m for every step to the right and crosses the axis at
 * the height h: in the direction a it meets the upper cone at the height h / (1 − m cos a), if that is not negative,
 * and the lower one (in the direction opposite to a) where it is.
 */
export function conic(m: number, h: number) {
	const at = (a: number) => h / (1 - m * Math.cos(a));
	const [up, down] = [m > 1e-6 ? (1 - h / Z) / m : 2, m > 1e-6 ? (1 + h / Z) / m : 2];
	return {
		m,
		h,
		at,
		/** how far the upper cone is left below the sheet, and the lower one above it (as heights without their sign) */
		upper: (a: number) => {
			const q = 1 - m * Math.cos(a);
			return q > 1e-4 ? Math.min(Z, h / q) : Z;
		},
		lower: (a: number) => {
			const q = m * Math.cos(a) - 1;
			return q > 1e-4 ? Math.min(Z, h / q) : Z;
		},
		/** the directions between which the curve on the upper cone runs: all of them, or the rim interrupts it */
		closed: up >= 1,
		a0: Math.acos(Math.min(1, Math.max(-1, up))),
		/** and on the lower cone, which is only met by a steep sheet: from −b0 to b0 */
		b0: down < 1 ? Math.acos(down) : 0
	};
}

/** The point of the curve in the direction a, on cones with the unit u. */
export const onCone = (c: { at: (a: number) => number }, u: number, a: number, o: THREE.Vector3) => {
	const z = c.at(a);
	return o.set(u * z * Math.cos(a), u * z, -u * z * Math.sin(a));
};

/** A lamp with a shade in front of a wall: its light leaves it in two cones, above and below, and the wall cuts them. */
export class Lamp {
	g = new THREE.Group();
	private u: Record<string, THREE.IUniform>;
	private su = { uFade: { value: 0 } };
	private glass: THREE.Group[] = [];
	private bulb = new Spark('gold', 0.07, 5);
	private glow: THREE.Sprite;
	private edge: Thread[];
	constructor(order = 1.1) {
		/** how far the wall is behind the lamp, and how wide its light opens */
		const [D, T] = [0.62, 0.82];
		this.u = { uFade: { value: 0 }, uTime: { value: 0 }, uTone: { value: shaderColor('gold') } };
		const wall = new THREE.Mesh(
			new THREE.PlaneGeometry(5, 5.2),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				blending: glowBlending(),
				uniforms: this.u,
				defines: dayDefine(),
				vertexShader: 'varying vec2 q; void main() { q = (uv - 0.5) * vec2(5.0, 5.2); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform float uFade, uTime;
					uniform vec3 uTone;
					varying vec2 q;
					${lightGLSL}
					void main() {
						float r = length(vec2(q.x, ${D.toFixed(2)})), e = abs(q.y) - r / ${T.toFixed(2)}, w = fwidth(e) + 0.012, lit = smoothstep(-w, w, e);
						float f = 1.0 / (1.0 + 1.15 * (dot(q, q) + ${(D * D).toFixed(4)})), ed = smoothstep(2.5, 1.6, abs(q.x)) * smoothstep(2.6, 1.9, abs(q.y));
						#ifdef DAY
						gl_FragColor = mix(vec4(0.36, 0.38, 0.52, 0.16 * ed * uFade), vec4(uTone, min(0.75, 1.1 * f) * ed * uFade), lit);
						#else
						gl_FragColor = light((vec3(1.0, 0.74, 0.36) * lit * f * 1.25 + vec3(0.10, 0.13, 0.30) * 0.32) * ed * uFade);
						#endif
					}`
			})
		);
		wall.position.z = -D;
		wall.renderOrder = order;
		this.g.add(wall);
		this.edge = [1, -1].map((d) => {
			const T2 = new Thread(160, { width: 2.3, halo: 15, waves: 0.6, tone: 'gold' }).lay((x, o) => {
				const X = lerp(-1.95, 1.95, x);
				return o.set(X, (d * Math.hypot(X, D)) / T, -D + 0.005);
			});
			this.g.add(T2.mesh);
			return T2;
		});
		// a foot, a stem, a shade that is open above and below, and the bulb inside
		const turn = (P: [number, number][]) => {
			const f = ((a: number, v: number, o: THREE.Vector3) => {
				const x = v * (P.length - 1);
				const i = Math.min(P.length - 2, Math.floor(x));
				const [r, y] = [lerp(P[i][0], P[i + 1][0], x - i), lerp(P[i][1], P[i + 1][1], x - i)];
				o.set(r * Math.cos(TAU * a), y, -r * Math.sin(TAU * a));
			}) as SurfaceFn;
			const m = glassMesh(weldNormals(surfaceGeometry(f, 96, 60)), { film: 1.2, grid: [0, 0], gridStrength: 0, hue: 0.55 });
			this.glass.push(m);
			this.g.add(m);
		};
		turn([
			[0.002, -1.6],
			[0.4, -1.61],
			[0.42, -1.64],
			[0.4, -1.68],
			[0.002, -1.68]
		]);
		turn([
			[0.026, -1.61],
			[0.02, -1.2],
			[0.02, -0.4],
			[0.03, -0.1]
		]);
		const shade = new THREE.Mesh(
			new THREE.CylinderGeometry(0.236, 0.264, 0.61, 96, 1, true),
			new THREE.ShaderMaterial({
				transparent: true,
				side: THREE.DoubleSide,
				uniforms: this.su,
				defines: dayDefine(),
				vertexShader: 'varying vec3 N, P; varying float y; void main() { y = position.y; N = normalize(normalMatrix * normal); vec4 c = modelViewMatrix * vec4(position, 1.0); P = c.xyz; gl_Position = projectionMatrix * c; }',
				fragmentShader: /* glsl */ `
					uniform float uFade;
					varying vec3 N, P;
					varying float y;
					void main() {
						float d = abs(dot(normalize(N), normalize(-P))), g = exp(-y * y * 9.0), e = smoothstep(0.305, 0.285, abs(y));
						#ifdef DAY
						vec3 c = gl_FrontFacing ? mix(vec3(0.80, 0.55, 0.24), vec3(1.0, 0.86, 0.55), g * (0.35 + 0.65 * d)) : mix(vec3(0.90, 0.68, 0.36), vec3(1.0, 0.93, 0.72), g);
						#else
						vec3 c = gl_FrontFacing ? mix(vec3(0.50, 0.24, 0.08), vec3(1.0, 0.80, 0.46), g * (0.35 + 0.65 * d)) + vec3(1.0, 0.8, 0.5) * (1.0 - e) * 0.25 : mix(vec3(0.70, 0.42, 0.16), vec3(1.0, 0.90, 0.66), g);
						#endif
						gl_FragColor = vec4(c, uFade);
					}`
			})
		);
		shade.position.y = -0.015;
		shade.renderOrder = 2.2;
		this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: color('gold'), transparent: true, depthWrite: false, depthTest: false, blending: glowBlending(), opacity: 0 }));
		this.glow.scale.set(1.7, 1.7, 1);
		this.glow.renderOrder = 6;
		this.g.add(shade, this.bulb, this.glow);
	}
	fade(k: number) {
		this.g.visible = k > 0.003;
		this.u.uFade.value = this.su.uFade.value = k;
		for (const m of this.glass) setGlassFade(m, k);
		this.bulb.fade(k);
		this.glow.material.opacity = 0.34 * k;
		for (const T of this.edge) T.at(seg(k, 0.25, 1), 1.1 * k);
		return this;
	}
}
