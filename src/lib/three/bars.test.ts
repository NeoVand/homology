import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { GlassBar, GlassRing } from './bars';
import { ease, key, lerp, seg, win } from './motion';

/** each triangle faces the way its corners' normals say, and every normal has length 1 */
function facesOutward(mesh: THREE.Group) {
	const g = (mesh.children[1] as THREE.Mesh).geometry;
	const [P, N, I] = [g.attributes.position, g.attributes.normal, g.index!];
	const [a, b, c, n, m] = Array.from({ length: 5 }, () => new THREE.Vector3());
	let seen = 0;
	for (let k = 0; k < I.count; k += 3) {
		a.fromBufferAttribute(P, I.getX(k));
		b.fromBufferAttribute(P, I.getX(k + 1));
		c.fromBufferAttribute(P, I.getX(k + 2));
		n.crossVectors(b.sub(a), c.sub(a));
		if (n.length() < 1e-9) continue; // the tip of a cap
		n.normalize();
		m.set(0, 0, 0);
		for (let j = 0; j < 3; j++) m.add(a.fromBufferAttribute(N, I.getX(k + j)));
		expect(n.dot(m.normalize())).toBeGreaterThan(0.95);
		seen++;
	}
	expect(seen).toBeGreaterThan(1000);
	for (let i = 0; i < N.count; i += 7) expect(m.fromBufferAttribute(N, i).length()).toBeCloseTo(1, 5);
}

describe('bars of glass', () => {
	it('is a bar with round ends, a ball when it has no length, and an arc when it is bent', () => {
		const bar = new GlassBar(0);
		bar.shape(0.47, 0.135, 0);
		facesOutward(bar.mesh);
		const box = new THREE.Box3().setFromBufferAttribute((bar.mesh.children[1] as THREE.Mesh).geometry.attributes.position as THREE.BufferAttribute);
		expect(box.max.x).toBeCloseTo(0.47 + 0.135, 5);
		expect(box.max.y).toBeCloseTo(0.135, 5);
		bar.shape(1.42 * (Math.PI / 8), 0.135, 1 / 1.42);
		facesOutward(bar.mesh);
	});

	it('eight bars bent by an eighth of a turn are the ring', () => {
		const [R, r] = [1.42, 0.3];
		const bar = new GlassBar(0);
		bar.shape((R * Math.PI) / 8, r, 1 / R);
		const P = (bar.mesh.children[1] as THREE.Mesh).geometry.attributes.position;
		const p = new THREE.Vector3();
		let ends = 0;
		for (let i = 0; i < P.count; i++) {
			p.fromBufferAttribute(P, i);
			p.y += R; // the middle of the ring
			const off = Math.hypot(Math.hypot(p.x, p.y) - R, p.z);
			const angle = Math.abs(Math.atan2(p.x, p.y));
			// on the ring as long as it is not in a cap, and the caps begin at an eighth of half a turn
			if (angle < Math.PI / 8 - 1e-6) expect(off).toBeCloseTo(r, 5);
			else ends++;
		}
		expect(ends).toBeGreaterThan(0);
		const ring = new GlassRing(R, 0);
		ring.shape(r);
		facesOutward(ring.mesh);
	});
});

describe('motion', () => {
	it('starts and stops at rest', () => {
		expect([ease(-1), ease(0), ease(0.5), ease(1), ease(2)]).toEqual([0, 0, 0.5, 1, 1]);
		expect(ease(0.01)).toBeLessThan(1e-4);
		expect(seg(3, 2, 4)).toBe(0.5);
		expect(lerp(2, 6, 0.25)).toBe(3);
		expect(win(5, 0, 10)).toBe(1);
		expect(win(11, 0, 10)).toBe(0);
	});

	it('a path goes through its points and never past them', () => {
		const path: [number, number][] = [[0, 1], [1, 3], [2, 3], [4, -2]];
		for (const [x, y] of path) expect(key(x, path)).toBeCloseTo(y, 10);
		expect([key(-5, path), key(9, path)]).toEqual([1, -2]);
		for (let x = 0; x <= 4; x += 0.01) {
			expect(key(x, path)).toBeLessThanOrEqual(3 + 1e-9);
			expect(key(x, path)).toBeGreaterThanOrEqual(-2 - 1e-9);
		}
	});
});
