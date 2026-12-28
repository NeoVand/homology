import { describe, expect, it } from 'vitest';
import { gap, placeName, type Bar, type Box } from './names';

const frame: Box = { x: 200, y: 150, w: 400, h: 300 };
const size = { w: 50, h: 16 };

describe('names beside lines', () => {
	it('measures the gap between a box and a thick line', () => {
		const box = { x: 0, y: 0, w: 20, h: 10 };
		expect(gap(box, { a: [-50, 0], b: [50, 0], r: 3 })).toBe(-3);
		expect(gap(box, { a: [-50, 25], b: [50, 25], r: 3 })).toBeCloseTo(17);
		expect(gap(box, { a: [13, 9], b: [40, 60], r: 0 })).toBeCloseTo(5);
		// a line that passes the box without any end near it
		expect(gap(box, { a: [0, 30], b: [30, 0], r: 0 })).toBeCloseTo(15 / Math.SQRT2);
	});
	it('finds a free place next to the right line, at every angle', () => {
		for (let k = 0; k < 36; k++) {
			const [c, s] = [Math.cos((k * Math.PI) / 18), Math.sin((k * Math.PI) / 18)];
			const own: Bar = { a: [200, 150], b: [200 + 100 * c, 150 + 100 * s], r: 9 };
			const other: Bar = { a: [200, 150], b: [200 - 100 * s, 150 + 100 * c], r: 9 };
			const at = placeName(own, size, [other], [], frame)!;
			expect(gap(at, own)).toBeGreaterThanOrEqual(7);
			expect(gap(at, other)).toBeGreaterThan(gap(at, own));
			const second = placeName(other, size, [own], [at], frame)!;
			expect(Math.abs(second.x - at.x) >= size.w || Math.abs(second.y - at.y) >= size.h).toBe(true);
		}
	});
	it('writes nothing where there is no room', () => {
		expect(placeName({ a: [0, 0], b: [30, 0], r: 5 }, size, [], [], { x: 15, y: 0, w: 40, h: 30 })).toBeNull();
	});
});
