import { describe, expect, it } from 'vitest';
import { arrange, betti, choose, count, CORNERS, DIM, rank, table, type Table } from './tenTables';

const T = Array.from({ length: DIM }, (_, i) => table(i + 1));

/** the rank mod 2, by column reduction */
function rank2(t: Table): number {
	const low = new Map<number, Set<number>>();
	for (const c of t.entries) {
		const col = new Set(c.map(([i]) => i));
		while (col.size) {
			const l = Math.max(...col);
			const p = low.get(l);
			if (!p) {
				low.set(l, col);
				break;
			}
			for (const i of p) if (!col.delete(i)) col.add(i);
		}
	}
	return low.size;
}

describe('the ten tables of the ten-dimensional sphere', () => {
	it('have a row for every (k−1)-simplex and a column for every k-simplex', () => {
		for (const t of T) {
			expect([t.rows, t.cols]).toEqual([choose(CORNERS, t.k), choose(CORNERS, t.k + 1)]);
			for (const c of t.entries) expect(new Set(c.map(([i]) => i)).size).toBe(t.k + 1);
		}
		expect(T[1].simplices.slice(0, 2)).toEqual([[0, 1, 2], [0, 1, 3]]);
	});
	it('put every entry in its true place: a boundary has no boundary', () => {
		for (let k = 1; k < T.length; k++)
			for (const col of T[k].entries) {
				const sum = new Map<number, number>();
				for (const [i, a] of col) for (const [j, b] of T[k - 1].entries[i]) sum.set(j, (sum.get(j) ?? 0) + a * b);
				expect([...sum.values()].every((v) => v === 0)).toBe(true);
			}
	});
	it('have the ranks that are shown, and leave the homology of a sphere', () => {
		// The rank over ℚ is at least the rank mod 2. And it is no larger, because the ranks of two tables in a row
		// add up to at most the number of simplices between them.
		for (const t of T) expect(rank2(t), `∂${t.k}`).toBe(t.rank);
		for (let k = 1; k < DIM; k++) expect(rank(k) + rank(k + 1)).toBe(count(k));
		expect(Array.from({ length: DIM + 1 }, (_, k) => betti(k))).toEqual([1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1]);
	});
	it('are as empty as the text says', () => {
		const full = T.reduce((s, t) => s + t.rows * t.cols, 0);
		const used = T.reduce((s, t) => s + t.entries.reduce((a, c) => a + c.length, 0), 0);
		expect([full, used]).toEqual([2496120, 24552]);
		expect(used / full).toBeLessThan(0.01);
		expect(Array.from({ length: DIM + 1 }, (_, k) => count(k)).reduce((a, b) => a + b)).toBe(4094);
	});
	it('stand side by side without touching, on a wide page and on a narrow one', () => {
		for (const [w, two] of [[800, false], [340, true]] as const) {
			const { places, height } = arrange(w, two);
			for (const p of places) {
				expect(p.x).toBeGreaterThan(3);
				expect(p.x + p.w).toBeLessThan(w - 3);
				expect(p.y + p.h).toBeLessThan(height);
				const next = places.find((q) => q.k === p.k + 1);
				if (next && Math.abs(next.y + next.h / 2 - p.y - p.h / 2) < 1) expect(next.x - p.x - p.w).toBeGreaterThan(5);
			}
		}
	});
});
