import { describe, expect, it } from 'vitest';
import { N, NEAR, TIGHT, along, drawn, even, goBack, lay, pull, turned, type Pt, type Walk } from './way';

const TAU = Math.PI * 2;
const walks: [Walk, number][] = [
	['once', 1],
	['twice', 2],
	['back', 0],
	['other', -1]
];
const far = (p: Pt[]) => p.reduce((i, q, j) => (q[0] < p[i][0] ? j : i), 0);

describe('the way round the boat', () => {
	it.each(walks)('%s: the lamp turns %i times', (walk, turns) => {
		for (const [c, room] of [
			[[0, 0], 1],
			[[-1.15, 0.1], 0.42]
		] as [Pt, number][]) {
			const p = lay(walk, c, room);
			const { angle, turns: n } = turned(p, c);
			expect(n).toBe(turns);
			// the sum of all the small turns comes to that number by itself
			expect((angle[N] - angle[0]) / TAU).toBeCloseTo(turns, 9);
		}
	});
	it('stays on the water and leaves room for the dial', () => {
		for (const [walk] of walks) {
			const r = lay(walk).map((q) => Math.hypot(...q));
			expect(Math.max(...r)).toBeLessThan(2.95);
			expect(Math.min(...r)).toBeGreaterThan(1.2);
		}
	});
	it('keeps the number while it is pulled, and loses it at the boat', () => {
		const p = lay('once');
		const i = far(p);
		const [n, l] = [[], []] as [(number | null)[], number[]];
		for (let k = 0; k <= 60; k++) {
			const q = pull(p, i, [(k / 60) * 3.4, 0], 2);
			n.push(turned(q, [0, 0]).turns);
			l.push(along(q)[N]);
		}
		// one, then a question mark, then none; and never anything else
		expect(n.join('').replace(/(.)\1*/g, '$1')).toBe('10');
		expect(n.indexOf(null)).toBeGreaterThan(n.lastIndexOf(1));
		expect(n.lastIndexOf(null)).toBeLessThan(n.indexOf(0));
		// (the length has changed long before)
		expect(Math.abs(l[20] - l[0])).toBeGreaterThan(0.3);
	});
	it('pulls the point one has taken hold of just as far as the hand goes', () => {
		const p = lay('twice');
		const q = pull(p, 100, [0.4, -0.3], 1.5);
		expect(q[100][0] - p[100][0]).toBeCloseTo(0.4, 9);
		expect(q[100][1] - p[100][1]).toBeCloseTo(-0.3, 9);
		expect(Math.max(...pull(p, 0, [9, 0], 2, 2.95).map((v) => Math.hypot(...v)))).toBeLessThanOrEqual(2.95 + 1e-9);
	});
	it('comes nearer and nearer to the shore and gets no corner there', () => {
		const p = lay('once');
		const bend = (q: Pt[]) =>
			Math.max(
				...drawn(q).map((b, i, all) => {
					const [a, c] = [all[(i + 2 * N - 1) % (2 * N)], all[(i + 1) % (2 * N)]];
					const [u, v] = [Math.atan2(b[1] - a[1], b[0] - a[0]), Math.atan2(c[1] - b[1], c[0] - b[0])];
					return Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u)));
				})
			);
		let q = p;
		for (let k = 0; k < 14; k++) q = even(pull(q, 120, [0.2, 0.2], 1.9, 2.92));
		expect(Math.max(...q.map((v) => Math.hypot(...v)))).toBeLessThan(2.92);
		expect(bend(q)).toBeLessThan(0.25);
		// what nobody has touched stays where it is, however near to the shore
		const far = pull(p, 0, [0, 0], 1.9, 2.92);
		far.forEach((v, i) => expect(Math.hypot(v[0] - p[i][0], v[1] - p[i][1])).toBeLessThan(1e-9));
	});
	it('is drawn without a turn that is tighter than the line is wide, and close to where it is, however it has been pulled', () => {
		let seed = 1;
		const any = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		/** how tight the tightest turn is, and how far the drawing is from the way */
		const look = (q: Pt[]) => {
			const d = drawn(q);
			let [tight, off] = [9, 0];
			for (let i = 0; i < 2 * N; i++) {
				const [a, b, c] = [d[i], d[(i + 2) % (2 * N)], d[(i + 4) % (2 * N)]];
				const [u, v, w] = [Math.hypot(b[0] - a[0], b[1] - a[1]), Math.hypot(c[0] - b[0], c[1] - b[1]), Math.hypot(c[0] - a[0], c[1] - a[1])];
				const area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
				tight = Math.min(tight, area > 1e-9 ? (u * v * w) / (2 * area) : 9, w);
				off = Math.max(off, Math.min(...q.map((z) => Math.hypot(b[0] - z[0], b[1] - z[1]))));
			}
			return { tight, off };
		};
		const seen: { tight: number; off: number }[] = [];
		for (const [walk] of walks) {
			const g = look(goBack(lay(walk), 0.3, 1).way);
			expect(g.tight).toBeGreaterThan(0.75 * TIGHT);
			expect(g.off).toBeLessThan(0.08);
			for (let k = 0; k < 6; k++) {
				let q = lay(walk);
				for (let n = 0; n < 4; n++) {
					q = pull(q, Math.floor(any() * N), [5 * any() - 2.5, 5 * any() - 2.5], 1.9, 2.92);
					seen.push(look(q));
					q = even(q);
				}
			}
		}
		// (96 wild pulls; one or two of them end in a spike that only the hand could smooth out)
		expect(seen.filter((x) => x.tight < 0.5 * TIGHT).length).toBeLessThan(4);
		expect(Math.max(...seen.map((x) => x.off))).toBeLessThan(0.08);
	});
	it('goes back for a glove, and the number does not notice', () => {
		for (const [walk, turns] of walks) {
			const p = lay(walk);
			const { way, glove } = goBack(p, 0.3, 1);
			const t = turned(way, [0, 0]);
			expect(t.turns).toBe(turns);
			expect(along(way)[N] - along(p)[N]).toBeGreaterThan(1.5);
			// on the way it really turns back
			const s = Math.sign(turns || 1);
			if (walk !== 'back') expect(t.angle.some((a, i) => i > 1 && s * (a - t.angle[i - 1]) < -1e-4)).toBe(true);
			expect(Math.min(...way.map((q) => Math.hypot(q[0] - glove[0], q[1] - glove[1])))).toBeLessThan(0.05);
			expect(goBack(p, 0.3, 0).way).toEqual(p);
		}
	});
	it('with its points spread evenly is still the same way', () => {
		const p = pull(lay('once'), 40, [0.5, 0.5], 1.2);
		const q = even(p);
		expect(q[0]).toEqual(p[0]);
		expect(along(q)[N]).toBeCloseTo(along(p)[N], 2);
		const d = along(q);
		expect(d[7] - d[6]).toBeCloseTo(d[300] - d[299], 3);
		expect(turned(q, [0, 0]).turns).toBe(1);
	});
	it('for somebody outside comes to nothing, however often it goes round', () => {
		for (const [walk] of walks) expect(turned(lay(walk, [-1.15, 0.1], 0.42), [1.85, -0.35]).turns).toBe(0);
		expect(NEAR).toBeLessThan(0.25);
	});
});
