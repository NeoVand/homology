import { describe, expect, it } from 'vitest';
import { straightest } from '$lib/three/sheet';
import { FREE, LINE, axis, crossing, crossings, height, line, meets, onBall, way } from './worlds';

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
/** the sheet of the figure is 3.24 wide; we look 400 times as far, in steps that grow */
const FAR = 400 * 3.24;
const far = (p: [number, number], deg: number) => straightest(height.saddle, p, (deg * Math.PI) / 180, FAR, 0.02, 0.05);

describe('the three worlds of Figure 0.8.1', () => {
	it('flat: the two lines meet where the slope says, and only the one without a turn never meets', () => {
		const l = line('flat', 20);
		for (const d of [20, 45, 80]) {
			const p = crossing(l, way('flat', d, 20))!;
			expect(p[0]).toBeCloseTo((2 * LINE) / Math.tan((d * Math.PI) / 180), 6);
		}
		expect(crossing(l, way('flat', 0, 20))).toBeNull();
		expect(meets('flat', 0)).toBe(false);
		expect(meets('flat', 1)).toBe(true);
	});
	it('saddle: the lines within the fan have not met the line even 400 widths away, and they are getting farther from it', () => {
		const l = far([0, LINE], 0);
		for (const d of [0, 9, 17, FREE]) {
			const p = far([0, -LINE], d);
			expect(crossing(l, p)).toBeNull();
			expect(meets('saddle', d)).toBe(false);
			const apart = (k: number) => Math.hypot(p[k][0] - l[k][0], p[k][1] - l[k][1]);
			expect(apart(p.length - 20)).toBeGreaterThan(apart(Math.round(0.8 * p.length)));
		}
	});
	it('saddle: one degree more, and they do meet', () => {
		const l = far([0, LINE], 0);
		for (const d of [FREE + 1, 35, 60, 88]) {
			expect(crossing(l, far([0, -LINE], d))).not.toBeNull();
			expect(meets('saddle', d)).toBe(true);
		}
	});
	it('ball: every line through P crosses the equator, in two opposite places', () => {
		for (const d of [-88, -30, 0, 30, 88]) {
			const n = axis(d);
			expect(dot(n, onBall)).toBeCloseTo(0, 9);
			const [a, b] = crossings(d);
			for (const q of [a, b]) {
				expect(dot(n, q)).toBeCloseTo(0, 9);
				expect(q[1]).toBe(0);
				expect(Math.hypot(...q)).toBeCloseTo(1, 9);
			}
			expect(dot(a, b)).toBeCloseTo(-1, 9);
			expect(a[2]).toBeGreaterThanOrEqual(-1e-9);
		}
	});
});
