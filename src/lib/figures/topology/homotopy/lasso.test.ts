import { describe, expect, it } from 'vitest';
import type { V2 } from '$lib/knots/diagram';
import { hoop, leftOf, outgoing, runner, slid } from './lasso';

describe('lassos on a knot diagram', () => {
	it('dive on the left of the strand and come up on its right', () => {
		// a strand running up the page: its left is the left of the page
		const up: V2 = [0, -1];
		const l = leftOf(up);
		expect(l[0]).toBe(-1);
		expect(l[1]).toBeCloseTo(0);
		expect(hoop([0, 0], up, 0)[0]).toBeLessThan(0);
		expect(hoop([0, 0], up, Math.PI)[0]).toBeGreaterThan(0);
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
	it('runs along a polyline by length', () => {
		const r = runner([
			[0, 0],
			[10, 0],
			[10, 10]
		]);
		expect(r.length).toBe(20);
		expect(r.at(15)).toEqual([10, 5]);
		expect(r.dir(5)).toEqual([1, 0]);
	});
});
