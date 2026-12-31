// A round cake with n candles on its rim and a straight cut from every candle to every other one (from the seventh film): the pieces, and the
// crossings of the cuts. Nothing here knows the formula; pieces are cut, and then they are counted.
export type Pt = [number, number];
export interface Piece {
	shape: Pt[];
	/** its middle */
	at: Pt;
	area: number;
}
const TAU = 2 * Math.PI;

/** How far from an even place each candle stands, as a part of the distance between two neighbours. Chosen by a search in which the smallest piece came out as large as possible. */
const ASIDE: Record<number, number[]> = {
	6: [0.061, -0.069, 0.032, -0.098, 0.102, -0.028],
	7: [0.005, 0.009, 0.009, 0.006, -0.004, -0.015, -0.009],
	8: [0.08, -0.047, 0.025, -0.29, 0.293, -0.017, 0.05, -0.095]
};
/** where the candles stand on the rim, as angles; `even` = 1 puts them at equal distances, 0 as far from it as is good for looking at */
export function candles(n: number, even = 0): number[] {
	const a = ASIDE[n] ?? [];
	return Array.from({ length: n }, (_, i) => TAU * (0.25 + (i + (1 - even) * (a[i] ?? 0)) / n));
}
export const on = (a: number): Pt => [Math.cos(a), Math.sin(a)];
/** how large the cake is in the drawing, which is 400 by 400, and where a point of it lies there; k > 1 is outside the rim */
export const R = 149;
export const place = ([x, y]: Pt, k = 1): Pt => [200 + R * k * x, 199.6 - R * k * y];

/** every cut goes from candle i to candle j; all the cuts that start at the first candle come first */
export function cuts(n: number): [number, number][] {
	const out: [number, number][] = [];
	for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]);
	return out;
}

const area = (p: Pt[]) => {
	let s = 0;
	for (let i = 0; i < p.length; i++) {
		const [a, b] = [p[i], p[(i + 1) % p.length]];
		s += a[0] * b[1] - b[0] * a[1];
	}
	return s / 2;
};
function middle(p: Pt[]): Pt {
	let [x, y, s] = [0, 0, 0];
	for (let i = 0; i < p.length; i++) {
		const [a, b] = [p[i], p[(i + 1) % p.length]];
		const c = a[0] * b[1] - b[0] * a[1];
		[x, y, s] = [x + (a[0] + b[0]) * c, y + (a[1] + b[1]) * c, s + c];
	}
	return [x / (3 * s), y / (3 * s)];
}
/** smaller than this and there is nothing to eat: it is only the rounding of the computer */
const CRUMB = 1e-7;

/** Cut a piece along the line from a to b. `far` is where along it (0 at a, 1 at b) the knife leaves the piece. */
function split(p: Pt[], a: Pt, b: Pt): { left: Pt[]; right: Pt[]; far: number } | null {
	const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
	const side = p.map(([x, y]) => dx * (y - a[1]) - dy * (x - a[0]));
	const [left, right]: [Pt[], Pt[]] = [[], []];
	let far = 0;
	for (let i = 0; i < p.length; i++) {
		const j = (i + 1) % p.length;
		const [s, t] = [side[i], side[j]];
		if (s >= -1e-12) left.push(p[i]);
		if (s <= 1e-12) right.push(p[i]);
		if ((s > 1e-12 && t < -1e-12) || (s < -1e-12 && t > 1e-12)) {
			const k = s / (s - t);
			const q: Pt = [p[i][0] + k * (p[j][0] - p[i][0]), p[i][1] + k * (p[j][1] - p[i][1])];
			left.push(q);
			right.push(q);
		}
	}
	if (left.length < 3 || right.length < 3 || Math.abs(area(left)) < CRUMB || Math.abs(area(right)) < CRUMB) return null;
	for (const q of left) if (Math.abs(dx * (q[1] - a[1]) - dy * (q[0] - a[0])) < 1e-9) far = Math.max(far, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy));
	return { left, right, far };
}

