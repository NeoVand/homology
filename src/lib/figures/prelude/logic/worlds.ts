// Three worlds in which all of Euclid's words make sense (Figure 0.8.1): a flat sheet, a saddle that goes on for ever, a ball. In each of them
// there is a line ℓ, a point P beside it, and a second line through P, turned by an angle. Does it meet ℓ?
import { endlessSaddle, straightest, type Height } from '$lib/three/sheet';

export type World = 'flat' | 'saddle' | 'ball';
export type Pt = [number, number];
type V = [number, number, number];

/** seen from above, ℓ goes through (0, LINE) from left to right, and P is (0, −LINE) */
export const LINE = 0.72;
export const height: Record<'flat' | 'saddle', Height> = { flat: () => 0, saddle: endlessSaddle };
/** On the saddle every line through P that is turned by at most this many degrees never meets ℓ. (A test looks as far as 400 widths of the sheet.) */
export const FREE = 26;

const radians = (deg: number) => (deg * Math.PI) / 180;
/** From P in the direction `deg`, seen from above: above 0 it is turned towards ℓ on the right-hand side. */
export const way = (w: 'flat' | 'saddle', deg: number, length: number): Pt[] => straightest(height[w], [0, -LINE], radians(deg), length);
export const line = (w: 'flat' | 'saddle', length: number): Pt[] => straightest(height[w], [0, LINE], 0, length);

/** how far the line through (x, z) is from ℓ, on ℓ's own scale: above 0 on the far side. ℓ is given for x ≥ 0 and is the same to the left. */
function beyond(l: Pt[], [x, z]: Pt): number {
	const a = Math.abs(x);
	let [lo, hi] = [0, l.length - 1];
	if (a > l[hi][0]) return -Infinity;
	while (hi - lo > 1) {
		const m = (lo + hi) >> 1;
		if (l[m][0] <= a) lo = m;
		else hi = m;
	}
	return z - (l[lo][1] + ((l[hi][1] - l[lo][1]) * (a - l[lo][0])) / (l[hi][0] - l[lo][0]));
}

/** The place where a line meets ℓ, or null. Both are followed as far as they are given. */
export function crossing(l: Pt[], p: Pt[]): Pt | null {
	for (let i = 1; i < p.length; i++) {
		const [d0, d1] = [beyond(l, p[i - 1]), beyond(l, p[i])];
		if (d1 === -Infinity) return null;
		if (d0 <= 0 && d1 > 0) {
			const k = d0 / (d0 - d1);
			return [p[i - 1][0] + k * (p[i][0] - p[i - 1][0]), p[i - 1][1] + k * (p[i][1] - p[i - 1][1])];
		}
	}
	return null;
}

/** Does the line through P with this turn ever meet ℓ, however far one goes? */
export const meets = (w: World, deg: number): boolean => w === 'ball' || Math.abs(deg) > (w === 'flat' ? 0 : FREE);

/** the ball: ℓ is the equator (around y), P lies this far north of it */
export const NORTH = radians(38);
export const onBall: V = [0, Math.sin(NORTH), Math.cos(NORTH)];
/** the axis of the great circle through P, turned by `deg` against the direction east */
export function axis(deg: number): V {
	const [c, s] = [Math.cos(radians(deg)), Math.sin(radians(deg))];
	// east is x, north is (0, cos, −sin); positive angles turn towards the equator on the right, as on the sheets
	const along: V = [c, -s * Math.cos(NORTH), s * Math.sin(NORTH)];
	const [p, a] = [onBall, along];
	return [p[1] * a[2] - p[2] * a[1], p[2] * a[0] - p[0] * a[2], p[0] * a[1] - p[1] * a[0]];
}
/** where it crosses the equator: here and on the opposite side (at 0° its steepest point is P, and it crosses a quarter of the way round) */
export function crossings(deg: number): [V, V] {
	const n = axis(deg);
	const l = Math.hypot(n[0], n[2]);
	const q: V = [-n[2] / l, 0, n[0] / l];
	const other: V = [-q[0], 0, -q[2]];
	return q[2] >= 0 ? [q, other] : [other, q];
}
