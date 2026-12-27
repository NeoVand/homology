import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { surfaceGeometry, torus } from '$lib/three/surfaces';
import { openPatch } from './three-extras';

describe('a torus with a disk taken out', () => {
	const f = torus(1.6, 0.62);
	const [uc, vc, du, dv] = [0.14, 0.25, 0.034, 0.088];
	const whole = surfaceGeometry(f, 180, 72);
	const g = openPatch(surfaceGeometry(f, 180, 72), f, uc, vc, du, dv);
	const uv = g.attributes.uv;
	const from = (k: number) => Math.hypot((uv.getX(k) - uc) / du, (uv.getY(k) - vc) / dv);
	const used = new Set(Array.from(g.index!.array));

	it('has nothing left inside the loop, and everything outside it', () => {
		for (const k of used) expect(from(k)).toBeGreaterThan(1 - 1e-5);
		const area = (q: THREE.BufferGeometry) => {
			let sum = 0;
			const c = q.index!;
			const v = (i: number) => [q.attributes.uv.getX(c.getX(i)), q.attributes.uv.getY(c.getX(i))];
			for (let i = 0; i < c.count; i += 3) {
				const [a, b, d] = [v(i), v(i + 1), v(i + 2)];
				sum += Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (d[0] - a[0]) * (b[1] - a[1])) / 2;
			}
			return sum;
		};
		expect(area(whole)).toBeCloseTo(1, 6);
		expect(Math.abs(area(whole) - area(g) - Math.PI * du * dv) / (Math.PI * du * dv)).toBeLessThan(0.03);
	});
	it('has one rim, a closed line that lies on the loop and on the torus', () => {
		const edges = new Map<string, [number, number]>();
		const c = g.index!;
		for (let i = 0; i < c.count; i += 3)
			for (const [a, b] of [[0, 1], [1, 2], [2, 0]].map(([x, y]) => [c.getX(i + x), c.getX(i + y)] as [number, number])) {
				const key = `${Math.min(a, b)},${Math.max(a, b)}`;
				if (edges.has(key)) edges.delete(key);
				else edges.set(key, [a, b]);
			}
		const rim = [...edges.values()].filter(([a, b]) => Math.max(from(a), from(b)) < 1.5); // (the others are the seam of the parametrisation)
		const next = new Map(rim);
		expect(next.size).toBe(rim.length);
		let [k, n] = [rim[0][0], 0];
		do {
			expect(from(k)).toBeCloseTo(1, 4);
			const p = new THREE.Vector3().fromBufferAttribute(g.attributes.position as THREE.BufferAttribute, k);
			expect(Math.hypot(Math.hypot(p.x, p.z) - 1.6, p.y)).toBeCloseTo(0.62, 5);
			k = next.get(k)!;
			n++;
		} while (k !== rim[0][0] && n < 500);
		expect(n).toBe(rim.length);
	});
});
