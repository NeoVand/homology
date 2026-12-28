// Things with flat sides in the book's glass, from the second film: blocks and tiles, closed boxes with a light
// inside, coins, pebbles for counting, stepping stones on the line of numbers, and a mirror.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { dayDefine, glassMesh, glowBlending, glowPoint, haloTexture, pearlGLSL, setGlassFade, setGlowFade, shaderColor, washColor, color, type PaletteName } from './materials';
import { surfaceGeometry, weldNormals } from './surfaces';
import { lightGLSL } from './thread';
import { clamp } from './motion';
import { theme } from '$lib/theme';

export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const filmGLSL = 'vec3 film(float t) { return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.02, 0.36, 0.62))); }';

/**
 * Light that lies on flat glass is drawn on top of it and never asks which of the two is nearer: in the same
 * plane there is no answer, only flicker.
 */
export function onGlass<T extends THREE.Object3D>(o: T): T {
	o.traverse((x) => {
		for (const m of [(x as THREE.Mesh).material].flat()) if (m) m.depthTest = false;
	});
	return o;
}

// ── blocks ─────────────────────────────────────────────────────────────────

const blockVertex = /* glsl */ `
	varying vec3 N, P, O, M;
	void main() {
		O = position;
		M = normal;
		N = normalize(mat3(modelMatrix) * normal);
		vec4 q = modelMatrix * vec4(position, 1.0);
		P = q.xyz;
		gl_Position = projectionMatrix * viewMatrix * q;
	}
`;
/** a side that lies against its neighbour is not drawn at all, nor its small round edge, or it would shine through the seam */
const partGLSL = 'if ((abs(M.x) > 0.0003 && (O.x > 0.0 ? uWall.x : uWall.y) < 0.5) || (abs(M.z) > 0.0003 && (O.z > 0.0 ? uWall.z : uWall.w) < 0.5)) discard;';
const blockFragment = /* glsl */ `
	uniform float uTime, uTintMix, uOpacity, uFade, uHue, uGlow, uEdge, uLamp;
	uniform vec3 uHalf, uTint;
	varying vec3 N, P, O, M;
	#ifdef PART
	uniform vec4 uOff, uWall;
	uniform vec3 uAt, uWhole;
	uniform vec2 uTile;
	#endif
	#ifdef MIST
	uniform vec2 uMist;
	#endif
	#ifdef CELLS
	uniform vec3 uCells;
	// the squares that are scored into its front side
	float scored() {
		vec2 q = (uHalf.xy + O.xy * uCells.yz) / uCells.x, w = max(fwidth(q), vec2(1e-4)), d = abs(q - floor(q + 0.5)) / w;
		vec2 inside = smoothstep(0.3, 0.5, q) * smoothstep(0.3, 0.5, 2.0 * uHalf.xy / uCells.x - q);
		return smoothstep(0.8, 0.95, abs(M.z)) * max(inside.x * (1.0 - smoothstep(0.3, 1.1, d.x)), inside.y * (1.0 - smoothstep(0.3, 1.1, d.y)));
	}
	#endif
	${filmGLSL}
	${pearlGLSL}
	void main() {
		float fade = uFade;
		#ifdef MIST
		fade *= 1.0 - smoothstep(uMist.x, uMist.y, P.y);
		if (fade < 0.004) discard;
		#endif
		vec3 n = normalize(N), v = normalize(cameraPosition - P);
		if (!gl_FrontFacing) n = -n;
		float dv = clamp(dot(n, v), 0.0, 1.0), fr = pow(1.0 - dv, 2.2);
		// how far this point is from the nearest edge of its side: the glass gathers colour there, where one looks through more of it
		vec3 a = abs(M), e = uHalf - abs(O), Q = O / uHalf;
		float edge = uEdge, fine = uEdge * 0.16;
		#ifdef PART
		${partGLSL}
		// the light along a side that is not there stays away, and the colours run through the whole sheet
		e.x += O.x > 0.0 ? uOff.x : uOff.y;
		e.z += O.z > 0.0 ? uOff.z : uOff.w;
		Q = (O + uAt) / uWhole;
		if (uTile.y > 0.0) {
			vec2 w = 0.5 * (Q.xz + 1.0), q = abs(fract(w * 2.0 * uWhole.xz / uTile.x + 0.5) - 0.5) * uTile.x;
			float k = smoothstep(0.0, 1.0, clamp(uTile.y * 1.5 - 0.25 * (w.x + w.y), 0.0, 1.0));
			e.xz = min(e.xz, q + (k > 0.0 ? 0.5 * (1.0 - k) : 9.0));
			edge = mix(uEdge, min(uEdge, 0.2 * uTile.x), k);
			fine = max(edge * 0.16, min(fine, 0.012));
		}
		#endif
		#ifdef ROUND
		float d1 = a.z > 0.6 ? uHalf.x - length(O.xy) : e.z;
		#else
		float d1 = a.x > a.y && a.x > a.z ? min(e.y, e.z) : a.y > a.z ? min(e.x, e.z) : min(e.x, e.y);
		#endif
		float rim = exp(-max(d1, 0.0) / edge), hair = exp(-pow(max(d1, 0.0) / fine, 2.0));
		vec3 L = normalize(vec3(0.45, 0.85, 0.55)), L2 = normalize(vec3(-0.75, 0.15, -0.45));
		float df = 0.5 + 0.5 * dot(n, L), sp = pow(max(dot(n, normalize(L + v)), 0.0), 70.0), sq = pow(max(dot(n, normalize(L2 + v)), 0.0), 24.0);
		float ph = uHue + 0.10 + 0.72 * (1.0 - dv) + 0.34 * rim + 0.10 * dot(Q, vec3(0.6, 0.5, 0.4)) + 0.05 * sin(P.y * 1.7 + P.x * 0.9 + uTime * 0.25);
		vec3 sh = film(ph);
		#ifdef DAY
		// stained glass with the light coming through, deeper along its edges; without a tint, mother-of-pearl
		vec3 shade = mix(vec3(0.72, 0.75, 0.89), vec3(1.0), smoothstep(0.05, 0.95, df));
		vec3 c = pearl(sh, dv, df, 0.2);
		c = mix(c, sh * vec3(0.62, 0.6, 0.74), 0.3 * rim);
		vec3 glass = uTint / mix(1.0, max(uTint.r, max(uTint.g, uTint.b)), 0.6);
		c = mix(c, mix(vec3(1.0), glass, 0.56 + 0.3 * rim) * mix(shade, vec3(dot(shade, vec3(0.3334))), 0.75), uTintMix);
		c = mix(c, mix(sh * 0.62, uTint * 0.92, uTintMix), hair * 0.6);
		c = mix(c, glass, 0.5 * uTintMix * clamp(uGlow - 1.0, 0.0, 1.0));
		c = mix(c, vec3(1.0, 0.85, 0.5), clamp(uLamp * (0.25 + 0.7 * exp(-dot(O / uHalf, O / uHalf) * 1.1)), 0.0, 0.8));
		c += (1.0 - c) * (0.7 * sp + 0.2 * sq);
		#ifdef CELLS
		c = mix(c, uTint * 0.8, 0.2 * scored());
		#endif
		float al = clamp(mix(uOpacity, 1.0, max(fr * 0.6, rim * 0.5)), 0.0, 1.0);
		gl_FragColor = vec4(c, al * fade);
		#else
		vec3 body = mix(vec3(0.05, 0.08, 0.2), vec3(0.16, 0.22, 0.52), df) * (0.5 + 0.5 * df);
		vec3 c = body + sh * (0.13 + 0.34 * rim + 0.55 * fr) * 0.85 * uGlow;
		vec3 t2 = uTint * uTint;
		vec3 T = mix(vec3(0.03, 0.05, 0.15), t2, 0.42) * (0.30 + 0.62 * df) + t2 * (0.10 + 0.10 * dot(Q, vec3(0.5, 0.7, 0.3))) + t2 * uTint * rim * 0.85 * uGlow + sh * 0.07 * rim + uTint * fr * 0.35;
		c = mix(c, T, uTintMix);
		c += mix(sh, mix(uTint, vec3(1.0), 0.35), uTintMix) * hair * 0.42 * uGlow;
		c += vec3(1.0, 0.96, 0.88) * sp * 0.8 + sh * sq * 0.25;
		c += vec3(1.0, 0.80, 0.46) * uLamp * (0.22 + 0.75 * exp(-dot(O / uHalf, O / uHalf) * 1.1));
		#ifdef CELLS
		c += mix(uTint, vec3(1.0), 0.3) * 0.13 * scored();
		#endif
		float al = clamp(mix(uOpacity, 1.0, max(fr * 0.6, rim * 0.5)), 0.0, 1.0);
		gl_FragColor = vec4(c * mix(0.5, 1.0, fade), al * fade);
		#endif
	}
`;

