import { describe, expect, it } from 'vitest';
import { homology } from '$lib/math/homology';
import { torusGrid, kleinGrid, projectivePlane } from '../homology-groups/complexes';
import { dd, groups, normalForm, twoTriangles } from './cells';

describe('surfaces from two triangles', () => {
	it('the boundary of a boundary is zero', () => {
		for (const k of ['torus', 'klein', 'rp2'] as const) expect(dd(twoTriangles(k)).flat().every((x) => x === 0)).toBe(true);
	});
	it('the glued sides have the same endpoints at both places', () => {
		for (const k of ['torus', 'klein', 'rp2'] as const) {
			const { corners, top, left } = twoTriangles(k);
			const [S, T, R, Q] = corners;
			expect(top > 0 ? [Q, R] : [R, Q]).toEqual([S, T]);
			expect(left > 0 ? [S, Q] : [Q, S]).toEqual([T, R]);
		}
	});
	it('the columns are those of the text', () => {
		expect(twoTriangles('torus').d2).toEqual([[1, 1], [1, 1], [-1, -1]]);
		expect(twoTriangles('klein').d2).toEqual([[1, 1], [1, -1], [-1, 1]]);
		expect(twoTriangles('rp2').d2).toEqual([[1, 1], [1, 1], [-1, 1]]);
	});
	it('the homology is that of the simplicial models', () => {
		for (const [k, K] of [['torus', torusGrid().K], ['klein', kleinGrid().K], ['rp2', projectivePlane().K]] as const)
			expect(groups(twoTriangles(k))).toEqual(homology(K, 'Z'));
		expect(normalForm(twoTriangles('klein').d2)).toEqual([[1, 0], [0, 2], [0, 0]]);
	});
});
