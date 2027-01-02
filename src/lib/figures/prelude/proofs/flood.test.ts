import { describe, expect, it } from 'vitest';
import { mulberry32 } from '$lib/math/persistence';
import { at, closed, dryLand, follow, openGate, parts, pieces, planetOf, ready, rings, type Flood, type Planet } from './flood';
import { ball, torus } from './worlds';

const planets = { ball: planetOf(ball), torus: planetOf(torus) };

/** a whole flood, in an order that chance decides */
function game(p: Planet, seed: number, each: (f: Flood) => void = () => {}): Flood {
	const r = mulberry32(seed);
	let f: Flood = { ...dryLand, wet: [Math.floor(r() * p.fields)] };
	for (;;) {
		each(f);
		const on = ready(p, f);
		if (!on.length) return f;
		f = openGate(p, f, on[Math.floor(r() * on.length)]);
	}
}

describe('two little planets', () => {
	it('have the corners, walls and fields that the page says', () => {
		const sizes = (p: Planet) => [p.corners, p.walls.length, p.fields];
		expect(sizes(planets.ball)).toEqual([36, 54, 20]);
		expect(sizes(planets.torus)).toEqual([56, 84, 28]);
	});
	it('every wall parts two different fields, and at every corner three walls meet', () => {
		for (const p of Object.values(planets)) {
			for (const s of p.sides) expect([s.length, new Set(s).size]).toEqual([2, 2]);
			for (let c = 0; c < p.corners; c++) expect(p.walls.filter((w) => w.includes(c))).toHaveLength(3);
			expect(pieces(p, p.walls.map((_, i) => i))).toBe(1);
		}
	});
});

describe('the flood, in any order', () => {
	for (const [name, p] of Object.entries(planets))
		it(`${name}: reaches every field, with one gate for each but the first, and the closed walls never come apart`, () => {
			for (let seed = 0; seed < 150; seed++) {
				const end = game(p, seed, (f) => {
					expect(f.open).toHaveLength(f.wet.length - 1);
					expect(new Set(f.wet).size).toBe(f.wet.length);
					// as long as something is dry, there is a gate to open
					if (f.wet.length < p.fields) expect(ready(p, f).length).toBeGreaterThan(0);
					expect(pieces(p, closed(p, f))).toBe(1);
				});
				expect(end.wet).toHaveLength(p.fields);
				expect(closed(p, end)).toHaveLength(p.corners - 1 + (name === 'ball' ? 0 : 2));
			}
		});
	it('a wall with water on both sides, or on neither, is never opened', () => {
		const p = planets.ball;
		const f = game(p, 7);
		const shut = closed(p, f)[0];
		expect(at(p, f, shut)).toBe('wet');
		expect(openGate(p, f, shut)).toBe(f);
		expect(at(p, f, f.open[0])).toBe('open');
		const start: Flood = { wet: [0], open: [] };
		const far = p.sides.findIndex((s) => !s.includes(0));
		expect(at(p, start, far)).toBe('dry');
		expect(openGate(p, start, far)).toBe(start);
	});
	it('on the ball the closed walls are a tree: from any corner, every wall leads to a new one', () => {
		const p = planets.ball;
		for (let seed = 0; seed < 40; seed++) {
			const walls = closed(p, game(p, seed));
			const { steps, over } = follow(p, walls, seed % p.corners);
			expect(over).toEqual([]);
			expect(steps).toHaveLength(walls.length);
			expect(new Set(steps.map((s) => s.to)).size).toBe(p.corners - 1);
			expect(rings(p, walls)).toEqual([]);
		}
	});
	it('on the torus two walls are left over, and two rings cut nothing off', () => {
		const p = planets.torus;
		for (let seed = 0; seed < 150; seed++) {
			const walls = closed(p, game(p, seed));
			expect(follow(p, walls, seed % p.corners).over).toHaveLength(2);
			const two = rings(p, walls);
			expect(two).toHaveLength(2);
			const turns = two.map((ring) => {
				// it is a ring: each wall begins where the last one ended, and no corner comes twice
				const ends = ring.map((q) => (q.forward ? p.walls[q.wall] : [...p.walls[q.wall]].reverse()));
				ends.forEach((e, i) => expect(e[1]).toBe(ends[(i + 1) % ends.length][0]));
				expect(new Set(ends.map((e) => e[0])).size).toBe(ring.length);
				for (const q of ring) expect(walls).toContain(q.wall);
				expect(parts(p, ring.map((q) => q.wall))).toBe(false);
				// how often it goes around the hole, and around the tube
				return [0, 1].map((k) => {
					const sum = ends.reduce((s, [a, b]) => {
						const d = torus.corners[b][k] - torus.corners[a][k];
						return s + d - 2 * Math.PI * Math.round(d / (2 * Math.PI));
					}, 0);
					return Math.round(sum / (2 * Math.PI));
				});
			});
			// neither of them is the other in disguise, even counted mod 2
			expect(Math.abs(turns[0][0] * turns[1][1] - turns[0][1] * turns[1][0]) % 2).toBe(1);
		}
	});
	it('on the ball every ring of walls does cut something off', () => {
		const p = planets.ball;
		ball.fields.forEach((ring, f) => {
			const rim = p.sides.flatMap((s, w) => (s.includes(f) ? [w] : []));
			expect(rim).toHaveLength(ring.length);
			expect(parts(p, rim)).toBe(true);
		});
	});
});