/** a round plate with soft edges, facing z */
function plateGeometry(R: number, d: number, r: number) {
	const P = [new THREE.Vector2(0, -d / 2), new THREE.Vector2(R - r - 0.001, -d / 2)];
	for (const from of [-1, 0])
		for (let i = 0; i <= 8; i++) {
			const a = (from + i / 8) * (Math.PI / 2);
			P.push(new THREE.Vector2(R - r + r * Math.cos(a), (from ? r - d / 2 : d / 2 - r) + r * Math.sin(a)));
		}
	P.push(new THREE.Vector2(R - r - 0.001, d / 2), new THREE.Vector2(0, d / 2));
	return new THREE.LatheGeometry(P, 96).rotateX(Math.PI / 2);
}

export interface BlockOptions {
	tint?: PaletteName;
	/** how much of the tint (0 to 1) */
	mix?: number;
	/** the radius of its edges */
	r?: number;
	opacity?: number;
	hue?: number;
	/** how far the light along its edges reaches into its sides */
	edge?: number;
	order?: number;
	/** a round plate instead of a box: w is its diameter and d its thickness */
	round?: boolean;
	/** a geometry made before, for many blocks of the same size */
	geometry?: THREE.BufferGeometry;
	/** squares of this size are scored into its front side, counted from the corner `corner` (-1 or 1 each way) */
	cells?: number;
	corner?: [x: number, y: number];
	/**
	 * It is one piece of a larger sheet that lies flat: where its middle is in the sheet, and half the size of the
	 * sheet. Pieces that lie together look like one, see `sides` and `tile`.
	 */
	part?: { at: THREE.Vector3; whole: THREE.Vector3 };
	/** it goes up into a mist: from the first of these heights on it can be seen less and less, and above the second not at all */
	mist?: [from: number, to: number];
}

