import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { bottle, cylinder, sphere, SurfaceCurve, surfaceGeometry, torus, weldNormals } from './surfaces';

describe('curves on closed surfaces', () => {
	const d = 0.02;
	const ts = Array.from({ length: 37 }, (_, i) => i / 36);

	it('lie outside a torus, not inside the tube', () => {
		const [R, r] = [1.6, 0.62];
		for (const [p, q] of [
			[0, 1],
			[1, 0],
			[2, 3]
		])
			for (const t of ts) {
				const x = new SurfaceCurve(torus(R, r), (s) => [0.13 + p * s, 0.07 + q * s], d).getPoint(t);
				const toCore = Math.hypot(Math.hypot(x.x, x.z) - R, x.y);
				expect(toCore).toBeCloseTo(r + d, 4);
			}
	});

	it('lie outside a cylinder and a sphere', () => {
		for (const t of ts) {
			const c = new SurfaceCurve(cylinder(0.8, 3), (s) => [s, 0.4], d).getPoint(t);
			expect(Math.hypot(c.x, c.z)).toBeCloseTo(0.8 + d, 4);
			const s = new SurfaceCurve(sphere(1.4), (s) => [s, 0.35], d).getPoint(t);
			expect(s.distanceTo(new THREE.Vector3())).toBeCloseTo(1.4 + d, 4);
		}
	});
});

describe('closed surfaces', () => {
	it('the bottle closes up, with the tube reversed', () => {
		const f = bottle(0.66);
		const [a, b] = [new THREE.Vector3(), new THREE.Vector3()];
		let same = 0;
		for (let i = 0; i < 24; i++) {
			f(0, i / 24, a);
			f(1, (1.5 - i / 24) % 1, b);
			expect(a.distanceTo(b)).toBeLessThan(1e-9);
			f(1, i / 24, b);
			if (a.distanceTo(b) < 1e-6) same++;
		}
		expect(same).toBeLessThan(4);
	});

	it('welding leaves one normal at each place', () => {
		const g = weldNormals(surfaceGeometry(sphere(1), 24, 12));
		const [p, n] = [g.attributes.position, g.attributes.normal];
		const seen = new Map<string, THREE.Vector3>();
		for (let i = 0; i < p.count; i++) {
			const k = [p.getX(i), p.getY(i), p.getZ(i)].map((x) => Math.round(x * 2e4)).join();
			const v = new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i));
			expect(v.length()).toBeCloseTo(1, 5);
			if (seen.has(k)) expect(v.distanceTo(seen.get(k)!)).toBeLessThan(1e-6);
			else seen.set(k, v);
		}
		expect(seen.size).toBeLessThan(p.count);
	});
});
