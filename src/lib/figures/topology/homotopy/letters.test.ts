import { describe, expect, it } from 'vitest';
import { letters, order, root, skeleton } from './letters';
import type { Pt } from './geom';

const len = (p: Pt[]) => p.slice(1).reduce((s, a, i) => s + Math.hypot(a[0] - p[i][0], a[1] - p[i][1]), 0);
const near = (a: Pt, b: Pt, eps = 1e-6) => Math.hypot(a[0] - b[0], a[1] - b[1]) < eps;

/** b₁ = E − V + c of the graph the strokes of a letter make (vertices: the ends of strokes, joined where they touch) */
function loopsOf(ch: string): number {
	const strokes = skeleton(ch, 0);
	const verts: Pt[] = [];
	const id = (p: Pt) => {
		const i = verts.findIndex((v) => near(v, p, 0.5));
		return i >= 0 ? i : verts.push(p) - 1;
	};
	const edges = strokes.map((s) => [id(s[0]), id(s[s.length - 1])]);
	const parent = verts.map((_, i) => i);
	const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
	for (const [a, b] of edges) parent[find(a)] = find(b);
	// (a whisker that hangs on the middle of a loop counts here as a piece of its own, which changes nothing)
	return edges.length - verts.length + new Set(verts.map((_, i) => find(i))).size;
}

describe('letters up to homotopy', () => {
	it('have as many loops as their family says', () => {
		expect(order.length).toBe(Object.keys(letters).length);
		for (const ch of order) expect(loopsOf(ch), ch).toBe(letters[ch].kind);
	});
	it('without loops, are reeled in to one point', () => {
		for (const ch of order.filter((c) => letters[c].kind === 0)) {
			for (const q of [0, 0.4, 0.9]) for (const w of skeleton(ch, q)) expect(near(w[0], root(ch, q))).toBe(true);
			expect(near(root(ch, 1), [50, 71])).toBe(true);
			expect(skeleton(ch, 1)).toEqual([]);
			expect(skeleton(ch, 0.95).every((s) => len(s) < 8)).toBe(true);
		}
	});
	it('with a loop, end as a round circle; B ends as an 8', () => {
		for (const ch of order.filter((c) => letters[c].kind === 1)) {
			const s = skeleton(ch, 1);
			expect(s.length).toBe(1);
			expect(near(s[0][0], s[0][s[0].length - 1], 1e-3)).toBe(true);
			for (const p of s[0]) expect(Math.hypot(p[0] - 50, p[1] - 71)).toBeCloseTo(30, 3);
		}
		const [up, down, bar] = skeleton('B', 1);
		expect(near(bar[0], bar[1], 1e-3)).toBe(true);
		expect(near(up[0], down[0], 1e-3)).toBe(true);
	});
	it('the two halves of B share the ends of the bar at every moment', () => {
		for (const q of [0, 0.3, 0.7, 1]) {
			const [up, down, bar] = skeleton('B', q);
			expect(near(up[0], down[0], 1e-6) && near(up[0], bar[0], 1e-6)).toBe(true);
			expect(near(up[up.length - 1], down[down.length - 1], 1e-6) && near(up[up.length - 1], bar[1], 1e-6)).toBe(true);
		}
	});
	it('a loop never crosses its own middle while it is rounded off', () => {
		for (const ch of ['A', 'D', 'O', 'P', 'R'])
			for (const q of [0.5, 0.7, 0.9]) {
				const p = skeleton(ch, q).at(-1)!;
				const c: Pt = [p.reduce((s, a) => s + a[0], 0) / p.length, p.reduce((s, a) => s + a[1], 0) / p.length];
				expect(Math.min(...p.map((a) => Math.hypot(a[0] - c[0], a[1] - c[1])))).toBeGreaterThan(12);
			}
	});
});
