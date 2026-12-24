import { describe, expect, it } from 'vitest';
import { closedCatmullRom, lineIntegral, signedArea, type Vec2 } from './calc';
import { closedPath, elbow, trace, type Linkage } from './planimeter';
import { outlines } from './outlines';

const base: Linkage = { O: [4, 1.2], A: 5, L: 5.5, c: 1.4, side: 1 };

describe('polar planimeter', () => {
	it('the elbow is at distance A from the pivot and L from the pointer', () => {
		for (const side of [1, -1] as const) {
			const P: Vec2 = [9, 5];
			const E = elbow(P, { ...base, side })!;
			expect(Math.hypot(E[0] - base.O[0], E[1] - base.O[1])).toBeCloseTo(base.A, 12);
			expect(Math.hypot(E[0] - P[0], E[1] - P[1])).toBeCloseTo(base.L, 12);
		}
		expect(elbow([20, 5], base)).toBeNull();
	});
	it('once round any outline, roll × L = area, wherever pivot and wheel sit', () => {
		for (const [name, o] of Object.entries(outlines)) {
			const poly = o.poly();
			const area = signedArea(poly);
			expect(area, name).toBeGreaterThan(0);
			for (const O of [[4, 1.2], [3.2, 2.2], [5, 0.9]] as Vec2[])
				for (const c of [0, 1.4, 2.75, 5.5])
					for (const side of [1, -1] as const) {
						const k: Linkage = { ...base, O, c, side };
						const tr = trace(closedPath(poly, 6000), k);
						expect(tr, `${name} ${O} reachable`).not.toBeNull();
						expect(tr!.roll.at(-1)! * k.L).toBeCloseTo(area, 3);
					}
		}
	});
	it('walked backwards, the wheel rolls backwards by the same amount', () => {
		const poly = outlines.field.poly();
		const there = trace(closedPath(poly, 3000), base)!.roll.at(-1)!;
		const back = trace(closedPath(poly.slice().reverse(), 3000), base)!.roll.at(-1)!;
		expect(back).toBeCloseTo(-there, 4);
	});
	it('the wheel at the pointer integrates a unit field whose curl is 1/L', () => {
		const k: Linkage = { ...base, c: base.L };
		const F = (x: number, y: number): Vec2 => {
			const E = elbow([x, y], k)!;
			return [-(y - E[1]) / k.L, (x - E[0]) / k.L];
		};
		for (const [x, y] of [[8, 4], [9.5, 6], [10, 3]] as Vec2[]) {
			const h = 1e-4;
			const curl = (F(x + h, y)[1] - F(x - h, y)[1] - F(x, y + h)[0] + F(x, y - h)[0]) / (2 * h);
			expect(curl).toBeCloseTo(1 / k.L, 6);
		}
		const poly = closedCatmullRom([[8, 3], [10, 4], [9, 6]], 60);
		expect(lineIntegral(poly, F)).toBeCloseTo(signedArea(poly) / k.L, 6);
	});
	it('the square has area 9', () => expect(signedArea(outlines.square.poly())).toBeCloseTo(9, 12));
});
