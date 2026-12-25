import { describe, expect, it } from 'vitest';
import { bracketTex, conditionTex, contains, halfway, kindOf, nines, ticksNearOne, type Interval } from './intervals';

const I = (a: number | null, b: number | null, inA: boolean, inB: boolean): Interval => ({ a, b, inA, inB });

describe('intervals', () => {
	it('keeps the ends with a square bracket and leaves them out with a round one', () => {
		expect([1, 2.5, 4].map((x) => contains(I(1, 4, true, true), x))).toEqual([true, true, true]);
		expect([1, 2.5, 4].map((x) => contains(I(1, 4, false, false), x))).toEqual([false, true, false]);
		expect([1, 2.5, 4].map((x) => contains(I(1, 4, true, false), x))).toEqual([true, true, false]);
		expect([1, 2.5, 4].map((x) => contains(I(1, 4, false, true), x))).toEqual([false, true, true]);
		expect([0.9, 4.1].some((x) => contains(I(1, 4, true, true), x))).toBe(false);
	});
	it('goes on for ever', () => {
		expect([0, 1, 1e9].map((x) => contains(I(1, null, true, false), x))).toEqual([false, true, true]);
		expect([-1e9, 3.9, 4].map((x) => contains(I(null, 4, false, false), x))).toEqual([true, true, false]);
	});
	it('is written as in the text', () => {
		expect(bracketTex(I(1, 4, true, false))).toBe('[1,\\,4)');
		expect(bracketTex(I(1, null, true, true))).toBe('[1,\\,\\infty)'); // infinity is never inside
		expect(bracketTex(I(null, 4, true, false))).toBe('(-\\infty,\\,4)');
		expect(conditionTex(I(1, 4, true, false))).toBe('1 \\le x \\lt 4');
		expect(conditionTex(I(1, null, false, false))).toBe('x \\gt 1');
		expect(conditionTex(I(null, 4, false, true))).toBe('x \\le 4');
	});
	it('knows its name', () => {
		expect([I(1, 4, true, true), I(1, 4, false, false), I(1, 4, true, false), I(1, 4, false, true), I(1, null, true, false), I(null, 4, false, false)].map(kindOf)).toEqual(['closed', 'open', 'right-open', 'left-open', 'endless-right', 'endless-left']);
	});
});

describe('creeping up on 1', () => {
	it('every number of the list is below 1 and above the one before', () => {
		for (let n = 1; n <= 9; n++) {
			expect(Number(nines(n))).toBeLessThan(1);
			expect(Number(nines(n))).toBeGreaterThan(Number(halfway(n - 1)));
			expect(Number(halfway(n - 1))).toBeGreaterThan(Number(nines(n - 1)));
			expect(1 - Number(nines(n))).toBeCloseTo(10 ** -n, 12);
		}
	});
	it('looks the same ten times closer', () => {
		const px = (z: number) => ticksNearOne(z, 480, 520).map((t) => Math.round(t.px * 100) / 100);
		expect(px(5)).toEqual(px(4));
		expect(px(3.37)).toEqual(px(2.37));
	});
});
