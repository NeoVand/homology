import { describe, expect, it } from 'vitest';
import { differ, distance, letters } from './words';

describe('the distance between two words', () => {
	it('knows how far a lemma is from a llama', () => {
		expect(differ('lemma', 'llama')).toEqual([1, 2]);
		expect(distance('lemma', 'comma')).toBe(2);
		expect(distance('comma', 'llama')).toBe(3);
	});
	it('counts Persian letters one by one', () => {
		expect(letters('کتاب')).toHaveLength(4);
		expect(distance('کتاب', 'کباب')).toBe(1);
		expect(distance('کتاب', 'حساب')).toBe(2);
		expect(distance('حساب', 'کباب')).toBe(2);
	});
	it('says nothing about words of different lengths', () => {
		expect(distance('lemma', 'theorem')).toBeNull();
	});
	it('keeps the three rules on many words', () => {
		const W = ['lemma', 'llama', 'comma', 'mamma', 'sheep', 'chain', 'cycle', 'torus', 'group', 'space'];
		for (const a of W)
			for (const b of W) {
				const d = distance(a, b)!;
				expect(d === 0).toBe(a === b);
				expect(d).toBe(distance(b, a));
				for (const c of W) expect(d).toBeLessThanOrEqual(distance(a, c)! + distance(c, b)!);
			}
	});
});
