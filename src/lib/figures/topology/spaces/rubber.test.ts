import { describe, expect, it } from 'vitest';
import { mulberry32 } from '$lib/math/persistence';
import { Sheet, FRAME, GLUE, TEAR, tear, tearLine, glue, loopRest, curveRest, inRest, outRest, winding, crossings, type P } from './rubber';

/** signs of the areas of the small triangles of the sheet: all positive means that it is nowhere folded */
function folded(place: (p: P) => P, n = 64, m = 40) {
	const g = Array.from({ length: m + 1 }, (_, j) =>
		Array.from({ length: n + 1 }, (_, i) => place([FRAME.x0 + ((FRAME.x1 - FRAME.x0) * i) / n, FRAME.y0 + ((FRAME.y1 - FRAME.y0) * j) / m]))
	);
	let bad = 0;
	const area = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
	for (let j = 0; j < m; j++)
		for (let i = 0; i < n; i++) if (area(g[j][i], g[j][i + 1], g[j + 1][i + 1]) <= 0 || area(g[j][i], g[j + 1][i + 1], g[j + 1][i]) <= 0) bad++;
	return bad;
}

describe('the rubber sheet (Figure 2.1.1)', () => {
	it('keeps inside, outside and two crossings, wherever it is pulled', () => {
		const rnd = mulberry32(5);
		for (let run = 0; run < 12; run++) {
			const S = new Sheet();
			for (let k = 0; k < 4; k++) {
				const a: P = [60 + 520 * rnd(), 50 + 300 * rnd()];
				S.pull(a, [a[0] + 200 * (rnd() - 0.5), a[1] + 200 * (rnd() - 0.5)]);
			}
			const loop = loopRest.map((p) => S.at(p));
			expect(Math.abs(winding(loop, S.at(inRest)))).toBe(1);
			expect(winding(loop, S.at(outRest))).toBe(0);
			expect(
				crossings(
					loop,
					curveRest.map((p) => S.at(p))
				)
			).toBe(2);
			// the edge of the frame never moves
			expect(S.at([FRAME.x0, 200])).toEqual([FRAME.x0, 200]);
		}
	});
	it('one pull never folds the sheet over itself', () => {
		for (const [a, b] of [
			[[230, 200], [320, 150]],
			[[90, 80], [160, 150]],
			[[560, 340], [500, 260]]
		] as [P, P][]) {
			const S = new Sheet();
			S.pull(a, b);
			expect(folded((p) => S.at(p))).toBe(0);
		}
	});
	it('a tear moves the two sides of its line apart and nothing over the edge', () => {
		expect(folded((p) => tear(p, 0.0001))).toBe(0);
		for (let y = TEAR.y - 20; y < TEAR.y + 20; y++) {
			const p: P = [tearLine(y), y];
			expect(tear(p, 1, 1)[0] - tear(p, 1, -1)[0]).toBeGreaterThan(20);
		}
		expect(tear([FRAME.x0, TEAR.y], 1)).toEqual([FRAME.x0, TEAR.y]);
	});
	it('gluing squeezes without folding until, at the very end, two points of the loop meet', () => {
		for (const s of [0.3, 0.8, 0.99]) expect(folded((p) => glue(p, s))).toBe(0);
		expect(glue(GLUE.left, 1)[0]).toBeCloseTo(glue(GLUE.right, 1)[0], 9);
		expect(GLUE.left[1]).toBeCloseTo(GLUE.right[1], 9);
		expect(glue(GLUE.right, 0.9)[0] - glue(GLUE.left, 0.9)[0]).toBeGreaterThan(5);
		const loop = loopRest.map((p) => glue(p, 1));
		expect(Math.abs(winding(loop, glue(inRest, 1)))).toBe(1);
		expect(winding(loop, glue(outRest, 1))).toBe(0);
	});
});
