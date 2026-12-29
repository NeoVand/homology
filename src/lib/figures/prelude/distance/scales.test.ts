import { describe, expect, it } from 'vitest';
import { people } from '$lib/content/people';
import { average, closest, difference, keys, runs, sizes } from './scales';

const portraits = Object.keys(import.meta.glob('/static/portraits/*.webp')).map((f) => f.replace(/^.*\/(.*)\.webp$/, '$1'));

describe('two pictures, at ten scales', () => {
	it('has the people of the film, all of them in the book', () => {
		expect(keys).toHaveLength(72);
		for (const k of keys) expect(portraits, k).toContain(k);
		for (const k of keys) expect(people[k], k).toBeDefined();
	});
	it('says what the chapter says about Descartes', () => {
		expect(runs('descartes').map((r) => [r.who, sizes[r.from], r.long])).toEqual([
			['tait', 1, 1],
			['seifert', 2, 1],
			['kepler', 4, 1],
			['seifert', 7, 1],
			['leibniz', 14, 4],
			['vietoris', 224, 2]
		]);
		expect(closest('descartes', sizes.indexOf(28)).far).toBeCloseTo(5, 1);
	});
	it('the runs cover all scales', () => {
		for (const k of keys) expect(runs(k).reduce((s, r) => s + r.long, 0)).toBe(sizes.length);
	});
	it('averages whole tiles and parts of tiles', () => {
		const g = Float32Array.from({ length: 36 }, (_, i) => i % 6);
		expect([...average(g, 6, 1)][0]).toBeCloseTo(2.5, 5);
		expect([...average(g, 6, 2)].map((v) => +v.toFixed(4))).toEqual([1, 4, 1, 4]);
		expect([...average(g, 6, 4)].slice(0, 4).map((v) => +v.toFixed(4))).toEqual([0.3333, 1.6667, 3.3333, 4.6667]);
		expect(difference(Float32Array.of(1, 0), Float32Array.of(0, 0))).toBe(1);
	});
});
