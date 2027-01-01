import { describe, expect, it } from 'vitest';
import { TILE, TO_CORNER, TO_SIDE, Walk, along, after, apply, back, carry, colourAt, corners, distance, freeAngle, line, meet, shift, toNeighbour, towards, walk, width, type C2, type Colours } from './poincare';

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const point = (r = 0.95): C2 => {
	const [l, a] = [r * Math.sqrt(rnd()), 2 * Math.PI * rnd()];
	return [l * Math.cos(a), l * Math.sin(a)];
};
const near = (p: C2, q: C2, d = 9) => {
	expect(p[0]).toBeCloseTo(q[0], d);
	expect(p[1]).toBeCloseTo(q[1], d);
};

describe('motions of the curved world', () => {
	it('keep every distance, and carry() brings p to q', () => {
		for (let i = 0; i < 50; i++) {
			const [p, q, x, y] = [point(), point(), point(), point()];
			const m = carry(p, q);
			near(apply(m, p), q);
			expect(distance(apply(m, x), apply(m, y))).toBeCloseTo(distance(x, y), 7);
			near(apply(back(m), apply(m, x)), x);
		}
	});
	it('carry() moves along the line itself: the line through p and q stays where it is', () => {
		const [p, q]: C2[] = [[0.2, -0.5], [-0.4, 0.3]];
		const n = line(p, towards(p, q));
		const z = apply(carry(p, q), walk(p, towards(p, q), 1.3));
		expect(Math.abs(n[0] * 2 * z[0] + n[1] * 2 * z[1] - n[2] * (1 + z[0] ** 2 + z[1] ** 2))).toBeLessThan(1e-9);
	});
	it('line() measures the distance from the line', () => {
		const n = line([0, 0], 0);
		const z: C2 = [0, Math.tanh(0.8 / 2)];
		expect(Math.abs(n[1] * 2 * z[1] - n[2] * (1 + z[1] ** 2)) / (1 - z[1] ** 2)).toBeCloseTo(Math.sinh(0.8), 9);
	});
	it('the lines through P within the free angle never meet the line, the others do', () => {
		const p: C2 = [0, 0.22];
		const l = line([0, -0.38], 0);
		const d = distance(p, [0, -0.38]);
		for (const a of [0, 0.3, 0.99]) for (const s of [1, -1]) expect(meet(l, line(p, s * a * freeAngle(d)))).toBe(false);
		for (const s of [1, -1]) expect(meet(l, line(p, s * 1.01 * freeAngle(d)))).toBe(true);
	});
});

describe('the pattern of eight-sided tiles', () => {
	const C: Colours = [0, 1, 2];
	it('has three tiles around every corner', () => {
		// the angle of a tile at a corner, from the three sides of a triangle middle – corner – corner
		const c = corners(shift([0, 0]));
		const half = towards(c[0], [0, 0]) - towards(c[0], c[1]);
		expect(Math.cos(half)).toBeCloseTo(Math.cos(Math.PI / 3), 9);
		expect(distance([0, 0], c[0])).toBeCloseTo(TO_CORNER, 9);
	});
	it('no two neighbours have the same colour, and the three around a corner are all different', () => {
		const at = (k: number) => colourAt(apply(toNeighbour(k), [0, 0]), C);
		for (let k = 0; k < 8; k++) {
			expect(at(k)).not.toBe(0);
			expect(at(k)).not.toBe(at((k + 1) % 8));
		}
	});
	it('fits onto itself after a step to a neighbour, with two colours exchanged', () => {
		for (let k = 0; k < 8; k++) {
			const [x, y, z] = C;
			const c: Colours = k % 2 ? [z, y, x] : [y, x, z];
			for (let i = 0; i < 200; i++) {
				const w = point(0.9);
				expect(colourAt(w, c)).toBe(colourAt(apply(toNeighbour(k), w), C));
			}
		}
	});
	it('a tile is as large everywhere, however small it looks', () => {
		const m = after(toNeighbour(0), toNeighbour(0));
		const [a, b] = [corners(shift([0, 0])), corners(m)];
		for (let i = 0; i < 8; i++) expect(distance(b[i], b[(i + 3) % 8])).toBeCloseTo(distance(a[i], a[(i + 3) % 8]), 8);
		expect(width(shift([0, 0])) / width(m)).toBeGreaterThan(4);
	});
});

describe('a long walk', () => {
	it('stays exact: after ten thousand tiles in a straight line the same picture comes back', () => {
		const w = new Walk();
		const start = [point(0.8), point(0.8), point(0.8)];
		const seen = () => start.map((p) => colourAt(apply(back(w.view), p), w.colours));
		const first = seen();
		for (let i = 0; i < 40000; i++) w.move(along([0, 0], 0, -TILE / 4));
		expect(Math.hypot(...apply(back(w.view), [0, 0]))).toBeLessThan(1e-6);
		expect(seen()).toEqual(first);
	});
	it('the thing that stays behind is as far away as we have walked', () => {
		const w = new Walk();
		for (let i = 0; i < 100; i++) w.move(along([0, 0], 1.1, -0.31));
		expect(w.far(0)).toBeCloseTo(31, 6);
	});
	it('always stands on the middle tile of the pattern, and only changes the numbers, not the picture', () => {
		const w = new Walk();
		for (let i = 0; i < 300; i++) {
			const [p, q] = [point(0.7), point(0.7)];
			const v = new Walk();
			v.view = w.view;
			v.colours = w.colours;
			w.move(carry(p, q));
			const probe = point(0.7);
			expect(colourAt(apply(back(w.view), probe), w.colours)).toBe(colourAt(apply(back(after(carry(p, q), v.view)), probe), v.colours));
			expect(distance(apply(back(w.view), [0, 0]), [0, 0])).toBeLessThanOrEqual(TO_CORNER + 1e-6);
		}
		expect(TO_SIDE).toBeLessThan(TO_CORNER);
	});
});
