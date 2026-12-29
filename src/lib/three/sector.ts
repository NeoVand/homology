// A slice of a circle as one drawing, from the fifth film: the glass, its two sides and its rim are one outline of
// light. The rim stops flush with the outer edge of the sides, the corners are true corners, nothing sticks out and
// nothing is drawn twice; the rest of the circle goes on where the slice ends, and a whole turn has no seam.
import * as THREE from 'three';
import { dayDefine, shaderColor, type PaletteName } from './materials';
import { clamp } from './motion';
import { coverGLSL } from './thread';

export interface SectorOptions {
	tone?: PaletteName;
	/** half the width of its sides, of its rim and of their halo, in the pixels of a film picture (1920 wide), as for a Thread */
	side?: number;
	rim?: number;
	halo?: number;
	/** the circle itself; null: only the slice */
	ring?: PaletteName | null;
	ringWidth?: number;
	order?: number;
}

const calm = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export class Sector extends THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
	private u: Record<string, THREE.IUniform>;
	private ringless: boolean;
	constructor(
		public R = 1,
		o: SectorOptions = {}
	) {
		const pad = 1.3 * R;
		const u: Record<string, THREE.IUniform> = {
			uSize: { value: new THREE.Vector2(1, 1) },
			uScale: { value: 1 },
			uTime: { value: 0 }, // (Scene3D lets it run while the scene moves)
			uSpeed: { value: calm() ? 0 : 1 },
			uR: { value: R },
			uFrom: { value: 0 },
			uTo: { value: 0 },
			uTone: { value: shaderColor(o.tone ?? 'violet') },
			uRing: { value: shaderColor(o.ring ?? 'blue') },
			uWidths: { value: new THREE.Vector3(o.side ?? 2, o.rim ?? 3.2, o.ringWidth ?? 1.7) },
			uHalo: { value: o.halo ?? 16 },
			uStrength: { value: 1 },
			/** how much there is of the glass, of the sides, of the rim, and of the circle itself */
			uParts: { value: new THREE.Vector4(1, 1, 1, 1) }
		};
		super(
			new THREE.PlaneGeometry(2 * pad, 2 * pad),
			new THREE.ShaderMaterial({
				uniforms: u,
				defines: dayDefine(),
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				vertexShader: 'varying vec2 q; varying vec4 C; void main() { q = position.xy; C = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = C; }',
				fragmentShader: /* glsl */ `
					uniform vec2 uSize;
					uniform float uScale, uTime, uSpeed, uR, uFrom, uTo, uHalo, uStrength;
					uniform vec3 uTone, uRing, uWidths;
					uniform vec4 uParts;
					varying vec2 q;
					varying vec4 C;
					${coverGLSL}
					const float T = 6.28318530718;
					float band(float d, float w, float e) { return 1.0 - smoothstep(w - e, w + e, d); }
					float glow(float d, float w, float h) { return exp(-max(d - 0.4 * w, 0.0) / (h * 0.17)) * (1.0 - smoothstep(0.7 * h, h, d)); }
					void main() {
						// everything is measured in the pixels of the picture, however the circle is turned
						vec2 S = (C.xy / C.w * 0.5 + 0.5) * uSize / uScale;
						float px = max(length(vec2(dFdx(S.x), dFdy(S.x))), 1e-4), e = 0.75 * px + 0.2;
						mat2 J = mat2(dFdx(q), dFdy(q)), I = inverse(J) * px;
						#define PX(n, s) ((s) * px / max(length((n) * J), 1e-9))
						float r = length(q);
						vec2 er = r > 1e-6 ? q / r : vec2(1.0, 0.0);
						float rr = PX(er, r - uR), th = atan(q.y, q.x), span = uTo - uFrom, whole = step(T - 1e-4, span), u = mod(th - uFrom, T), inside = whole > 0.5 ? 1.0 : step(u, span);
						vec2 e0 = vec2(cos(uFrom), sin(uFrom)), e1 = vec2(cos(uTo), sin(uTo)), n0 = vec2(-e0.y, e0.x), n1 = vec2(e1.y, -e1.x);
						float s0 = PX(n0, dot(q, n0)), s1 = PX(n1, dot(q, n1)), l0 = dot(q, e0), l1 = dot(q, e1);
						float ws = 1.05 * uWidths.x + 0.25, wa = 1.05 * uWidths.y + 0.25, wr = 1.05 * uWidths.z + 0.25;
						// how far beyond the slice this is
						float first = step(T - u, u - span), beyond = inside > 0.5 ? -1e3 : first > 0.5 ? (l0 > 0.0 ? -s0 : 1e3) : l1 > 0.0 ? -s1 : 1e3;
						float w = 0.5 + 0.5 * cos(T * (dot(q, vec2(0.83, 0.61)) / uR * 0.34 - uTime * uSpeed * 0.16));
						w *= w;
						float Q = 0.74 + 0.22 * w;
						// the rim of the slice
						float cut = whole > 0.5 ? 1.0 : 1.0 - smoothstep(ws - e, ws + e, beyond);
						vec2 p0 = I * (q - uR * e0), p1 = I * (q - uR * e1), c0 = I * q;
						float da = inside > 0.5 ? abs(rr) : min(length(p0), length(p1));
						// its sides, from the middle to the outer edge of the rim
						float end = 1.0 - smoothstep(-e, e, rr - wa), sides = uParts.y * (1.0 - whole);
						float d0 = l0 <= 0.0 ? length(c0) : l0 >= uR ? length(p0) : abs(s0), d1 = l1 <= 0.0 ? length(c0) : l1 >= uR ? length(p1) : abs(s1);
						float k0 = l0 <= 0.0 ? length(c0) : abs(s0), k1 = l1 <= 0.0 ? length(c0) : abs(s1);
						float there = step(1e-3, span);
						float ka = uParts.z * band(abs(rr), wa, e) * cut, ks = sides * max(band(k0, ws, e), band(k1, ws, e)) * end, core = max(ka, ks) * there;
						float halo = 1.0 - (1.0 - 0.42 * uParts.z * glow(da, wa, uHalo * 1.25)) * (1.0 - 0.34 * sides * glow(d0, ws, uHalo)) * (1.0 - 0.34 * sides * glow(d1, ws, uHalo));
						float hot = max(ka * exp(-rr * rr / (0.55 * wa * wa)), ks * exp(-pow(min(k0, k1), 2.0) / (0.55 * ws * ws)));
						// the glass
						float dg = min(-rr, whole > 0.5 ? 1e3 : min(k0, k1)), rim = exp(-max(dg, 0.0) / 46.0), glass = inside * step(r, uR) * uParts.x * there;
						// the circle itself, wherever the slice is not
						float cr = uParts.w * band(abs(rr), wr, e) * (1.0 - there * cut * uParts.z) * (1.0 - ks), hr = uParts.w * glow(abs(rr), wr, 11.0) * (1.0 - there * inside * uParts.z);
						#ifdef DAY
						float ink = max(core * min(1.0, 0.62 + 0.34 * Q), max(glass * (0.13 + 0.17 * rim), 0.16 * halo * there * (1.0 - core)));
						vec4 slice = vec4(uTone * (1.0 - 0.14 * hot), ink);
						float ring = max(cr * min(1.0, 0.62 + 0.34 * Q), 0.1 * hr * (1.0 - cr));
						float al = slice.a + ring * (1.0 - slice.a);
						gl_FragColor = vec4((slice.rgb * slice.a + uRing * ring * (1.0 - slice.a)) / max(al, 1e-4), al * uStrength);
						#else
						vec3 light = (mix(uTone, vec3(1.0, 0.97, 0.95), clamp((0.42 + 0.16 * w) * hot, 0.0, 0.92)) * core * 0.94 + uTone * halo * (1.0 - 0.55 * core) * (0.75 + 0.4 * w)) * Q * there;
						vec3 g = uTone * uTone * (0.26 + 0.06 * sin(3.0 * u + 2.4 * r / uR - uTime * uSpeed * 0.5)) + uTone * (0.03 + 0.20 * rim);
						float ga = glass * (0.40 + 0.22 * rim);
						vec3 ring = mix(uRing, vec3(1.0, 0.97, 0.92), (0.30 + 0.15 * w) * exp(-rr * rr / (0.55 * wr * wr))) * cr * 0.94 * Q + uRing * hr * (1.0 - 0.55 * cr) * 0.26 * Q;
						gl_FragColor = cover(g * ga + light + ring, max(ga, max(core, cr)));
						gl_FragColor.a *= uStrength;
						#endif
					}`
			})
		);
		this.u = u;
		this.ringless = o.ring === null;
		this.renderOrder = o.order ?? 4;
		this.frustumCulled = false;
		this.onBeforeRender = (renderer) => {
			const size = u.uSize.value as THREE.Vector2;
			const [w, h] = [size.x, size.y];
			renderer.getSize(size);
			if (w === size.x && h === size.y) return;
			u.uScale.value = clamp(size.x / 1250, 0.5, 0.75);
			this.material.uniformsNeedUpdate = true;
		};
	}
	/**
	 * Opened from the angle a to the angle b (in radians, in the plane z = 0); k: how strong all of it is. Of its parts, the glass,
	 * the two sides, the rim and the circle itself, each may be there in its own strength.
	 */
	set(a: number, b: number, k = 1, { glass = 1, sides = 1, rim = 1, ring = 1 } = {}) {
		this.u.uFrom.value = Math.min(a, b);
		this.u.uTo.value = Math.max(a, b);
		this.u.uStrength.value = k;
		(this.u.uParts.value as THREE.Vector4).set(glass, sides, rim, this.ringless ? 0 : ring);
		this.visible = k > 0.003;
		return this;
	}
	tone(c: PaletteName) {
		(this.u.uTone.value as THREE.Color).copy(shaderColor(c));
		return this;
	}
}
