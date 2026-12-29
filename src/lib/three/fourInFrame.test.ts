import { describe, expect, it } from 'vitest';
import { fourTriangles } from './fourInFrame';
import { seg } from './motion';

const area = (p: [number, number][]) => Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;

/** is q strictly inside the triangle? */
function inside(q: [number, number], t: [number, number][]) {
	const side = (a: number[], b: number[]) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
	const s = [side(t[0], t[1]), side(t[1], t[2]), side(t[2], t[0])];
	return s.every((v) => v > 1e-9) || s.every((v) => v < -1e-9);
}

describe('Pythagoras by pushing triangles', () => {
	it('keeps every triangle whole and inside the square, and lets no two overlap', () => {
		for (const [a, b] of [
			[3, 4],
			[1, 5],
			[4, 2],
			[3, 3]
		])
			for (let t = 0; t <= 1.0001; t += 1 / 24) {
				// (when each of them moves: as in figure 0.4.1)
				const T = fourTriangles(a, b, seg(t, 0, 0.42), seg(t, 0.4, 0.68), seg(t, 0.66, 0.9));
				for (const tri of T) {
					expect(area(tri)).toBeCloseTo((a * b) / 2);
					for (const [x, y] of tri) for (const v of [x, y]) expect(v >= -1e-9 && v <= a + b + 1e-9).toBe(true);
				}
				// how many triangles lie over a point, at most (one assertion for all of them: 360,000 are slow)
				let most = 0;
				for (let i = 0; i < 60; i++)
					for (let j = 0; j < 60; j++) {
						const q: [number, number] = [((i + 0.37) * (a + b)) / 60, ((j + 0.61) * (a + b)) / 60];
						most = Math.max(most, T.filter((tri) => inside(q, tri)).length);
					}
				expect(most).toBe(1);
			}
	});
	it('leaves the two small squares free at the end', () => {
		const [a, b] = [3, 4];
		const T = fourTriangles(a, b, 1, 1, 1);
		for (const q of [
			[1.5, 5.5],
			[0.1, 6.9],
			[2.9, 4.1],
			[5, 5],
			[3.1, 6.9],
			[6.9, 3.1]
		] as [number, number][])
			expect(T.some((tri) => inside(q, tri))).toBe(false);
	});
});
