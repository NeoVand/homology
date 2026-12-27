import { describe, expect, it } from 'vitest';
import { holeRim, JoinedTori } from './connectedSum';
import { eulerCharacteristic, torusField } from './implicit';

const J = new JoinedTori(0.05);
const { mesh } = J;
const P = new Float32Array(mesh.positions.length);
const N = new Float32Array(mesh.positions.length);

/** triangles that face the wrong way, and the longest edge */
function look(positions: Float32Array, normals: Float32Array, upTo = mesh.indices.length) {
	let turned = 0;
	let longest = 0;
	for (let t = 0; t < upTo; t += 3) {
		const [a, b, c] = [0, 1, 2].map((e) => 3 * mesh.indices[t + e]);
		const u = [0, 1, 2].map((d) => positions[b + d] - positions[a + d]);
		const w = [0, 1, 2].map((d) => positions[c + d] - positions[a + d]);
		const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
		if (n[0] * normals[a] + n[1] * normals[a + 1] + n[2] * normals[a + 2] < -1e-7) turned++;
		longest = Math.max(longest, Math.hypot(...u), Math.hypot(...w));
	}
	return { turned, longest };
}

describe('the connected sum of two tori, as one moving surface', () => {
	it('is a surface of genus two from the moment the tube has grown together', () => {
		expect(eulerCharacteristic(mesh)).toBe(-2);
		expect(J.closing).toBeLessThan(mesh.indices.length);
		expect(J.closing).toBeGreaterThan(0.95 * mesh.indices.length);
	});

	it('starts as the two tori with a round hole in each', () => {
		J.grow(0, P, N);
		const { c, R, r } = J.cs;
		const torus = torusField(c, 0, R, r);
		let off = 0;
		let inside = Infinity;
		for (let t = 0; t < J.closing; t++) {
			const i = 3 * mesh.indices[t];
			off = Math.max(off, Math.abs(torus(Math.abs(P[i]), P[i + 1], P[i + 2])));
			inside = Math.min(inside, Math.hypot(Math.abs(P[i]) - J.cs.facing, P[i + 1], P[i + 2]));
		}
		expect(off).toBeLessThan(2e-3);
		expect(inside).toBeGreaterThan(J.hole - 2e-3);
	});

	it('grows the tube evenly, with its two free edges meeting in the middle', () => {
		let before = Infinity;
		const ring = new Float32Array(3 * 40);
		for (const s of [0, 0.25, 0.5, 0.75, 0.99]) {
			J.grow(s, P, N);
			expect(look(P, N, J.closing).longest).toBeLessThan(0.12);
			J.circle(s, s, 1, 40, ring);
			const x = Math.max(...Array.from({ length: 40 }, (_, k) => ring[3 * k]));
			expect(x).toBeLessThan(before);
			before = x;
		}
		J.circle(1, 1, -1, 40, ring);
		for (let k = 0; k < 40; k++) {
			expect(Math.abs(ring[3 * k])).toBeLessThan(2e-3);
			expect(Math.hypot(ring[3 * k + 1], ring[3 * k + 2])).toBeCloseTo(J.cs.tube, 3);
		}
	});

	it('is smoothed into the surface of genus two without folding on the way', () => {
		// worked out in small bits, as in the figure
		expect(J.prepare(1)).toBe(false);
		while (!J.prepare(5));
		const end = J.finish();
		let off = 0;
		for (let i = 0; i < end.positions.length; i += 3) off = Math.max(off, Math.abs(J.g2.f(end.positions[i], end.positions[i + 1], end.positions[i + 2])));
		expect(off).toBeLessThan(1e-3);
		for (const m of [0, 0.25, 0.5, 0.75, 1]) {
			J.smoothOut(m, P, N);
			const { turned, longest } = look(P, N);
			expect(turned).toBe(0);
			expect(longest).toBeLessThan(0.3);
		}
	}, 30000);

	it('shows the circle along which the two pieces meet, all the way', () => {
		const ring = new Float32Array(3 * 72);
		for (const m of [0, 0.5, 1]) {
			J.smoothOut(m, P, N);
			J.seam(P, 72, ring);
			for (let k = 0; k < 72; k++) {
				const [y, z] = [ring[3 * k + 1], ring[3 * k + 2]];
				if (m === 0) expect(Math.hypot(y, z)).toBeCloseTo(J.cs.tube, 2);
				if (m === 1) expect(Math.abs(J.g2.f(0, y, z))).toBeLessThan(0.02);
				const j = 3 * ((k + 1) % 72);
				expect(Math.hypot(ring[j + 1] - y, ring[j + 2] - z)).toBeLessThan(0.2);
			}
		}
	});

	it('opens a round hole of any size in a torus', () => {
		const f = torusField(0, 0, 1, 0.42);
		for (const radius of [0.02, 0.1, 0.36])
			for (let a = 0; a < 6; a++) {
				const p = holeRim(1, 0.42, radius, a, [0, 0, 0]);
				expect(Math.abs(f(...p))).toBeLessThan(1e-6);
				expect(Math.hypot(p[0] + 1.42, p[1], p[2])).toBeCloseTo(radius, 6);
			}
	});
});
