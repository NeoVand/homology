// A pond with bumps and dents, and the way round it one step beside its edge (from the sixth film). Whatever the pond looks like, the way is 2π
// steps longer than the edge, because whoever goes round once turns round once.
import { along, even, pull, type Pt } from './way';

const TAU = Math.PI * 2;
export const N = 480;
/** how long a step is, where the pond is about four units wide */
export const STEP = 0.36;
/** nothing of the pond is further from the middle than this */
export const RIM = 2.3;

/** the pond of the film */
export function pond(): Pt[] {
	return even(
		Array.from({ length: N }, (_, i): Pt => {
			const a = (TAU * i) / N;
			const r = 1.62 + 0.3 * Math.sin(2 * a + 0.6) + 0.19 * Math.cos(3 * a - 0.4) + 0.05 * Math.sin(5 * a + 1);
			return [1.08 * r * Math.cos(a), 0.95 * r * Math.sin(a)];
		})
	);
}
/** the round one, to begin with something simple */
export const round = (): Pt[] => Array.from({ length: N }, (_, i): Pt => [1.75 * Math.cos((TAU * i) / N), 1.75 * Math.sin((TAU * i) / N)]);

/** Everybody one step (or so much) away from the edge, straight out from every point of it. */
export function beside(p: Pt[], step = STEP): Pt[] {
	const n = p.length;
	return p.map(([x, y], i) => {
		const [a, b] = [p[(i + n - 1) % n], p[(i + 1) % n]];
		const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
		const l = Math.hypot(dx, dy) || 1;
		return [x + (step * dy) / l, y - (step * dx) / l];
	});
}
/** Is the way really one step away from the edge everywhere, or does it run into a bay that is too narrow for it? */
export function clear(p: Pt[], step = STEP): boolean {
	const n = p.length;
	// a dent has to be rounder than two steps, or the way beside it would get a corner
	for (let i = 0; i < n; i++) {
		const [a, b, c] = [p[(i + n - 3) % n], p[i], p[(i + 3) % n]];
		const [u, v] = [Math.atan2(b[1] - a[1], b[0] - a[0]), Math.atan2(c[1] - b[1], c[0] - b[0])];
		const bend = Math.atan2(Math.sin(v - u), Math.cos(v - u));
		if (-bend * step > 0.5 * 0.5 * (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]))) return false;
	}
	const q = beside(p, step);
	const least = (0.985 * step) ** 2;
	for (let i = 0; i < q.length; i += 3) for (let j = 0; j < p.length; j += 2) if ((q[i][0] - p[j][0]) ** 2 + (q[i][1] - p[j][1]) ** 2 < least) return false;
	return true;
}
/** Pull the edge at its point i by d, as far as there is still room for the way beside it. */
export function dent(p: Pt[], i: number, d: Pt): Pt[] {
	const at = (k: number) => pull(p, i, [k * d[0], k * d[1]], 0.85, RIM);
	if (clear(at(1))) return at(1);
	let [lo, hi] = [0, 1];
	for (let n = 0; n < 6; n++) {
		const mid = (lo + hi) / 2;
		if (clear(at(mid))) lo = mid;
		else hi = mid;
	}
	return lo ? at(lo) : p;
}
/** After a pull: the points are spread evenly again, and the small unevenness that this leaves is smoothed out. */
export function settle(p: Pt[]): Pt[] {
	let q = even(p);
	const n = q.length;
	for (let k = 0; k < 4; k++) q = q.map(([x, y], i) => [0.5 * x + 0.25 * (q[(i + n - 1) % n][0] + q[(i + 1) % n][0]), 0.5 * y + 0.25 * (q[(i + n - 1) % n][1] + q[(i + 1) % n][1])]);
	return q;
}
export const length = (p: Pt[]) => along(p)[p.length];

/** How far one has turned at each point of a closed way since its first piece, in radians and without a jump. */
export function turning(p: Pt[]): number[] {
	const n = p.length;
	const dir = (i: number) => Math.atan2(p[(i + 1) % n][1] - p[i % n][1], p[(i + 1) % n][0] - p[i % n][0]);
	const out = [0];
	for (let i = 1; i <= n; i++) {
		const e = dir(i % n) - dir(i - 1);
		out.push(out[i - 1] + e - TAU * Math.round(e / TAU));
	}
	return out;
}
