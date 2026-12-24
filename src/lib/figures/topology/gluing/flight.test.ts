import { describe, expect, it } from 'vitest';
import { fly, type FlightMode, type Ship } from './flight';
import { presets } from './morphs';

const at = (mode: FlightMode, x: number, y: number) => {
	const o = { x: 0, y: 0, z: 0 };
	presets[mode].f(x, y, 1, o);
	return [o.x, o.y, o.z];
};
const dist = (a: number[], b: number[]) => Math.hypot(...a.map((c, i) => c - b[i]));

/** the direction (cos b, sin b) at (x, y), carried to the surface */
function carried(mode: FlightMode, x: number, y: number, b: number) {
	const e = 1e-4;
	const [dx, dy] = [Math.cos(b) * e, Math.sin(b) * e];
	const P = at(mode, x - dx, y - dy);
	const Q = at(mode, x + dx, y + dy);
	const l = dist(P, Q);
	return Q.map((c, i) => (c - P[i]) / l);
}

describe('the flight on a glued square', () => {
	const headings = [0.3, 1.2, 2.2, 3.5, 4.4, 5.6];
	for (const mode of ['torus', 'klein', 'rp2'] as const)
		it(`${mode}: nothing happens to the ship on the glued surface when it crosses an edge of the square`, () => {
			let seen = 0;
			for (const a of headings) {
				const s: Ship = { x: 0.41, y: 0.37, a, vx: Math.cos(a), vy: Math.sin(a), mir: false };
				for (let k = 0; k < 4000; k++) {
					const old = { ...s };
					if (!fly(s, mode, 5e-4)) continue;
					seen++;
					// the place is the same …
					expect(dist(at(mode, old.x, old.y), at(mode, s.x, s.y))).toBeLessThan(0.02);
					// … and, a little way in from the edge on either side, so are the heading and the left wing
					const inside = (c: number) => Math.min(0.999, Math.max(0.001, c));
					for (const turn of [0, Math.PI / 2]) {
						const u = carried(mode, inside(old.x), inside(old.y), old.a + (old.mir ? -turn : turn));
						const w = carried(mode, inside(s.x), inside(s.y), s.a + (s.mir ? -turn : turn));
						expect(dist(u, w)).toBeLessThan(0.12);
					}
				}
			}
			expect(seen).toBeGreaterThan(8);
		});

	it('the Klein bottle turns the ship over at the top edge only, and a second crossing restores it', () => {
		const s: Ship = { x: 0.3, y: 0.95, a: Math.PI / 2, vx: 0, vy: 1, mir: false };
		expect(fly(s, 'klein', 0.1)).toBe(true);
		expect(s.mir).toBe(true);
		expect(s.x).toBeCloseTo(0.7);
		expect(s.y).toBeCloseTo(0.05);
		fly(s, 'klein', 1);
		expect(s.mir).toBe(false);
		expect(s.x).toBeCloseTo(0.3);
		Object.assign(s, { x: 0.95, vx: 1, vy: 0 });
		fly(s, 'klein', 0.1);
		expect(s.mir).toBe(false);
	});
});
