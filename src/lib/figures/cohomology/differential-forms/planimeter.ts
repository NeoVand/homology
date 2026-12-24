// The polar planimeter as a computation. A bar of length A turns about a pivot
// O; at its elbow E a tracer arm of length L is hinged, and the pointer P at the
// far end of the tracer arm follows the outline of a region. A small wheel sits
// on the tracer arm, c from the elbow, with its axle along the arm: it rolls by
// the sideways part of its own motion and skids along the rest.
//
// Once round a region that leaves the pivot outside, the total roll is the
// enclosed area divided by L, wherever the pivot and the wheel are: with u the
// unit vector along the arm and n its left normal,
//   L · (n·dW) = (area swept by the arm) + (c − L/2) L dψ,
// and the arm's direction ψ returns to where it started.
import { cross, type Vec2 } from './calc';

export interface Linkage {
	/** pivot */
	O: Vec2;
	/** length of the bar from the pivot to the elbow */
	A: number;
	/** length of the tracer arm */
	L: number;
	/** distance of the wheel from the elbow, along the tracer arm */
	c: number;
	/** which of the two possible elbows: +1 on the left of the line from pivot to pointer, −1 on the right */
	side: 1 | -1;
}

/** The elbow when the pointer is at P, or null if the arms cannot reach. */
export function elbow(P: Vec2, k: Linkage): Vec2 | null {
	const dx = P[0] - k.O[0];
	const dy = P[1] - k.O[1];
	const d = Math.hypot(dx, dy);
	if (d < 1e-9 || d > k.A + k.L || d < Math.abs(k.A - k.L)) return null;
	const a = (k.A * k.A - k.L * k.L + d * d) / (2 * d);
	const h = k.side * Math.sqrt(Math.max(0, k.A * k.A - a * a));
	return [k.O[0] + (a * dx - h * dy) / d, k.O[1] + (a * dy + h * dx) / d];
}

/** The unit vector along the tracer arm, from the elbow to the pointer. */
const along = (E: Vec2, P: Vec2): Vec2 => {
	const l = Math.hypot(P[0] - E[0], P[1] - E[1]);
	return [(P[0] - E[0]) / l, (P[1] - E[1]) / l];
};

export interface Trace {
	/** total roll of the wheel after each point of the path (starts at 0) */
	roll: number[];
	/** how squarely the wheel rolls on each step: roll per unit travelled by the pointer */
	rate: number[];
}

/** Follow a path with the pointer and record the wheel. Null if the arms cannot reach some point of it. */
export function trace(path: Vec2[], k: Linkage): Trace | null {
	const roll = [0];
	const rate: number[] = [];
	let prev: { W: Vec2; u: Vec2 } | null = null;
	for (let i = 0; i < path.length; i++) {
		const E = elbow(path[i], k);
		if (!E) return null;
		const u = along(E, path[i]);
		const W: Vec2 = [E[0] + k.c * u[0], E[1] + k.c * u[1]];
		if (prev) {
			// the arm's direction half-way through the step makes the sum second-order accurate
			const m: Vec2 = [(u[0] + prev.u[0]) / 2, (u[1] + prev.u[1]) / 2];
			const dW: Vec2 = [W[0] - prev.W[0], W[1] - prev.W[1]];
			const ds = cross(m, dW) / Math.hypot(m[0], m[1]);
			const step = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
			roll.push(roll[i - 1] + ds);
			rate.push(step > 1e-12 ? ds / step : 0);
		}
		prev = { W, u };
	}
	return { roll, rate };
}

/** A closed polygon resampled at `n` equal steps (n + 1 points, the last equal to the first). */
export function closedPath(poly: Vec2[], n: number): Vec2[] {
	const m = poly.length;
	const cum = [0];
	for (let i = 0; i < m; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % m];
		cum.push(cum[i] + Math.hypot(b[0] - a[0], b[1] - a[1]));
	}
	const out: Vec2[] = [];
	let j = 0;
	for (let i = 0; i <= n; i++) {
		const s = (cum[m] * i) / n;
		while (j < m - 1 && cum[j + 1] < s) j++;
		const a = poly[j];
		const b = poly[(j + 1) % m];
		const t = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
		out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
	}
	return out;
}
