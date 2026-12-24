import { describe, expect, it } from 'vitest';
import { loopChain } from '../homology-groups/chains';
import { counterclockwise } from '../homology-groups/flat';
import { grids, sidesOf, total } from './seams';

describe('the seam story', () => {
	const G = grids();
	const zero = (c: number[]) => c.every((x) => x === 0);
	it('there are 54 sides: 42 inside, 6 on the left and right, 6 on the bottom and top', () => {
		for (const { L } of Object.values(G)) {
			const s = sidesOf(L);
			const n = (w: string) => s.filter((x) => x.where === w).length;
			expect([s.length, n('inside'), n('left-right'), n('bottom-top')]).toEqual([54, 42, 6, 6]);
		}
	});
	it('inside and left–right the arrows cancel on both surfaces', () => {
		for (const { L } of Object.values(G)) {
			const s = sidesOf(L);
			expect(zero(total(L, s, 'inside'))).toBe(true);
			expect(zero(total(L, s, 'left-right'))).toBe(true);
		}
	});
	it('bottom and top cancel on the torus and add up to 2a on the Klein bottle', () => {
		expect(zero(total(G.torus.L, sidesOf(G.torus.L), 'bottom-top'))).toBe(true);
		const a = loopChain(G.klein.K, [0, 1, 2]);
		expect(total(G.klein.L, sidesOf(G.klein.L), 'bottom-top')).toEqual(a.map((x) => 2 * x));
	});
	it('the sum of all sides is the boundary of the sum of the counterclockwise triangles', () => {
		for (const { L, K } of Object.values(G)) expect(total(L, sidesOf(L))).toEqual(K.boundary(2, counterclockwise(L)));
	});
});
