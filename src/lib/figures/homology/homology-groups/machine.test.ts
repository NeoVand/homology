import { describe, expect, it } from 'vitest';
import { groupTeX, homology } from '$lib/math/homology';
import { figureEight, hollowTetrahedron, hollowTriangle, kleinGrid, torusGrid } from './complexes';
import { ANSWERS, current, formulaAt, GAP, LEAD, runFor, SHAPES, shapeAt, type Shape } from './machine';

const K: Record<Shape, () => { K: Parameters<typeof homology>[0] }> = {
	circle: hollowTriangle,
	'figure-eight': figureEight,
	sphere: hollowTetrahedron,
	torus: torusGrid,
	klein: kleinGrid
};

describe('the machine', () => {
	it('gives the homology of each shape', () => {
		for (const s of SHAPES)
			for (const c of ['Z', 'Z2'] as const) {
				const groups = homology(K[s]().K, c).map((g) => groupTeX(g, c).replaceAll('\\mathbb{Z}', '\\Z').replace('^{2}', '^2'));
				while (groups.length < 3) groups.push('0');
				ANSWERS[s][c].forEach((a, k) => a !== '?' && expect(a, `H${k} of ${s} over ${c}`).toBe(groups[k]));
			}
		// mod 2 the last two shapes cannot be told apart, and over the integers they can
		expect(ANSWERS.klein.Z2).toEqual(ANSWERS.torus.Z2);
		expect(groupTeX(homology(kleinGrid().K, 'Z')[1])).not.toBe(groupTeX(homology(torusGrid().K, 'Z')[1]));
	});
	it('lets the algebra out when the shape is half in, and never two answers at once', () => {
		for (const [px, w, room] of [[63, 190, 410], [59, 150, 178]]) {
			// the front of the formula is at the line exactly when the middle of the shape is just short of it
			expect(formulaAt(-LEAD, w, px, false, room) + w / 2).toBeCloseTo(0, 9);
			// the whole of it is out before the next one begins
			expect(formulaAt(GAP - LEAD, w, px, false, room) - w / 2).toBeGreaterThan(-9);
			// the last answer rests in full view
			const rest = formulaAt(shapeAt(1, SHAPES.length - 1), w, px, true, room);
			expect(rest - w / 2).toBeGreaterThan(0);
			expect(rest + w / 2).toBeLessThan(room);
		}
	});
	it('knows which shape is at the line', () => {
		SHAPES.forEach((_, k) => {
			expect(shapeAt(runFor(k, 1.2), k)).toBeCloseTo(1.2, 9);
			expect(current(runFor(k, 0))).toBe(k);
		});
		expect([current(0), current(1)]).toEqual([0, SHAPES.length - 1]);
	});
});
