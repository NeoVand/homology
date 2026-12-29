import { describe, expect, it } from 'vitest';
import { axes, bends, directions, looks, missing, type P3 } from './lights';

describe('720 lights', () => {
	it('every net of triangles is missing 720 degrees', () => {
		expect([0, 1, 2, 3].map((l) => missing(l).corners)).toEqual([12, 42, 162, 642]);
		for (const l of [0, 1, 2, 3]) expect(missing(l).all).toBeCloseTo(720, 6);
		expect(missing(0).most).toBeCloseTo(60, 6);
	});
	it('squeezing keeps the volume, and a light sits on the surface where it looks its way', () => {
		for (const s of [-1, -0.4, 0, 0.5, 1]) {
			const A = axes(s);
			expect(A[0] * A[1] * A[2]).toBeCloseTo(1, 9);
			for (const d of directions(40)) {
				const p = looks(A, d);
				expect(p.reduce((t, x, i) => t + (x / A[i]) ** 2, 0)).toBeCloseTo(1, 9);
				const n = p.map((x, i) => x / A[i] ** 2);
				const l = Math.hypot(...n);
				n.forEach((x, i) => expect(x / l).toBeCloseTo(d[i], 9));
			}
		}
	});
	it('the curvature is the number of lights for each piece of area', () => {
		// the lights in a small cone of directions, against the area they take up
		const A = axes(1);
		for (const d of directions(9)) {
			const u: P3 = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
			const x: P3 = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
			const y: P3 = [d[1] * x[2] - d[2] * x[1], d[2] * x[0] - d[0] * x[2], d[0] * x[1] - d[1] * x[0]];
			const h = 1e-4;
			const go = (v: P3): P3 => {
				const q = d.map((t, i) => t + h * v[i]);
				const l = Math.hypot(...q);
				return looks(A, q.map((t) => t / l) as P3);
			};
			const o = looks(A, d);
			const [p, q] = [go(x), go(y)].map((r) => r.map((t, i) => (t - o[i]) / h));
			const area = Math.hypot(p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]);
			const cone = Math.hypot(...x) * Math.hypot(...y);
			expect(cone / area / bends(A, d)).toBeCloseTo(1, 2);
		}
	});
});
