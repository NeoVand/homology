import { describe, expect, it } from 'vitest';
import FACES from '$lib/figures/homology/persistence/faces.json';
import { apart, card, cast, keys, real } from './shadow';
import { keys as same } from './scales';

const [D, L] = [keys.indexOf('descartes'), keys.indexOf('leibniz')];

describe('the shadow of 72 portraits', () => {
	it('has the people of the film, each on the sheet of the book', () => {
		expect(keys).toEqual(same);
		card.forEach((c, i) => expect(FACES.keys[c]).toBe(keys[i]));
	});
	it('can show Descartes and Leibniz on top of each other, or as far apart as they are', () => {
		expect(real(D, L)).toBeCloseTo(5, 1);
		expect(apart(D, L, 0, 0.3)).toBeLessThan(0.01);
		expect(apart(D, L, Math.PI / 2, 0.3)).toBeCloseTo(5.004, 2);
	});
	it('never shows two of them further apart than they are, however the cloud is turned', () => {
		for (let i = 0; i < keys.length; i++)
			for (let j = 0; j < i; j++) for (let a = 0; a < 6; a += 0.7) for (let b = -1; b <= 1; b += 0.5) expect(apart(i, j, a, b)).toBeLessThanOrEqual(real(i, j) + 0.02);
	});
	it('stays in the picture', () => {
		for (let i = 0; i < keys.length; i++) for (let a = 0; a < 6.3; a += 0.3) expect(Math.hypot(...cast(i, a, 0).slice(0, 2))).toBeLessThan(5.2);
	});
});
