// The curved world of Bolyai and Lobachevsky on Poincaré's map, with a pattern of equal tiles: eight sides each, three around every
// corner, in three colours, so that neighbours never look the same. From the eighth film. Everything that moves here moves by a true
// motion of that world: z ↦ (a z + b) / (b̄ z + ā) with |a|² − |b|² = 1. Lengths are measured in that world, in which the rim is
// infinitely far away.
import * as THREE from 'three';
import { dayDefine, shaderColor, type PaletteName } from './materials';

export type C2 = [number, number];
/** z ↦ (a z + b) / (b̄ z + ā) */
export interface Motion {
	a: C2;
	b: C2;
}

const mul = (x: C2, y: C2): C2 => [x[0] * y[0] - x[1] * y[1], x[0] * y[1] + x[1] * y[0]];
const conj = (x: C2): C2 => [x[0], -x[1]];
const add = (x: C2, y: C2): C2 => [x[0] + y[0], x[1] + y[1]];
const over = (x: C2, y: C2): C2 => {
	const n = y[0] * y[0] + y[1] * y[1];
	return [(x[0] * y[0] + x[1] * y[1]) / n, (x[1] * y[0] - x[0] * y[1]) / n];
};

export const REST: Motion = { a: [1, 0], b: [0, 0] };
/** first n, then m */
export const after = (m: Motion, n: Motion): Motion => ({
	a: add(mul(m.a, n.a), mul(m.b, conj(n.b))),
	b: add(mul(m.a, n.b), mul(m.b, conj(n.a)))
});
export const back = (m: Motion): Motion => ({ a: conj(m.a), b: [-m.b[0], -m.b[1]] });
export const apply = (m: Motion, z: C2): C2 => over(add(mul(m.a, z), m.b), add(mul(conj(m.b), z), conj(m.a)));
/** the motion that carries the middle to p, without a turn */
export const shift = (p: C2): Motion => {
	const k = 1 / Math.sqrt(1 - p[0] * p[0] - p[1] * p[1]);
	return { a: [k, 0], b: [k * p[0], k * p[1]] };
};
export const turn = (angle: number): Motion => ({ a: [Math.cos(angle / 2), Math.sin(angle / 2)], b: [0, 0] });
/** rounding errors out: a motion is a motion again */
const tidy = (m: Motion): Motion => {
	const k = 1 / Math.sqrt(m.a[0] ** 2 + m.a[1] ** 2 - m.b[0] ** 2 - m.b[1] ** 2);
	return { a: [m.a[0] * k, m.a[1] * k], b: [m.b[0] * k, m.b[1] * k] };
};

/** how far apart two points are, in the world itself */
export const distance = (p: C2, q: C2): number => 2 * Math.atanh(Math.min(1 - 1e-16, Math.hypot(...apply(back(shift(p)), q))));
/** the direction in which one leaves p to get straight to q */
export const towards = (p: C2, q: C2): number => {
	const [x, y] = apply(back(shift(p)), q);
	return Math.atan2(y, x);
};
/** the place to which one comes from p, walking straight on for s in the direction `angle` */
export const walk = (p: C2, angle: number, s: number): C2 => {
	const r = Math.tanh(s / 2);
	return apply(shift(p), [r * Math.cos(angle), r * Math.sin(angle)]);
};
/** the whole world moves by s along the straight line through p with this direction */
export const along = (p: C2, angle: number, s: number): Motion => {
	const r = Math.tanh(s / 2);
	const t = shift(p);
	return after(t, after(shift([r * Math.cos(angle), r * Math.sin(angle)]), back(t)));
};
/** the motion along the straight line from p to q that carries p to q */
export const carry = (p: C2, q: C2): Motion => along(p, towards(p, q), distance(p, q));

/**
 * The straight line through p with this direction, as three numbers n with n·(2x, 2y, −1 − x² − y²) = 0 on the line. Everywhere
 * else this product, divided by 1 − x² − y², is the hyperbolic sine of the distance from the line, with a sign for the side.
 */
