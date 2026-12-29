// 720 lights, one for every degree of curvature of a ball (from the fourth film). Each belongs to one direction, and sits
// where the surface looks that way: so they gather exactly where it bends more.
import { icosphere, angleDefects } from './mesh';

export type P3 = [number, number, number];

/** n directions, spread as evenly as possible, by the golden angle */
export function directions(n: number): P3[] {
	const g = Math.PI * (3 - Math.sqrt(5));
	return Array.from({ length: n }, (_, i) => {
		const y = 1 - (2 * i + 1) / n;
		const r = Math.sqrt(1 - y * y);
		return [r * Math.cos(g * i), y, r * Math.sin(g * i)];
	});
}

/** The half axes of the squeezed ball: s = 0 is the ball, 1 a cigar, −1 a pebble. The volume stays. */
export function axes(s: number): P3 {
	const k = Math.abs(s);
	const [x, y] = s > 0 ? [1 + 0.82 * k, 1 - 0.26 * k] : [1 + 0.36 * k, 1 - 0.5 * k];
	return [x, y, 1 / (x * y)];
}

/** Where the squeezed ball with the half axes A looks in the direction d. */
export function looks([a, b, c]: P3, [x, y, z]: P3): P3 {
	const l = Math.hypot(a * x, b * y, c * z);
	return [(a * a * x) / l, (b * b * y) / l, (c * c * z) / l];
}

/** The curvature of the squeezed ball at that place. */
export const bends = ([a, b, c]: P3, [x, y, z]: P3) => ((a * x) ** 2 + (b * y) ** 2 + (c * z) ** 2) ** 2 / (a * b * c) ** 2;

/** What is missing at the corners of a net with 20 · 4^level triangles, in degrees: how many corners, the most, all together. */
export function missing(level: number) {
	const d = Array.from(angleDefects(icosphere(level)), (x) => (x * 180) / Math.PI);
	return { corners: d.length, most: Math.max(...d), least: Math.min(...d), all: d.reduce((a, b) => a + b, 0), each: d };
}
