import katex from 'katex';
import { describe, expect, it } from 'vitest';
import { chapterById } from '$lib/content/toc';
import { katexOptions } from '$lib/katex/macros.js';
import { sphereTetra, torus7 } from '$lib/math/examples';
import { groupName, homology } from '$lib/math/homology';
import { COUNTING, SETS, basement, steps } from './whys';

describe('the staircase of whys', () => {
	it('has eleven steps with a formula, and then the ground', () => {
		const all = steps();
		expect(all.filter((s) => s.tex)).toHaveLength(11);
		expect(all.at(-1)!.tex).toBeUndefined();
		expect([COUNTING.length, SETS.length]).toEqual([3, 9]);
	});
	it('every formula compiles, every chapter exists', () => {
		for (const x of [...steps().flatMap((s) => s.tex ?? []), ...COUNTING, ...SETS]) expect(() => katex.renderToString(x, { ...katexOptions, throwOnError: true })).not.toThrow();
		for (const s of [...steps(), ...basement()]) if (s.where) expect(chapterById.has(s.where), s.where).toBe(true);
	});
	it('the second step is true: no loop is left on the sphere, two on the torus', () => {
		const h1 = (K: Parameters<typeof homology>[0]) => homology(K, 'Z')[1];
		expect(h1(sphereTetra())).toEqual({ rank: 0, torsion: [] });
		expect(h1(torus7())).toEqual({ rank: 2, torsion: [] });
		expect(groupName(h1(torus7()))).toContain('ℤ');
	});
});
