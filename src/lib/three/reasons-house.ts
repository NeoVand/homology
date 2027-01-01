// The building of reasons, from the eighth film, made of single stones: five foundation stones (the axioms), an arch (a lemma), a round
// hall with a dome that stands on it (the theorem), and a small lookout on top (a corollary). Every part can also be there only as its
// plan, drawn in light (by day: in ink). The stones come down one by one when a part is built, and fade where they are when it is lost.
import * as THREE from 'three';
import { dayDefine } from './materials';
import { clamp, lerp } from './motion';

const PI = Math.PI;
/** a stone as the picture of a cube: u, v, w from 0 to 1 */
type Shape = (u: number, v: number, w: number) => [number, number, number];

export const PARTS = ['ground', 'arch', 'hall', 'lookout'] as const;
const STONE = { w: 1.86, h: 0.86, d: 3.3, gap: 0.05 };
/** the middle of foundation stone i, counted from the left */
export const stoneX = (i: number) => (i - 2) * (STONE.w + STONE.gap);
/** where the arch ends and the hall begins */
const ARCH_TOP = 4.1;
/** the seam between two stones, on each side */
const SEAM = 0.012;

interface StoneOptions {
	/** round, so that no seam runs along its height */
	round?: boolean;
	/** sides that nobody ever sees, such as 'w0' */
	skip?: string[];
}

/** Collects the stones of one part. */
class Masonry {
	private position: number[] = [];
	private normal: number[] = [];
	/** how far a point of a side is from its edges, and how large that side is: for the seams */
	private at: number[] = [];
	private size: number[] = [];
	/** when the stone comes (0 to 1), which one it is, and how light it is */
	private stone: number[] = [];
	private middle: number[] = [];
	private index: number[] = [];

	/** cuts: into how many pieces a side is divided along u, v and w; order: when the stone comes, from 0 to 1 */
	add(shape: Shape, cuts: [number, number, number], order: number, id = 0, o: StoneOptions = {}) {
		const m = shape(0.5, 0.5, 0.5);
		const shade = 0.5 + 0.5 * Math.sin(127.1 * m[0] + 311.7 * m[1] + 74.7 * m[2] + 9.1 * id);
		const [nu, nv, nw] = cuts;
		const sides: [string, (a: number, b: number) => [number, number, number], number, number][] = [
			['u0', (a, b) => [0, b, a], nw, nv],
			['u1', (a, b) => [1, b, 1 - a], nw, nv],
			['v0', (a, b) => [a, 0, b], nu, nw],
			['v1', (a, b) => [a, 1, 1 - b], nu, nw],
			['w0', (a, b) => [1 - a, b, 0], nu, nv],
			['w1', (a, b) => [a, b, 1], nu, nv]
		];
		const point = (c: [number, number, number]) => new THREE.Vector3(...shape(...c));
		for (const [name, side, na, nb] of sides) {
			if (o.skip?.includes(name)) continue;
			const first = this.position.length / 3;
			const grid = Array.from({ length: na + 1 }, (_, i) => Array.from({ length: nb + 1 }, (_, j) => point(side(i / na, j / nb))));
			const long = (row: THREE.Vector3[]) => row.slice(1).reduce((s, p, i) => s + p.distanceTo(row[i]), 0);
			const la = long(grid.map((r) => r[nb >> 1]));
			const lb = long(grid[na >> 1]);
			const noSeam = o.round && name[0] !== 'u';
			for (let i = 0; i <= na; i++)
				for (let j = 0; j <= nb; j++) {
					const [a, b, e] = [i / na, j / nb, 1e-3];
					const da = point(side(clamp(a + e), b)).sub(point(side(clamp(a - e), b)));
					const db = point(side(a, clamp(b + e))).sub(point(side(a, clamp(b - e))));
					const p = grid[i][j];
					const n = da.cross(db).normalize();
					this.position.push(p.x, p.y, p.z);
					this.normal.push(n.x, n.y, n.z);
					this.at.push(a * la, b * lb);
					this.size.push(noSeam ? 1e3 : la, lb);
					this.stone.push(order, id, shade);
					this.middle.push(...m);
				}
			for (let i = 0; i < na; i++)
				for (let j = 0; j < nb; j++) {
					const k = first + i * (nb + 1) + j;
					this.index.push(k, k + nb + 1, k + 1, k + 1, k + nb + 1, k + nb + 2);
				}
		}
	}
	box(x0: number, x1: number, y0: number, y1: number, z: number, order: number, id = 0) {
		this.add((u, v, w) => [lerp(x0, x1, u), lerp(y0, y1, v), lerp(-z, z, w)], [1, 1, 1], order, id);
	}
	/** a ring of m stones between the radii r0 and r1 and the heights y0 and y1; it is laid while the order goes from a to b */
	ring(r0: number, r1: number, y0: number, y1: number, m: number, a: number, b: number, turn = 0) {
		for (let i = 0; i < m; i++) {
			const from = (2 * PI * i) / m + turn + 0.006;
			const to = (2 * PI * (i + 1)) / m + turn - 0.006;
			this.add(
				(u, v, w) => {
					const [th, r] = [lerp(to, from, u), lerp(r0, r1, w)];
					return [r * Math.cos(th), lerp(y0, y1, v), r * Math.sin(th)];
				},
				[6, 1, 1],
				lerp(a, b, i / m),
				i
			);
		}
	}
	/** a round shaft about (x, z), from the radius r0 below to r1 above */
	shaft(x: number, z: number, r0: number, r1: number, y0: number, y1: number, cuts: number, order: number, id: number) {
		this.add(
			(u, v, w) => {
				const [th, r] = [2 * PI * (1 - u), lerp(r0, r1, v) * w];
				return [x + r * Math.cos(th), lerp(y0, y1, v), z + r * Math.sin(th)];
			},
			[cuts, 3, 1],
			order,
			id,
			{ round: true, skip: ['w0', 'u0', 'u1'] }
		);
	}
	geometry() {
		const g = new THREE.BufferGeometry();
		const put = (name: string, list: number[], n: number) => g.setAttribute(name, new THREE.Float32BufferAttribute(list, n));
		put('position', this.position, 3);
		put('normal', this.normal, 3);
		put('aAt', this.at, 2);
		put('aSize', this.size, 2);
		put('aStone', this.stone, 3);
		put('aMiddle', this.middle, 3);
		g.setIndex(this.index);
		return g;
	}
}

