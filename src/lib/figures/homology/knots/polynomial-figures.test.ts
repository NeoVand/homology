import { describe, expect, it } from 'vitest';
import { classTeX, corners, HOLE, loop, R, shifted, turn, type P2 } from './stack';
import { components, conway, polyTeX, ring, type Crossing } from './ring';

const near = (a: P2, b: P2) => expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(1e-9);
const a: P2 = [1, 0];
const b: P2 = [0.5, Math.sqrt(3) / 2];

describe('the endless stack', () => {
	it('opposite sides of the hexagon differ by a, b and b − a', () => {
		// side k joins the corners k − 1 and k; its middle lies at 60°·k
		const middle = (k: number): P2 => {
			const [p, q] = [corners[(k + 5) % 6], corners[k % 6]];
			return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
		};
		const diff = (k: number): P2 => [middle(k)[0] - middle(k + 3)[0], middle(k)[1] - middle(k + 3)[1]];
		near(diff(0), a);
		near(diff(1), b);
		near(diff(2), [b[0] - a[0], b[1] - a[1]]);
	});
	it('six shifts bring every class back, and the turning agrees with the matrix', () => {
		for (let k = 0; k <= 6; k++) {
			const [p, q] = loop(k);
			const [m, n] = shifted(k);
			near([q[0] - p[0], q[1] - p[1]], [m * a[0] + n * b[0], m * a[1] + n * b[1]]);
		}
		expect([0, 1, 2, 3, 4, 5, 6].map((k) => classTeX(shifted(k)))).toEqual(['a', 'b', 'b - a', '-a', '-b', 'a - b', 'a']);
	});
	it('the loop closes up, misses the hole, and stays on the floor', () => {
		const [p, q] = loop(0);
		expect(q[0] - p[0]).toBeCloseTo(1);
		expect(q[1]).toBeCloseTo(p[1]);
		expect(Math.abs(p[1])).toBeGreaterThan(HOLE * 1.3);
		expect(Math.abs(p[1])).toBeLessThan(R / 2);
		near(turn(p, 2 * Math.PI), p);
	});
});

describe('the rings of the skein relation', () => {
	const kinds = (n: number, first: Crossing): Crossing[] => [first, ...Array<Crossing>(n - 1).fill(1)];
	it('the strands join up from window to window', () => {
		for (let n = 1; n <= 5; n++)
			for (const first of [1, -1, 0] as Crossing[]) {
				const ws = ring(kinds(n, first));
				ws.forEach((w, j) => {
					const next = ws[(j + 1) % n];
					for (const arc of [w.over, w.under]) {
						const end = arc.pts.at(-1)!;
						const cont = [next.over, next.under].filter((x) => Math.hypot(x.pts[0][0] - end[0], x.pts[0][1] - end[1]) < 1e-6);
						expect(cont).toHaveLength(1);
						expect(cont[0].comp).toBe(arc.comp);
					}
				});
			}
	});
	it('counts components', () => {
		expect([1, 2, 3, 4, 5].map((n) => components(kinds(n, 1)))).toEqual([1, 2, 1, 2, 1]);
		expect([1, 2, 3].map((n) => components(kinds(n, 0)))).toEqual([2, 1, 2]);
	});
	it('a right-handed crossing turns the top strand clockwise onto the bottom one', () => {
		// directions of travel at the crossing: (over × under) is positive for a right-handed crossing (y up)
		for (const first of [1, -1] as Crossing[]) {
			const w = ring(kinds(3, first))[0];
			const dir = (pts: P2[]): P2 => {
				const m = (pts.length - 1) / 2;
				return [pts[m + 1][0] - pts[m - 1][0], -(pts[m + 1][1] - pts[m - 1][1])];
			};
			const [o, u] = [dir(w.over.pts), dir(w.under.pts)];
			expect(Math.sign(o[0] * u[1] - o[1] * u[0])).toBe(first);
		}
	});
	it("knows Conway's polynomials", () => {
		expect([0, 1, 2, 3, 4, 5].map((n) => polyTeX(conway(n)))).toEqual(['0', '1', 'z', '1 + z^2', '2z + z^3', '1 + 3z^2 + z^4']);
	});
});