/** The pieces after so many cuts; 3.4 means three whole ones, and the knife is at 0.4 of the fourth. A piece is divided when the knife leaves it. */
export function pieces(angles: number[], many = Infinity): Piece[] {
	const rim = [...Array.from({ length: 180 }, (_, i) => (TAU * i) / 180), ...angles.map((a) => ((a % TAU) + TAU) % TAU)].sort((a, b) => a - b).filter((a, i, l) => !i || a - l[i - 1] > 1e-9);
	let all: Pt[][] = [rim.map(on)];
	cuts(angles.length).forEach(([i, j], k) => {
		const x = Math.min(1, many - k);
		if (x <= 0) return;
		all = all.flatMap((p) => {
			const s = split(p, on(angles[i]), on(angles[j]));
			return s && s.far <= x + 1e-9 ? [s.left, s.right] : [p];
		});
	});
	return all.map((shape) => ({ shape, at: middle(shape), area: Math.abs(area(shape)) }));
}

/**
 * Where a number can stand on a piece, and how large: a box of `wide` × `high` (for size 1) that keeps the distance `gap` from every cut (at the rim a sixth of
 * it is enough, there is no line). It stays in the middle if it can have the size `want` there; otherwise it moves to where it can be larger. All lengths in radii of the cake.
 */
export function seat(p: Piece, wide: number, high: number, gap: number, want: number): { at: Pt; size: number } {
	const n = p.shape.length;
	const rim = (a: Pt, b: Pt, l: number) => l < TAU / 179 && Math.hypot(...a) > 1 - 1e-9 && Math.hypot(...b) > 1 - 1e-9;
	const edges = p.shape.flatMap((a, i) => {
		const b = p.shape[(i + 1) % n];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		if (l < 1e-9) return [];
		// the normal that points into the piece (its corners run against the clock), and how much of the box lies in this direction
		const [x, y] = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
		return [[x, y, x * a[0] + y * a[1] + (rim(a, b, l) ? gap / 6 : gap), (Math.abs(x) * wide + Math.abs(y) * high) / 2]];
	});
	const size = (q: Pt) => {
		let s = want;
		for (const [x, y, c, r] of edges) s = Math.min(s, (x * q[0] + y * q[1] - c) / r);
		return s;
	};
	let [at, best] = [p.at, size(p.at)];
	for (let step = 0.12; step > 0.001 && best < want; ) {
		let to = at;
		for (let k = 0; k < 16; k++) {
			const q: Pt = [at[0] + step * Math.cos((TAU * k) / 16), at[1] + step * Math.sin((TAU * k) / 16)];
			const s = size(q);
			if (s > best) [to, best] = [q, s];
		}
		if (to === at) step /= 2;
		at = to;
	}
	return { at, size: Math.max(0, best) };
}

export interface Crossing {
	at: Pt;
	/** the two cuts that meet here, and how far along the later one it is */
	first: number;
	second: number;
	far: number;
	/** the four candles that it belongs to */
	four: [number, number, number, number];
}
/** Every crossing of two cuts inside the cake. (If three cuts meet in one point, that is three crossings in the same place.) */
export function crossings(angles: number[]): Crossing[] {
	const n = angles.length;
	const list = cuts(n);
	const which = new Map(list.map(([i, j], k) => [i * n + j, k]));
	const P = angles.map(on);
	const out: Crossing[] = [];
	for (let a = 0; a < n; a++)
		for (let b = a + 1; b < n; b++)
			for (let c = b + 1; c < n; c++)
				for (let d = c + 1; d < n; d++) {
					// four candles, and the only two of their six cuts that cross: from the first to the third, from the second to the fourth
					const [p, q, r, s] = [P[a], P[c], P[b], P[d]];
					const [ux, uy, vx, vy] = [q[0] - p[0], q[1] - p[1], s[0] - r[0], s[1] - r[1]];
					const w = ux * vy - uy * vx;
					const k = ((r[0] - p[0]) * vy - (r[1] - p[1]) * vx) / w;
					const m = ((r[0] - p[0]) * uy - (r[1] - p[1]) * ux) / w;
					const [x, y] = [which.get(a * n + c)!, which.get(b * n + d)!];
					out.push({ at: [p[0] + k * ux, p[1] + k * uy], first: x, second: y, far: m, four: [a, b, c, d] });
				}
	return out;
}

/** who is left when these stay behind */
export const without = (n: number, gone: readonly number[]): number[] => Array.from({ length: n }, (_, i) => i).filter((i) => !gone.includes(i));

/** how many ways there are to choose k things out of n */
export function choose(n: number, k: number): number {
	let c = 1;
	for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1);
	return c;
}