/** A block of dark glass with flat sides. Only its nearest sides are drawn (its depth is laid down first). */
export class Block extends THREE.Group {
	u: Record<string, THREE.IUniform>;
	geometry: THREE.BufferGeometry;
	private depth: THREE.Mesh;

	constructor(
		public w: number,
		public h: number,
		public d: number,
		o: BlockOptions = {}
	) {
		super();
		const r = o.r ?? Math.min(w, h, d) * 0.11;
		this.geometry = o.geometry ?? (o.round ? plateGeometry(w / 2, d, r) : new RoundedBoxGeometry(w, h, d, 6, r));
		this.u = {
			uTime: { value: 0 },
			uHalf: { value: V(w / 2, h / 2, d / 2) },
			uTint: { value: washColor(o.tint ?? 'violet').convertLinearToSRGB() },
			uTintMix: { value: o.mix ?? (o.tint ? 0.72 : 0) },
			uOpacity: { value: o.opacity ?? 0.9 },
			uFade: { value: 1 },
			uHue: { value: o.hue ?? 0 },
			uGlow: { value: 1 },
			uEdge: { value: o.edge ?? Math.min(0.16, 0.22 * Math.max(Math.min(w, h), Math.min(Math.max(w, h), d))) },
			uLamp: { value: 0 },
			uCells: { value: V(o.cells ?? 1, -(o.corner?.[0] ?? -1), -(o.corner?.[1] ?? 1)) },
			...(o.mist && { uMist: { value: new THREE.Vector2(...o.mist) } }),
			...(o.part && { uAt: { value: o.part.at }, uWhole: { value: o.part.whole }, uOff: { value: new THREE.Vector4(9, 9, 9, 9) }, uWall: { value: new THREE.Vector4() }, uTile: { value: new THREE.Vector2(1, 0) } })
		};
		const face = new THREE.Mesh(
			this.geometry,
			new THREE.ShaderMaterial({
				uniforms: this.u,
				defines: { ...dayDefine(), ...(o.round ? { ROUND: '' } : {}), ...(o.cells ? { CELLS: '' } : {}), ...(o.part ? { PART: '' } : {}), ...(o.mist ? { MIST: '' } : {}) },
				vertexShader: blockVertex,
				fragmentShader: blockFragment,
				transparent: true,
				depthWrite: false
			})
		);
		this.depth = new THREE.Mesh(
			this.geometry,
			new THREE.ShaderMaterial({
				vertexShader: blockVertex,
				uniforms: this.u,
				fragmentShader: o.part ? `varying vec3 O, M; uniform vec4 uWall; void main() { ${partGLSL} gl_FragColor = vec4(1.0); }` : 'void main() { gl_FragColor = vec4(1.0); }',
				colorWrite: false,
				transparent: true, // so that it takes its turn in the drawing order
				polygonOffset: true,
				polygonOffsetFactor: 1,
				polygonOffsetUnits: 1
			})
		);
		this.depth.renderOrder = o.order ?? 2;
		face.renderOrder = (o.order ?? 2) + 0.001;
		this.add(this.depth, face);
	}

