import { describe, expect, it } from 'vitest';
import { boxes, segments } from './passing';

const S = Array.from({ length: 401 }, (_, i) => i / 400);

describe('two boxes change places', () => {
	it('start side by side and end the other way round, filling the square', () => {
		const [f0, g0] = boxes(0);
		[f0.x, f0.y, f0.w, f0.h].forEach((v, i) => expect(v).toBeCloseTo([0.25, 0.5, 0.5, 1][i], 12));
		[g0.x, g0.y, g0.w, g0.h].forEach((v, i) => expect(v).toBeCloseTo([0.75, 0.5, 0.5, 1][i], 12));
		const [f1, g1] = boxes(1);
		for (const k of ['x', 'y', 'w', 'h'] as const) {
			expect(f1[k]).toBeCloseTo(g0[k], 12);
			expect(g1[k]).toBeCloseTo(f0[k], 12);
		}
	});
	it('never overlap and never leave the square', () => {
		for (const s of S) {
			const [f, g] = boxes(s);
			const apart = Math.abs(f.x - g.x) >= (f.w + g.w) / 2 - 1e-9 || Math.abs(f.y - g.y) >= (f.h + g.h) / 2 - 1e-9;
			expect(apart, `s = ${s}`).toBe(true);
			for (const b of [f, g]) {
				expect(b.x - b.w / 2).toBeGreaterThanOrEqual(-1e-9);
				expect(b.x + b.w / 2).toBeLessThanOrEqual(1 + 1e-9);
				expect(b.y - b.h / 2).toBeGreaterThanOrEqual(-1e-9);
				expect(b.y + b.h / 2).toBeLessThanOrEqual(1 + 1e-9);
			}
		}
	});
	it('two segments on a line meet and stay in the same order', () => {
		for (const s of S) {
			const { f, g } = segments(s);
			expect(f[1]).toBeLessThanOrEqual(g[0] + 1e-9);
			expect(f[0]).toBeGreaterThanOrEqual(-1e-9);
		}
		expect(segments(0).stuck).toBe(false);
		expect(segments(1).stuck).toBe(true);
	});
});
