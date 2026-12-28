import { describe, expect, it } from 'vitest';
import { bettiAt } from './ph';
import { clouds, shadowOfTen, upright, type CloudName } from './clouds';

/** all bars that begin or end by the radius R, computed from the points: persistence with columns mod 2 */
function upTo(points: number[][], R: number) {
	const n = points.length;
	const d = (i: number, j: number) => Math.hypot(...points[i].map((v, k) => v - points[j][k])) / 2;
	const D = points.map((_, i) => points.map((_, j) => d(i, j)));
	const next = points.map((_, i) => points.flatMap((_, j) => (j > i && D[i][j] <= R ? [j] : [])));
	const all: { s: number[]; r: number }[] = points.map((_, i) => ({ s: [i], r: 0 }));
	const grow = (s: number[], r: number, more: number[]) => {
		for (const j of more) {
			const q = Math.max(r, ...s.map((i) => D[i][j]));
			const t = [...s, j];
			all.push({ s: t, r: q });
			if (t.length < 4) grow(t, q, more.filter((k) => k > j && D[j][k] <= R));
		}
	};
	for (let i = 0; i < n; i++) grow([i], 0, next[i]);
	all.sort((a, b) => a.r - b.r || a.s.length - b.s.length);
	const at = new Map(all.map((q, i) => [q.s.join(), i]));
	const owner = new Map<number, Set<number>>();
	const born = new Set<number>();
	const bars: [number, number, number][] = [];
	all.forEach(({ s, r }, j) => {
		const col = new Set(s.length > 1 ? s.map((_, m) => at.get(s.filter((_, l) => l !== m).join())!) : []);
		while (col.size) {
			let low = -1;
			for (const i of col) if (i > low) low = i;
			const other = owner.get(low);
			if (!other) {
				owner.set(low, col);
				born.delete(low);
				if (r > all[low].r) bars.push([s.length - 2, all[low].r, r]);
				return;
			}
			for (const i of other) if (!col.delete(i)) col.add(i);
		}
		if (s.length < 4) born.add(j);
	});
	for (const j of born) bars.push([all[j].s.length - 1, all[j].r, Infinity]);
	return bars;
}

describe('the clouds of the first film', () => {
	it('are the sizes that the figure names', () => {
		expect([clouds.torus.points.length, clouds.torus.dim]).toEqual([420, 4]);
		expect([clouds.circle.points.length, clouds.circle.dim]).toEqual([170, 10]);
	});
	it('have, over a long stretch, the homology of a torus and of a circle', () => {
		for (let r = 0.273; r < 0.84; r += 0.01) expect(bettiAt(clouds.torus.bars, r, 2), `${r}`).toEqual([1, 2, 1]);
		for (let r = 0.176; r < 0.82; r += 0.01) expect(bettiAt(clouds.circle.bars, r, 2), `${r}`).toEqual([1, 1, 0]);
	});
	it.each([['torus', 0.28], ['circle', 0.24]] as [CloudName, number][])('%s: the bars belong to these points', (name, R) => {
		// (the stored bars are rounded to half a thousandth)
		const mine = upTo(clouds[name].points, R);
		for (const x of [0.05, 0.08, 0.11, 0.13, 0.15, 0.17, 0.19, 0.21, 0.23, 0.25, 0.27].filter((x) => x < R)) {
			const near = (v: number) => Math.abs(v - x) < 0.0006;
			for (const dim of [0, 1, 2]) {
				const count = mine.filter(([d, b, e]) => d === dim && b <= x && x < e).length;
				const unsure = mine.filter(([d, b, e]) => d === dim && (near(b) || near(e))).length;
				const stored = clouds[name].bars.filter((b) => b.dim === dim && b.birth <= x && x < b.death).length;
				expect(Math.abs(stored - count), `H${dim} at ${x}`).toBeLessThanOrEqual(unsure);
			}
		}
		const long = mine.filter(([d, , e]) => d > 0 && e === Infinity).map(([d, b]) => `${d}:${b.toFixed(2)}`);
		const told = clouds[name].bars.filter((b) => b.dim > 0 && b.birth <= R && b.death > R).map((b) => `${b.dim}:${b.birth.toFixed(2)}`);
		expect(told.sort()).toEqual(long.sort());
	}, 60000);
	it('turning changes no distance: the three directions of the view stay upright', () => {
		const F = upright([[1, 2, 0, 1], [0, 1, 1, 3], [2, 0, 1, 1]]);
		F.forEach((a, i) => F.forEach((b, j) => expect(a.reduce((s, v, k) => s + v * b[k], 0)).toBeCloseTo(i === j ? 1 : 0, 12)));
		shadowOfTen(clouds.circle.points, 3, 1, (i, x, y, z) => {
			const p = clouds.circle.points[i];
			expect([x, y, z].map((v, k) => Math.abs(v - p[k]) < 1e-12)).toEqual([true, true, true]);
		});
	});
});
