// Flat three-cornered tiles of the book's glass, and small round arrows that lie on them, one for every tile (both
// from the second film).
import * as THREE from 'three';
import { dayDefine, pearlGLSL, shaderColor, type PaletteName } from './materials';

const vertex = /* glsl */ `
	attribute vec3 aD, aC;
	attribute float aRing;
	varying vec3 N, P, D, C;
	varying float R;
	void main() {
		D = aD;
		C = aC;
		R = aRing;
		N = normalize(mat3(modelMatrix) * normal);
		vec4 q = modelMatrix * vec4(position, 1.0);
		P = q.xyz;
		gl_Position = projectionMatrix * viewMatrix * q;
	}
`;
const fragment = /* glsl */ `
	uniform float uTime, uFade, uOpacity, uEdge, uSize;
	varying vec3 N, P, D, C;
	varying float R;
	vec3 film(float t) { return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62))); }
	${pearlGLSL}
	void main() {
		float here = uFade * smoothstep(R - 1.0, R, uSize);
		if (here < 0.004) discard;
		vec3 n = normalize(N), v = normalize(cameraPosition - P);
		if (dot(n, v) < 0.0) n = -n;
		float dv = clamp(dot(n, v), 0.0, 1.0), fr = pow(1.0 - dv, 2.2);
		// how far this point is from the nearest side of its tile
		float d = min(D.x, min(D.y, D.z)), rim = exp(-d / uEdge), hair = exp(-pow(d / max(uEdge * 0.14, 0.9 * fwidth(d)), 2.0));
		float df = 0.5 + 0.5 * dot(n, normalize(vec3(0.45, 0.85, 0.55)));
		vec3 sh = film(0.12 + 0.72 * (1.0 - dv) + 0.30 * rim + 0.05 * sin(C.x * 1.3 + C.y * 1.9 + uTime * 0.3));
		float al = clamp(uOpacity + 0.3 * rim + 0.3 * fr, 0.0, 1.0);
		#ifdef DAY
		vec3 c = pearl(sh, dv, df, 0.2);
		c = mix(c, sh * vec3(0.62, 0.6, 0.74), 0.3 * rim);
		c = mix(c, sh * 0.62, hair * 0.45);
		gl_FragColor = vec4(c, al * here);
		#else
		vec3 body = mix(vec3(0.05, 0.08, 0.2), vec3(0.16, 0.22, 0.52), df) * (0.5 + 0.5 * df);
		vec3 c = body + sh * (0.13 + 0.30 * rim + 0.5 * fr) * 0.8 + sh * hair * 0.22;
		gl_FragColor = vec4(c * mix(0.4, 1.0, here), al * here);
		#endif
	}
`;

export interface TilesOptions {
	/** how far the light along its edges reaches into a tile */
	edge?: number;
	/** how much smaller each tile is than its place (0 to 1) */
	gap?: number;
	opacity?: number;
	order?: number;
	/** which ring each tile belongs to, counted from 1: with size(s) only the first s rings are there */
	rings?: number[];
}

/** Three-cornered tiles: P lists the corners, three for each tile. */
export class Tiles extends THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
	constructor(P: THREE.Vector3[], o: TilesOptions = {}) {
		const [pos, nor, D, C, R] = [[], [], [], [], []] as number[][];
		for (let i = 0; i < P.length; i += 3) {
			const T = [P[i], P[i + 1], P[i + 2]];
			const c = T[0].clone().add(T[1]).add(T[2]).multiplyScalar(1 / 3);
			const n = T[1].clone().sub(T[0]).cross(T[2].clone().sub(T[0]));
			const area = n.length() * (1 - (o.gap ?? 0)) ** 2; // (twice its area)
			n.normalize();
			const q = T.map((p) => p.clone().lerp(c, o.gap ?? 0));
			q.forEach((p, k) => {
				pos.push(p.x, p.y, p.z);
				nor.push(n.x, n.y, n.z);
				const d = [0, 0, 0];
				d[k] = area / q[(k + 1) % 3].distanceTo(q[(k + 2) % 3]);
				D.push(...d);
				C.push(c.x, c.y, c.z);
				R.push(o.rings?.[i / 3] ?? 1);
			});
		}
		const g = new THREE.BufferGeometry();
		for (const [name, list, n] of [['position', pos, 3], ['normal', nor, 3], ['aD', D, 3], ['aC', C, 3], ['aRing', R, 1]] as [string, number[], number][])
			g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
		super(
			g,
			new THREE.ShaderMaterial({
				defines: dayDefine(),
				uniforms: { uTime: { value: 0 }, uFade: { value: 1 }, uOpacity: { value: o.opacity ?? 0.86 }, uEdge: { value: o.edge ?? 0.12 }, uSize: { value: 1 } },
				vertexShader: vertex,
				fragmentShader: fragment,
				transparent: true,
				side: THREE.DoubleSide
			})
		);
		this.renderOrder = o.order ?? 2;
		this.frustumCulled = false;
	}
	/** how much of it is there (0 to 1), and how many rings */
	show(k: number, rings = 1) {
		this.material.uniforms.uFade.value = k;
		this.material.uniforms.uSize.value = rings;
		this.visible = k > 0.003;
	}
}