export const line = (p: C2, angle: number): [number, number, number] => {
	const t = shift(p);
	// the line through the middle has the normal (−sin, cos, 0); carry it along: two points on it are enough
	const [e, f] = [apply(t, [Math.cos(angle), Math.sin(angle)]), apply(t, [-Math.cos(angle), -Math.sin(angle)])];
	// ends e, f on the rim: n is at a right angle to (e, 1) and (f, 1) in the measure x² + y² − w²
	const n: [number, number, number] = [e[1] - f[1], f[0] - e[0], e[1] * f[0] - e[0] * f[1]];
	const k = Math.sqrt(n[0] ** 2 + n[1] ** 2 - n[2] ** 2);
	return [n[0] / k, n[1] / k, n[2] / k];
};
/** Do two straight lines meet? (On the rim does not count: nobody gets there.) */
export const meet = (m: readonly number[], n: readonly number[]): boolean => Math.abs(m[0] * n[0] + m[1] * n[1] - m[2] * n[2]) < 1 - 1e-9;
/** Lines through a point at this distance from a line: turned by less than this to either side, they never meet it. */
export const freeAngle = (d: number): number => Math.PI / 2 - 2 * Math.atan(Math.exp(-d));

// ── the tiles ──────────────────────────────────────────────────────────────
const SIDES = 8;
const AROUND = 3;
const SECTOR = (2 * Math.PI) / SIDES;
/** from the middle of a tile to the middle of a side, and to a corner */
export const TO_SIDE = Math.acosh(Math.cos(Math.PI / AROUND) / Math.sin(Math.PI / SIDES));
export const TO_CORNER = Math.acosh(1 / (Math.tan(Math.PI / SIDES) * Math.tan(Math.PI / AROUND)));
/** from the middle of a tile to the middle of the next one */
export const TILE = 2 * TO_SIDE;
/** the side that the positive x-axis crosses is a piece of the circle about (MID, 0) with this radius */
const [cq, sp] = [Math.cos(Math.PI / AROUND), Math.sin(Math.PI / SIDES)];
const MID = cq / Math.sqrt(cq * cq - sp * sp);
const RADIUS = sp / Math.sqrt(cq * cq - sp * sp);

/** colours of the tile in the middle, of its neighbours 0, 2, 4, 6 and of its neighbours 1, 3, 5, 7 */
export type Colours = [number, number, number];
/** The motion that carries the middle tile to its neighbour k fits the pattern onto itself and only exchanges two colours. */
export const toNeighbour = (k: number): Motion => shift([Math.tanh(TO_SIDE) * Math.cos(k * SECTOR), Math.tanh(TO_SIDE) * Math.sin(k * SECTOR)]);
const exchanged = ([x, y, z]: Colours, k: number): Colours => (k % 2 ? [z, y, x] : [y, x, z]);

/** Which colour lies at the place w, if the tile in the middle and its neighbours have these colours? (The shader counts the same way.) */
export function colourAt(w: C2, colours: Colours): number {
	let [x, y] = w;
	let c = colours;
	for (let i = 0; i < 200; i++) {
		const s = Math.floor(Math.atan2(y, x) / SECTOR + 0.5);
		const [l, a] = [Math.hypot(x, y), Math.atan2(y, x) - s * SECTOR];
		[x, y] = [l * Math.cos(a), l * Math.sin(a)];
		if (Math.abs(s) % 2) c = [c[0], c[2], c[1]];
		const [ex, d2] = [x - MID, (x - MID) ** 2 + y * y];
		if (d2 >= RADIUS * RADIUS) break;
		const h = (RADIUS * RADIUS) / d2;
		[x, y] = [MID + ex * h, y * h];
		c = [c[1], c[0], c[2]];
	}
	return c[0];
}

/**
 * Where we are on the map. `view` carries the pattern to the map. However far one walks, the tile under the middle of the map is always
 * the middle tile of the pattern: as soon as another one comes there, the pattern is moved back by one of its own motions, which fits it
 * onto itself. So the numbers never grow, and nothing gets inexact. Whatever else lies in that world is moved along with it.
 */
export class Walk {
	view: Motion = REST;
	colours: Colours = [0, 1, 2];
	/** things that lie in this world, as motions from the middle to where they are; `things[0]` is the tile where the walk began */
	things: Motion[] = [REST];

