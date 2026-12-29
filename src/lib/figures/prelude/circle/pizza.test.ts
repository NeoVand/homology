import { describe, expect, it } from 'vitest';
import { slices, type Slice } from './pizza';

/** how far a point lies inside a slice; not at all: 0 */
function inside(s: Slice, n: number, x: number, y: number) {
	const [dx, dy] = [x - s.x, y - s.y];
	const [u, v] = [dx * Math.cos(s.a) + dy * Math.sin(s.a), -dx * Math.sin(s.a) + dy * Math.cos(s.a)];
	const H = Math.PI / n;
	return Math.max(0, Math.min(1 - Math.hypot(u, v), u * Math.sin(H) - Math.abs(v) * Math.cos(H)));
}

describe('the pizza', () => {
	it('is whole at the beginning', () => {
		for (const s of slices(16, 0)) expect(Math.hypot(s.x, s.y)).toBeLessThan(1e-9);
	});
	it('is nearly a rectangle at the end, of the height 1 and half the rim wide', () => {
		for (const n of [8, 16, 64]) {
			const S = slices(n, 1);
			const xs = S.flatMap((s) => [-1, 1].map((q) => s.x + Math.cos(s.a + (q * Math.PI) / n)));
			const width = Math.max(...xs) - Math.min(...xs);
			expect(width).toBeCloseTo((n + 1) * Math.sin(Math.PI / n), 6);
			expect(new Set(S.map((s) => Math.abs(s.y).toFixed(6))).size).toBe(1);
		}
		expect(65 * Math.sin(Math.PI / 64)).toBeCloseTo(Math.PI, 0);
	});
	it('no slice ever lies on another one', () => {
		for (const n of [8, 16, 32])
			for (let p = 0; p <= 1.0001; p += 0.04) {
				const S = slices(n, p);
				let worst = 0;
				for (let x = -2; x <= 2; x += 0.037)
					for (let y = -1.4; y <= 1.4; y += 0.037) {
						const d = S.map((s) => inside(s, n, x, y)).sort((a, b) => b - a);
						worst = Math.max(worst, d[1]);
					}
				expect(worst, `${n} slices at ${p.toFixed(2)}`).toBeLessThan(0.004);
			}
	});
});
