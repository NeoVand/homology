import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Laid, ball, greatCircle, laidHead, laidLine, on, onBall } from './lay';
import { setGlowFade } from './materials';
import { torus } from './surfaces';

const places = (l: Laid) => {
	const mesh = l.group.children[0] as THREE.Mesh;
	const p = mesh.geometry.attributes.position;
	// (seven to a step; behind them come the two sides of the hair, which is drawn in pixels)
	return Array.from({ length: (7 * p.count) / 9 }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, i));
};

describe('a line that lies in a surface', () => {
	it('never leaves the ball, not even at its soft sides', () => {
		const line = new Laid({ n: 60 }).lay(...greatCircle(new THREE.Vector3(1, 2, 3).normalize(), 1.7));
		for (const p of places(line)) expect(p.length()).toBeCloseTo(1.7, 5);
	});
	it('runs along the great circle: its middle stands at a right angle to the axis', () => {
		const n = new THREE.Vector3(0.3, -1, 0.2).normalize();
		const line = new Laid({ n: 60 }).lay(...greatCircle(n, 1));
		places(line).filter((_, i) => i % 7 === 3).forEach((p) => expect(Math.abs(p.dot(n))).toBeLessThan(1e-6));
	});
	it('is as wide as asked for, measured on the surface', () => {
		const f = ball(1, new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0));
		const line = new Laid({ n: 40, width: 0.01 }).lay(f, (x) => [x, 0.4 * x]);
		const P = places(line);
		for (let i = 0; i <= 40; i++) expect(P[7 * i].distanceTo(P[7 * i + 6])).toBeCloseTo(2 * 4.2 * 0.01, 3);
	});
	it('lies on a ball along any curve, also one that is a little off it, and runs where the curve runs', () => {
		const wavy = (x: number, out: THREE.Vector3) => {
			const [a, b] = [2 * Math.PI * x, 0.3 * Math.sin(6 * Math.PI * x)];
			return out.set(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).multiplyScalar(1.53);
		};
		const line = new Laid({ n: 90 }).lay(...onBall(wavy, 1.5));
		const P = places(line);
		const p = new THREE.Vector3();
		for (const q of P) expect(q.length()).toBeCloseTo(1.5, 5);
		for (let i = 0; i <= 90; i++) expect(P[7 * i + 3].distanceTo(wavy(i / 90, p).setLength(1.5))).toBeLessThan(1e-4);
		for (let i = 0; i <= 90; i++) expect(P[7 * i].distanceTo(P[7 * i + 6])).toBeCloseTo(2 * 4.2 * 0.012, 3);
	});
	it('an open curve on a ball ends where it ends', () => {
		const arc = new THREE.CatmullRomCurve3([0, 0.3, 0.6, 0.9].map((a) => new THREE.Vector3(Math.cos(a), Math.sin(a), 0)));
		const P = places(new Laid({ n: 40 }).lay(...onBall(arc, 1, false)));
		expect(P[3].distanceTo(new THREE.Vector3(1, 0, 0))).toBeLessThan(1e-3);
		expect(P[7 * 40 + 3].distanceTo(new THREE.Vector3(Math.cos(0.9), Math.sin(0.9), 0))).toBeLessThan(1e-3);
		// and it is as wide there as anywhere
		for (let i = 0; i <= 40; i++) expect(P[7 * i].distanceTo(P[7 * i + 6])).toBeCloseTo(2 * 4.2 * 0.012, 3);
	});
	it('takes the surfaces of the book, and can be faded like a tube', () => {
		const g = laidLine(on(torus(1.6, 0.6)), (x) => [x, 0.25], { n: 60, color: 'gold' });
		for (const p of places(g.userData.laid)) expect(Math.hypot(Math.hypot(p.x, p.z) - 1.6, p.y)).toBeCloseTo(0.6, 5);
		setGlowFade(g, 0.5);
		const k = g.children.map((m) => ((m as THREE.Mesh).material as THREE.ShaderMaterial).uniforms.uOpacity.value as number);
		expect(k[1]).toBeCloseTo(0.5, 6);
		expect(k[0]).toBeCloseTo(0.21, 6);
	});
	it('has arrowheads that lie in the surface too: as long as asked for, and they end in a tip', () => {
		const f = on(torus(1.6, 0.6));
		const g = laidHead(f, (x) => [x, 0.1], 0.3, { size: 0.24 });
		const P = places(g.userData.laid);
		for (const p of P) expect(Math.hypot(Math.hypot(p.x, p.z) - 1.6, p.y)).toBeCloseTo(0.6, 5);
		expect(P[3].distanceTo(P[P.length - 4])).toBeCloseTo(0.24, 2);
		expect(P[P.length - 7].distanceTo(P[P.length - 1])).toBeLessThan(1e-3);
		expect(Math.abs(P[0].distanceTo(P[6]) / 4.2 - 2 * 0.42 * 0.24)).toBeLessThan(0.03); // (measured straight, on a bent tube)
	});
	it('can run along places and directions alone: on the surface in its middle, flat across, closed, and it knows where it is', () => {
		const line = new Laid({ n: 200, width: 0.01 }).run((x, p, n) => p.copy(n.set(Math.cos(2 * Math.PI * x), 0, Math.sin(2 * Math.PI * x))).multiplyScalar(1.5));
		const P = places(line);
		for (let i = 0; i <= 200; i++) {
			const m = P[7 * i + 3];
			expect(m.length()).toBeCloseTo(1.5, 5);
			// (the sides stand at a right angle to the direction that stands on the surface)
			expect(Math.abs(P[7 * i].clone().sub(P[7 * i + 6]).dot(m))).toBeLessThan(1e-5);
			expect(P[7 * i].distanceTo(P[7 * i + 6])).toBeCloseTo(2 * 4.2 * 0.01, 4);
		}
		expect(P[3].distanceTo(P[7 * 200 + 3])).toBeLessThan(1e-6);
		expect(line.at(0.25, new THREE.Vector3()).distanceTo(new THREE.Vector3(0, 0, 1.5))).toBeLessThan(1e-3);
	});
	it('has a hair in its middle, for where the surface is seen edge on: at the middle of every step, along the line', () => {
		const line = new Laid({ n: 50 }).lay(...greatCircle(new THREE.Vector3(0, 1, 0), 1));
		const g = (line.group.children[0] as THREE.Mesh).geometry;
		const P = places(line);
		for (let i = 0; i <= 50; i++)
			for (const j of [0, 1]) {
				const k = 7 * 51 + 2 * i + j;
				const middle = new THREE.Vector3().fromBufferAttribute(g.attributes.c as THREE.BufferAttribute, k);
				const along = new THREE.Vector3().fromBufferAttribute(g.attributes.t as THREE.BufferAttribute, k);
				const side = new THREE.Vector3().fromBufferAttribute(g.attributes.position as THREE.BufferAttribute, k);
				expect(middle.distanceTo(P[7 * i + 3])).toBeLessThan(1e-6);
				expect(Math.abs(along.dot(middle))).toBeLessThan(1e-3);
				expect(side.distanceTo(middle)).toBeCloseTo(0.012, 3);
			}
	});
});
