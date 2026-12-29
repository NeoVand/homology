import { describe, expect, it } from 'vitest';
import { faces, pairs, pieces, points, rings } from './ring';

describe('the ring that nobody has drawn', () => {
	it('opens and closes where the film says', () => {
		expect(points).toHaveLength(20);
		expect(pairs).toHaveLength(190);
		expect(faces).toHaveLength(1140);
		const long = rings.filter((r) => r.to - r.from > 0.4);
		expect(rings).toHaveLength(2);
		expect(long).toHaveLength(1);
		expect(long[0].from).toBeCloseTo(1.82, 2);
		expect(long[0].to).toBeCloseTo(3.288, 2);
	});
	it('every ring is a closed way over pairs that are neighbours already', () => {
		for (const { from, way } of rings) {
			const at: Record<number, number> = {};
			for (const [a, b] of way) {
				at[a] = (at[a] ?? 0) + 1;
				at[b] = (at[b] ?? 0) + 1;
				expect(Math.hypot(points[a][0] - points[b][0], points[a][1] - points[b][1])).toBeLessThanOrEqual(from + 1e-9);
			}
			expect(Object.values(at).every((k) => k === 2)).toBe(true);
		}
	});
	it('counts the pieces', () => {
		expect(pieces(0)).toBe(20);
		expect(pieces(1.6)).toBe(1);
	});
});
