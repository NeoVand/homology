import { describe, expect, it } from 'vitest';
import { eyeModel, N, type Vec3 } from './tribar';
import { tribarGhost, tribarSolid } from './tribarSolid';

const S = tribarSolid(N);
const at = (i: number) => S.position.slice(3 * i, 3 * i + 3) as Vec3;
const sub = (a: Vec3, b: Vec3) => a.map((v, i) => v - b[i]) as Vec3;
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The surface that is seen first from the eye far away in the direction (1, 1, 1): the way it looks, or null. */
function seen(p: Vec3): { axis: number; depth: number } | null {
	const dir: Vec3 = [1, 1, 1];
	let best: { axis: number; depth: number } | null = null;
	for (let i = 0; i < S.index.length; i += 3) {
		const [a, b, c] = [0, 1, 2].map((k) => at(S.index[i + k]));
		const [u, v] = [sub(b, a), sub(c, a)];
		const n = cross(u, v);
		const facing = dot(n, dir);
		if (facing <= 1e-9) continue; // (only its front is drawn)
		const s = dot(sub(a, p), n) / facing;
		const q: Vec3 = [p[0] + s, p[1] + s, p[2] + s];
		const inside = [[a, b], [b, c], [c, a]].every(([x, y]) => dot(cross(sub(y, x), sub(q, x)), n) >= -1e-9);
		if (inside && (!best || s > best.depth)) best = { axis: S.axis[S.index[i]], depth: s };
	}
	return best;
}
// The third of a turn of the picture that takes each corner to the next: x → y → z → x, about the centre of the triangle.
const turn = (p: Vec3): Vec3 => [p[2] + N, p[0], p[1]];

describe('the real solid behind the impossible triangle', () => {
	it('looks the same after a third of a turn: its three corners are alike', () => {
		let hits = 0;
		for (let i = -3; i <= 2 * N + 4; i += 0.37)
			for (let j = -3; j <= N + 4; j += 0.41) {
				const p: Vec3 = [i + 0.013, j + 0.029, 0];
				// (points within a hair of an edge are left out: the faces overlap there)
				const around = [[0, 0], [0.04, 0], [-0.04, 0], [0, 0.04], [0, -0.04]].map(([a, b]) => seen([p[0] + a, p[1] + b, 0])?.axis ?? -1);
				if (new Set(around).size > 1) continue;
				const [a, b] = [around[0], seen(turn(p))?.axis ?? -1];
				const c = seen(turn(turn(p)))?.axis ?? -1;
				expect([b, c], `${p}`).toEqual(a < 0 ? [-1, -1] : [(a + 1) % 3, (a + 2) % 3]);
				if (a >= 0) hits++;
			}
		expect(hits).toBeGreaterThan(200);
	});
	it('is open: where it seems to close, the two ends are N steps apart along the line of sight', () => {
		for (const x of [0.1, 0.5, 0.9]) {
			const [first, last] = [seen([x, 1, 0.06])!, seen([x, 1, -0.06])!];
			expect([first.axis, last.axis]).toEqual([1, 1]);
			expect(first.depth).toBeCloseTo(0, 9);
			expect(last.depth).toBeCloseTo(N, 9);
		}
	});
	it('the ghost is the first beam, shrunk towards the eye by μ', () => {
		const { E, mu } = eyeModel(8000);
		expect(mu).toBeGreaterThan(0.998);
		expect(mu).toBeLessThan(0.999);
		const beam = [[0, 0, 0], [N + 1, 0, 0], [N + 1, 1, 1], [0, 1, 1]] as Vec3[];
		const drawn = tribarGhost(N).faces.flat();
		for (const p of beam) {
			const q = p.map((v, k) => E[k] + mu * (v - E[k])) as Vec3;
			// a fiftieth of a cube at the far end: seen from the side, no difference
			expect(Math.min(...drawn.map((d) => Math.hypot(...sub(d, q))))).toBeLessThan(0.02);
		}
	});
	it('the faces of the ghost look outward', () => {
		const G = tribarGhost(N);
		const middle: Vec3 = [N + (N + 1) / 2, N + 0.5, N + 0.5];
		for (const f of G.faces.slice(3)) expect(dot(cross(sub(f[1], f[0]), sub(f[2], f[0])), sub(f[0], middle))).toBeGreaterThan(0);
		const wedge: Vec3 = [N + 0.5, N + 0.25, N - 0.25];
		for (const f of G.faces.slice(0, 3)) expect(dot(cross(sub(f[1], f[0]), sub(f[2], f[0])), sub(f[0], wedge))).toBeGreaterThan(0);
	});
});
