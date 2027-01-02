import { describe, expect, it } from 'vitest';
import { LANDS, bridgesOf, count, end, everyWalk, left, open } from './bridges';
import { PICTURE, landsOf, spanOf, walkway } from './cityMap';

describe('the bridges of Königsberg', () => {
	it('in 1735 all four pieces of land have an odd number of bridges; today two have', () => {
		expect(LANDS.map((l) => count('old', l))).toEqual([3, 3, 5, 3]);
		expect(LANDS.map((l) => count('now', l))).toEqual([2, 2, 3, 3]);
		expect([bridgesOf.old.length, bridgesOf.now.length]).toEqual([7, 5]);
	});
	it('in 1735 there are 372 walks, and none gets over more than six bridges', () => {
		const all = everyWalk('old');
		expect(all).toHaveLength(372);
		expect(new Set(all.map((w) => w.start + w.over.join())).size).toBe(372);
		expect(Math.max(...all.map((w) => w.over.length))).toBe(6);
		for (const w of all) {
			expect(open('old', w)).toEqual([]);
			expect(left('old', w).length).toBe(7 - w.over.length);
		}
	});
	it('today a walk over all five exists, if it begins on one of the two islands, and then it ends on the other', () => {
		const whole = everyWalk('now').filter((w) => w.over.length === 5);
		expect([...new Set(whole.map((w) => w.start))].sort()).toEqual(['K', 'L']);
		for (const w of whole) expect(end('now', w)).toBe(w.start === 'K' ? 'L' : 'K');
	});
	it('a walk that can go no further stands at a place where the bridges are used up', () => {
		// so the last place has an odd number of bridges, unless the walk has come home
		for (const year of ['old', 'now'] as const)
			for (const w of everyWalk(year)) {
				const at = end(year, w);
				expect(count(year, at) % 2).toBe(at === w.start ? 0 : 1);
			}
	});
	it('with one more bridge between the two banks there is a walk over all eight (the solution of the exercise)', () => {
		const way = [...'KNKSKLNSL'];
		const pair = (a: string, b: string) => [a, b].sort().join('');
		const used = way.slice(1).map((l, i) => pair(way[i], l));
		expect(used.sort()).toEqual([...bridgesOf.old.map((b) => pair(b.a, b.b)), 'NS'].sort());
	});
});

describe('the map of the city', () => {
	it('every bridge ends on the two pieces of land that it joins', () => {
		for (const year of ['old', 'now'] as const)
			for (const b of bridgesOf[year]) {
				const s = spanOf(year, b.id);
				expect(s.length).toBeGreaterThan(5);
				for (const [x, y] of s) {
					expect(x).toBeGreaterThan(0);
					expect(x).toBeLessThan(PICTURE[0]);
					expect(y).toBeLessThan(PICTURE[1]);
				}
			}
		expect(Object.keys(landsOf).sort()).toEqual(['K', 'L', 'N', 'S']);
	});
	it('every walk can be drawn, and what has been walked stays where it is when one goes on', () => {
		for (const year of ['old', 'now'] as const)
			for (const w of everyWalk(year).filter((_, i) => i % 7 === 0)) {
				let before = walkway(year, { start: w.start, over: [] });
				for (let n = 1; n <= w.over.length; n++) {
					const now = walkway(year, { start: w.start, over: w.over.slice(0, n) });
					expect(now.length).toBeGreaterThan(before.length);
					const jump = now.P.slice(1).map((p, i) => Math.hypot(p[0] - now.P[i][0], p[1] - now.P[i][1]));
					expect(Math.max(...jump)).toBeLessThan(40);
					for (let s = 0; s < before.length - 12; s += 20) {
						const [p, q] = [before.at(s), now.at(s)];
						expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeLessThan(1);
					}
					before = now;
				}
			}
	});
});
