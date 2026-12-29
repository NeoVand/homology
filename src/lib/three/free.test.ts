import { describe, expect, it } from 'vitest';
import { freePlace, trouble, within } from './free';

const box = { x: 0, y: 0, w: 4, h: 2 };

describe('a free place for a name', () => {
	it('measures how much of a line lies in a box', () => {
		expect(within([-10, 0, 10, 0], box)).toBeCloseTo(4);
		expect(within([0, -10, 0, 10], box)).toBeCloseTo(2);
		expect(within([-10, 3, 10, 3], box)).toBe(0);
		expect(within([0, 0, 1, 0], box)).toBeCloseTo(1);
		expect(within([-2, -1, 2, 1], box)).toBeCloseTo(Math.hypot(4, 2));
	});
	it('counts other names and the frame', () => {
		expect(trouble(box, { boxes: [{ x: 5, y: 0, w: 4, h: 2 }] })).toBe(0);
		expect(trouble(box, { boxes: [{ x: 3, y: 0, w: 4, h: 2 }] })).toBeGreaterThan(0);
		expect(trouble({ ...box, x: 50, y: 50 }, { W: 100, H: 100 })).toBe(0);
		expect(trouble({ ...box, x: 1, y: 50 }, { W: 100, H: 100 })).toBeGreaterThan(0);
	});
	it('takes the first place that is free, and does not jump for a trifle', () => {
		const places = [0, 10, 20].map((x) => ({ ...box, x }));
		expect(freePlace(places, {})).toBe(0);
		expect(freePlace(places, { lines: [[0, -9, 0, 9, 5]] })).toBe(1);
		expect(freePlace(places, { lines: [[0, -9, 0, 9, 5]] }, 2)).toBe(2);
	});
});