	/** the map after one more motion */
	move(m: Motion) {
		this.view = tidy(after(m, this.view));
		for (let i = 0; i < 500; i++) {
			const [x, y] = apply(back(this.view), [0, 0]);
			const k = Math.floor(Math.atan2(y, x) / SECTOR + 0.5);
			const a = Math.atan2(y, x) - k * SECTOR;
			const l = Math.hypot(x, y);
			if ((l * Math.cos(a) - MID) ** 2 + (l * Math.sin(a)) ** 2 >= RADIUS * RADIUS * (1 - 1e-9)) return;
			const side = (k + SIDES) % SIDES;
			const t = toNeighbour(side);
			this.view = tidy(after(this.view, t));
			this.colours = exchanged(this.colours, side);
			this.things = this.things.map((g) => after(back(t), g));
		}
	}
	/** thing i, as it lies on the map now */
	onMap = (i: number): Motion => after(this.view, this.things[i]);
	/** how far thing i is from the middle of the map (the far ones are counted in the numbers of the motion: the map has no room for them) */
	far = (i: number): number => 2 * Math.asinh(Math.hypot(...this.onMap(i).b));
}

/** the corners of a tile, as they lie on the map */
export const corners = (m: Motion): C2[] =>
	Array.from({ length: SIDES }, (_, i) => apply(m, walk([0, 0], (i + 0.5) * SECTOR, TO_CORNER)));
/** how wide a tile looks on the map: the mean of its four diagonals */
export const width = (m: Motion): number => {
	const c = corners(m);
	return [0, 1, 2, 3].reduce((s, i) => s + Math.hypot(c[i][0] - c[i + 4][0], c[i][1] - c[i + 4][1]), 0) / 4;
};

// ── the picture ────────────────────────────────────────────────────────────
export const MAX_LINES = 16;
const DOTS = 3;

