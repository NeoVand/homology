import { describe, expect, it } from 'vitest';
import { facesOfThreeCircles, layers, slicePoints, sphericalAngle, sphericalArea, triangleFromAngles, type V3 } from './geometry';

const rad = (d: number) => (d * Math.PI) / 180;
const sets = [
	[90, 90, 90],
	[108, 72, 54],
	[144, 126, 108]
];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

describe('the three pairs of slices', () => {
	it.each(sets)('triangle with angles %i, %i, %i', (a, b, c) => {
		const [A, B, C] = triangleFromAngles(rad(a), rad(b), rad(c));
		expect(sphericalAngle(A, B, C)).toBeCloseTo(rad(a), 9);
		expect(sphericalAngle(B, C, A)).toBeCloseTo(rad(b), 9);
		expect(sphericalAngle(C, A, B)).toBeCloseTo(rad(c), 9);
		// the excess is the area, and the shares add up as the figure prints them
		const area = sphericalArea(A, B, C);
		expect(rad(a + b + c) - Math.PI).toBeCloseTo(area, 9);
		const shares = [a, b, c].map((d) => (d / 180) * 100);
		expect(shares[0] + shares[1] + shares[2]).toBeCloseTo(100 + (4 * 100 * area) / (4 * Math.PI), 9);
	});

	it('the slice at A runs from A to the opposite point and stays between the two circles', () => {
		const [A, B, C] = triangleFromAngles(rad(108), rad(72), rad(54));
		const nu = 6;
		const nv = 10;
		const p = slicePoints(A, B, C, 1, nu, nv);
		expect(p).toHaveLength((nu + 1) * (nv + 1));
		expect(dot(p[0], A)).toBeCloseTo(1, 12);
		expect(dot(p[nv], A)).toBeCloseTo(-1, 12);
		// the first meridian lies in the plane of A and B, the last in the plane of A and C
		for (let j = 0; j <= nv; j++) {
			expect(dot(p[j], cross(A, B))).toBeCloseTo(0, 12);
			expect(dot(p[nu * (nv + 1) + j], cross(A, C))).toBeCloseTo(0, 12);
		}
	});

	it('three pairs cover every region once, the triangle and its twin three times', () => {
		expect(facesOfThreeCircles).toHaveLength(8);
		for (const f of facesOfThreeCircles) {
			const own = f[0] === f[1] && f[1] === f[2];
			expect(layers(f, 3)).toBe(own ? 3 : 1);
			expect(layers(f, 0)).toBe(0);
		}
		// one pair of slices is four of the eight regions
		expect(facesOfThreeCircles.filter((f) => layers(f, 1) === 1)).toHaveLength(4);
	});
});
