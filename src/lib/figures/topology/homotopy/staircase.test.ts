import { describe, expect, it } from 'vitest';
import { lifts, type LoopName } from './staircase';

describe('lifts to the spiral staircase', () => {
	const ends: Record<LoopName, number> = { once: 1, twice: 2, back: -1, wander: 0 };
	it('start at 0, end on the whole number that is the winding number', () => {
		for (const k of Object.keys(ends) as LoopName[]) {
			expect(lifts[k](0)).toBeCloseTo(0);
			expect(lifts[k](1)).toBeCloseTo(ends[k]);
		}
	});
	it('never jump', () => {
		for (const f of Object.values(lifts)) for (let i = 1; i <= 400; i++) expect(Math.abs(f(i / 400) - f((i - 1) / 400))).toBeLessThan(0.02);
	});
	it('the walk that comes home has been above and below its storey', () => {
		const v = Array.from({ length: 101 }, (_, i) => lifts.wander(i / 100));
		expect(Math.max(...v)).toBeGreaterThan(0.5);
		expect(Math.min(...v)).toBeLessThan(-0.2);
	});
});
