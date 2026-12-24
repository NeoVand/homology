import { describe, expect, it } from 'vitest';
import { BALL, RING, TUBE, rimPoint, sphereCell, torusCell } from './cells';

const P = () => ({ x: 0, y: 0, z: 0 });
type Fn = (u: number, v: number, s: number, o: { x: number; y: number; z: number }) => void;
const at = (f: Fn, u: number, v: number, s: number) => {
	const o = P();
	f(u, v, s, o);
	return [o.x, o.y, o.z];
};
const near = (a: number[], b: number[]) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i], 6));
const ts = [0, 0.13, 0.25, 0.4, 0.5, 0.77, 1];

describe('the disk of the torus', () => {
	it('starts as a flat round disk above the loops', () => {
		const rim: number[] = [];
		for (let k = 0; k < 40; k++) {
			const o = P();
			rimPoint('torus', k / 10, 0, o);
			rim.push(Math.hypot(o.x, o.z));
			expect(o.y).toBeCloseTo(at(torusCell, 0.5, 0.5, 0)[1], 9);
			expect(o.y).toBeGreaterThan(TUBE);
		}
		rim.forEach((r) => expect(r).toBeCloseTo(rim[0], 9));
	});
	it('ends with its rim on two loops: a meets a, b meets b, all four corners at v', () => {
		for (const x of ts) {
			near(at(torusCell, x, 0, 1), at(torusCell, x, 1, 1));
			near(at(torusCell, 0, x, 1), at(torusCell, 1, x, 1));
		}
		const v = at(torusCell, 0, 0, 1);
		for (const [a, b] of [[1, 0], [1, 1], [0, 1]]) near(at(torusCell, a, b, 1), v);
	});
	it('ends as the torus with ring radius RING and tube radius TUBE', () => {
		for (const u of ts)
			for (const v of ts) {
				const [x, y, z] = at(torusCell, u, v, 1);
				expect(Math.hypot(Math.hypot(x, z) - RING, y)).toBeCloseTo(TUBE, 6);
			}
	});
	it('moves without a jump', () => {
		for (const u of ts)
			for (const v of ts) {
				let last = at(torusCell, u, v, 0);
				for (let k = 1; k <= 400; k++) {
					const p = at(torusCell, u, v, k / 400);
					expect(Math.hypot(...p.map((c, i) => c - last[i]))).toBeLessThan(0.12);
					last = p;
				}
			}
	});
});

describe('the disk of the sphere', () => {
	it('starts nearly flat and ends round, with its whole rim at the top', () => {
		for (const u of ts) {
			expect(at(sphereCell, u, 1, 0)[1]).toBeLessThan(-BALL + 0.02);
			near(at(sphereCell, u, 1, 1), [0, BALL, 0]);
			for (const v of ts) expect(Math.hypot(...at(sphereCell, u, v, 1))).toBeCloseTo(BALL, 6);
		}
	});
});
