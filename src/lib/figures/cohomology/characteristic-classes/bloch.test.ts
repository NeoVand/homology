import { describe, expect, it } from 'vitest';
import { bandCurvature, field, solidAngle, touching } from './bloch';
import { torusGrid } from './mesh';

const TAU = 2 * Math.PI;
const [NU, NV] = [120, 60];
const { uv, tri } = torusGrid(NU, NV);
const cell = (TAU / NU) * (TAU / NV);
const out = new Float64Array(uv.length / 2);
const total = (m: number) => {
	const { pos, neg } = bandCurvature(uv, tri, m, out, cell);
	return (pos + neg) / TAU;
};

describe('the Chern number of the model crystal', () => {
	it('an octant of the sphere has solid angle π/2', () => {
		expect(solidAngle([2, 0, 0], [0, 3, 0], [0, 0, 1])).toBeCloseTo(Math.PI / 2, 12);
		expect(solidAngle([0, 3, 0], [2, 0, 0], [0, 0, 1])).toBeCloseTo(-Math.PI / 2, 12);
	});
	it('is exactly 1 for 0 < m < 2, −1 for −2 < m < 0 and 0 beyond, right up to the values where the bands touch', () => {
		for (const i of [-300, -250, -201, -199, -150, -100, -50, -1, 1, 7, 50, 100, 163, 199, 201, 300, -200, 0, 200]) {
			const m = i / 100;
			if (i % 200 === 0) expect(touching(m).length).toBeGreaterThan(0);
			else expect(total(m), `m = ${m}`).toBeCloseTo(Math.abs(m) > 2 ? 0 : Math.sign(m), 9);
		}
	});
	it('the bands touch exactly where the field vanishes', () => {
		for (const m of [-2, 0, 2]) for (const [kx, ky] of touching(m)) expect(Math.hypot(...field(kx, ky, m))).toBeLessThan(1e-12);
		expect(touching(1)).toEqual([]);
	});
	it('the shares agree with the curvature worked out by calculus', () => {
		const m = 1.1;
		bandCurvature(uv, tri, m, out, cell);
		const h = 1e-4;
		for (const i of [0, 77, 1234, 5000]) {
			const [x, y] = [uv[2 * i], uv[2 * i + 1]];
			const exact = -(solidAngle(field(x, y, m), field(x + h, y, m), field(x, y + h, m)) / (h * h / 2)) / 2;
			expect(out[i]).toBeCloseTo(exact, 1);
		}
	});
});