	/**
	 * Fade it (x from 0 to 1). With `together` it fades along with everything that stands behind it, and only the
	 * nearest side of them all is seen; without, whatever is behind it shows through while it fades.
	 */
	fade(x: number, together = false) {
		this.u.uFade.value = x;
		this.visible = x > 0.003;
		this.depth.visible = together || x > 0.999;
		return this;
	}
	/** For a piece of a sheet: how far it is cut free on its sides (+x, −x, +z, −z), from 0 to 1. */
	sides(...k: [number, number, number, number]) {
		(this.u.uOff.value as THREE.Vector4).set(...(k.map((x) => (x <= 0 ? 9 : 0.5 * (1 - x))) as typeof k));
		(this.u.uWall.value as THREE.Vector4).set(...(k.map((x) => (x > 0.045 ? 1 : 0)) as typeof k));
		return this;
	}
	/** For a piece of a sheet: square tiles of this size are cut into the whole of it, from one corner to the other as k goes from 0 to 1. */
	tile(size: number, k: number) {
		(this.u.uTile.value as THREE.Vector2).set(size, k);
		return this;
	}
	/** Other measures: the same block, longer or wider, its round edges unchanged. */
	resize(w: number, h: number, d = this.d) {
		if (w === this.w && h === this.h && d === this.d) return this;
		const P = this.geometry.attributes.position as THREE.BufferAttribute;
		const move = (p: number, old: number, now: number) => p + (Math.sign(p) * (now - old)) / 2;
		for (let i = 0; i < P.count; i++) P.setXYZ(i, move(P.getX(i), this.w, w), move(P.getY(i), this.h, h), move(P.getZ(i), this.d, d));
		P.needsUpdate = true;
		[this.w, this.h, this.d] = [w, h, d];
		(this.u.uHalf.value as THREE.Vector3).set(w / 2, h / 2, d / 2);
		return this;
	}
}

/** A coin: a round plate of gold glass. */
export const coin = (r = 0.4, o: BlockOptions = {}) => new Block(2 * r, 2 * r, 0.2 * r, { round: true, tint: 'gold', r: 0.07 * r, edge: 0.24 * r, mix: 0.85, ...o });

// ── a closed box ───────────────────────────────────────────────────────────

/** A closed box: body and lid of dark glass, and in the seam between them a line of light from whatever is inside. */
export class Box extends THREE.Group {
	/** the middle of its front side, where its name stands */
	front: THREE.Vector3;
	private body: Block;
	private lid: Block;
	private inner: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
	private glow = { value: 1 };
	private halo: THREE.Mesh;
	private y: number;