function ground() {
	const s = new Masonry();
	for (let i = 0; i < 5; i++) s.box(stoneX(i) - STONE.w / 2, stoneX(i) + STONE.w / 2, 0, STONE.h, STONE.d / 2, i / 4, i);
	return s.geometry();
}

function arch() {
	const s = new Masonry();
	const g = SEAM;
	const deep = 1.25;
	const [inner, outer] = [1.42, 1.98];
	/** the height at which the round part begins, half the width of the whole, and where the cornice begins */
	const spring = STONE.h + 1.25;
	const wide = outer + 0.44;
	const cornice = ARCH_TOP - 0.26;
	// the two piers: three courses of two stones
	let k = 0;
	for (let r = 0; r < 3; r++)
		for (const side of [-1, 1]) {
			const [y0, y1] = [STONE.h + (r * 1.25) / 3 + g, STONE.h + ((r + 1) * 1.25) / 3 - g];
			const cut = lerp(inner, wide, r % 2 ? 0.5 : 0.38);
			for (const [a, b] of [
				[inner + g, cut - g],
				[cut + g, wide - g]
			])
				s.box(side > 0 ? a : -b, side > 0 ? b : -a, y0, y1, deep, k++ / 62);
		}
	// the ring of eleven wedges, laid from both sides; the keystone in the middle comes last
	const N = 11;
	for (let j = 0; j < N; j++) {
		const i = j % 2 ? N - 1 - (j >> 1) : j >> 1;
		const key = i === 5;
		const [a, b] = [PI - (PI * i) / N - 0.006, PI - (PI * (i + 1)) / N + 0.006];
		const z = deep + (key ? 0.08 : 0.03);
		s.add(
			(u, v, w) => {
				const [th, r] = [lerp(a, b, u), lerp(inner, outer + (key ? 0.14 : 0), v)];
				return [r * Math.cos(th), spring + r * Math.sin(th), lerp(-z, z, w)];
			},
			[5, 1, 1],
			0.22 + 0.45 * (j / N),
			i
		);
	}
	// the wall beside it, in courses that end at the ring
	const courses = 5;
	for (let r = 0; r < courses; r++) {
		const [y0, y1] = [lerp(spring, cornice, r / courses) + g, lerp(spring, cornice, (r + 1) / courses) - g];
		const edge = (y: number) => (y - spring < outer ? Math.sqrt(Math.max(0, (outer + g) ** 2 - (y - spring) ** 2)) : g);
		const parts = edge(y0) > 1.2 ? 1 : r % 2 ? 3 : 2;
		for (const side of [-1, 1])
			for (let i = 0; i < parts; i++)
				s.add(
					(u, v, w) => {
						const y = lerp(y0, y1, v);
						const x = lerp(i / parts, (i + 1) / parts, side > 0 ? u : 1 - u);
						return [side * (lerp(edge(y), wide, x) + (i > 0 && x === i / parts ? g : 0)), y, lerp(-deep, deep, w)];
					},
					[1, 6, 1],
					0.62 + 0.28 * (r / courses) + 0.02 * i
				);
	}
	const w = wide + 0.16;
	for (let i = 0; i < 5; i++) s.box(lerp(-w, w, i / 5) + g, lerp(-w, w, (i + 1) / 5) - g, cornice, ARCH_TOP, deep + 0.16, 0.94 + 0.015 * i);
	return s.geometry();
}