const vertex = /* glsl */ `
	varying vec2 z;
	void main() {
		z = position.xy;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;
const fragment = /* glsl */ `
	precision highp float;
	uniform vec4 uBack;            // the motion from the map to the pattern
	uniform vec3 uColours;
	uniform float uDim;            // the pattern steps back behind what is drawn on it
	uniform vec4 uTile[2];         // from the map to a tile that gets a bright edge
	uniform vec2 uTileOn;
	uniform vec4 uLine[${MAX_LINES}]; // a straight line, and how strongly it is there
	uniform vec3 uGold, uTeal;
	uniform vec4 uDot[${DOTS}];      // place, size, strength
	varying vec2 z;

	const float SECTOR = ${SECTOR.toFixed(8)};
	const float MID = ${MID.toFixed(8)};
	const float RADIUS = ${RADIUS.toFixed(8)};

	vec2 mul(vec2 x, vec2 y) { return vec2(x.x * y.x - x.y * y.y, x.x * y.y + x.y * y.x); }
	vec2 over(vec2 x, vec2 y) { return vec2(dot(x, y), x.y * y.x - x.x * y.y) / dot(y, y); }
	// a motion; f: by how much it stretches there
	vec2 go(vec4 m, vec2 v, out float f) {
		vec2 den = mul(vec2(m.z, -m.w), v) + vec2(m.x, -m.y);
		f = 1.0 / dot(den, den);
		return over(mul(m.xy, v) + m.zw, den);
	}
	// turn it into the sector around the positive x-axis; s: which one it was
	vec2 sector(vec2 w, out float s) {
		float a = atan(w.y, w.x);
		s = floor(a / SECTOR + 0.5);
		a -= s * SECTOR;
		return length(w) * vec2(cos(a), sin(a));
	}
	vec3 tone(float i) {
		#ifdef DAY
			return i < 0.5 ? vec3(0.765, 0.300, 0.225) : i < 1.5 ? vec3(0.925, 0.720, 0.360) : vec3(0.170, 0.500, 0.520);
		#else
			return i < 0.5 ? vec3(0.690, 0.225, 0.165) : i < 1.5 ? vec3(0.870, 0.640, 0.270) : vec3(0.085, 0.400, 0.430);
		#endif
	}
	#ifdef DAY
		const vec3 GROUT = vec3(0.130, 0.145, 0.265);
		const vec3 MEAN = vec3(0.440, 0.345, 0.275);
	#else
		const vec3 GROUT = vec3(0.030, 0.035, 0.075);
		const vec3 MEAN = vec3(0.248, 0.186, 0.124);
	#endif

	// the pattern at the place v of the map; pw: how wide one dot of the screen is there
	vec3 pattern(vec2 v, float pw) {
		float f, s;
		vec2 w = go(uBack, v, f);
		vec3 c = uColours;
		for (int i = 0; i < 40; i++) {
			w = sector(w, s);
			if (mod(abs(s), 2.0) > 0.5) c = c.xzy;
			vec2 e = w - vec2(MID, 0.0);
			float d2 = dot(e, e);
			if (d2 >= RADIUS * RADIUS) break;
			float h = RADIUS * RADIUS / d2; // over the side, into the next tile
			w = vec2(MID, 0.0) + e * h;
			f *= h;
			c = c.yxz;
		}
		float side = (length(w - vec2(MID, 0.0)) - RADIUS) / f; // how far the nearest side is, on the map
		float l = length(w) / (MID - RADIUS);
		float room = max(1.0 - dot(v, v), 0.0);
		vec3 b = tone(c.x);
		vec3 tile = b * (1.10 - 0.34 * l * l) + vec3(0.035, 0.032, 0.022) * (1.0 - l);
		float rim = clamp(0.030 * room, 0.001, 0.030);
		tile = mix(tile, b * 1.45 + vec3(0.10, 0.085, 0.05), 0.55 * smoothstep(rim * 1.9, rim * 1.65 - pw * 1.5, side));
		float gap = mix(0.0012, 0.0052, room);
		tile = mix(tile, GROUT, 1.0 - smoothstep(gap, gap + pw * 1.3, side));
		// tiles smaller than a few dots: one even colour, or the rim would flicker
		return mix(MEAN, tile, smoothstep(pw * 1.2, pw * 8.0, 0.8 / f));
	}

	// a soft stroke: a, how much of the colour; d, the distance from its middle, w, half its width
	float stroke(float d, float w, float pw) { return 1.0 - smoothstep(w - 0.5 * pw, w + 0.9 * pw, d); }

	void main() {
		float r = length(z);
		float pw = fwidth(r);
		vec2 dx = dFdx(z) * 0.25;
		vec2 dy = dFdy(z) * 0.25;
		vec3 col = vec3(0.0);
		if (r < 1.0) {
			#ifdef FINE
				col = pattern(z, pw);
			#else
				// few dots on this screen: four looks into each
				col = 0.25 * (pattern(z + dx + dy, pw * 0.6) + pattern(z + dx - dy, pw * 0.6) + pattern(z - dx + dy, pw * 0.6) + pattern(z - dx - dy, pw * 0.6));
			#endif
			#ifdef DAY
				col = mix(col, mix(vec3(dot(col, vec3(0.3, 0.55, 0.15))), vec3(0.985, 0.97, 0.935), 0.62), 0.72 * uDim);
			#else
				col *= 1.0 - 0.62 * uDim;
			#endif
			col *= 0.94 + 0.06 * dot(normalize(vec3(z * 0.6, 1.0)), vec3(-0.3, 0.5, 0.8));
		}
		float room = max(1.0 - r * r, 0.0);
		const vec3 BRIGHT = vec3(1.0, 0.975, 0.92);
		// two tiles with a bright edge, which stays inside the tile
		for (int i = 0; i < 2; i++) {
			if (uTileOn[i] < 0.004) continue;
			float f, s;
			vec2 w = sector(go(uTile[i], z, f), s);
			float d = (length(w - vec2(MID, 0.0)) - RADIUS) / f;
			float wide = mix(0.0042, 0.010, room);
			float a = stroke(abs(d - 0.2 * wide), wide * 0.72, pw);
			#ifndef DAY
				a = max(a, 0.34 * exp(-abs(d) / (1.9 * wide)) * step(length(w), 0.999));
			#endif
			col = mix(col, BRIGHT, a * uTileOn[i]);
		}
		// straight lines: the distance is that of the world, brought back to the map
		vec3 q = vec3(2.0 * z, -1.0 - r * r);
		vec3 shine = vec3(0.0); // where many lines meet, their light does not pile up
		for (int i = ${MAX_LINES - 1}; i >= 0; i--) {
			if (uLine[i].w < 0.004) continue;
			float d = abs(dot(uLine[i].xyz, q)) * 0.5;
			float wide = i == 0 ? 0.0066 : 0.0040;
			vec3 c = i == 0 ? uGold : uTeal;
			#ifndef DAY
				shine = max(shine, c * 0.20 * exp(-d / 0.014) * uLine[i].w);
			#endif
			float a = stroke(d, wide, pw) * uLine[i].w;
			#ifdef DAY
				col = mix(col, vec3(0.985, 0.97, 0.935), (1.0 - smoothstep(wide, wide + 0.006, d)) * 0.8 * uLine[i].w);
			#endif
			col = mix(col, c, a);
		}
		col += shine * (1.0 - col);
		for (int i = 0; i < ${DOTS}; i++) {
			if (uDot[i].w < 0.004) continue;
			float d = length(z - uDot[i].xy);
			float R = uDot[i].z;
			#ifdef DAY
				col = mix(col, vec3(0.985, 0.97, 0.935), (1.0 - smoothstep(R * 1.45, R * 1.45 + pw, d)) * uDot[i].w);
				col = mix(col, vec3(0.09, 0.10, 0.24), stroke(d, R, pw) * uDot[i].w);
			#else
				col += vec3(1.0, 0.82, 0.48) * 0.75 * exp(-max(d - R, 0.0) / (0.9 * R)) * uDot[i].w;
				col = mix(col, vec3(1.0, 0.975, 0.90), stroke(d, R, pw) * uDot[i].w);
			#endif
		}
		#ifdef DAY
			vec3 gold = vec3(0.66, 0.49, 0.20);
			float glow = 0.0;
		#else
			vec3 gold = vec3(0.96, 0.78, 0.45);
			float glow = exp(-max(r - 1.0, 0.0) * 17.0) * step(1.0, r) * 0.20;
		#endif
		float ring = exp(-pow((r - 1.0) / 0.0062, 2.0));
		float inside = 1.0 - smoothstep(1.0 - 1.2 * pw, 1.0, r);
		float a = max(inside, max(ring, glow));
		if (a < 0.003) discard;
		gl_FragColor = vec4(mix(col * inside, gold, max(ring, (1.0 - inside) * step(1.0, r))), a);
	}
