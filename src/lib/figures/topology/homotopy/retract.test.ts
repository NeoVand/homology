import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { SurfaceCurve } from '$lib/three/surfaces';
import { puncturedTorusModel } from './retract';

describe('the punctured torus', () => {
	const R = 1.5;
	const r = 0.62;
	const { f, offset, square } = puncturedTorusModel(R, r);
	/** distance from the core circle of the tube (the torus lies flat, with y up) */
	const depth = (p: THREE.Vector3) => Math.hypot(Math.hypot(p.x, p.z) - R, p.y);
	it('has its two circles lying just outside the glass (offset −0.016 on this function)', () => {
		for (const path of [(s: number): [number, number] => [s + offset[0], offset[1]], (s: number): [number, number] => [offset[0], s + offset[1]]]) {
			const c = new SurfaceCurve(f, path, -0.016);
			for (let i = 0; i < 40; i++) expect(depth(c.getPoint(i / 40))).toBeCloseTo(r + 0.016, 3);
		}
	});
	it('a (along u) runs round the tube and b (along v) round the hole, as in Chapter 2.2', () => {
		const spread = (path: (s: number) => [number, number]) => {
			const p = Array.from({ length: 60 }, (_, i) => new SurfaceCurve(f, path, 0).getPoint(i / 60));
			return new THREE.Box3().setFromPoints(p).getSize(new THREE.Vector3());
		};
		const a = spread((s) => [s + offset[0], offset[1]]);
		const b = spread((s) => [offset[0], s + offset[1]]);
		expect(a.length()).toBeLessThan(4 * r);
		expect(b.length()).toBeGreaterThan(2 * (R - r) * 1.4);
	});
	it('ends on the edge of the square, where nothing moves', () => {
		for (let i = 0; i < 50; i++) {
			const [u, v] = square(i / 50, 0.3, 1);
			expect(Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5))).toBeCloseTo(0.5);
			const [x, y] = square(i / 50, 1, 0);
			const [x1, y1] = square(i / 50, 1, 0.6);
			expect(Math.hypot(x - x1, y - y1)).toBeLessThan(1e-9);
		}
	});
});
