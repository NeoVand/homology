// The small mathematics behind the figures of the toolkit chapter.

/** A number as a book prints it: a true minus sign, at most `d` decimals, no trailing zeros. */
export function show(v: number, d = 2): string {
	const r = Math.round(v * 10 ** d) / 10 ** d + 0;
	return String(Object.is(r, -0) ? 0 : r).replace('-', '−');
}

/** The same for TeX, where a hyphen already prints as a minus sign. */
export const texNum = (v: number, d = 2) => show(v, d).replace('−', '-');

/** x = nq + r with 0 ≤ r < n, for negative numbers too. */
export function divide(x: number, n: number): { q: number; r: number } {
	const q = Math.floor(x / n);
	return { q, r: x - n * q };
}

/** The remainders of 1, b, b², … on division by n, up to where they begin again (for b and n without a common divisor). */
export function rounds(b: number, n: number): number[] {
	const out = [1 % n];
	for (let x = b % n; x !== out[0] && out.length <= n; x = (x * b) % n) out.push(x);
	return out;
}

/** The primes a number comes apart into, smallest first (none for 1). */
export function primesOf(n: number): number[] {
	const out: number[] = [];
	for (let p = 2; n > 1; p++) for (; n % p === 0; n /= p) out.push(p);
	return out;
}
export const isPrime = (n: number) => primesOf(n).length === 1;

/**
 * Where the i-th of so many blocks lies when they are sorted by the primes of their number: a row for one prime, a
 * rectangle for two, a brick for more, with a joint after every group. `e` is the length of a block.
 */
export function brick(primes: number[], i: number, e: number): { at: [number, number, number]; size: [number, number, number] } {
	const big = [...primes].reverse();
	// which primes are counted along, upwards and in depth
	const axes =
		big.length <= 2 ? [[big[0]], [], big.slice(1)] : big[0] > 5 ? [[big[0]], big.slice(2).reverse(), [big[1]]] : [big.slice(2).reverse(), [big[0]], [big[1]]];
	const joint = [0.36, 0.53, 0.8]; // between units, pairs, pairs of pairs … (as a share of a block)
	const at: number[] = [];
	const size: number[] = [];
	let left = i;
	axes.forEach((list, axis) => {
		const many = list.reduce((a, b) => a * b, 1);
		const place = (k: number) => {
			let [x, group] = [k * e, 1];
			list.forEach((p, level) => {
				// a single row stays one piece, floors and rows stand a little apart
				if (level || axis) x += Math.floor(k / group) * joint[Math.min(level, 2)] * e;
				group *= p;
			});
			return x;
		};
		const k = left % many;
		left = Math.floor(left / many);
		at.push(place(k) + e / 2);
		size.push(place(many - 1) + e);
	});
	return { at: at as [number, number, number], size: size as [number, number, number] };
}

/** Four numbers: a point or a direction in a space with one direction more than ours. */
export type Four = [number, number, number, number];

/**
 * The four directions of a cube with sides of length k (some of them may still be nothing), turned so that with s = 1
 * the way from its first corner to its last points straight up, and with s = 0 not turned at all.
 */
export function standing(k: number[], s: number): Four[] {
	const len = Math.hypot(...k) || 1;
	const a = k.map((x) => x / len);
	const up = [0, 1, 0, 0];
	// turning happens in the plane of a and up; c lies in it, square to a
	const rest = up.map((x, i) => x - a[1] * a[i]);
	const r = Math.hypot(...rest);
	const c = r > 1e-6 ? rest.map((x) => x / r) : [1, 0, 0, 0];
	const phi = s * Math.acos(Math.min(1, Math.max(-1, a[1])));
	const [co, si] = [Math.cos(phi) - 1, Math.sin(phi)];
	return [0, 1, 2, 3].map((d) => a.map((_, i) => (i === d ? 1 : 0) + co * (a[d] * a[i] + c[d] * c[i]) + si * (a[d] * c[i] - c[d] * a[i])) as Four);
}

/** The shadow in our space of the point with coordinates x along these directions, after a turn into the fourth; `near` says how much larger things look that are nearer in the fourth direction. */
export function shadow(base: Four[], x: number[], turn = 0, near = 1): [number, number, number] {
	const q = [0, 1, 2, 3].map((i) => base.reduce((sum, e, d) => sum + x[d] * e[i], 0));
	const [c, s] = [Math.cos(turn), Math.sin(turn)];
	const [a, w] = [c * q[0] - s * q[3], s * q[0] + c * q[3]];
	const f = 1 + near * (3.1 / (3.1 - w) - 1);
	return [a * f, q[1] * f, q[2] * f];
}

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

