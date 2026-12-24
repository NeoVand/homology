import { describe, expect, it } from 'vitest';
import { AREA, piece, shadows } from './shadows';
import { signedArea } from './calc';
import type { V3 } from './flux3d';

describe('three shadows of a parallelogram', () => {
	const poses: [number, number][] = [
		[0, 0],
		[50, 125],
		[90, 0],
		[90, 90],
		[130, 300],
		[37, 211]
	];
	it('each shadow is the signed area of the projected parallelogram', () => {
		for (const [a, b] of poses) {
			const { u, v } = piece(a, b);
			const s = shadows(u, v);
			// (y, z), (z, x), (x, y): the cyclic pairs
			for (const [k, i, j] of [[0, 1, 2], [1, 2, 0], [2, 0, 1]]) {
				const p = (w: V3): [number, number] => [w[i], w[j]];
				const [pu, pv] = [p(u), p(v)];
				expect(s[k]).toBeCloseTo(signedArea([[0, 0], pu, [pu[0] + pv[0], pu[1] + pv[1]], pv]), 12);
			}
		}
	});
	it('the squares of the shadows add up to the square of the area', () => {
		for (const [a, b] of poses) {
			const { u, v } = piece(a, b);
			expect(shadows(u, v).reduce((x, y) => x + y * y, 0)).toBeCloseTo(AREA * AREA, 12);
		}
	});
	it('lying on the floor there is one shadow; swapping u and v flips every sign', () => {
		const flat = piece(0, 40);
		const s = shadows(flat.u, flat.v);
		expect(s[0]).toBeCloseTo(0, 12);
		expect(s[1]).toBeCloseTo(0, 12);
		expect(s[2]).toBeCloseTo(AREA, 12);
		const a = piece(50, 125);
		const b = piece(50, 125, true);
		shadows(b.u, b.v).forEach((x, i) => expect(x).toBeCloseTo(-shadows(a.u, a.v)[i], 12));
	});
	it('the piece always fits in the room, two units from every wall', () => {
		for (let a = 0; a <= 180; a += 10)
			for (let b = 0; b <= 360; b += 10) {
				const { u, v } = piece(a, b);
				for (const [p, q] of [[1, 1], [1, -1]]) for (let i = 0; i < 3; i++) expect(Math.abs(p * u[i] + q * v[i]) / 2).toBeLessThan(1.7);
			}
	});
});
