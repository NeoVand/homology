import { describe, expect, it } from 'vitest';
import { CURVES, neat, slopeOver, STEPS, type CurveId } from './slope';

describe('slopes over shrinking steps', () => {
	it('gives the numbers of the text at x = 3', () => {
		expect([1, 0.1, 0.01].map((h) => neat(slopeOver('square', 3, h)))).toEqual(['7', '6.1', '6.01']);
		expect(neat(slopeOver('cube', 2, 0.1))).toBe('12.61');
		expect(neat(slopeOver('cube', 2, 0.01))).toBe('12.0601');
	});
	it('settles down to the slope, except at the corner', () => {
		for (const id of ['square', 'cube'] as CurveId[])
			for (const a of [0, 0.7, 1.5]) expect(Math.abs(slopeOver(id, a, 1e-5) - CURVES[id].d(a))).toBeLessThan(1e-4);
		for (const h of STEPS) {
			expect(slopeOver('corner', 2, h)).toBeCloseTo(1);
			expect(slopeOver('corner', 2, -h)).toBeCloseTo(-1);
		}
	});
	it('stays on the page', () => {
		for (const c of Object.values(CURVES)) expect(c.f(c.max) * c.ky).toBeLessThan(254);
	});
});
