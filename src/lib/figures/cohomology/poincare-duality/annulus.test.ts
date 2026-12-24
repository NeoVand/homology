import { describe, expect, it } from 'vitest';
import { R0, R1, RC, crossCore, crossRung, testLoop, testPath, type End } from './annulus';

const sum = (xs: { sign: number }[]) => xs.reduce((s, x) => s + x.sign, 0);

describe('Lefschetz duality on the annulus', () => {
	it('the fence of the core circle counts a path by its two rims alone', () => {
		for (const [ra, rb] of [[0, 1], [1, 0], [0, 0], [1, 1]] as const)
			for (const turn of [-7, -2, 0.4, 3, 7]) {
				const [a, b]: End[] = [{ theta: 0.3, rim: ra }, { theta: 0.3 + turn, rim: rb }];
				const path = testPath(a, b);
				expect(path[0][0]).toBeCloseTo(ra ? R1 : R0, 9);
				expect(path[path.length - 1][0]).toBeCloseTo(rb ? R1 : R0, 9);
				expect(path.every(([r]) => r > R0 - 1e-9 && r < R1 + 1e-9)).toBe(true);
				const c = crossCore(path);
				expect(sum(c)).toBe(rb - ra);
				expect(c.length).toBe(ra === rb ? 2 : 1);
			}
	});
	it('the fence of the rung counts how often a loop goes round, wherever the rung stands', () => {
		for (const times of [-1, 0, 1, 2])
			for (let phi = -3.1; phi < 9; phi += 0.37) {
				const loop = testLoop(times, 0.62);
				expect(sum(crossRung(loop, phi)) || 0).toBe(times);
				expect(loop.every(([r]) => r > R0 && r < R1)).toBe(true);
				// the loop closes up
				expect(loop[loop.length - 1][0]).toBeCloseTo(loop[0][0], 9);
			}
		expect(crossRung(testLoop(0, 0.62), 0.62).length).toBe(2);
		expect(crossRung(testLoop(0, 0.62), 2).length).toBe(0);
	});
	it('signs follow det[test curve, C] and det[test curve, R]', () => {
		// at angle 0: C runs up, R runs left (inwards); a path running out runs right, an anticlockwise loop runs up
		const det = (a: number[], b: number[]) => a[0] * b[1] - a[1] * b[0];
		expect(det([1, 0], [0, 1])).toBe(1);
		expect(crossCore([[RC - 1, 0], [RC + 1, 0]])[0].sign).toBe(1);
		expect(det([0, 1], [-1, 0])).toBe(1);
		expect(crossRung([[RC, -0.1], [RC, 0.1]], 0)[0].sign).toBe(1);
	});
});
