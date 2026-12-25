import { describe, expect, it } from 'vitest';
import { angle, inverse, part, size2, texC, texRoot, times, type C } from './complex';

const near = (p: C, q: C) => {
	expect(p[0]).toBeCloseTo(q[0], 9);
	expect(p[1]).toBeCloseTo(q[1], 9);
};

describe('points as numbers', () => {
	it('i · i = −1, and i is a quarter turn', () => {
		expect(times([0, 1], [0, 1])).toEqual([-1, 0]);
		near(times([0, 1], [3, 2]), [-2, 3]);
	});
	it('distances multiply and angles add', () => {
		const [z, w]: C[] = [[1, 1], [2, 1]];
		expect(times(z, w)).toEqual([1, 3]);
		expect(size2(times(z, w))).toBe(size2(z) * size2(w));
		expect(angle(z) + angle(w)).toBeCloseTo(angle(times(z, w)), 9);
	});
	it('every number but 0 has a reciprocal', () => {
		for (const z of [[1, 1], [-0.5, 2], [0, -1]] as C[]) near(times(z, inverse(z)), [1, 0]);
		expect(inverse([1, 1])).toEqual([0.5, -0.5]);
	});
	it('the way from 1 to z', () => {
		near(part([1, 1], 0), [1, 0]);
		near(part([1, 1], 1), [1, 1]);
		near(times(part([1, 2], 0.5), part([1, 2], 0.5)), [1, 2]);
	});
	it('writes them by hand', () => {
		expect([[2, 1], [0, -1], [0, 0], [-1, 0], [0.5, -0.5], [1, 3]].map((c) => texC(c as C))).toEqual(['2+i', '-i', '0', '-1', '0.5-0.5i', '1+3i']);
		expect([2, 4, 2.25, 10, 0.5].map(texRoot)).toEqual(['\\sqrt{2}', '2', '1.5', '\\sqrt{10}', '\\sqrt{0.5}']);
	});
});
