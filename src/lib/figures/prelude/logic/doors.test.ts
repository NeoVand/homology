import { describe, expect, it } from 'vitest';
import { LOCKS, doors, keysOf, opens, truth } from './doors';

describe('a key for every lock', () => {
	it('the order of the two quantifiers makes the difference in the first town', () => {
		expect(truth('every-exists', 'own')).toBe(true);
		expect(truth('exists-every', 'own')).toBe(false);
		expect(truth('every-exists', 'master')).toBe(true);
		expect(truth('exists-every', 'master')).toBe(true);
	});
	it('every key of a door opens one lock, the master key all of them', () => {
		const many = (k: number) => doors().filter((_, l) => opens(k, l)).length;
		expect(doors()).toHaveLength(LOCKS);
		expect(keysOf('own').map(many)).toEqual([1, 1, 1, 1, 1, 1]);
		expect(many(LOCKS)).toBe(6);
	});
	it('whoever has one key for all has a key for each, whatever the keys open', () => {
		// all ways in which two keys can open two locks
		for (let m = 0; m < 16; m++) {
			const o = (k: number, l: number) => !!((m >> (2 * k + l)) & 1);
			const ae = [0, 1].every((l) => [0, 1].some((k) => o(k, l)));
			const ea = [0, 1].some((k) => [0, 1].every((l) => o(k, l)));
			if (ea) expect(ae).toBe(true);
		}
	});
});
