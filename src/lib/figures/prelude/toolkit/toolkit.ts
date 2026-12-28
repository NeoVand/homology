// The small mathematics behind the figures of the toolkit chapter.

/** A number as a book prints it: a true minus sign, at most `d` decimals, no trailing zeros. */
export function show(v: number, d = 2): string {
	const r = Math.round(v * 10 ** d) / 10 ** d + 0;
	return String(Object.is(r, -0) ? 0 : r).replace('-', '−');
}

/** The same for TeX, where a hyphen already prints as a minus sign. */
export const texNum = (v: number, d = 2) => show(v, d).replace('−', '-');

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
	/** the shape, as an SVG path with u units to the step */
	path: (u: number) => string;
}
const inBrackets = (v: number) => (v < 0 ? `(${texNum(v)})` : texNum(v));
const plus = (v: number) => (v < 0 ? ` - ${texNum(-v)}` : ` + ${texNum(v)}`);
export type TestName = 'circle' | 'line' | 'bowl';
export const tests: Record<TestName, Test> = {
	circle: {
		tex: 'x^2 + y^2 = 4',
		left: (x: number, y: number) => x * x + y * y,
		right: () => 4,
		sum: (x: number, y: number) => `${inBrackets(x)}^2 + ${inBrackets(y)}^2 = ${texNum(x * x + y * y)}`,
		other: () => '4',
		path: (u: number) => `M ${2 * u} 0 A ${2 * u} ${2 * u} 0 1 0 ${-2 * u} 0 A ${2 * u} ${2 * u} 0 1 0 ${2 * u} 0 Z`
	},
	line: {
		tex: '2x + y = 3',
		left: (x: number, y: number) => 2 * x + y,
		right: () => 3,
		sum: (x: number, y: number) => `2\\cdot ${inBrackets(x)}${plus(y)} = ${texNum(2 * x + y)}`,
		other: () => '3',
		path: (u: number) => `M ${-0.45 * u} ${-3.9 * u} L ${3.45 * u} ${3.9 * u}`
	},
	bowl: {
		tex: 'y = x^2',
		left: (_x: number, y: number) => y,
		right: (x: number) => x * x,
		sum: (_x: number, y: number) => texNum(y),
		other: (x: number) => `${texNum(x * x)} = ${inBrackets(x)}^2`,
		path: (u: number) => 'M ' + Array.from({ length: 41 }, (_, i) => -2 + i / 10).map((x) => `${x * u} ${-x * x * u}`).join(' L ')
	}
};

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
