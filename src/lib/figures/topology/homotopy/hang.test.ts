import { describe, expect, it } from 'vitest';
import { clone, FLOOR, hang, PICTURE, step, stretch, windings, type Nail, type Winding } from './hang';
import { reduceWord } from './geom';

describe('a picture on two nails', () => {
	const names = Object.keys(windings) as Winding[];
	it('hangs at rest while both nails are in', () => {
		for (const k of names) {
			const r = hang(windings[k].word, windings[k].length);
			expect(r.onFloor).toBe(false);
			expect(r.cy).toBeGreaterThan(130);
			expect(r.cy).toBeLessThan(230);
			expect(stretch(r)).toBeLessThan(0.05);
		}
	});
	it('falls exactly when the word without the pulled nails cancels', () => {
		for (const k of names) {
			const r = hang(windings[k].word, windings[k].length);
			for (const out of [['a'], ['b'], ['a', 'b']] as Nail[][]) {
				const o = clone(r);
				for (const n of out) o.nails[n] = false;
				for (let i = 0; i < 480 * 5; i++) step(o);
				const left = reduceWord(windings[k].word.filter((x) => !out.includes(x.toLowerCase() as Nail)));
				expect(o.onFloor, `${k} without ${out}`).toBe(left.length === 0);
				if (left.length) expect(o.cy + PICTURE.h).toBeLessThan(FLOOR - 5);
			}
		}
	}, 20000);
});