	constructor(
		public size = 1,
		o: { order?: number } = {}
	) {
		super();
		const a = size;
		const [h, l, gap] = [a * 0.74, a * 0.2, a * 0.035];
		const order = o.order ?? 2;
		this.body = new Block(a, h, a, { r: a * 0.07, order });
		this.lid = new Block(a * 1.07, l, a * 1.07, { r: a * 0.06, order, hue: 0.06 });
		const y0 = -(h + gap + l) / 2;
		this.body.position.y = y0 + h / 2;
		this.inner = new THREE.Mesh(new RoundedBoxGeometry(a * 0.9, gap * 3, a * 0.9, 4, a * 0.03), new THREE.MeshBasicMaterial({ color: color('gold'), transparent: true }));
		this.inner.renderOrder = order + 0.0005;
		this.inner.position.y = y0 + h + gap / 2;
		this.halo = new THREE.Mesh(
			new THREE.PlaneGeometry(a * 2, a * 0.7),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				blending: glowBlending(),
				uniforms: { uFade: this.glow },
				defines: { ...dayDefine(), AHEAD: (a * 0.9).toFixed(3) },
				vertexShader: `varying vec2 q; void main() { q = uv * 2.0 - 1.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * length(modelMatrix[0].xyz); c.z += AHEAD; gl_Position = projectionMatrix * c; }`,
				fragmentShader: `varying vec2 q; uniform float uFade; ${lightGLSL}
				void main() {
					float x = max(abs(q.x) - 0.30, 0.0) / 0.42, e = exp(-(q.y * q.y * 26.0)) * exp(-x * x * 9.0);
					#ifdef DAY
					gl_FragColor = vec4(0.85, 0.55, 0.05, 0.1 * e * uFade);
					#else
					gl_FragColor = light(vec3(1.0, 0.72, 0.34) * e * 0.16 * uFade);
					#endif
				}`
			})
		);
		this.halo.renderOrder = order + 0.3;
		this.halo.position.y = this.inner.position.y;
		this.y = y0 + h + gap + l / 2;
		this.front = V(0, y0 + h / 2, a / 2);
		this.lid.position.y = this.y;
		this.add(this.body, this.inner, this.lid, this.halo);
	}
	/** Lift the lid. */
	open(up: number) {
		this.lid.position.y = this.y + up;
		return this;
	}
	fade(x: number) {
		this.body.fade(x, true);
		this.lid.fade(x, true);
		// the light inside goes out before the walls do
		const q = clamp((x - 0.78) / 0.22);
		this.inner.visible = this.halo.visible = q > 0.003;
		this.inner.material.opacity = q;
		this.glow.value = q;
		this.visible = x > 0.003;
		return this;
	}
	/** how strongly it answers when the reader points at it */
	warm(k: number) {
		this.body.u.uGlow.value = this.lid.u.uGlow.value = 1 + 0.7 * k;
		this.body.u.uLamp.value = 0.12 * k;
		return this;
	}
}

// ── pebbles ────────────────────────────────────────────────────────────────

/** A round pebble of gold glass with light in it, for counting. */
export class Bean extends THREE.Group {
	private u: Record<string, THREE.IUniform>;
	private bead: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
	private halo: THREE.Sprite;

