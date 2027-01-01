import { describe, expect, it } from 'vitest';
import { everybody, parts, verdict, type Sentence } from './meadow';

const broken = (s: Sentence) => everybody().filter((x) => verdict(s, x) === 'breaks').map((x) => x.name);

describe('llamas and animals', () => {
	it('every llama is an animal, and every picture is there', () => {
		expect(everybody().every((x) => !x.llama || x.animal)).toBe(true);
		const pictures = Object.keys(import.meta.glob('/static/pictures/logic/*.webp', { query: '?url' }));
		for (const x of everybody()) expect(pictures).toContain(`/static/pictures/logic/${x.pic}.webp`);
	});
	it('nobody breaks the sentence or its contrapositive, every other animal breaks the converse', () => {
		expect(broken('itself')).toEqual([]);
		expect(broken('contrapositive')).toEqual([]);
		expect(broken('converse')).toHaveLength(10);
		expect(broken('converse')).not.toContain('the teapot');
	});
	it('whatever there may be in the world, a sentence and its contrapositive are broken by the same things', () => {
		for (const llama of [false, true])
			for (const animal of [false, true]) {
				expect(verdict('itself', { llama, animal }) === 'breaks').toBe(verdict('contrapositive', { llama, animal }) === 'breaks');
				const [[p, q], [r, s]] = [parts('itself', { llama, animal }), parts('converse', { llama, animal })];
				expect([r, s]).toEqual([q, p]);
			}
	});
});
