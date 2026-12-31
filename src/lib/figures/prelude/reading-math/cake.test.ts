import { describe, expect, it } from 'vitest';
import { candles, choose, crossings, cuts, pieces, seat, without } from './cake';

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
	it('finds a place for every number that no cut touches, up to seven candles on every piece', () => {
		const [wide, high, gap] = [1.26, 0.74, 0.0168];
		for (const [n, even, small] of [[4, 0, 0], [5, 0, 0], [6, 0, 0], [6, 1, 0], [7, 0, 0], [7, 1, 0], [8, 0, 45]]) {
			let without = 0;
			for (const p of pieces(candles(n, even))) {
				const s = seat(p, wide, high, gap, 0.114);
				expect(s.size).toBeLessThanOrEqual(0.114);
				if (s.size < 0.047) without++;
				else
					for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
						const q = [s.at[0] + (x * wide * s.size) / 2, s.at[1] + (y * high * s.size) / 2];
						p.shape.forEach((a, i) => {
							const b = p.shape[(i + 1) % p.shape.length];
							const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
							if (l > 1e-9) expect(((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / l).toBeGreaterThan(l < 0.0351 ? 0 : gap - 1e-9);
						});
					}
			}
			expect(without).toBeLessThanOrEqual(small);
		}
	});
	it('has 5 + 4 + 3 + 2 + 1 pairs of six candles, and one group of four for every pair that stays behind', () => {
		const pairs = cuts(6);
		expect([0, 1, 2, 3, 4].map((i) => pairs.filter(([a]) => a === i).length)).toEqual([5, 4, 3, 2, 1]);
		const groups = pairs.map((p) => without(6, p).join());
		expect(new Set(groups).size).toBe(15);
		expect([...groups].sort()).toEqual(crossings(candles(6)).map((c) => c.four.join()).sort());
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