	constructor(r = 0.2, c: PaletteName = 'gold', order = 2.2) {
		super();
		this.u = { uFade: { value: 1 }, uTint: { value: shaderColor(theme.day ? 'goldBright' : c) }, uWarm: { value: 0 } };
		if (c !== 'gold') this.u.uTint.value = shaderColor(c);
		this.bead = new THREE.Mesh(
			new THREE.SphereGeometry(r, 48, 32),
			new THREE.ShaderMaterial({
				transparent: true,
				uniforms: this.u,
				defines: dayDefine(),
				vertexShader: 'varying vec3 N, P; void main() { N = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); P = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
				fragmentShader: `uniform vec3 uTint; uniform float uFade, uWarm; varying vec3 N, P;
				void main() {
					vec3 n = normalize(N), v = normalize(cameraPosition - P), L = normalize(vec3(0.45, 0.85, 0.55));
					float d = clamp(dot(n, v), 0.0, 1.0), f = pow(1.0 - d, 2.4), s = pow(max(dot(n, normalize(L + v)), 0.0), 60.0), b = 0.5 + 0.5 * dot(n, L);
					#ifdef DAY
					vec3 g = uTint / max(uTint.r, 0.6);
					vec3 q = mix(g * 0.86, vec3(1.0, 0.9, 0.66), 0.62 * b * d) * (0.8 + 0.2 * b) - 0.14 * f;
					q += (1.0 - q) * 0.85 * s;
					q = mix(q, vec3(1.0, 0.95, 0.8), 0.35 * uWarm);
					gl_FragColor = vec4(q, uFade);
					#else
					vec3 q = uTint * (0.34 + 0.42 * b) + uTint * uTint * 0.35 * pow(d, 2.0) + mix(uTint, vec3(1.0, 0.93, 0.78), 0.5) * f * 0.75 + vec3(1.0, 0.97, 0.9) * s * 0.8;
					gl_FragColor = vec4(q * mix(0.85, 1.0, uFade) * (1.0 + 0.4 * uWarm), uFade);
					#endif
				}`
			})
		);
		this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: color(c), transparent: true, depthWrite: false, blending: glowBlending(), opacity: 0.2 }));
		this.bead.renderOrder = order;
		this.halo.scale.setScalar(r * 6);
		this.halo.renderOrder = 1.4;
		this.add(this.bead, this.halo);
	}
	fade(x: number) {
		this.u.uFade.value = x;
		this.bead.material.depthWrite = x > 0.999;
		this.halo.material.opacity = 0.2 * x;
		this.visible = x > 0.003;
		return this;
	}
	warm(k: number) {
		this.u.uWarm.value = k;
		return this;
	}
}

/** A pebble of light: a small bright bead with a soft halo, for what walks along a line. */
export class Spark extends THREE.Group {
	private light: THREE.Group;
	constructor(c: PaletteName = 'gold', size = 0.08, halo = 7) {
		super();
		this.light = glowPoint([0, 0, 0], { color: c, size, halo, xray: 0 });
		this.add(this.light);
	}
	fade(k: number) {
		setGlowFade(this.light, k);
		this.light.children[0].scale.setScalar(0.6 + 0.4 * k);
		return this;
	}
}

// ── the line of numbers ────────────────────────────────────────────────────

let stoneShape: THREE.BufferGeometry | null = null;
const stoneGeometry = () =>
	(stoneShape ??= weldNormals(
		surfaceGeometry(
			(U, W, t) => {
				const [a, b] = [2 * Math.PI * U, Math.PI * W];
				const q = Math.pow(Math.sin(b), 0.62);
				return t.set(q * Math.cos(a), 0.2 * Math.cos(b), q * Math.sin(a));
			},
			72,
			40
		)
	));
/** A flat stone of glass to step on; it can be lit from above. */
export class Stone extends THREE.Group {
	private glass: THREE.Group;
	private halo: THREE.Sprite;
	private u: Record<string, THREE.IUniform>;
	constructor(r: number, hue: number) {
		super();
		this.glass = glassMesh(stoneGeometry(), { film: 1.45, grid: [0, 0], gridStrength: 0, hue });
		this.glass.scale.setScalar(r);
		this.u = (this.glass.userData.materials as THREE.ShaderMaterial[])[0].uniforms;
		this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: color('gold'), transparent: true, depthWrite: false, blending: glowBlending(), opacity: 0 }));
		this.halo.scale.set(r * 5.4, r * 3.2, 1);
		this.halo.renderOrder = 1.4;
		this.add(this.glass, this.halo);
	}
	/** How much of it is there, and how brightly it shines; a stone that carries a name should only glow (`gleam` below 1). */
	set(k: number, lit = 0, gleam = 1) {
		setGlassFade(this.glass, k);
		this.u.uBrightness.value = theme.day ? 1 - 0.25 * lit : 1 + 0.75 * lit * gleam;
		if (theme.day) {
			this.u.uTint.value.copy(washColor('gold').convertLinearToSRGB());
			this.u.uTintMix.value = 0.85 * lit;
		}
		this.halo.material.opacity = (theme.day ? 0.5 : 0.34) * lit * k;
		this.halo.visible = lit * k > 0.01;
		this.visible = k > 0.003;
		return this;
	}
}

