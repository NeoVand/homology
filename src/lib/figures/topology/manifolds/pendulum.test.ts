import { describe, expect, it } from 'vitest';
import { energy, onRing, oneLaw, swing, twoLaw, PULL, type Swing } from './pendulum';

describe('pendulums', () => {
	it('a double pendulum keeps its energy', () => {
		let y: Swing = [1.9, 2.75, 0, 0];
		const e = energy(y);
		for (let i = 0; i < 40 * 60; i++) y = swing(twoLaw, y, 1 / 60);
		expect(Math.abs(energy(y) - e)).toBeLessThan(1e-3);
	});
	it('a single one swings to and fro, as far on one side as on the other', () => {
		let y: Swing = [1.2, 0, 0, 0];
		let low = 9;
		for (let i = 0; i < 600; i++) {
			y = swing(oneLaw, y, 1 / 60);
			low = Math.min(low, y[0]);
			expect(Math.abs(y[2] ** 2 / 2 - PULL * (Math.cos(y[0]) - Math.cos(1.2)))).toBeLessThan(1e-6);
		}
		expect(low).toBeCloseTo(-1.2, 3);
	});
	it('two full turns are the same place on the torus, and other angles are other places', () => {
		const at = (a: number, b: number) => onRing(1.45, 0.6, a, b);
		at(0.3, 2).forEach((x, i) => expect(x).toBeCloseTo(at(0.3 + 2 * Math.PI, 2 - 2 * Math.PI)[i], 9));
		const far = (p: number[], q: number[]) => Math.hypot(...p.map((x, i) => x - q[i]));
		for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) if (i || j) expect(far(at(0.3, 2), at(0.3 + (i * Math.PI) / 6, 2 + (j * Math.PI) / 6))).toBeGreaterThan(0.2);
	});
});
