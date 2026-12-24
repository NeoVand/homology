import { describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { hoop, outgoing, pacer, slid, wordOf } from './lasso';
import { arcs, crossings, HOOP, knot, lassoOf, ropeOf, travelling } from './trefoil';

const points = (a: number, b: number, n = 300) => Array.from({ length: n + 1 }, (_, i) => knot(a + ((b - a) * i) / n));
const strings = arcs.map((a) => points(a.from, a.to));
/** letters as numbers: arc + 1, negative for the inverse */
const relation = (n: number) => {
	const c = crossings[n];
	return { start: [c.in + 1], end: [-c.sign * (c.over + 1), c.out + 1, c.sign * (c.over + 1)] };
};

describe('lassos on a knot diagram', () => {
	it('dive on the left of the strand and come up on its right', () => {
		// a strand running away from the viewer, that is, up the drawing: its left is the left of the page
		const h = hoop(new Vector3(), new Vector3(0, 0, -1), 1);
		expect(h(0).x).toBeCloseTo(-1);
		expect(h(Math.PI / 2).y).toBeCloseTo(-1);
		expect(h(Math.PI).x).toBeCloseTo(1);
	});
	it('each goes once round its own arc of the trefoil and round nothing else', () => {
		for (const i of [0, 1, 2]) expect(wordOf(ropeOf(lassoOf(i)), strings)).toEqual([i + 1]);
	});
	it('the travelling lasso starts as the arc coming in and ends as over⁻ᵋ · out · overᵋ', () => {
		for (const n of [0, 1, 2]) {
			expect(wordOf(ropeOf(travelling(n, 0)), strings)).toEqual(relation(n).start);
			expect(wordOf(ropeOf(travelling(n, 1)), strings)).toEqual(relation(n).end);
		}
	});
	it('no rope touches the knot, not even while it slides', () => {
		const all = points(0, 1, 900);
		const gap = (rope: Vector3[]) => Math.min(...rope.map((p) => Math.min(...all.map((q) => p.distanceTo(q)))));
		for (const i of [0, 1, 2]) expect(gap(ropeOf(lassoOf(i), 60))).toBeGreaterThan(0.8 * HOOP);
		for (let k = 0; k <= 20; k++) expect(gap(ropeOf(travelling(0, k / 20), 60))).toBeGreaterThan(0.5 * HOOP);
	});
	it('satisfy the relation at a crossing, in the plane beside the crossing strands', () => {
		// Look along the over strand of a positive crossing (it runs east, the strand below runs north).
		// Loops beneath the over strand are words in o, and going from one side to the other costs a letter:
		// down on its left (north), under it, up on its right (south) is o itself. So the lasso of the
		// outgoing (north) arc, slid back south, is o · in · o⁻¹.
		expect(outgoing('o', 'a', 'b', 1)).toBe('b = o\\,a\\,o^{-1}');
		expect(outgoing('o', 'a', 'b', -1)).toBe('b = o^{-1}\\,a\\,o');
		expect(slid('o', 'a', 'b', 1)).toBe('a = o^{-1}\\,b\\,o');
	});
	it('the relations hold in the group of flips for three different flips', () => {
		// flips of a triangle as reflections k ↦ 2i − k mod 3; a flip is its own inverse
		const flip = (i: number) => (k: number) => (((2 * i - k) % 3) + 3) % 3;
		for (const [a, b, c] of [
			[0, 1, 2],
			[1, 2, 0],
			[2, 0, 1]
		])
			for (const k of [0, 1, 2]) expect(flip(a)(flip(b)(flip(a)(k)))).toBe(flip(c)(k));
	});
	it('distances along a curve are lengths of its shadow', () => {
		// a circle of radius 1: a quarter of the way round is π/2 further on
		const walk = pacer((u) => [Math.cos(2 * Math.PI * u), Math.sin(2 * Math.PI * u), 5 * u * (1 - u)]);
		expect(walk(0.1, Math.PI / 2)).toBeCloseTo(0.35, 4);
		expect(walk(0.9, Math.PI / 2)).toBeCloseTo(1.15, 4);
		expect(walk(0.1, -Math.PI / 2)).toBeCloseTo(-0.15, 4);
	});
});