/** heights of the hall: its floor, the ring on the columns, where the dome begins, and where the lookout stands */
const FLOOR = ARCH_TOP + 0.31;
const RING = FLOOR + 1.62;
const DOME = RING + 0.38;
const DOME_R = 1.52;
const LOOKOUT = DOME + DOME_R * 1.02 * Math.sin(1.33);
/** the highest point of the building */
export const HEIGHT = LOOKOUT + 1.43;

function hall() {
	const s = new Masonry();
	s.ring(0.01, 1.74, ARCH_TOP + 0.01, ARCH_TOP + 0.17, 8, 0, 0.1);
	s.ring(0.01, 1.62, ARCH_TOP + 0.18, FLOOR, 8, 0.1, 0.16, PI / 8);
	for (let i = 0; i < 8; i++) {
		const a = (2 * PI * (i + 0.5)) / 8;
		const [x, z, k] = [1.34 * Math.cos(a), 1.34 * Math.sin(a), 0.16 + 0.22 * (i / 8)];
		s.shaft(x, z, 0.185, 0.185, FLOOR, FLOOR + 0.09, 20, k, i);
		s.shaft(x, z, 0.142, 0.118, FLOOR + 0.09, RING - 0.12, 20, k + 0.03, i);
		s.shaft(x, z, 0.125, 0.19, RING - 0.12, RING, 20, k + 0.06, i);
	}
	s.ring(1.08, 1.6, RING + 0.01, RING + 0.26, 8, 0.46, 0.54, PI / 8);
	s.ring(1.02, 1.74, RING + 0.27, DOME, 16, 0.54, 0.6);
	// the dome: five rings of stones
	[16, 16, 12, 12, 8].forEach((m, r) => {
		const [p0, p1] = [(r / 5) * 1.33 + 0.006, ((r + 1) / 5) * 1.33 - 0.006];
		for (let i = 0; i < m; i++) {
			const a = (2 * PI * (i + (r % 2) * 0.5)) / m + 0.008;
			const b = (2 * PI * (i + 1 + (r % 2) * 0.5)) / m - 0.008;
			s.add(
				(u, v, w) => {
					const [th, up, R] = [lerp(b, a, u), lerp(p0, p1, v), DOME_R - 0.16 * (1 - w)];
					return [R * Math.cos(up) * Math.cos(th), DOME + R * 1.02 * Math.sin(up), R * Math.cos(up) * Math.sin(th)];
				},
				[4, 4, 1],
				0.6 + 0.38 * ((r + i / m) / 5),
				i
			);
		}
	});
	return s.geometry();
}

