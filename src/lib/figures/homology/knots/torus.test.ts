import { describe, expect, it } from 'vitest';
import { halfway, onThread, threadKnot, torusThreads } from './torus';

describe('threads on a torus', () => {
	it('takes as many as the greatest common divisor, and each of them closes up', () => {
		for (let p = 1; p <= 9; p++)
			for (let q = 1; q <= 9; q++) {
				const t = torusThreads(p, q);
				expect(t.count * t.long).toBe(p);
				expect(t.count * t.tube).toBe(q);
				expect(t.starts).toHaveLength(t.count);
				for (let k = 0; k < t.count; k++) {
					const [a, b] = [onThread(t, k, 0), onThread(t, k, 1)];
					expect(b[0] - a[0]).toBeCloseTo(t.long, 9);
					expect(b[1] - a[1]).toBeCloseTo(t.tube, 9);
				}
			}
	});

	it('no two of them meet, and they lie at equal distances', () => {
		for (const [p, q] of [[6, 4], [3, 3], [7, 7], [2, 6], [4, 2]]) {
			const t = torusThreads(p, q);
			// long·v − tube·u does not change along a thread, and up to whole numbers it tells the threads apart
			const mark = (k: number, x: number) => {
				const [u, v] = onThread(t, k, x);
				return t.long * v - t.tube * u;
			};
			for (let k = 0; k < t.count; k++) for (const x of [0, 0.3, 0.8]) expect(mark(k, x)).toBeCloseTo(k / t.count, 9);
		}
	});

	it('knows the knots that the tables of the book name', () => {
		expect(threadKnot(1, 5)).toBe('');
		expect(threadKnot(3, 2)).toBe('3_1');
		expect(threadKnot(2, 7)).toBe('7_1');
		expect(threadKnot(5, 7)).toBeNull();
		expect(halfway(7, 7, 1.75, 0.78)).toBeGreaterThan(0.2);
	});
});
