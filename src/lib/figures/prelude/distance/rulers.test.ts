import { describe, expect, it } from 'vitest';
import { Q, WHO, along, far, goals, size, spread, way } from './rulers';

describe('three rulers', () => {
	it('come to 7, 5 and 4 between the same two places, and to 5 along a street', () => {
		expect(WHO.map((w) => far(w, 4, 3))).toEqual([7, 5, 4]);
		expect(WHO.map((w) => far(w, -4, 3))).toEqual([7, 5, 4]);
		expect(WHO.map((w) => far(w, 5, 0))).toEqual([5, 5, 5]);
	});
	it('are three moments of one rule', () => {
		for (const w of WHO) for (const [a, b] of [[4, 3], [2, 5], [-3, 0], [0, 0]]) expect(size(a, b, Q[w])).toBeCloseTo(far(w, a, b), 9);
		// in between it neither jumps nor turns back
		let last = size(4, 3, 0);
		for (let q = 0.01; q <= 1; q += 0.01) {
			const s = size(4, 3, q);
			expect(s).toBeGreaterThanOrEqual(last - 1e-9);
			expect(s - last).toBeLessThan(0.08);
			last = s;
		}
	});
	it('are kept by the ways: as many steps as the number says', () => {
		for (const w of ['taxi', 'king'] as const)
			for (let a = -5; a <= 5; a++)
				for (let b = -5; b <= 5; b++) {
					const P = way(w, a, b);
					expect(P.length - 1).toBe(far(w, a, b));
					expect(P[P.length - 1].map((v) => v + 0)).toEqual([a, b].map((v) => v + 0));
					for (let i = 1; i < P.length; i++) expect(far(w, P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])).toBe(1);
				}
	});
	it('count the corners that are five away: 20 for a taxi, 40 for a king, 12 for a bird', () => {
		expect(goals('taxi', 5)).toHaveLength(20);
		expect(goals('king', 5)).toHaveLength(40);
		let birds = 0;
		for (let a = -5; a <= 5; a++) for (let b = -5; b <= 5; b++) if (far('bird', a, b) === 5) birds++;
		expect(birds).toBe(12);
	});
	it('spread out so that a piece begins where the number says', () => {
		for (const w of ['taxi', 'king'] as const)
			for (const e of spread(w, 5)) {
				expect(far(w, ...e.from)).toBe(e.at);
				expect(far(w, ...e.to)).toBe(e.at + 1);
			}
		expect(spread('taxi', 7).length).toBeLessThan(200);
		expect(along(way('taxi', 4, 3), 7)).toEqual([4, 3]);
		expect(along(way('bird', 4, 3), 2.5)).toEqual([2, 1.5]);
	});
	it('keep the three rules of a distance', () => {
		const P = [[0, 0], [1, 2], [-3, 1], [4, -2], [2, 2]];
		for (const w of WHO)
			for (const a of P)
				for (const b of P) {
					const d = (p: number[], q: number[]) => far(w, q[0] - p[0], q[1] - p[1]);
					expect(d(a, b) > 0).toBe(a !== b);
					expect(d(a, b)).toBe(d(b, a));
					for (const c of P) expect(d(a, b)).toBeLessThanOrEqual(d(a, c) + d(c, b) + 1e-12);
				}
	});
});
