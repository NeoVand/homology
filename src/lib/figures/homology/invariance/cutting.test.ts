import { describe, expect, it } from 'vitest';
import { isClosedSurface, isOrientable } from '$lib/math/complex';
import { answer, complexOf, cutting, opening, TORUS } from './cutting';

describe('one torus, cut in many ways', () => {
	it('the two cuttings of the film', () => {
		const [a, b] = opening().map(answer);
		expect([a.H, b.H]).toEqual([TORUS, TORUS]);
		expect([a.V, a.E, a.F]).toEqual([28, 84, 56]);
		expect([b.V, b.E, b.F]).toEqual([112, 336, 224]);
	});
	it('every one of them is a torus, and has the homology of the torus', () => {
		for (const [n, m] of [[3, 3], [4, 3], [5, 7], [7, 4], [9, 5], [14, 8]]) {
			const c = cutting(n, m, 0.4, n);
			const K = complexOf(c);
			expect(isClosedSurface(K) && isOrientable(K)).toBe(true);
			const { V, E, F, H } = answer(c);
			expect(V - E + F).toBe(0);
			expect(E).toBe(c.edges.length);
			expect(H.map((g) => [g.rank, g.torsion.length])).toEqual([[1, 0], [2, 0], [1, 0]]);
		}
	});
	it('no triangle is folded over, however crooked they are', () => {
		for (let seed = 0; seed < 40; seed++)
			for (const [a, b, c] of cutting(9, 6, 0.45, seed).where) expect((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])).toBeGreaterThan(0);
	});
});
