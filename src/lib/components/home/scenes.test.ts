import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { BEADS, clear, perimeter, ring, tighten, winding, type Hole } from './bands';
import { SUMMIT, ground, stationAt, trail } from './mountain';
import { scatter, seeded } from './stardust';

const hole: Hole = { x: 2, z: -1, r: 1 };
/** a wobbly closed curve round (cx, cz), going round `times` times (negative: clockwise) */
function curve(cx: number, cz: number, radius: number, times = 1, n = 400) {
	const p: number[] = [];
	for (let i = 0; i < n; i++) {
		const s = (i / n) * 2 * Math.PI;
		const rho = radius * (1 + 0.18 * Math.sin(3 * s) + 0.1 * Math.cos(5 * s));
		p.push(cx + rho * Math.cos(times * s), cz - rho * Math.sin(times * s));
	}
	return p;
}

describe('the loops on the sheet', () => {
	it('counts how often a loop goes round the hole, with its direction', () => {
		expect(winding(curve(2, -1, 2.4), hole)).toBe(1);
		expect(winding(curve(2, -1, 2.4, -1), hole)).toBe(-1);
		expect(winding(curve(2, -1, 2.4, 2), hole)).toBe(2);
		expect(winding(curve(-3, 1, 1.4), hole)).toBe(0);
	});
	it('spaces the beads evenly and keeps the class of the loop', () => {
		for (const times of [1, 2, -1]) {
			const r = ring(curve(2, -1, 2.4, times));
			expect(r.length).toBe(2 * BEADS);
			expect(winding(r, hole)).toBe(times);
			const gaps = Array.from({ length: BEADS }, (_, i) => {
				const j = (i + 1) % BEADS;
				return Math.hypot(r[2 * j] - r[2 * i], r[2 * j + 1] - r[2 * i + 1]);
			});
			expect(Math.max(...gaps) / Math.min(...gaps)).toBeLessThan(1.25);
		}
	});
	it('lets a loop that bounds slip together to a point', () => {
		const r = ring(curve(-3, 1, 1.4));
		tighten(r, hole, 6000);
		expect(perimeter(r)).toBeLessThan(0.05);
		expect(winding(r, hole)).toBe(0);
	});
	it('lets a loop pushed against the hole slip off it', () => {
		// the loop bends round the hole without enclosing it
		const raw: number[] = [];
		for (let i = 0; i < 300; i++) {
			const s = (i / 300) * 2 * Math.PI;
			raw.push(2 + 2.6 * Math.cos(s) - 3.2, -1 + 2.2 * Math.sin(s));
		}
		expect(winding(raw, hole)).toBe(0);
		const r = ring(raw);
		clear(r, hole);
		tighten(r, hole, 9000);
		expect(perimeter(r)).toBeLessThan(0.05);
	});
	it('catches a loop round the hole at its rim, and never loses or gains a turn', () => {
		for (const times of [1, -1, 2]) {
			const r = ring(curve(2, -1, 2.4, times));
			let last = perimeter(r);
			for (let k = 0; k < 60; k++) {
				tighten(r, hole, 60);
				expect(winding(r, hole)).toBe(times);
				const now = perimeter(r);
				expect(now).toBeLessThan(last + 1e-3);
				last = now;
			}
			expect(last / Math.abs(times)).toBeGreaterThan(2 * Math.PI * 0.97);
			expect(last / Math.abs(times)).toBeLessThan(2 * Math.PI * 1.02);
		}
	});
});

describe('the mountain', () => {
	it('has a trail that climbs all the way to the summit', () => {
		const at = Array.from({ length: 501 }, (_, i) => trail.at(i / 500));
		for (let i = 1; i < at.length; i++) expect(at[i].y).toBeGreaterThan(at[i - 1].y);
		const top = at[500];
		expect(Math.hypot(top.x, top.z)).toBeLessThan(1e-6);
		expect(top.y).toBeCloseTo(SUMMIT, 3);
	});
	it('runs evenly along its length', () => {
		const steps = Array.from({ length: 200 }, (_, i) => trail.at(i / 200).distanceTo(trail.at((i + 1) / 200)));
		expect(Math.max(...steps) / Math.min(...steps)).toBeLessThan(1.1);
	});
	it('has one station for each chapter, in order, none on the summit itself', () => {
		const u = Array.from({ length: 32 }, (_, k) => stationAt(k, 32));
		expect(u[0]).toBeGreaterThan(0);
		expect(u[31]).toBeLessThan(1);
		for (let k = 1; k < 32; k++) expect(u[k]).toBeGreaterThan(u[k - 1]);
	});
	it('stands higher than everything round it', () => {
		for (let x = -14; x <= 14; x += 0.5) for (let z = -6; z <= 10; z += 0.5) if (Math.hypot(x, z) > 1) expect(ground(x, z)).toBeLessThan(SUMMIT);
	});
});

describe('the dust', () => {
	it('lies on the surface it is scattered over, the same way every time', () => {
		const geo = new THREE.TorusGeometry(2, 0.7, 60, 160);
		const [a, b] = [scatter(geo, 500, seeded(7)), scatter(geo, 500, seeded(7))];
		expect(a.points).toEqual(b.points);
		for (let i = 0; i < 500; i++) {
			const [x, y, z] = a.points.slice(3 * i, 3 * i + 3);
			expect(Math.abs(Math.hypot(Math.hypot(x, y) - 2, z) - 0.7)).toBeLessThan(0.01);
			expect(Math.hypot(...a.normals.slice(3 * i, 3 * i + 3))).toBeCloseTo(1, 3);
		}
	});
});