function lookout() {
	const s = new Masonry();
	const y = LOOKOUT;
	s.ring(0.05, 0.5, y - 0.02, y + 0.13, 8, 0, 0.2);
	for (let i = 0; i < 6; i++) {
		const a = (2 * PI * (i + 0.5)) / 6;
		s.shaft(0.36 * Math.cos(a), 0.36 * Math.sin(a), 0.046, 0.046, y + 0.13, y + 0.66, 14, 0.25 + 0.05 * i, i);
	}
	s.ring(0.05, 0.5, y + 0.66, y + 0.77, 8, 0.58, 0.68, PI / 8);
	for (let i = 0; i < 8; i++) {
		const [a, b] = [(2 * PI * i) / 8 + 0.012, (2 * PI * (i + 1)) / 8 - 0.012];
		s.add(
			(u, v, w) => {
				const [th, up, R] = [lerp(b, a, u), (v * PI * 0.97) / 2, 0.44 - 0.05 * (1 - w)];
				return [R * Math.cos(up) * Math.cos(th), y + 0.77 + R * 1.12 * Math.sin(up), R * Math.cos(up) * Math.sin(th)];
			},
			[3, 8, 1],
			0.7 + 0.03 * i,
			i
		);
	}
	// the ball on its cap
	s.add(
		(u, v, w) => {
			const [th, up, r] = [2 * PI * (1 - u), (v - 0.5) * PI * 0.998, 0.085 * w];
			return [r * Math.cos(up) * Math.cos(th), y + 1.34 + r * Math.sin(up), r * Math.cos(up) * Math.sin(th)];
		},
		[24, 14, 1],
		1,
		0,
		{ round: true, skip: ['w0', 'u0', 'u1', 'v0', 'v1'] }
	);
	return s.geometry();
}

// ── how the stones look ────────────────────────────────────────────────────

const attributes = /* glsl */ `
	attribute vec2 aAt, aSize;
	attribute vec3 aStone, aMiddle;
	varying vec3 vPlace, vFixed, vView, vEye, vNormal;
	varying vec2 vAt, vSize;
	varying float vThere, vShade;
	flat varying vec3 vMiddle;
	flat varying float vId;
`;

const stoneVertex = /* glsl */ `
	${attributes}
	#ifdef GROUND
	uniform float uAway[5];
	#else
	uniform float uThere, uFall;
	#endif
	void main() {
		vec3 p = position;
		#ifdef GROUND
		// a stone that is taken away comes forward, out of the row, and leaves the picture
		float s = uAway[int(aStone.y + 0.5)];
		p.z += 3.1 * smoothstep(0.0, 0.7, s);
		p.x += 0.42 * aMiddle.x * smoothstep(0.35, 1.0, s);
		vThere = 1.0 - smoothstep(0.62, 1.0, s);
		#else
		// one stone after the other: it comes down into its place, or it only comes and goes where it is
		float x = clamp((uThere * 1.22 - aStone.x) / 0.22, 0.0, 1.0);
		float high = pow(1.0 - x, 3.0) * uFall;
		p.y += 0.85 * high;
		p += normalize(vec3(aMiddle.x, 0.0, aMiddle.z) + 1e-4) * 0.16 * high;
		vThere = mix(x, smoothstep(0.0, 0.45, x), uFall);
		#endif
		vFixed = position;
		vPlace = p;
		vNormal = normal;
		vView = normalize(normalMatrix * normal);
		vAt = aAt;
		vSize = aSize;
		vMiddle = aMiddle;
		vId = aStone.y;
		vShade = aStone.z;
		vec4 v = modelViewMatrix * vec4(p, 1.0);
		vEye = -v.xyz;
		gl_Position = projectionMatrix * v;
	}
`;

