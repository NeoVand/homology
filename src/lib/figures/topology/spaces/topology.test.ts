import { describe, expect, it } from 'vitest';
import { isTopology, topologies } from './topologies';

// Claims made in §2.1, checked by brute force.

describe('topologies on small sets', () => {
	it('there are 1, 4 and 29 topologies on sets of 1, 2 and 3 points', () => {
		expect(topologies(1).length).toBe(1);
		expect(topologies(2).length).toBe(4);
		expect(topologies(3).length).toBe(29);
	});
	it('with 2, 3, 4, 5, 6 and 8 open sets: 1, 6, 9, 6, 6 and 1 of the 29 (the groups in the tray of Figure 2.1.4)', () => {
		const sizes = topologies(3).map((T) => T.length);
		expect([2, 3, 4, 5, 6, 8].map((n) => sizes.filter((s) => s === n).length)).toEqual([1, 6, 9, 6, 6, 1]);
	});
	it('{∅, {a}, {b}, X} is not a topology on {a, b, c}', () => {
		expect(isTopology([0, 1, 2, 7], 3)).toBe(false);
		expect(isTopology([0, 1, 2, 3, 7], 3)).toBe(true);
	});
});

describe('taxicab and straight-line distance', () => {
	it('d₂ ≤ d₁ ≤ √2·d₂, so every ball of one kind contains a ball of the other', () => {
		let worst = 0;
		for (let i = 0; i < 2000; i++) {
			const x = Math.cos(i) * (i % 7);
			const y = Math.sin(1.7 * i) * (i % 5);
			const d1 = Math.abs(x) + Math.abs(y);
			const d2 = Math.hypot(x, y);
			expect(d2).toBeLessThanOrEqual(d1 + 1e-12);
			expect(d1).toBeLessThanOrEqual(Math.SQRT2 * d2 + 1e-12);
			if (d2 > 0) worst = Math.max(worst, d1 / d2);
		}
		expect(worst).toBeGreaterThan(1.4);
	});
});