export interface Square {
	x: number;
	y: number;
	side: number;
	/** which round of the game it belongs to */
	round: number;
}

/**
 * Cut the largest possible squares off an a × b rectangle until nothing is left.
 * The side of the last squares is the greatest common divisor of a and b.
 */
export function cutSquares(a: number, b: number): Square[] {
	const out: Square[] = [];
	let [x, y, w, h, round] = [0, 0, a, b, 0];
	while (w > 0 && h > 0) {
		const side = Math.min(w, h);
		if (w >= h) {
			for (; w >= side; w -= side, x += side) out.push({ x, y, side, round });
		} else {
			for (; h >= side; h -= side, y += side) out.push({ x, y, side, round });
		}
		round++;
	}
	return out;
}

/** The divisions with remainder that the cutting carries out: [big, small, times, rest]. */
export function divisions(a: number, b: number): [number, number, number, number][] {
	let [p, q] = [Math.max(a, b), Math.min(a, b)];
	const out: [number, number, number, number][] = [];
	while (q > 0) {
		out.push([p, q, Math.floor(p / q), p % q]);
		[p, q] = [q, p % q];
	}
	return out;
}

type P = [number, number];

/**
 * Four copies of a right triangle with short sides a (across) and b (up) in a square of side a + b.
 * At t = 0 they leave a tilted square on the long side c; at t = 1 the same four, only pushed
 * along and never turned, leave a square a × a and a square b × b.
 * First one triangle moves, then another, then a third, so that they never overlap.
 */
export function fourTriangles(a: number, b: number, t: number): P[][] {
	const s = a + b;
	const part = (k: number) => Math.min(1, Math.max(0, 3 * t - k));
	const shift = (tri: P[], dx: number, dy: number, u: number): P[] => tri.map(([x, y]) => [x + dx * u, y + dy * u]);
	return [
		[[0, 0], [a, 0], [0, b]],
		shift([[s, s], [b, s], [s, a]], -b, -a, part(0)),
		shift([[s, 0], [s, a], [a, 0]], 0, b, part(1)),
		shift([[0, s], [0, b], [b, s]], a, 0, part(2))
	];
}

/** One side of a balance: boxes of unknown weight x, and pebbles of weight 1. */
export interface Pan {
	x: number;
	c: number;
}

/** A side of an equation in TeX: 3x + 2 */
export function panTex({ x, c }: Pan): string {
	const boxes = x === 0 ? '' : x === 1 ? 'x' : `${x}x`;
	return boxes && c ? `${boxes} + ${c}` : boxes || String(c);
}

/** Into how many equal shares both pans can be divided at once (1: not at all). */
export const shares = (l: Pan, r: Pan) => [l.x, l.c, r.x, r.c].reduce((a, b) => gcd(a, b), 0) || 1;

/** What can be added up in the figure about the Σ sign. */
export interface Rule {
	key: string;
	tex: string;
	/** the same in plain characters, for a button */
	plain: string;
	/** the term, written out for one value of k */
	term: (k: number) => string;
	value: (k: number) => number;
}
export const rules: Rule[] = [
	{ key: 'k', tex: 'k', plain: 'k', term: (k) => `${k}`, value: (k) => k },
	{ key: 'odd', tex: '(2k-1)', plain: '2k − 1', term: (k) => `${2 * k - 1}`, value: (k) => 2 * k - 1 },
	{ key: 'sq', tex: 'k^2', plain: 'k²', term: (k) => `${k}^2`, value: (k) => k * k },
	{ key: 'alt', tex: '(-1)^k\\,k', plain: '(−1)ᵏ k', term: (k) => `${k}`, value: (k) => (k % 2 ? -k : k) }
];
export const total = (r: Rule, n: number) => Array.from({ length: n }, (_, i) => r.value(i + 1)).reduce((a, b) => a + b, 0);

