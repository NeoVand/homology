import { describe, expect, it } from 'vitest';
import { apply, chi, cornerClasses, crossCaps, dyckStory, kleinStory, orientable, parse, show, words } from './cutpaste';

describe('cut and paste on edge words', () => {
	it('knows the Euler characteristic and orientability of the standard words', () => {
		for (const [w, x, o] of [
			["aba'b'", 0, true],
			["abab'", 0, false],
			['abab', 1, false],
			['aabb', 0, false],
			["aba'b'cc", -1, false],
			['aabbcc', -1, false],
			["aba'b'cdc'd'", -2, true],
			["abca'b'c'", 0, true],
			['abcabc', 1, false]
		] as const) {
			expect(chi(parse(w)), w).toBe(x);
			expect(orientable(parse(w)), w).toBe(o);
		}
	});
	it('one move brings two equal letters together: x A x B becomes c c B A⁻¹', () => {
		const g = apply(parse("abab'"), kleinStory.moves[0]);
		expect(g.flip).toBe(true);
		expect(g.word.length).toBe(4);
		expect(g.corners.length).toBe(4);
		expect(crossCaps(g.word)).toBe(2);
	});
	for (const [name, story, k] of [
		['the Klein bottle', kleinStory, 2],
		['a torus with a cross-cap (Dyck)', dyckStory, 3]
	] as const)
		it(`${name}: every move keeps χ, the corner classes and orientability, and the last word is ${k} cross-caps`, () => {
			const ws = words(story);
			for (const w of ws) {
				expect(chi(w), show(w)).toBe(chi(ws[0]));
				expect(cornerClasses(w), show(w)).toBe(1);
				expect(orientable(w)).toBe(false);
				for (const x of w) expect(w.filter((y) => y.l === x.l).length).toBe(2);
			}
			expect(crossCaps(ws[ws.length - 1])).toBe(k);
			for (const w of ws.slice(0, -1)) expect(crossCaps(w)).toBe(null);
		});
});
