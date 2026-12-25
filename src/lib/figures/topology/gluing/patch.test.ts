import { describe, expect, it } from 'vitest';
import { area, home, pieces, type P } from './patch';

const R = 0.2;
const disk = area(Array.from({ length: 120 }, (_, i): P => [R * Math.cos((Math.PI * (2 * i + 1)) / 120), R * Math.sin((Math.PI * (2 * i + 1)) / 120)]));

describe('a disk about a glued point', () => {
	it('is one piece inside, two halves on an edge, four quarters at a corner', () => {
		for (const g of ['torus', 'klein'] as const) {
			expect(pieces(g, [0.5, 0.5], R)).toHaveLength(1);
			for (const p of [[1, 0.4], [0, 0.4], [0.3, 1], [0.3, 0]] as P[]) {
				const two = pieces(g, p, R);
				expect(two).toHaveLength(2);
				two.forEach((q) => expect(area(q.flat)).toBeCloseTo(disk / 2, 6));
			}
			const four = pieces(g, [1, 1], R);
			expect(four).toHaveLength(4);
			four.forEach((q) => expect(area(q.flat)).toBeCloseTo(disk / 4, 6));
		}
	});
	it('no part of the disk is lost, and every piece lies in the square', () => {
		for (const g of ['torus', 'klein'] as const)
			for (const p of [[0.9, 0.95], [0.05, 0.5], [0.1, 0.02]] as P[]) {
				const all = pieces(g, p, R);
				expect(all.reduce((s, q) => s + area(q.flat), 0)).toBeCloseTo(disk, 9);
				all.flatMap((q) => q.flat).forEach(([x, y]) => {
					expect(Math.min(x, y)).toBeGreaterThanOrEqual(-1e-9);
					expect(Math.max(x, y)).toBeLessThanOrEqual(1 + 1e-9);
				});
			}
	});
	it('the copies meet along the glued edges', () => {
		// (x,0) ~ (x,1) on the torus, (x,0) ~ (1−x,1) on the Klein bottle, (0,y) ~ (1,y) on both
		expect(home('torus', 0, 1, [0.3, 1])).toEqual([0.3, 0]);
		expect(home('klein', 0, 1, [0.3, 1])).toEqual([0.7, 0]);
		expect(home('klein', 1, 0, [1, 0.4])).toEqual([0, 0.4]);
	});
});
