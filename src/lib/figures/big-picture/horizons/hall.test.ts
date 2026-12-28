import { describe, expect, it } from 'vitest';
import { corners, honeycomb, middles, radius, ROUND, Skipper, staircase, type P2 } from './hall';

/** twice the signed area of a triangle: negative if the way p → q → r turns clockwise */
const turn = (p: P2, q: P2, r: P2) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);

describe('electrons in a sheet, with the magnetic field pointing down through it', () => {
	it('the force turns them clockwise, seen from above', () => {
		// F = −e v × B, with B = (0, 0, −1): for v = (1, 0, 0) that is −e (0, 1, 0), to the right of the way
		const [v, B] = [[1, 0, 0], [0, 0, -1]];
		const cross = [v[1] * B[2] - v[2] * B[1], v[2] * B[0] - v[0] * B[2], v[0] * B[1] - v[1] * B[0]];
		expect(-cross[1]).toBeLessThan(0);
	});
	for (const x of [0.35, 1.5, 3.35])
		it(`at the rim they turn clockwise in arcs as wide as the circles inside, and get round the sheet anticlockwise (x = ${x})`, () => {
			const r = radius(x);
			const e = new Skipper(0.3);
			const step = 0.004;
			const at: P2[] = [];
			while (e.hit < ROUND + 0.3) {
				at.push(e.trail(0.3, 10, r)[0]);
				e.go(step, r);
			}
			let [right, wound] = [0, 0];
			for (let i = 1; i < at.length - 1; i++) {
				const [p, q, s] = [at[i - 1], at[i], at[i + 1]];
				if (turn(p, q, s) < 0) right++;
				wound += Math.atan2(p[0] * q[1] - p[1] * q[0], p[0] * q[0] + p[1] * q[1]);
				// everywhere the same speed, nowhere a jump, and never outside the sheet
				expect(Math.hypot(q[0] - p[0], q[1] - p[1])).toBeLessThan(1.001 * step);
				expect(corners.findIndex((c, j) => turn(c, corners[(j + 1) % 6], q) < -1e-9)).toBe(-1);
			}
			// but for the bounces, clockwise all the time
			expect(right / at.length).toBeGreaterThan(0.95);
			expect(wound).toBeGreaterThan(0.96 * 2 * Math.PI);
			// three points of an arc lie on a circle of radius r
			const [a, b, c] = new Skipper(0.3, 0.12).trail(0.1, 2, r);
			const [A, B, C] = [Math.hypot(b[0] - c[0], b[1] - c[1]), Math.hypot(a[0] - c[0], a[1] - c[1]), Math.hypot(a[0] - b[0], a[1] - b[1])];
			expect((A * B * C) / (2 * Math.abs(turn(a, b, c)))).toBeCloseTo(r, 6);
		});
	it('the circles inside touch neither each other nor the rim', () => {
		const r = radius(3.35);
		const all = middles();
		expect(all.length).toBeGreaterThan(30);
		for (const { at } of all) {
			for (const o of all) if (o.at !== at) expect(Math.hypot(at[0] - o.at[0], at[1] - o.at[1])).toBeGreaterThan(2 * r);
			corners.forEach((c, j) => {
				const d = corners[(j + 1) % 6];
				expect(turn(c, d, at) / Math.hypot(d[0] - c[0], d[1] - c[1])).toBeGreaterThan(1.75 * r);
			});
		}
	});
	it('a honeycomb: no atom has more than three bonds', () => {
		const count = new Map<string, number>();
		for (const b of honeycomb()) for (const p of b) count.set(p.map((v) => v.toFixed(3)).join(), (count.get(p.map((v) => v.toFixed(3)).join()) ?? 0) + 1);
		expect(Math.max(...count.values())).toBe(3);
	});
	it('the staircase stands on whole numbers, and crosses the straight line of the old theory in the middle of every step', () => {
		for (const k of [1, 2, 3]) {
			expect(staircase(k)).toBeCloseTo(k, 5);
			expect(staircase(k - 0.5)).toBeCloseTo(k - 0.5, 5);
		}
	});
});
