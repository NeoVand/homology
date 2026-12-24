import { describe, expect, it } from 'vitest';
import { groupName } from '$lib/math/homology';
import { cuts, frontier, inCollar, relativeCount, triangles, vertices } from './excision';

const names = (cut: Iterable<number>) => relativeCount(new Set(cut)).H.map((g) => groupName(g));

describe('excision on a triangulated disk with a collar', () => {
	it('has the expected pieces', () => {
		expect(vertices.length).toBe(61);
		expect(triangles.length).toBe(96);
		expect(frontier.length).toBe(12);
		expect(triangles.filter((s) => !inCollar(s)).length).toBe(24);
	});
	it('counts 7 vertices, 30 edges and 24 triangles outside A, and finds H₂ = ℤ', () => {
		const r = relativeCount(new Set());
		expect(r.counted).toEqual([7, 30, 24]);
		expect(names([])).toEqual(['0', '0', 'ℤ']);
	});
	it('cutting inside A changes nothing, whatever is cut', () => {
		const A = triangles.flatMap((s, i) => (inCollar(s) ? [i] : []));
		let seed = 7;
		const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		const trials = [cuts.hole, cuts.outside, cuts.all, ...Array.from({ length: 12 }, () => new Set(A.filter(() => rnd() < 0.5)))];
		for (const z of trials) {
			const r = relativeCount(z);
			expect(r.counted).toEqual([7, 30, 24]);
			expect(r.H.map((g) => groupName(g))).toEqual(['0', '0', 'ℤ']);
		}
		expect(cuts.hole.size).toBe(6);
		expect(cuts.all.size).toBe(72);
	});
	it('cutting a triangle outside A kills the relative cycle', () => {
		const i = triangles.findIndex((s) => !inCollar(s));
		expect(names([i])).toEqual(['0', '0', '0']);
	});
});
