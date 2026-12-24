import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { cylinder, sphere, SurfaceCurve, torus } from './surfaces';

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
