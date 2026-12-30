import { describe, expect, it } from 'vitest';
import { bounds, certain, corners, trap } from './trap';

describe('the trap for π', () => {
	it('begins with 3 and gets 3.14 from 96 corners, as Archimedes did', () => {
		expect(bounds(6, 4)).toEqual(['3.0000', '3.4642']);
		expect(bounds(96, 4)).toEqual(['3.1410', '3.1428']);
		expect(certain(corners(4))).toBe('3.14');
		// his own two fractions lie a little further out
		expect(3 + 10 / 71).toBeLessThan(+bounds(96, 6)[0]);
		expect(3 + 1 / 7).toBeGreaterThan(+bounds(96, 6)[1]);
	});
	it('gives al-Kashi his sixteen decimals', () => {
		expect(corners(27)).toBe(805306368);
		expect(certain(corners(27)).startsWith('3.1415926535897932')).toBe(true);
		expect(certain(corners(26)).length).toBeLessThan(certain(corners(27)).length + 1);
	});
	it('agrees with sine and tangent, and closes with every step', () => {
		let gap = Infinity;
		for (let k = 0; k <= 27; k++) {
			const n = corners(k);
			const { inside, outside } = trap(n);
			const [a, b] = [Number(inside) / 1e40, Number(outside) / 1e40];
			expect(a).toBeCloseTo(n * Math.sin(Math.PI / n), 12);
			expect(b).toBeCloseTo(n * Math.tan(Math.PI / n), 12);
			const g = Number(outside - inside) / 1e40;
			expect(g).toBeGreaterThan(0);
			expect(gap / g).toBeGreaterThan(3.9);
			gap = g;
		}
	});
});
