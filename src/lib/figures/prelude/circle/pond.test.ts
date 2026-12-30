import { describe, expect, it } from 'vitest';
import { N, STEP, beside, clear, dent, length, pond, round, settle, turning } from './pond';

const TAU = Math.PI * 2;
describe('one step beside the edge', () => {
	it('is always 2π steps longer, however the pond is dented', () => {
		let seed = 7;
		const any = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		for (const first of [pond(), round()]) {
			let p = first;
			expect(clear(p)).toBe(true);
			for (let k = 0; k < 12; k++) {
				expect((length(beside(p)) - length(p)) / STEP).toBeCloseTo(TAU, 1);
				expect(turning(beside(p))[N]).toBeCloseTo(TAU, 6);
				p = settle(dent(p, Math.floor(any() * N), [2 * any() - 1, 2 * any() - 1]));
			}
		}
	});
	it('really turns back in the dents', () => {
		const t = turning(beside(pond()));
		expect(t.some((v, i) => i > 0 && v < t[i - 1] - 1e-4)).toBe(true);
	});
});