/** An equation as a test on the points of the plane. */
export interface Test {
	tex: string;
	left: (x: number, y: number) => number;
	right: (x: number, y: number) => number;
	/** the left side with the numbers put in, worked out */
	sum: (x: number, y: number) => string;
	/** the right side with the numbers put in, worked out */
	other: (x: number, y: number) => string;
	/** the shape, drawn from s = 0 to s = 1, on a sheet that reaches from −X to X and from −Y to Y */
	curve: (s: number, X: number, Y: number) => [number, number];
	/** it comes back to where it began */
	closed?: boolean;
}
const inBrackets = (v: number) => (v < 0 ? `(${texNum(v)})` : texNum(v));
const plus = (v: number) => (v < 0 ? ` - ${texNum(-v)}` : ` + ${texNum(v)}`);
export type TestName = 'circle' | 'line' | 'bowl' | 'leaf';
export const tests: Record<TestName, Test> = {
	circle: {
		tex: 'x^2 + y^2 = 4',
		left: (x: number, y: number) => x * x + y * y,
		right: () => 4,
		sum: (x: number, y: number) => `${inBrackets(x)}^2 + ${inBrackets(y)}^2 = ${texNum(x * x + y * y)}`,
		other: () => '4',
		curve: (s) => [2 * Math.cos(2 * Math.PI * s), 2 * Math.sin(2 * Math.PI * s)],
		closed: true
	},
	line: {
		tex: '2x + y = 3',
		left: (x: number, y: number) => 2 * x + y,
		right: () => 3,
		sum: (x: number, y: number) => `2\\cdot ${inBrackets(x)}${plus(y)} = ${texNum(2 * x + y)}`,
		other: () => '3',
		curve: (s, _X, Y) => {
			const y = Y * (1 - 2 * s);
			return [(3 - y) / 2, y];
		}
	},
	bowl: {
		tex: 'y = x^2',
		left: (_x: number, y: number) => y,
		right: (x: number) => x * x,
		sum: (_x: number, y: number) => texNum(y),
		other: (x: number) => `${texNum(x * x)} = ${inBrackets(x)}^2`,
		curve: (s, _X, Y) => {
			const x = Math.sqrt(Y) * (2 * s - 1);
			return [x, x * x];
		}
	},
	leaf: {
		tex: 'x^3 + y^3 = 3xy',
		left: (x: number, y: number) => x ** 3 + y ** 3,
		right: (x: number, y: number) => 3 * x * y,
		sum: (x: number, y: number) => `${inBrackets(x)}^3 + ${inBrackets(y)}^3 = ${texNum(x ** 3 + y ** 3, 3)}`,
		other: (x: number, y: number) => `${texNum(3 * x * y)} = 3\\cdot ${inBrackets(x)}\\cdot ${inBrackets(y)}`,
		curve: (s, X, Y) => {
			const end = leafEnd(Math.min(X, Y));
			return leaf(-end + s * (Math.PI / 2 + 2 * end));
		}
	}
};
/** The curve of Descartes, seen from the origin in the direction a: it runs from −45° through the first quarter to 135°, and at both ends for ever outwards. */
function leaf(a: number): [number, number] {
	const [c, q] = [Math.cos(a), Math.sin(a)];
	const r = (3 * c * q) / (c ** 3 + q ** 3);
	return [r * c, r * q];
}
/** the direction (below 0°) in which it leaves a sheet that reaches from −R to R */
function leafEnd(R: number): number {
	let [lo, hi] = [0, Math.PI / 4 - 1e-6];
	for (let i = 0; i < 40; i++) {
		const m = (lo + hi) / 2;
		if (Math.max(...leaf(-m).map(Math.abs)) > R) hi = m;
		else lo = m;
	}
	return lo;
}

/** The turns made at the corners A, B, C of a triangle walked round in that order, in whole degrees that add up to 360. */
export function turns(pts: readonly (readonly [number, number])[]): number[] {
	const raw = pts.map((_, i) => {
		const [p, q, r] = [pts[(i + 2) % 3], pts[i], pts[(i + 1) % 3]];
		const [ax, ay, bx, by] = [q[0] - p[0], q[1] - p[1], r[0] - q[0], r[1] - q[1]];
		return (Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)) * 180) / Math.PI;
	});
	const out = raw.map(Math.round);
	// put the rounding error where it does the least harm
	const off = 360 - out.reduce((a, b) => a + b, 0);
	if (off) {
		const i = raw.map((v, k) => (v - out[k]) * Math.sign(off)).reduce((best, v, k, all) => (v > all[best] ? k : best), 0);
		out[i] += off;
	}
	return out;
}

/** The functions whose graphs can be drawn; a and b count only for the line. */
export type CurveName = 'line' | 'square' | 'root' | 'abs';
export const curves: Record<CurveName, (x: number, a: number, b: number) => number> = {
	line: (x, a, b) => a * x + b,
	square: (x) => x * x,
	root: (x) => (x < 0 ? NaN : Math.sqrt(x)),
	abs: (x) => Math.abs(x)
};

/** The kilometres of the faster train after h hours: 120 an hour, with a stop from the second hour to the third. */
export const express = (h: number) => (h < 2 ? 120 * h : h < 3 ? 240 : 240 + 120 * (h - 3));
