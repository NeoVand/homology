import { describe, expect, it } from 'vitest';
import { torusGrid } from './complexes';
import { addChains, loopChain } from './chains';
import { passes, readings, sumTeX, total } from './gates';
import { triBoundary } from './homologous';

const { K, L } = torusGrid();
const phi = passes(L, 0, 2.68);
const psi = passes(L, 1, 2.32);
const read = (z: number[]) => [total(readings(phi, z)), total(readings(psi, z))];

describe('the two gates on the torus', () => {
	it('each gate is passed by six edges of the grid: three straight, three slanted', () => {
		for (const g of [phi, psi]) {
			expect(new Set(g.map((p) => p.e)).size).toBe(6);
			expect(g.filter((p) => p.copy)).toHaveLength(1);
			// both pictures of a glued edge are counted alike
			for (const p of g) expect(g.filter((q) => q.e === p.e).every((q) => q.sign === p.sign)).toBe(true);
		}
	});
	it('a passes only the first, b only the second', () => {
		expect(read(loopChain(K, [0, 1, 2]))).toEqual([1, 0]);
		expect(read(loopChain(K, [0, 3, 6]))).toEqual([0, 1]);
	});
	it('no triangle can change a counter', () => {
		for (let t = 0; t < 18; t++) expect(read(triBoundary(K, t))).toEqual([0, 0]);
	});
	it('the triangle named in the text passes the first gate there and back', () => {
		const rim = loopChain(K, [2, 0, 3]);
		expect(readings(phi, rim).sort()).toEqual([-1, 1]);
		expect(rim.every((x, i) => Math.abs(x) === Math.abs(triBoundary(K, K.indexOf([0, 2, 3]))[i]))).toBe(true);
	});
	it('writes the sum out', () => {
		expect(sumTeX([1, -1, 1])).toBe('1 - 1 + 1 = 1');
		expect(sumTeX([])).toBe('0');
		expect(sumTeX([-2])).toBe('-2');
		expect(read(addChains(loopChain(K, [0, 1, 2]), loopChain(K, [0, 3, 6])))).toEqual([1, 1]);
	});
});