/**
 * Where a round arrow lies: its middle, two directions of the surface (it turns from x to y) and its radius. On a bent
 * surface it floats a little above it; on flat tiles it is drawn on top of them (see onGlass).
 */
export interface Turn {
	c: THREE.Vector3;
	x: THREE.Vector3;
	y: THREE.Vector3;
	r: number;
	ring?: number;
}

/** Small round arrows: three quarters of a circle with a head. They are drawn one after the other, in the order of the list. */
export class Curls extends THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
	constructor(list: Turn[], c: PaletteName = 'gold', /** half its width, as a part of its radius */ w = 0.09) {
		const [pos, nor, id, ring] = [[], [], [], []] as number[][];
		const pieces = 26;
		const [from, sweep] = [-0.6, 1.5 * Math.PI];
		list.forEach((q, i) => {
			const z = q.x.clone().cross(q.y);
			const v = new THREE.Vector3();
			const put = (a: number, b: number) => {
				v.copy(q.c).addScaledVector(q.x, a * q.r).addScaledVector(q.y, b * q.r);
				pos.push(v.x, v.y, v.z);
				nor.push(z.x, z.y, z.z);
				id.push(i / list.length);
				ring.push(q.ring ?? 1);
			};
			for (let k = 0; k < pieces; k++) {
				const [A, B] = [k, k + 1].map((j) => from + (sweep * j) / pieces);
				for (const [a, s] of [[A, -w], [A, w], [B, w], [A, -w], [B, w], [B, -w]]) put(Math.cos(a) * (1 + s), Math.sin(a) * (1 + s));
			}
			// the head
			const e = from + sweep;
			const [E, T] = [[Math.cos(e), Math.sin(e)], [-Math.sin(e), Math.cos(e)]];
			for (const [out, on] of [[1.38, -0.1], [1, 0.62], [0.62, -0.1]]) put(E[0] * out + T[0] * on, E[1] * out + T[1] * on);
		});
		const g = new THREE.BufferGeometry();
		for (const [name, a, n] of [['position', pos, 3], ['normal', nor, 3], ['aI', id, 1], ['aRing', ring, 1]] as [string, number[], number][])
			g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
		super(
			g,
			new THREE.ShaderMaterial({
				uniforms: { uStrength: { value: 1 }, uGrown: { value: 1.02 }, uSize: { value: 1 }, uColor: { value: shaderColor(c) } },
				vertexShader: /* glsl */ `
					attribute float aI, aRing;
					varying float I, F, R;
					void main() {
						I = aI;
						R = aRing;
						vec4 q = modelViewMatrix * vec4(position, 1.0);
						F = dot(normalize(normalMatrix * normal), -normalize(q.xyz));
						gl_Position = projectionMatrix * q;
					}
				`,
				fragmentShader: /* glsl */ `
					uniform vec3 uColor;
					uniform float uStrength, uGrown, uSize;
					varying float I, F, R;
					void main() {
						// (only where the surface looks at the reader)
						float a = uStrength * smoothstep(I * 0.8, I * 0.8 + 0.2, uGrown) * smoothstep(0.12, 0.34, F) * smoothstep(R - 1.0, R, uSize);
						if (a < 0.004) discard;
						gl_FragColor = vec4(uColor, a);
					}
				`,
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide
			})
		);
		this.renderOrder = 4;
		this.frustumCulled = false;
	}
	/** how many of them are drawn (0 to 1), how strong they are, and how many rings there are */
	show(grown: number, strength = 1, rings = 1) {
		const u = this.material.uniforms;
		[u.uGrown.value, u.uStrength.value, u.uSize.value] = [1.02 * grown, strength, rings];
		this.visible = grown > 0.001 && strength > 0.003;
	}
}
