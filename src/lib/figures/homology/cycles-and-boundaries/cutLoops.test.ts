import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { opening, patchEdge, pieces, Pose, R, r, SMALL, sizeAt, sphereLoop, THIRD, TorusAt, type Kind } from './cutLoops';

const TAU = 2 * Math.PI;
const v3 = () => new THREE.Vector3();
const length = (at: (s: number) => THREE.Vector3, n = 1500) =>
	Array.from({ length: n }, (_, i) => at(i / n).distanceTo(at((i + 1) / n))).reduce((x, y) => x + y);

describe('how many pieces', () => {
	it('on the sphere always two, wherever the loop is and however it is wiggled', () => {
		for (const x of [0, 0.2, 0.5, 0.8, 1]) for (const wiggle of [0, 0.5, 1]) expect(pieces({ surface: 'sphere', at: sizeAt(x), wiggle })).toBe(2);
	});
	it('on the torus two for a small loop, one for the other two loops and for both at once', () => {
		for (const wiggle of [0, 1]) {
			expect(pieces({ surface: 'torus', kind: 'small', wiggle })).toBe(2);
			for (const kind of ['tube', 'long', 'both'] as Kind[]) expect(pieces({ surface: 'torus', kind, wiggle })).toBe(1);
			expect(pieces({ surface: 'torus', kind: 'both', third: true, wiggle })).toBe(2);
		}
	});
});

describe('the loops', () => {
	it('stay on the sphere, away from both poles', () => {
		for (const x of [0, 0.3, 1]) for (let i = 0; i < 200; i++) {
			const c = sphereLoop((TAU * i) / 200, sizeAt(x), 1);
			expect(c).toBeGreaterThan(0.15);
			expect(c).toBeLessThan(Math.PI - 0.15);
		}
	});
	it('a patch stays inside the square whose sides are the two cuts', () => {
		for (const p of [SMALL, THIRD])
			for (let i = 0; i < 200; i++) for (const q of patchEdge(p, (TAU * i) / 200, 1, [0, 0])) {
				expect(q).toBeGreaterThan(0.02);
				expect(q).toBeLessThan(0.98);
			}
	});
});

describe('the torus that is cut', () => {
	it('closed, it is a torus, and the two edges of each cut are one line', () => {
		const T = new TorusAt();
		for (const wiggle of [0, 1]) {
			T.strayA = T.strayB = wiggle;
			for (let i = 0; i <= 20; i++) {
				const p = T.place(i / 20, (7 * i) % 20 / 20, v3());
				expect(Math.hypot(Math.hypot(p.x, p.z) - R, p.y)).toBeCloseTo(r, 6);
				expect(T.place(0, i / 20, v3()).distanceTo(T.place(1, i / 20, v3()))).toBeLessThan(2e-3);
				expect(T.place(i / 20, 0, v3()).distanceTo(T.place(i / 20, 1, v3()))).toBeLessThan(2e-3);
			}
		}
	});
	it('keeps its lengths: round the tube, and along its middle', () => {
		const T = new TorusAt();
		for (const x of [0, 0.3, 0.7, 1]) {
			T.open(opening('long', x));
			expect(length((s) => T.place(0.2, s, v3()))).toBeCloseTo(TAU * r, 3);
			T.open(opening('both', x));
			expect(length((s) => T.place(0.2, s, v3()))).toBeCloseTo(TAU * r, 3);
		}
	});
	it('both cuts make it a flat sheet, as long as the torus is round and as wide as its tube', () => {
		const T = new TorusAt();
		T.open(opening('both', 1));
		const [o, e1, e2] = [T.place(0, 0, v3()), T.place(1, 0, v3()), T.place(0, 1, v3())];
		const n = e1.clone().sub(o).cross(e2.clone().sub(o)).normalize();
		for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) expect(Math.abs(T.place(i / 10, j / 10, v3()).sub(o).dot(n))).toBeLessThan(0.04);
		expect(e1.distanceTo(o) / (TAU * R)).toBeCloseTo(1, 1);
		expect(e2.distanceTo(o)).toBeCloseTo(TAU * r, 2);
	});
	it('the direction that stands on it does so at every moment', () => {
		const T = new TorusAt();
		for (const kind of ['tube', 'long', 'both'] as Kind[])
			for (const x of [0, 0.5, 1]) {
				T.open(opening(kind, x));
				const n = v3();
				const p = T.place(0.3, 0.6, v3(), n);
				for (const [da, db] of [[1e-5, 0], [0, 1e-5]]) expect(Math.abs(T.place(0.3 + da, 0.6 + db, v3()).sub(p).normalize().dot(n))).toBeLessThan(1e-3);
			}
	});
	it('the long cut opens it without running into itself at the axis', () => {
		const T = new TorusAt();
		for (const x of [0.3, 0.6, 1]) {
			T.open(opening('long', x));
			for (let i = 0; i <= 40; i++) {
				const p = T.place(0, i / 40, v3());
				expect(Math.hypot(p.x, p.z)).toBeGreaterThan(0.1);
			}
		}
	});
	it('stays whole in the picture at every moment', () => {
		const eye = new THREE.Vector3(0, 3.3, 6);
		const half: [number, number] = [3, 1.9];
		const pose = new Pose(eye, half);
		const T = new TorusAt();
		const to = eye.clone().normalize();
		const right = v3().set(0, 1, 0).cross(to).normalize();
		const up = to.clone().cross(right);
		for (const kind of ['tube', 'long', 'both'] as Kind[])
			for (let i = 0; i <= 30; i++) {
				T.open(opening(kind, i / 30));
				pose.show(T, kind, i / 30);
				for (let j = 0; j <= 20; j++) for (let k = 0; k <= 20; k++) {
					const p = T.place(j / 20, k / 20, v3());
					const near = eye.length() / (eye.length() - p.dot(to));
					expect(Math.abs(near * p.dot(right)), `${kind} ${i}`).toBeLessThan(1.1 * half[0]);
					expect(Math.abs(near * p.dot(up)), `${kind} ${i}`).toBeLessThan(1.1 * half[1]);
				}
			}
	});
});
