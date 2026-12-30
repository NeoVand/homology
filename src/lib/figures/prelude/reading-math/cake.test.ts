import { describe, expect, it } from 'vitest';
import { candles, choose, crossings, cuts, pieces } from './cake';

describe('the cake with n candles', () => {
	it('is not a doubling: 1, 2, 4, 8, 16, 31, 57, 99', () => {
		expect([1, 2, 3, 4, 5, 6, 7, 8].map((n) => pieces(candles(n)).length)).toEqual([1, 2, 4, 8, 16, 31, 57, 99]);
	});
	it('keeps the promise of the theorem, 1 + (n choose 2) + (n choose 4)', () => {
		for (let n = 1; n <= 8; n++) {
			expect(cuts(n)).toHaveLength(choose(n, 2));
			expect(crossings(candles(n))).toHaveLength(choose(n, 4));
			expect(pieces(candles(n))).toHaveLength(1 + choose(n, 2) + choose(n, 4));
		}
		expect(1 + choose(100, 2) + choose(100, 4)).toBe(3926176);
	});
	it('has 30 pieces, not 31, when six candles stand at equal distances, and 88, not 99, with eight', () => {
		expect([5, 6, 7, 8].map((n) => pieces(candles(n, 1)).length)).toEqual([16, 30, 57, 88]);
	});
	it('gets one piece more for every crossing that the knife passes, and one when it arrives', () => {
		const a = candles(6);
		const list = cuts(6);
		const X = crossings(a);
		list.forEach((_, k) => {
			for (const x of [0.12, 0.31, 0.47, 0.5, 0.66, 0.83, 0.97, 1]) {
				const passed = X.filter((c) => c.second < k || (c.second === k && c.far <= x)).length;
				expect(pieces(a, k + x)).toHaveLength(1 + k + (x === 1 ? 1 : 0) + passed);
			}
		});
	});
	it('shares the whole cake out', () => {
		for (const n of [3, 6, 8]) expect(pieces(candles(n)).reduce((s, p) => s + p.area, 0)).toBeCloseTo(Math.PI, 2);
	});
	it('finds every crossing on both of its cuts, and the later cut last', () => {
		for (const c of crossings(candles(7))) {
			expect(c.second).toBeGreaterThan(c.first);
			expect(c.far).toBeGreaterThan(0);
			expect(c.far).toBeLessThan(1);
		}
	});
});
