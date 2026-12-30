import { describe, expect, it } from 'vitest';
import { people } from '$lib/content/people';
import { closest, distance, edges, grays, keys, map, n, poor, shadow, tall, triangles } from './faces';

const portraits = Object.keys(import.meta.glob('/static/portraits/*.webp')).map((f) => f.replace(/^.*\/(.*)\.webp$/, '$1'));

describe('the portraits as a cloud', () => {
	it('has everybody whose portrait is in the book', () => {
		for (const k of keys) expect(people[k], k).toBeDefined();
		expect([...keys].sort()).toEqual(portraits.sort());
	});
	it('measures the same distances as the tiles that are shown', () => {
		const g = grays as Record<string, number[]>;
		expect(Object.keys(g)).toHaveLength(5);
		for (const a in g)
			for (const b in g) {
				const d = Math.sqrt(g[a].reduce((s, x, i) => s + (x - g[b][i]) ** 2, 0));
				expect(distance(keys.indexOf(a), keys.indexOf(b))).toBeCloseTo(d, 1);
			}
	});
	it('finds Leibniz among the three next to Descartes', () => {
		expect(closest(keys.indexOf('descartes')).slice(0, 3).map((i) => keys[i])).toContain('leibniz');
	});
	it('nobody hides anybody on the map', () => {
		for (const m of [map, tall])
			for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) expect(Math.max(Math.abs(m[i][0] - m[j][0]) / 0.8, Math.abs(m[i][1] - m[j][1]) / 0.86)).toBeGreaterThan(0.85);
	});
	it('the wide shadow is wide and the narrow one is narrow', () => {
		const spread = (l: number[][], q: number) => Math.sqrt(l.reduce((s, p) => s + p[q] ** 2, 0) / n);
		expect(spread(shadow, 0) / spread(poor, 0)).toBeGreaterThan(5);
	});
	it('joins them one after the other', () => {
		const E = edges(6);
		expect(E[E.length - 1].d).toBeLessThanOrEqual(6);
		expect(E[0].pieces).toBe(n - 1);
		const T = triangles(E);
		for (const { corners: [a, b, c], d } of T) expect(Math.max(distance(a, b), distance(a, c), distance(b, c))).toBeCloseTo(d, 9);
	});
});