`;

export interface MapState {
	dim?: number;
	/** two tiles with a bright edge: as they lie on the map, and how strongly */
	tiles?: [Motion, number][];
	/** straight lines on the map (see `line`), and how strongly; the first one is golden */
	lines?: { n: readonly number[]; k: number }[];
	/** bright points: place, radius (on the map, where the disk has radius 1), strength */
	dots?: { at: C2; r: number; k: number }[];
}

/** The map as a flat thing of radius 1 in a scene. */
export function poincareDisk(fine: boolean) {
	const four = () => new THREE.Vector4();
	const uniforms = {
		uBack: { value: four() },
		uColours: { value: new THREE.Vector3(0, 1, 2) },
		uDim: { value: 0 },
		uTile: { value: [four(), four()] },
		uTileOn: { value: new THREE.Vector2() },
		uLine: { value: Array.from({ length: MAX_LINES }, four) },
		uGold: { value: shaderColor('gold') },
		uTeal: { value: shaderColor('teal') },
		uDot: { value: Array.from({ length: DOTS }, four) }
	};
	const mesh = new THREE.Mesh(
		new THREE.PlaneGeometry(2.6, 2.6),
		new THREE.ShaderMaterial({ uniforms, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthTest: false, depthWrite: false, defines: { ...dayDefine(), ...(fine ? { FINE: '' } : {}) } })
	);
	const put = (v: THREE.Vector4, m: Motion) => v.set(m.a[0], m.a[1], m.b[0], m.b[1]);
	return {
		mesh,
		setColors(first: PaletteName, others: PaletteName) {
			uniforms.uGold.value.copy(shaderColor(first));
			uniforms.uTeal.value.copy(shaderColor(others));
		},
		draw(w: Walk, s: MapState = {}) {
			put(uniforms.uBack.value, back(w.view));
			uniforms.uColours.value.set(...w.colours);
			uniforms.uDim.value = s.dim ?? 0;
			for (let i = 0; i < 2; i++) {
				const t = s.tiles?.[i];
				uniforms.uTileOn.value.setComponent(i, t ? t[1] : 0);
				if (t) put(uniforms.uTile.value[i], back(t[0]));
			}
			uniforms.uLine.value.forEach((v, i) => {
				const l = s.lines?.[i];
				if (l) v.set(l.n[0], l.n[1], l.n[2], l.k);
				else v.w = 0;
			});
			uniforms.uDot.value.forEach((v, i) => {
				const d = s.dots?.[i];
				if (d) v.set(d.at[0], d.at[1], d.r, d.k);
				else v.w = 0;
			});
		}
	};
}