const stoneFragment = /* glsl */ `
	uniform float uMirror;
	#ifdef GROUND
	uniform float uOn[5];
	uniform sampler2D uMarks; // the five numbers, side by side
	#else
	uniform float uLit;
	#endif
	${attributes.replace(/attribute[^;]*;/g, '')}
	float hash(vec3 p) {
		p = fract(p * vec3(0.1031, 0.11369, 0.13787));
		p += dot(p, p.yzx + 19.19);
		return fract((p.x + p.y) * p.z);
	}
	float noise(vec3 p) {
		vec3 i = floor(p), f = fract(p);
		f = f * f * (3.0 - 2.0 * f);
		return mix(
			mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
			mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
			f.z
		);
	}
	void main() {
		if (vThere < 0.004) discard;
		float turned = gl_FrontFacing ? 1.0 : -1.0;
		vec3 n = normalize(vView) * turned;
		vec3 e = normalize(vEye);
		float edge = min(min(vAt.x, vSize.x - vAt.x), min(vAt.y, vSize.y - vAt.y));
		float w = fwidth(edge) + 1e-5;
		// the grain: each stone is cut from another place of the same rock, with a few veins in it
		vec3 q = vFixed + 7.0 * vShade;
		float grain = 0.55 * noise(2.3 * q) + 0.28 * noise(6.1 * q) + 0.17 * noise(15.0 * q);
		float vein = 1.0 - smoothstep(0.0, 0.022, abs(noise(1.7 * q + 3.0) - 0.5));
		// the light comes from above on the left; the outermost centimetre of every stone catches it
		float rim = 1.0 - smoothstep(0.012, 0.032, edge);
		float d = max(0.0, dot(n, normalize(vec3(-0.45, 0.72, 0.55))));
		float d2 = max(0.0, dot(n, normalize(vec3(0.8, 0.15, 0.4))));
		float facing = max(0.0, dot(n, e));

		// how far the lamps reach: from below along the walls, and from the middle of the room
		#ifndef GROUND
		float up = exp(-(vPlace.y - FOOT) * FADE);
		vec3 lamp = vec3(0.0, LAMP, 0.0) - vPlace;
		float inside = max(0.0, dot(normalize(vNormal) * turned, normalize(lamp))) * GLOW / (0.55 + dot(lamp, lamp));
		float soffit = 0.45 + 0.55 * max(0.0, 0.55 - 0.6 * n.y);
		#endif

		#ifdef DAY
		// by day it is pale limestone on paper, and the lamps warm it
		vec3 stone = mix(vec3(0.735, 0.725, 0.735), vec3(0.89, 0.875, 0.855), grain) * (0.94 + 0.1 * vShade) - 0.04 * vein;
		vec3 c = stone * (0.66 + 0.42 * d + 0.1 * d2);
		#ifdef GROUND
		float on = uOn[int(vId + 0.5)];
		c = mix(stone * vec3(0.66, 0.72, 0.84) * (0.72 + 0.42 * d + 0.1 * d2), c * vec3(1.06, 0.95, 0.75), on);
		c = mix(c, vec3(0.64, 0.43, 0.1), (1.0 - smoothstep(0.010, 0.010 + 1.2 * w, abs(edge - 0.055))) * (0.25 + 0.6 * on));
		#else
		vec3 warm = mix(vec3(1.05, 0.88, 0.62), vec3(1.14, 0.84, 0.44), clamp(uLit - 0.5, 0.0, 1.0)) * (0.92 + 0.3 * up * soffit + 0.3 * inside);
		c = mix(c * vec3(0.95, 0.965, 1.0), c * warm, clamp(uLit * 1.4, 0.0, 1.0));
		#endif
		c -= (1.0 - smoothstep(0.0, 0.016 + w, edge)) * vec3(0.22, 0.2, 0.16);
		c += 0.1 * rim * d;
		#else
		vec3 cold = mix(vec3(0.105, 0.135, 0.175), vec3(0.21, 0.26, 0.315), grain) * (0.84 + 0.32 * vShade) + vec3(0.2, 0.24, 0.28) * vein * 0.22;
		#ifndef GROUND
		cold *= 1.42;
		#endif
		vec3 c = cold * (0.34 + 1.05 * d + 0.28 * d2);
		c += vec3(0.55, 0.68, 0.95) * pow(1.0 - facing, 3.0) * 0.16;
		c += vec3(0.6, 0.72, 0.95) * rim * (0.05 + 0.22 * d);
		vec3 warm = vec3(1.0, 0.56, 0.22);
		#ifdef GROUND
		float on = uOn[int(vId + 0.5)];
		c *= 0.55 + 1.05 * on;
		c += vec3(1.0, 0.8, 0.5) * (1.0 - smoothstep(0.010, 0.010 + 1.2 * w, abs(edge - 0.055))) * (0.16 + 0.55 * on);
		c += warm * exp(-2.2 * vPlace.y) * 0.1 * on;
		#else
		vec3 stone = mix(vec3(0.52, 0.4, 0.3), vec3(0.84, 0.67, 0.5), grain) * (0.86 + 0.28 * vShade);
		vec3 lit = stone * (warm * (0.62 * up * soffit + 0.1) + vec3(1.0, 0.86, 0.7) * (0.58 * d + 0.13) + vec3(0.03, 0.038, 0.06));
		lit += stone * warm * inside;
		c = mix(c, lit, uLit);
		c += warm * rim * uLit * 0.1;
		#endif
		#endif

		#ifdef GROUND
		// the number, cut into the front (and the back) of the stone
		if (abs(vNormal.z) > 0.9) {
			vec2 m = vec2((vFixed.x - vMiddle.x) * sign(vNormal.z), vFixed.y - vMiddle.y) / 0.8 + 0.5;
			if (m.x > 0.0 && m.x < 1.0 && m.y > 0.0 && m.y < 1.0) {
				vec2 a = vec2((m.x + vId) / 5.0, m.y);
				float cut = texture2D(uMarks, a).r;
				float slope = texture2D(uMarks, a + vec2(0.0, 0.012)).r - texture2D(uMarks, a - vec2(0.0, 0.012)).r;
				#ifdef DAY
				c = mix(c, vec3(0.34, 0.22, 0.05), 0.9 * cut);
				#else
				c = mix(c, vec3(1.7, 1.36, 0.84) * (0.55 + 0.6 * on) * (1.0 + 0.25 * slope), cut);
				#endif
			}
		}
		#endif

		float a = vThere;
		#ifdef MIRROR
		c = mix(vec3(0.032, 0.052, 0.13), c, 0.2 * exp(-0.9 * vPlace.y));
		a *= 0.9 * exp(-0.75 * vPlace.y);
		#endif
		#ifndef DAY
		c = 1.0 - exp(-1.25 * c);
		#endif
		gl_FragColor = vec4(c, a);
	}
`;

