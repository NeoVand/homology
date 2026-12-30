import { describe, expect, it } from 'vitest';
import { part, pies } from './scales';

describe('degrees and radians', () => {
	it('are parts of a whole turn', () => {
		expect(part(60)).toEqual({ a: 1, b: 6, nice: true });
		expect(part(270)).toEqual({ a: 3, b: 4, nice: true });
		expect(part(360)).toEqual({ a: 1, b: 1, nice: true });
		expect(part(100).nice).toBe(true);
		expect(part(101).nice).toBe(false);
	});
	it('are written with π', () => {
		expect([0, 45, 60, 90, 120, 180, 270, 360].map(pies)).toEqual(['0', '\\tfrac{\\pi}{4}', '\\tfrac{\\pi}{3}', '\\tfrac{\\pi}{2}', '\\tfrac{2\\pi}{3}', '\\pi', '\\tfrac{3\\pi}{2}', '2\\pi']);
	});
	it('mean the same', () => {
		for (let d = 15; d <= 360; d += 15) {
			const m = /^(?:\\tfrac\{(\d*)\\pi\}\{(\d+)\}|(\d*)\\pi)$/.exec(pies(d))!;
			const v = m[2] ? +(m[1] || 1) / +m[2] : +(m[3] || 1);
			expect(v * 180).toBeCloseTo(d, 9);
			expect((360 * part(d).a) / part(d).b).toBe(d);
		}
	});
});
