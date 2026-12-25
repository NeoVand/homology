import { describe, expect, it } from 'vitest';
import { bag } from './bag';

const many = Array.from({ length: 21 }, (_, i) => i / 20);

describe('the bag', () => {
	it('three edges become the basepoint, the fourth the rim', () => {
		for (const v of many) {
			for (const p of [bag(0, v, 1), bag(1, v, 1), bag(v, 1, 1)]) {
				expect(p[0]).toBeCloseTo(0, 9);
				expect(p[1]).toBeCloseTo(1, 9);
			}
			expect(Math.hypot(...bag(v, 0, 1))).toBeCloseTo(1, 9);
		}
	});
	it('starts as the square', () => {
		bag(0, 0, 0).forEach((v) => expect(v).toBeCloseTo(-1, 5));
		bag(1, 1, 0).forEach((v) => expect(v).toBeCloseTo(1, 5));
	});
	it('never folds over on the way', () => {
		const d = 1e-4;
		for (const m of many.slice(0, -1))
			for (const s of many.slice(1, -1))
				for (const t of many.slice(1, -1)) {
					const [p, q, r] = [bag(s, t, m), bag(s + d, t, m), bag(s, t + d, m)];
					expect((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])).toBeGreaterThan(0);
				}
	});
});