/** The colour of a number: a little cooler on the far side of zero. */
export const hueOf = (n: number) => (n < 0 ? 0.3 : n === 0 ? 0.16 : 0.02);

/** A standing pane of very clear glass: hardly there in the middle, bright along its edge. */
export class Pane extends THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
	constructor(w: number, h: number, tint: PaletteName = 'teal') {
		super(
			new THREE.PlaneGeometry(w, h),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				side: THREE.DoubleSide,
				defines: dayDefine(),
				uniforms: { uFade: { value: 1 }, uTime: { value: 0 }, uSize: { value: new THREE.Vector2(w, h) }, uTint: { value: shaderColor(tint) } },
				vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: `uniform float uFade, uTime; uniform vec2 uSize; uniform vec3 uTint; varying vec2 q; ${filmGLSL}
				void main() {
					vec2 p = (q - 0.5) * uSize, b = uSize * 0.5 - abs(p);
					float r = 0.18;
					vec2 z = max(r - b, 0.0);
					float d = min(min(b.x, b.y), r - length(z));
					if (min(b.x, b.y) > r) d = min(b.x, b.y);
					if (d < 0.0) discard;
					float e = exp(-d / 0.10), hair = exp(-pow(d / 0.022, 2.0)), w = max(fwidth(d), 1e-5), aa = smoothstep(0.0, 1.5 * w, d);
					float sw = 0.5 + 0.5 * sin((q.x * 0.8 + q.y * 1.6) * 5.0 - uTime * 0.35);
					vec3 c = film(0.12 + 0.5 * q.y + 0.3 * q.x + 0.04 * uTime);
					// it rises out of nothing at its foot
					float foot = smoothstep(-uSize.y * 0.5 + 0.12, -uSize.y * 0.08, p.y);
					#ifdef DAY
					float a = (0.08 + 0.05 * sw + 0.22 * e + 0.6 * hair) * aa * uFade * foot;
					gl_FragColor = vec4(mix(c * 0.72, uTint, 0.5), a);
					#else
					float a = (0.05 + 0.05 * sw + 0.30 * e + 0.75 * hair) * aa * uFade * foot;
					gl_FragColor = vec4(mix(c, vec3(0.75, 0.93, 1.0), 0.45) * (0.55 + 0.6 * hair + 0.4 * e), a);
					#endif
				}`
			})
		);
		this.renderOrder = 4;
		this.frustumCulled = false;
	}
	fade(k: number) {
		this.material.uniforms.uFade.value = k;
		this.visible = k > 0.003;
		return this;
	}
}

/** A flat arrowhead of light at p, pointing along d, in the plane with the normal n. */
export function dart(p: THREE.Vector3, d: THREE.Vector3, n: THREE.Vector3, c: PaletteName = 'gold', size = 0.16): THREE.Mesh<THREE.ShapeGeometry, THREE.MeshBasicMaterial> {
	const s = new THREE.Shape();
	s.moveTo(0.62, 0);
	s.lineTo(-0.42, 0.4);
	s.quadraticCurveTo(-0.24, 0, -0.42, -0.4);
	s.closePath();
	const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 12), new THREE.MeshBasicMaterial({ color: color(c), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
	m.scale.setScalar(size);
	aimDart(m, p, d, n);
	m.renderOrder = 6;
	return m;
}
export function aimDart(m: THREE.Object3D, p: THREE.Vector3, d: THREE.Vector3, n: THREE.Vector3) {
	const X = d.clone().normalize();
	const Z = n.clone().normalize();
	const Y = Z.clone().cross(X).normalize();
	m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
	m.position.copy(p);
}
