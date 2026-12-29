import { describe, expect, it } from 'vitest';
import { brick, cutSquares, divide, divisions, express, fourTriangles, gcd, isPrime, panTex, primesOf, rounds, rules, shadow, standing, shares, show, tests, total, turns } from './toolkit';

const area = (p: [number, number][]) =>
	Math.abs(p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0)) / 2;

/** is q strictly inside the triangle? */
function inside(q: [number, number], t: [number, number][]) {
	const side = (a: number[], b: number[]) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
	const s = [side(t[0], t[1]), side(t[1], t[2]), side(t[2], t[0])];
	return s.every((v) => v > 1e-9) || s.every((v) => v < -1e-9);
}

describe('division with remainder', () => {
	it('leaves a remainder from 0 up to n, on both sides of zero', () => {
		for (let n = 1; n <= 24; n++)
			for (let x = -60; x <= 100; x++) {
				const { q, r } = divide(x, n);
				expect(n * q + r).toBe(x);
				expect(r >= 0 && r < n && Number.isInteger(q)).toBe(true);
			}
		expect(divide(-7, 5)).toEqual({ q: -2, r: 3 });
		expect(divide(100, 7)).toEqual({ q: 14, r: 2 });
	});
});

describe('the remainders of the powers', () => {
	it('go round in a ring, and a hundred steps end where the remainder of a hundred does', () => {
		expect(rounds(2, 7)).toEqual([1, 2, 4]);
		for (const n of [7, 11, 13])
			for (const b of [2, 3, 10]) {
				const ring = rounds(b, n);
				expect(new Set(ring).size).toBe(ring.length);
				expect((n - 1) % ring.length).toBe(0);
				expect(Number(BigInt(b) ** 100n % BigInt(n))).toBe(ring[100 % ring.length]);
			}
		expect(String(2n ** 100n)).toHaveLength(31);
	});
});

describe('the cube of all ways', () => {
	const many = (a: number) => [0, 1, 2, 3].filter((j) => (a >> j) & 1).length;
	it('stood on one corner, sorts its corners by how many lights are on', () => {
		for (let n = 1; n <= 4; n++) {
			const k = [0, 1, 2, 3].map((j) => (j < n ? 1 : 0));
			const base = standing(k, 1);
			for (const [i, e] of base.entries()) for (const [j, f] of base.entries()) expect(e.reduce((q, x, l) => q + x * f[l], 0)).toBeCloseTo(i === j ? 1 : 0);
			for (const turn of [0, 1.1])
				for (let a = 0; a < 1 << n; a++) {
					const x = k.map((y, j) => (((a >> j) & 1) - 0.5) * 2 * y);
					expect(shadow(base, x, turn, 0)[1]).toBeCloseTo((2 * many(a) - n) / Math.sqrt(n));
				}
		}
	});
	it('is not turned at all before it stands', () => {
		expect(shadow(standing([1, 1, 1, 0], 0), [1, -1, 1, 0])).toEqual([1, -1, 1]);
	});
});

describe('primes', () => {
	it('multiply back to the number, and there are seventeen up to 60', () => {
		for (let n = 1; n <= 200; n++) {
			expect(primesOf(n).reduce((a, b) => a * b, 1)).toBe(n);
			for (const p of primesOf(n)) for (let k = 2; k < p; k++) expect(p % k).not.toBe(0);
		}
		expect(primesOf(60)).toEqual([2, 2, 3, 5]);
		expect(Array.from({ length: 60 }, (_, i) => i + 1).filter(isPrime)).toHaveLength(17);
	});
	it('sort the blocks into a brick in which no two lie in one place', () => {
		for (let n = 2; n <= 60; n++) {
			const P = primesOf(n);
			const at = Array.from({ length: n }, (_, i) => brick(P, i, 1));
			for (let i = 0; i < n; i++) {
				at[i].at.forEach((x, k) => expect(x >= 0.499 && x <= at[i].size[k] - 0.499).toBe(true));
				for (let j = 0; j < i; j++) expect(Math.max(...at[i].at.map((x, k) => Math.abs(x - at[j].at[k])))).toBeGreaterThan(0.999);
			}
		}
	});
});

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
			const pts = Array.from({ length: 81 }, (_, i) => test.curve(i / 80, 5.5, 3.5));
			for (const [x, y] of pts) {
				expect(test.left(x, y), key).toBeCloseTo(test.right(x, y), 9);
				expect(Math.max(Math.abs(x) - 5.5, Math.abs(y) - 3.5), key).toBeLessThan(1e-6);
			}
			if (test.closed) expect(Math.hypot(pts[0][0] - pts[80][0], pts[0][1] - pts[80][1])).toBeLessThan(1e-9);
		}
	});
});

describe('the curve of Descartes', () => {
	it('passes through its tip: 27/8 + 27/8 = 3 · 3/2 · 3/2', () => {
		expect(tests.leaf.left(1.5, 1.5)).toBe(6.75);
		expect(tests.leaf.right(1.5, 1.5)).toBe(6.75);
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

describe('the faster train', () => {
	it('stands still from the second hour to the third and never jumps', () => {
		expect([0, 1, 2, 2.5, 3, 4].map(express)).toEqual([0, 120, 240, 240, 240, 360]);
	});
});