// The plan: only the seams, in light. It lies a hair in front of the stones (a thousandth of the way to the eye), or the two would
// fight for every pixel.
const planVertex = /* glsl */ `
	${attributes}
	uniform float uPlan;
	void main() {
		vThere = clamp((uPlan * 1.35 - aStone.x) / 0.35, 0.0, 1.0);
		vPlace = position;
		vAt = aAt;
		vSize = aSize;
		vView = normalize(normalMatrix * normal);
		vec4 v = modelViewMatrix * vec4(position, 1.0);
		vEye = -v.xyz;
		v.xyz *= 0.9988;
		gl_Position = projectionMatrix * v;
	}
`;
const planFragment = /* glsl */ `
	${attributes.replace(/attribute[^;]*;/g, '')}
	void main() {
		if (vThere < 0.004) discard;
		float edge = min(min(vAt.x, vSize.x - vAt.x), min(vAt.y, vSize.y - vAt.y));
		float w = fwidth(edge) + 1e-5;
		float line = 1.0 - smoothstep(0.55 * w, 1.7 * w, edge);
		// a round thing has no edge of its own: its outline is drawn
		if (vSize.x > 500.0) {
			float s = abs(dot(normalize(vView), normalize(vEye)));
			float ws = fwidth(s) + 1e-5;
			line = max(line, 1.0 - smoothstep(1.2 * ws, 3.2 * ws, s));
		}
		float haze = 0.13 * exp(-edge / (3.0 * w));
		float front = gl_FrontFacing ? 1.0 : 0.5;
		#ifdef DAY
		gl_FragColor = vec4(vec3(0.13, 0.33, 0.52), (0.78 * line + 0.5 * haze) * front * vThere);
		#else
		gl_FragColor = vec4(mix(vec3(0.52, 0.86, 0.95), vec3(0.86, 0.96, 1.0), line), (0.62 * line + haze) * front * vThere);
		#endif
	}
`;
const depthFragment = /* glsl */ `
	varying float vThere;
	void main() {
		if (vThere < LEAST) discard;
		gl_FragColor = vec4(0.0);
	}
`;

