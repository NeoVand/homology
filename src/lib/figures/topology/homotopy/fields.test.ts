import { describe, expect, it } from 'vitest';
import { apart, around, fields, letters, path } from './fields';
import { liftAngle, type Pt } from './geom';

describe('every field has a number', () => {
	const P = path();
	it('the same as the one somebody counts who follows the walker with a lamp', () => {
		for (let x = 160; x < 1100; x += 41)
			for (let y = 80; y < 660; y += 37) {
				if (apart([P], x, y) < 4) continue;
				// (on a screen y points down, so the lamp turns the other way)
				expect(around([P], x, y)).toBe(0 - Math.round(liftAngle(P, [x, y], true).total));
			}
	});
	it('the fields of the film: 0 outside, then 1, 2, 3, another 1, and minus one', () => {
		const at = (x: number, y: number) => around([P], x, y);
		expect([at(1050, 180), at(232, 322), at(592, 262), at(478, 348), at(872, 398), at(776, 590)]).toEqual([0, 1, 2, 3, 1, -1]);
		const F = fields([P], [120, 50, 1040, 700], 12);
		for (const n of [0, 1, 2, 3, -1]) expect(F.some((f) => f.n === n), String(n)).toBe(true);
	});
	it('changes by one whenever the path is crossed', () => {
		for (let y = 90; y < 650; y += 23) {
			let last = 0;
			for (let x = 100; x < 1100; x += 0.5) {
				const n = around([P], x, y);
				expect(Math.abs(n - last)).toBeLessThanOrEqual(1);
				last = n;
			}
		}
	});
	it('fills a letter where it should be black, and leaves its counters white', () => {
		const ink = (l: string, x: number, y: number) => around(letters[l], x, y) !== 0;
		expect(ink('B', 150, 300)).toBe(true);
		const box = (c: Pt[][]) => c.flat().reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [9e9, 9e9, -9e9, -9e9]);
		for (const l of Object.keys(letters)) {
			const b = box(letters[l]);
			expect(ink(l, b[0] - 5, b[1] - 5)).toBe(false);
			// every inner outline has white inside
			let white = 0;
			for (const c of letters[l].slice(1)) {
				const q = box([c]);
				if (!ink(l, (q[0] + q[2]) / 2, (q[1] + q[3]) / 2)) white++;
			}
			expect(white, l).toBeGreaterThan(0);
		}
	});
});
