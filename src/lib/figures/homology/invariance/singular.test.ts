import { describe, expect, it } from 'vitest';
import { windingNumber } from './maps';
import {
	chainOfWalk,
	cornerWalk,
	drop,
	dropFixed,
	keepInside,
	latticeRing,
	locate,
	patchAt,
	shapeOf,
	slid,
	smallTriangles,
	wigglyLoop,
	type Drop,
	type Patch,
	type Placed
} from './singular';

describe('a singular triangle', () => {
	const flat: Patch = [[0, 0], [100, 0], [0, 80], [50, 0], [50, 40], [0, 40]];
	it('sends corners to corners, and is affine when the handles are midpoints', () => {
		expect(patchAt(flat, 1, 0, 0)).toEqual([0, 0]);
		expect(patchAt(flat, 0, 1, 0)).toEqual([100, 0]);
		const [x, y] = patchAt(flat, 0.2, 0.5, 0.3);
		expect(x).toBeCloseTo(50);
		expect(y).toBeCloseTo(24);
	});
	it('is cut into n² pieces', () => expect(smallTriangles(9)).toHaveLength(81));
	it('is told apart from a fold, a curve and a point', () => {
		expect(shapeOf(flat)).toBe('plain');
		expect(shapeOf([[0, 0], [100, 0], [0, 80], [-20, 70], [30, 10], [70, 60]])).toBe('folded');
		expect(shapeOf([[0, 0], [100, 40], [50, 20], [50, 20], [75, 30], [25, 10]])).toBe('curve');
		expect(shapeOf([[5, 5], [5, 5], [5, 5], [5, 5], [5, 5], [5, 5]])).toBe('point');
	});
});

describe('chop and slide', () => {
	const R = latticeRing(300, 200, 60);
	it('the ring has 36 corners, 48 triangles and Euler characteristic 0', () => {
		expect(R.points).toHaveLength(36);
		expect(R.triangles).toHaveLength(48);
		const edges = new Set(R.triangles.flatMap(([a, b, c]) => [[a, b], [b, c], [a, c]].map((e) => e.sort((x, y) => x - y).join())));
		expect(R.points.length - edges.size + R.triangles.length).toBe(0);
		expect(R.outer).toHaveLength(18);
		expect(R.inner).toHaveLength(6);
	});
	const edges = new Set(R.triangles.flatMap(([a, b, c]) => [[a, b], [b, c], [a, c]].map((e) => e.sort((x, y) => x - y).join())));
	for (const round of [true, false])
		for (let seed = 0; seed < 24; seed++)
			it(`loop ${seed}, ${round ? 'round the hole' : 'not round it'}: ends as a cycle on edges, with the same winding`, () => {
				const loop = wigglyLoop(300, 200, 60, round, seed);
				const q = loop.map((p) => locate(R, p));
				expect(q.every(Boolean)).toBe(true); // it stays in the ring
				const walk = cornerWalk(q as Placed[]);
				walk.forEach((a, k) => {
					const b = walk[(k + 1) % walk.length];
					if (walk.length > 1) expect(edges.has([a, b].sort((x, y) => x - y).join())).toBe(true);
				});
				// a cycle
				const bd = new Map<number, number>();
				for (const [k, c] of chainOfWalk(walk)) {
					const [a, b] = k.split(',').map(Number);
					bd.set(a, (bd.get(a) ?? 0) - c);
					bd.set(b, (bd.get(b) ?? 0) + c);
				}
				expect([...bd.values()].every((x) => x === 0)).toBe(true);
				const w = Math.abs(windingNumber(loop, [300, 200]));
				expect(w).toBe(round ? 1 : 0);
				if (walk.length > 2) expect(Math.abs(windingNumber(walk.map((i) => R.points[i]), [300, 200]))).toBe(w);
				else expect(w).toBe(0);
			});
	it('sliding keeps every point in its own triangle and starts from rest', () => {
		for (const p of wigglyLoop(300, 200, 60, true, 3, 90)) {
			const q = locate(R, p)!;
			const at1 = slid(R, q, 1);
			expect(at1[0]).toBeCloseTo(p[0], 6);
			expect(at1[1]).toBeCloseTo(p[1], 6);
			const later = slid(R, q, 7);
			const tri = q.tri.map((i) => R.points[i]);
			expect(Math.abs(windingNumber(tri, [later[0] * 0.999 + 0.001 * (tri[0][0] + tri[1][0] + tri[2][0]) / 3, later[1] * 0.999 + 0.001 * (tri[0][1] + tri[1][1] + tri[2][1]) / 3]))).toBe(1);
		}
	});
});

describe('the map on the floor', () => {
	it('has a point that lies on its own picture, inside the room', () => {
		for (let i = 0; i < 60; i++) {
			const D: Drop = keepInside({ scale: 0.25 + 0.3 * ((i * 7) % 11) * 0.1, angle: i * 0.41, c: [40 * Math.sin(i), 30 * Math.cos(3 * i)] }, 480, 320);
			const p = dropFixed(D);
			const q = drop(D, p);
			expect(q[0]).toBeCloseTo(p[0], 8);
			expect(q[1]).toBeCloseTo(p[1], 8);
			expect(Math.abs(p[0])).toBeLessThanOrEqual(240 + 1e-6);
			expect(Math.abs(p[1])).toBeLessThanOrEqual(160 + 1e-6);
			for (const c of [[-240, -160], [240, -160], [240, 160], [-240, 160]] as [number, number][]) {
				const [x, y] = drop(D, c);
				expect(Math.abs(x)).toBeLessThanOrEqual(240 + 1e-6);
				expect(Math.abs(y)).toBeLessThanOrEqual(160 + 1e-6);
			}
		}
	});
});