/** Five numbers as white letters on black, side by side: they are cut into the stones. */
function marks(names: string[], font: string) {
	const S = 256;
	const c = document.createElement('canvas');
	[c.width, c.height] = [5 * S, S];
	const tex = new THREE.CanvasTexture(c);
	tex.colorSpace = THREE.NoColorSpace;
	tex.anisotropy = 8;
	const draw = () => {
		const g = c.getContext('2d')!;
		g.fillStyle = '#000';
		g.fillRect(0, 0, c.width, c.height);
		g.fillStyle = '#fff';
		g.textAlign = 'center';
		g.font = font;
		names.forEach((x, i) => {
			const m = g.measureText(x);
			g.fillText(x, (i + 0.5) * S, S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
		});
		tex.needsUpdate = true;
	};
	draw();
	return { tex, draw };
}

export interface HouseState {
	/** how far each foundation stone has been taken away, and how brightly it shines */
	away: number[];
	on: number[];
	/** arch, hall, lookout: how many of its stones are there, how much of its plan, how brightly its lamps burn */
	there: number[];
	plan: number[];
	lit: number[];
	/** whether its stones come down from above (when it is built) or only come and go in their places */
	falls: boolean[];
}

const NUMBER_FONTS = { en: "600 148px 'Cormorant Garamond Variable', Garamond, Georgia, serif", fa: "600 200px 'Markazi Text Variable', serif" };

export function reasonsHouse(names: string[], lang: 'en' | 'fa', ready: () => void) {
	const root = new THREE.Group();
	const day = dayDefine();
	const shapes = [ground(), arch(), hall(), lookout()];
	const own = [
		{ GROUND: '' },
		{ FOOT: '0.86', FADE: '0.42', LAMP: '2.5', GLOW: '2.3' },
		{ FOOT: '4.1', FADE: '0.4', LAMP: '5.1', GLOW: '2.3' },
		{ FOOT: LOOKOUT.toFixed(2), FADE: '0.9', LAMP: (LOOKOUT + 0.4).toFixed(2), GLOW: '0.45' }
	] as Record<string, string>[];
	const numbers = marks(names, NUMBER_FONTS[lang]);
	let live = true;
	void document.fonts.load(NUMBER_FONTS[lang], names.join('')).then(() => {
		if (!live) return;
		numbers.draw();
		ready();
	});

	const parts = shapes.map((shape, i) => {
		const uniforms: Record<string, THREE.IUniform> = i
			? { uThere: { value: 1 }, uFall: { value: 0 }, uLit: { value: 1 }, uPlan: { value: 0 } }
			: { uAway: { value: [0, 0, 0, 0, 0] }, uOn: { value: [0.5, 0.5, 0.5, 0.5, 0.5] }, uMarks: { value: numbers.tex } };
		const stone = (more: Record<string, string> = {}, depth = false) => {
			const m = new THREE.Mesh(
				shape,
				new THREE.ShaderMaterial({
					transparent: true,
					side: THREE.DoubleSide,
					colorWrite: !depth,
					defines: { ...day, ...own[i], ...more, LEAST: '0.01' },
					uniforms,
					vertexShader: stoneVertex,
					fragmentShader: depth ? depthFragment : stoneFragment
				})
			);
			root.add(m);
			return m;
		};
		// the parts are drawn one by one, the lower ones last, each with its depth before its colour: so a part that fades lets
		// the ones behind it shine through, and never its own far side
		const turn = [0, 3, 2, 1][i];
		const body = stone();
		body.renderOrder = 4 + 0.1 * turn + 0.05;
		const first = stone({}, true);
		first.renderOrder = 4 + 0.1 * turn;
		// in the night the foundation is mirrored in the dark floor
		let mirror: THREE.Mesh | null = null;
		if (!i && !('DAY' in day)) {
			mirror = stone({ MIRROR: '' });
			mirror.scale.y = -1;
			mirror.renderOrder = 3;
		}
		const plan = i
			? [
					new THREE.Mesh(
						shape,
						new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, defines: { LEAST: '0.02' }, uniforms, vertexShader: planVertex, fragmentShader: depthFragment })
					),
					new THREE.Mesh(
						shape,
						new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: 'DAY' in day ? THREE.NormalBlending : THREE.AdditiveBlending, defines: day, uniforms, vertexShader: planVertex, fragmentShader: planFragment })
					)
				]
			: [];
		plan.forEach((m, j) => {
			m.renderOrder = 5 + 0.1 * j;
			root.add(m);
		});
		return { uniforms, body, first, plan };
	});

	// by day every foundation stone has a soft shadow under it, which goes with the stone
	if ('DAY' in day) {
		const shadow = new THREE.Mesh(
			new THREE.PlaneGeometry(14, 8).rotateX(-PI / 2),
			new THREE.ShaderMaterial({
				transparent: true,
				depthWrite: false,
				uniforms: { uAway: parts[0].uniforms.uAway },
				vertexShader: 'varying vec2 p; void main() { p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
				fragmentShader: /* glsl */ `
					uniform float uAway[5];
					varying vec2 p;
					void main() {
						float dark = 0.0;
						for (int i = 0; i < 5; i++) {
							vec2 q = max(abs(p - vec2((float(i) - 2.0) * ${(STONE.w + STONE.gap).toFixed(2)}, 0.0)) - 0.5 * vec2(${(STONE.w + STONE.gap).toFixed(2)}, ${STONE.d.toFixed(2)}), 0.0);
							dark = max(dark, exp(-2.4 * length(q)) * (1.0 - smoothstep(0.1, 0.6, uAway[i])));
						}
						gl_FragColor = vec4(0.24, 0.25, 0.36, 0.3 * dark);
					}
				`
			})
		);
		shadow.position.y = -0.002;
		shadow.renderOrder = 2;
		root.add(shadow);
	}

	// what a pointer hits: simple bodies round the parts, never drawn
	const body = (g: THREE.BufferGeometry, y: number, part: string, x = 0) => {
		const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial());
		m.position.set(x, y, 0);
		m.visible = false;
		m.userData.part = part;
		root.add(m);
		return m;
	};
	const pickables = [
		...Array.from({ length: 5 }, (_, i) => body(new THREE.BoxGeometry(STONE.w, STONE.h, STONE.d), STONE.h / 2, `stone ${i}`, stoneX(i))),
		body(new THREE.BoxGeometry(5.16, ARCH_TOP - STONE.h, 2.82), (ARCH_TOP + STONE.h) / 2, 'arch'),
		body(new THREE.CylinderGeometry(1.74, 1.74, DOME - ARCH_TOP, 20), (DOME + ARCH_TOP) / 2, 'hall'),
		body(new THREE.SphereGeometry(DOME_R, 20, 10, 0, 2 * PI, 0, PI / 2), DOME, 'hall'),
		body(new THREE.CylinderGeometry(0.6, 0.6, HEIGHT - LOOKOUT, 12), (HEIGHT + LOOKOUT) / 2, 'lookout')
	];

	return {
		root,
		pickables,
		set(s: HouseState) {
			const g = parts[0].uniforms;
			s.away.forEach((x, i) => (g.uAway.value[i] = x));
			s.on.forEach((x, i) => (g.uOn.value[i] = x));
			parts[0].first.visible = s.away.some((x) => x > 0 && x < 1);
			for (let i = 1; i < 4; i++) {
				const { uniforms: u, body, first, plan } = parts[i];
				const there = s.there[i - 1];
				u.uThere.value = there;
				u.uFall.value = s.falls[i - 1] ? 1 : 0;
				u.uLit.value = s.lit[i - 1];
				u.uPlan.value = s.plan[i - 1];
				body.visible = there > 0.001;
				first.visible = body.visible && there < 0.999;
				plan.forEach((m) => (m.visible = s.plan[i - 1] > 0.003));
			}
		},
		dispose: () => void (live = false)
	};
}

/** Where the leader lines end: a little inside the outline of each part, seen from the side `s` (-1 left, 1 right). */
export const ANCHORS = {
	lookout: (s: number) => new THREE.Vector3(s * 0.46, LOOKOUT + 0.71, 0),
	hall: (s: number) => new THREE.Vector3(s * 1.66, RING + 0.14, 0),
	arch: (s: number) => new THREE.Vector3(s * 2.28, 2.62, 1.25),
	/** the plan: a seam of the dome */
	plan: (s: number) => new THREE.Vector3(s * 1.2, DOME + 0.95, 0)
};
/** The outermost points, for the camera. */
export const CORNERS = [-1, 1].flatMap((x) => [-1, 1].map((z) => new THREE.Vector3(x * 2.5 * (STONE.w + STONE.gap), 0, (z * STONE.d) / 2))).concat(new THREE.Vector3(0, HEIGHT, 0));
