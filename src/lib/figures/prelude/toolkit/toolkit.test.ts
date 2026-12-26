import { describe, expect, it } from 'vitest';
import { cutSquares, divisions, fourTriangles, gcd, panTex, rules, shares, show, tests, total, turns } from './toolkit';

const area = (p: [number, number][]) =>
	Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;

/** is q strictly inside the triangle? */
function inside(q: [number, number], t: [number, number][]) {
	const side = (a: number[], b: number[]) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
	const s = [side(t[0], t[1]), side(t[1], t[2]), side(t[2], t[0])];
	return s.every((v) => v > 1e-9) || s.every((v) => v < -1e-9);
}

describe('cutting squares off a rectangle', () => {
	it('fills the rectangle, and ends with the greatest common divisor', () => {
		for (let a = 1; a <= 30; a++)
			for (let b = 1; b <= 30; b++) {
				const sq = cutSquares(a, b);
				expect(sq.reduce((s, q) => s + q.side ** 2, 0)).toBe(a * b);
				expect(sq.at(-1)!.side).toBe(gcd(a, b));
				for (const q of sq) {
					expect(q.x + q.side).toBeLessThanOrEqual(a);
					expect(q.y + q.side).toBeLessThanOrEqual(b);
				}
				const d = divisions(a, b);
				expect(d.reduce((s, x) => s + x[2], 0)).toBe(sq.length);
				for (const [p, q, n, r] of d) expect(p).toBe(n * q + r);
			}
	});
});

describe('Pythagoras by pushing triangles', () => {
	it('keeps every triangle whole and inside the square, and lets no two overlap', () => {
		for (const [a, b] of [[3, 4], [1, 5], [4, 2], [3, 3]])
			for (let t = 0; t <= 1.0001; t += 1 / 24) {
				const T = fourTriangles(a, b, t);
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
		const T = fourTriangles(a, b, 1);
		for (const q of [[1.5, 5.5], [0.1, 6.9], [2.9, 4.1], [5, 2], [3.1, 0.1], [6.9, 3.9]] as [number, number][])
			expect(T.some((tri) => inside(q, tri))).toBe(false);
	});
});

describe('small things', () => {
	it('writes numbers', () => {
		expect(show(-2.5)).toBe('−2.5');
		expect(show(-0.001)).toBe('0');
		expect(show(6.2831853)).toBe('6.28');
	});
	it('writes and shares out the pans', () => {
		expect(panTex({ x: 3, c: 2 })).toBe('3x + 2');
		expect(panTex({ x: 1, c: 0 })).toBe('x');
		expect(panTex({ x: 0, c: 0 })).toBe('0');
		expect(shares({ x: 2, c: 0 }, { x: 0, c: 6 })).toBe(2);
		expect(shares({ x: 1, c: 0 }, { x: 0, c: 3 })).toBe(1);
	});
	it('adds up', () => {
		expect(rules.map((r) => total(r, 5))).toEqual([15, 25, 55, -3]);
	});
});

describe('equations as tests', () => {
	it('agree with the shapes that are drawn', () => {
		for (const [key, test] of Object.entries(tests)) {
			const pts = [...test.path(1).matchAll(/[ML] (-?[\d.]+) (-?[\d.e-]+)/g)].map((m) => [Number(m[1]), -Number(m[2])]);
			expect(pts.length, key).toBeGreaterThan(0);
			for (const [x, y] of pts) expect(test.left(x, y), key).toBeCloseTo(test.right(x, y), 9);
		}
	});
});

describe('the walk round a triangle', () => {
	it('turns by 360° in all, in whole degrees', () => {
		for (let i = 0; i < 300; i++) {
			const p = [0, 1, 2].map(() => [Math.round(200 * Math.sin(i * 7.3 + 91 * Math.random())), Math.round(200 * Math.random())] as [number, number]);
			const area = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]);
			if (Math.abs(area) < 3000) continue;
			const d = turns(p);
			expect(d.reduce((a, b) => a + b, 0)).toBe(360);
			for (const v of d) expect(v).toBeGreaterThan(0);
		}
	});
	it('gives 120° at every corner of an equilateral triangle', () => {
		expect(turns([[0, 0], [2, 0], [1, Math.sqrt(3)]])).toEqual([120, 120, 120]);
	});
});
