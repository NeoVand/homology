import { describe, expect, it } from 'vitest';
import { EUCLID, PARTS, PROPOSITION, falls, grounds, parts, stones } from './reasons';
import { above, below, trees } from './tree';

describe('what the building of reasons stands on', () => {
	it('every citation leads to something that is listed, and never to itself', () => {
		for (const [n, list] of Object.entries(EUCLID))
			for (const x of list)
				if (typeof x === 'number') {
					expect(EUCLID[x], `I.${n} cites I.${x}`).toBeDefined();
					expect(x).toBeLessThan(+n);
				}
	});
	it('the fifth postulate is used for the first time in I.29', () => {
		for (const n of Object.keys(EUCLID).map(Number)) expect(grounds(n).has(5), `I.${n}`).toBe(n >= 29 && n !== 31);
		expect(grounds(27)).toEqual(new Set([1, 2, 3, 4]));
	});
	it('the lemma already needs all five, so every stone takes the whole building with it', () => {
		expect(grounds(PROPOSITION.arch)).toEqual(new Set([1, 2, 3, 4, 5]));
		for (let i = 0; i < 5; i++) expect(falls(i)).toEqual(PARTS);
		expect(stones()).toHaveLength(5);
		expect(parts().plan.says).toContain('parallel');
	});
	it('agrees with the family tree, which proves the same three sentences from axioms of its own', () => {
		const nodes = trees()[0].rows.flat();
		const axioms = nodes.filter((n) => n.kind === 'axiom').map((n) => n.id);
		// the lemma, the theorem and the corollary stand on each other in the same order, and already the lemma on every axiom
		expect(axioms.every((a) => below(nodes, 'lemB').has(a))).toBe(true);
		expect(below(nodes, 'sum').has('lemB') && below(nodes, 'four').has('sum')).toBe(true);
		for (const a of axioms) for (const id of ['lemB', 'sum', 'four']) expect(above(nodes, a).has(id), `${a} ${id}`).toBe(true);
	});
});
