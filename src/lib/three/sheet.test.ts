import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { depthFor, endlessSaddle, flat, hat, saddle, straightest, type Bend } from './sheet';

const TAU = 2 * Math.PI;
/** the length of a short step on the bent paper, over its length on the flat one */
function stretch(bend: Bend, a: number, r: number, da: number, dr: number) {
	const [p, q] = [bend(a - da / 2, r - dr / 2, new THREE.Vector3()), bend(a + da / 2, r + dr / 2, new THREE.Vector3())];
	return p.distanceTo(q) / Math.hypot(r * da, dr);
}
const even = (bend: Bend, from: number, to: number) => {
	for (let i = 0; i < 40; i++) {
		const a = from + ((to - from) * (i + 0.5)) / 40;
		for (const r of [0.2, 0.7, 1.3])
			for (const [da, dr] of [[1e-3, 0], [0, 1e-3], [1e-3, 1e-3], [1e-3, -5e-4]]) expect(stretch(bend, a, r, da, dr)).toBeCloseTo(1, 5);
	}
};

describe('bending paper', () => {
	it('keeps every length: flat, hat (open and closed), saddle', () => {
		even(flat, -Math.PI, Math.PI);
		const paper = TAU - 1.3;
		for (const taken of [paper, paper + 0.6, TAU]) even(hat(paper, taken), -paper / 2, paper / 2);
		for (const extra of [0.3, 1.3, 2.1]) even(saddle(depthFor(TAU + extra)), 0, TAU + extra);
	});
	it('closes the hat: its two edges lie in one line, in front', () => {
		const paper = TAU - 1.3;
		const h = hat(paper, TAU);
		const [p, q] = [h(-paper / 2, 1, new THREE.Vector3()), h(paper / 2, 1, new THREE.Vector3())];
		expect(p.distanceTo(q)).toBeLessThan(1e-9);
		expect(p.z).toBeGreaterThan(0);
		expect(p.x).toBeCloseTo(0, 9);
	});
	it('a hat that is not closed yet is flat paper with a gap in front', () => {
		const paper = TAU - 1.3;
		const p = hat(paper, paper)(0.4, 1, new THREE.Vector3());
		const q = flat(Math.PI + 0.4, 1, new THREE.Vector3());
		expect(p.distanceTo(q)).toBeLessThan(1e-9);
	});
	it('the saddle has room for exactly the paper that was asked for, and comes back to where it began', () => {
		for (const extra of [0.2, 1, 2]) {
			const s = saddle(depthFor(TAU + extra));
			expect(s(0, 1, new THREE.Vector3()).distanceTo(s(TAU + extra, 1, new THREE.Vector3()))).toBeLessThan(1e-6);
			expect(s(0, 1, new THREE.Vector3()).y).toBeLessThan(0);
			expect(s((TAU + extra) / 4, 1, new THREE.Vector3()).y).toBeGreaterThan(0);
		}
	});
});

describe('straightest lines', () => {
	it('the endless saddle is a saddle around each of its points', () => {
		const h = 1e-3;
		const f = endlessSaddle;
		for (let x = 0; x <= 30; x += 0.5)
			for (let z = 0; z <= 30; z += 0.5) {
				const xx = (f(x + h, z) - 2 * f(x, z) + f(x - h, z)) / (h * h);
				const zz = (f(x, z + h) - 2 * f(x, z) + f(x, z - h)) / (h * h);
				const xz = (f(x + h, z + h) - f(x + h, z - h) - f(x - h, z + h) + f(x - h, z - h)) / (4 * h * h);
				expect(xx * zz - xz * xz).toBeLessThan(0);
			}
	});
	it('are straight on a flat sheet', () => {
		const p = straightest(() => 0, [0.3, -0.2], 0.7, 2);
		const [x, z] = p[p.length - 1];
		expect(Math.atan2(z + 0.2, x - 0.3)).toBeCloseTo(0.7, 9);
	});
	it('on a saddle they bend only out of the surface, never to the side', () => {
		const at = ([x, z]: [number, number]) => new THREE.Vector3(x, endlessSaddle(x, z), z);
		const p = straightest(endlessSaddle, [0, -0.7], 0.3, 4, 0.01).map(at);
		for (let i = 20; i < p.length - 20; i += 17) {
			const bend = p[i + 10].clone().add(p[i - 10]).addScaledVector(p[i], -2);
			const along = p[i + 10].clone().sub(p[i - 10]).normalize();
			const [x, z, h] = [p[i].x, p[i].z, 1e-4];
			const n = new THREE.Vector3(endlessSaddle(x - h, z) - endlessSaddle(x + h, z), 2 * h, endlessSaddle(x, z - h) - endlessSaddle(x, z + h)).normalize();
			expect(Math.abs(bend.dot(n.clone().cross(along)))).toBeLessThan(0.02 * bend.length() + 1e-6);
		}
	});
});
