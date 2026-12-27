import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { torus } from '$lib/three/surfaces';
import { clearOfTorus, CutOpen, drawn, wander } from './openTorus';

const [R, r, U0, V0] = [1.6, 0.62, 0.14, 0.25];
const loops: [number, number][] = [[0, 1], [1, 0], [1, 1], [2, 3], [3, 2], [4, 1], [4, 3]];
const v3 = () => new THREE.Vector3();

describe('the torus cut open', () => {
	it('starts as the whole torus, with its two edges on the loop', () => {
		const f = torus(R, r);
		for (const [p, q] of loops) {
			const c = new CutOpen(R, r, p, q, U0, V0);
			for (const a of [0, 0.21, 0.7])
				for (const b of [0, 0.3, 0.5, 1]) {
					const want = v3();
					f(...c.uv(a, b), want);
					expect(c.place(a, b, 0, v3(), v3()).distanceTo(want), `${p},${q} at ${a},${b}`).toBeLessThan(1e-9);
				}
			// the same place on either edge, somewhere along the loop
			const edge = c.place(0.3, 1, 0, v3(), v3());
			const near = Math.min(...Array.from({ length: 4000 }, (_, i) => c.place(i / 4000, 0, 0, v3(), v3()).distanceTo(edge)));
			expect(near).toBeLessThan(0.02);
		}
	});
	it('opens into one piece whose edges are apart, and keeps the length of what it bends', () => {
		for (const [p, q] of loops) {
			const c = new CutOpen(R, r, p, q, U0, V0);
			let gap = Infinity;
			for (let i = 0; i < 300; i++) for (let j = 0; j < 300; j += 1) gap = Math.min(gap, c.place(i / 300, 0, 1, v3(), v3()).distanceTo(c.place(j / 300, 1, 1, v3(), v3())));
			expect(gap, `${p},${q}`).toBeGreaterThan(0.15);
		}
		const length = (at: (s: number) => THREE.Vector3) => Array.from({ length: 2000 }, (_, i) => at(i / 2000).distanceTo(at((i + 1) / 2000))).reduce((x, y) => x + y);
		const mer = new CutOpen(R, r, 0, 1, U0, V0);
		const lon = new CutOpen(R, r, 1, 0, U0, V0);
		for (const x of [0, 0.4, 1]) {
			// the top of the tube is as far from the axis as its core: its length is that of the core circle
			expect(length((s) => mer.place(0, s, x, v3(), v3()))).toBeCloseTo(2 * Math.PI * R, 3);
			expect(length((s) => lon.place(0, s, x, v3(), v3()))).toBeCloseTo(2 * Math.PI * r, 3);
		}
	});
	it('has normals that stand on the surface', () => {
		for (const [p, q] of loops)
			for (const x of [0, 0.5, 1]) {
				const c = new CutOpen(R, r, p, q, U0, V0);
				const n = v3();
				const o = c.place(0.3, 0.4, x, v3(), n);
				for (const [da, db] of [[1e-5, 0], [0, 1e-5]]) expect(Math.abs(c.place(0.3 + da, 0.4 + db, x, v3(), v3()).sub(o).normalize().dot(n))).toBeLessThan(1e-3);
				expect(c.place(0.3, 0.4, x, v3(), v3(), 0.1).sub(o).distanceTo(n.multiplyScalar(0.1))).toBeLessThan(1e-9);
			}
	});
});

describe('the line that finds its way round', () => {
	it('goes back once, and closes up', () => {
		const xs = Array.from({ length: 401 }, (_, i) => wander(i / 400, 5));
		expect([xs[0], xs[400]]).toEqual([0, 1]);
		const turns = xs.slice(2).filter((x, i) => (x - xs[i + 1]) * (xs[i + 1] - xs[i]) < -1e-12).length;
		expect(turns).toBe(2);
		for (let i = 1; i <= 100; i++) expect(wander(i / 100, 1)).toBeGreaterThan(wander((i - 1) / 100, 1));
	});
	it('draws the loop on the first lap and takes it away on the second', () => {
		expect(drawn(0)).toEqual([0, 0]);
		expect(drawn(0.5)).toEqual([0, 0.5]);
		expect(drawn(1)).toEqual([0, 1]);
		expect(drawn(1.25)).toEqual([0.25, 1]);
		expect(drawn(2)).toEqual([1, 1]);
		expect(drawn(3)).toEqual([0, 1]);
	});
	it('its light is dimmed behind the torus and bright before it', () => {
		const eye = new THREE.Vector3(0, 0, 8);
		expect(clearOfTorus(eye, new THREE.Vector3(0, 0, 2.24), R, r)).toBeCloseTo(1, 2);
		expect(clearOfTorus(eye, new THREE.Vector3(0, 0, -2.24), R, r)).toBeCloseTo(0.16, 5);
	});
});
