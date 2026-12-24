// Every number the figures and the prose of §4.1 display, checked.
import { describe, expect, it } from 'vitest';
import {
	gradient,
	pathSum,
	curl,
	integrate,
	cycleRank,
	components,
	hodge,
	norm2,
	bettis,
	frac,
	fracText,
	fracTeX,
	treePath,
	toComplex,
	regionEdge,
	signed,
	type OGraph,
	type Pt
} from './graph';
import { trailMap, trailLoops, islands, puzzles, annulus, patch, hodgeGraph, market } from './presets';
import { penroseStairs, penroseTribar, project, unionOutline, unionSkin, type V3 } from './impossible';
import { area, hull, invert, regionAbove, slab, springSheet, weigh, type Sheet } from './terrain';
import { denominator, fences, margin, pairUp, pointOn } from './fences';
import { gearRing, meshError } from './gears';

const close = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;

describe('heights and differences (the trail map)', () => {
	it('every loop of a gradient sums to zero (discrete fundamental theorem of calculus)', () => {
		const f = trailMap.heights;
		const df = gradient(trailMap, f);
		for (const L of trailLoops) expect(pathSum(trailMap, df, L)).toBe(0);
		// a random height function too
		const g = f.map((_, i) => (i * 37) % 11);
		for (const L of trailLoops) expect(pathSum(trailMap, gradient(trailMap, g), L)).toBe(0);
	});
	it('the first gold loop shows 150 + 180 − 70 − 260 = 0', () => {
		const df = gradient(trailMap, trailMap.heights);
		const L = trailLoops[0];
		const terms = L.slice(0, -1).map((v, i) => pathSum(trailMap, df, [v, L[i + 1]]));
		expect(terms).toEqual([150, 180, -70, -260]);
	});
	it('a path sum telescopes to f(end) − f(start)', () => {
		const df = gradient(trailMap, trailMap.heights);
		expect(pathSum(trailMap, df, [0, 2, 4, 6])).toBe(trailMap.heights[6] - trailMap.heights[0]);
		expect(pathSum(trailMap, df, [0, 1, 3, 5, 6])).toBe(720);
	});
	it('the trail map has b₁ = 9 − 7 + 1 = 3 independent loops', () => {
		expect(cycleRank(trailMap)).toBe(3);
	});
	it('islands: δf = 0 exactly when f is constant on each of the 3 components', () => {
		expect(components(islands).count).toBe(3);
		const { comp } = components(islands);
		const level = comp.map((c) => 100 * (c + 1));
		expect(gradient(islands, level).every((x) => x === 0)).toBe(true);
		const bumped = [...level];
		bumped[4] += 10;
		expect(gradient(islands, bumped).some((x) => x !== 0)).toBe(true);
		// the figure opens with the first island sloping and the other two level
		const start = gradient(islands, islands.heights);
		expect(islands.edges.map(([a], e) => comp[a] === 0 || start[e] === 0).every(Boolean)).toBe(true);
		expect(start.some((x) => x !== 0)).toBe(true);
		// H⁰ has dimension = number of components
		expect(bettis(islands)[0]).toBe(3);
	});
});

describe('the gradient puzzle (find the potential)', () => {
	it('a tree is always solvable', () => {
		const P = puzzles.find((p) => p.id === 'tree')!;
		const I = integrate(P, P.psi);
		expect(I.defects).toHaveLength(0);
		expect(gradient(P, I.f)).toEqual(P.psi);
		expect(cycleRank(P)).toBe(0);
	});
	it('a loop that closes: 2 + 3 − 1 − 4 = 0', () => {
		const P = puzzles.find((p) => p.id === 'closes')!;
		expect(pathSum(P, P.psi, [0, 1, 2, 3, 0])).toBe(0);
		const I = integrate(P, P.psi);
		expect(I.defects.map((d) => d.value)).toEqual([0]);
		expect(gradient(P, I.f)).toEqual(P.psi);
	});
	it('the staircase loop sums to 4 and integration reports a defect of 4', () => {
		const P = puzzles.find((p) => p.id === 'staircase')!;
		expect(pathSum(P, P.psi, [0, 1, 2, 3, 0])).toBe(4);
		const I = integrate(P, P.psi);
		expect(I.defects).toHaveLength(1);
		expect(Math.abs(I.defects[0].value)).toBe(4);
		// the defect is the sum around its fundamental loop (which is returned already closed)
		const L = I.defects[0].loop;
		expect(L[0]).toBe(L[L.length - 1]);
		expect(pathSum(P, P.psi, L)).toBe(I.defects[0].value);
	});
	it('two loops: E − V + c = 6 − 5 + 1 = 2, one closes and one does not', () => {
		const P = puzzles.find((p) => p.id === 'two-loops')!;
		expect(cycleRank(P)).toBe(2);
		// the two triangles 0-1-2 and 1-2-3 (as loops of the graph; no faces are filled)
		const a = pathSum(P, P.psi, [0, 1, 2, 0]);
		const b = pathSum(P, P.psi, [1, 3, 2, 1]);
		expect([a, b].filter((x) => x === 0)).toHaveLength(1);
		expect([a, b].filter((x) => x !== 0)).toHaveLength(1);
		const I = integrate(P, P.psi);
		expect(I.defects).toHaveLength(2);
		expect(I.defects.filter((d) => d.value !== 0)).toHaveLength(1);
	});
	it('a theta graph (two junctions joined by three trails) has 2 independent loop sums', () => {
		// u = 0, w = 1, and a midpoint on each of the three trails
		const theta: OGraph = {
			n: 5,
			edges: [
				[0, 2],
				[2, 1],
				[0, 3],
				[3, 1],
				[0, 4],
				[4, 1]
			]
		};
		expect(cycleRank(theta)).toBe(2);
		expect(bettis(theta)).toEqual([1, 2]);
	});
	it('tree paths are correct', () => {
		const parent = [-1, 0, 0, 1, 1, 4];
		expect(treePath(parent, 5, 2)).toEqual([5, 4, 1, 0, 2]);
		expect(treePath(parent, 3, 3)).toEqual([3]);
	});
});

describe('the local test on one triangle', () => {
	const T: OGraph = { n: 3, edges: [[0, 1], [1, 2], [0, 2]], tris: [[0, 1, 2]] };
	it('heights 1, 3, 6 give 2, 3, 5 and circulation 2 + 3 − 5 = 0', () => {
		const psi = gradient(T, [1, 3, 6]);
		expect(psi).toEqual([2, 3, 5]);
		expect(curl(T, psi, [0, 1, 2])).toBe(0);
	});
	it('free labels 2, 3, 4 fail the test by 1', () => {
		expect(curl(T, [2, 3, 4], [0, 1, 2])).toBe(1);
	});
	it('δδ = 0: the curl of any gradient vanishes', () => {
		for (let s = 0; s < 20; s++) {
			const f = [s, (s * 7) % 5, (s * 3) % 11];
			expect(curl(T, gradient(T, f), [0, 1, 2])).toBe(0);
		}
	});
});

describe('the discrete Stokes theorem (ten triangles)', () => {
	const T = patch.tris!;
	it('is a disk of ten triangles, all turned the same way, whose circulations add up to 6', () => {
		expect(bettis(patch)).toEqual([1, 0, 0]);
		for (const t of T) expect(area(t.map((v) => patch.pos[v]))).toBeLessThan(0); // anticlockwise on screen
		const c = T.map((t) => curl(patch, patch.any, t));
		expect(c).toEqual([2, -1, 0, -2, 3, 3, -2, 0, 1, 2]);
		expect(c.reduce((a, b) => a + b)).toBe(6);
	});
	it('for each of the 1023 regions, the sum inside is the sum along its edge', () => {
		for (const psi of [patch.any, gradient(patch, patch.heights)]) {
			const c = T.map((t) => curl(patch, psi, t));
			for (let m = 1; m < 1 << T.length; m++) {
				const inside = c.reduce((s, x, i) => s + (m & (1 << i) ? x : 0), 0);
				const walks = regionEdge(T.filter((_, i) => m & (1 << i)));
				for (const w of walks) expect(w[0]).toBe(w[w.length - 1]);
				expect(walks.reduce((s, w) => s + pathSum(patch, psi, w), 0)).toBe(inside);
			}
		}
	});
});

describe('the ground under the maps', () => {
	it('the sheet passes through every pinned height, and is flat when all are equal', () => {
		const S = springSheet(trailMap.pos);
		trailMap.pos.forEach((p, i) => expect(weigh(S.at(p), trailMap.heights)).toBeCloseTo(trailMap.heights[i], 6));
		expect(weigh(S.at([200, 200]), trailMap.heights.map(() => 7))).toBeCloseTo(7, 9);
	});
	it('invert really inverts', () => {
		const A = [[0, 2, 1], [1, 1, 0], [3, 0, 1]]; // prettier-ignore
		const B = invert(A);
		A.forEach((row, i) => A.forEach((_, j) => expect(row.reduce((s, x, k) => s + x * B[k][j], 0)).toBeCloseTo(i === j ? 1 : 0, 12)));
	});
	it('the region above a level has the right area, whether it is an island or runs off the sheet', () => {
		const s: Sheet = { x0: 0, y0: 0, dx: 1, dy: 1, nx: 41, ny: 41 };
		const h: number[] = [];
		for (let j = 0; j < 41; j++) for (let i = 0; i < 41; i++) h.push(-Math.hypot(i - 20, j - 20));
		const disc = regionAbove(h, s, -10);
		expect(disc).toHaveLength(1);
		expect(Math.abs(area(disc[0]))).toBeGreaterThan(0.98 * Math.PI * 100);
		expect(Math.abs(area(disc[0]))).toBeLessThan(1.005 * Math.PI * 100);
		const ramp = h.map((_, k) => k % 41);
		expect(Math.abs(regionAbove(ramp, s, 30.5).reduce((a, l) => a + area(l), 0))).toBeCloseTo(9.5 * 40, 6);
		expect(regionAbove(ramp, s, 99)).toHaveLength(0);
	});
	it('a slab goes through its corners, and a two-post island slopes along the line joining them', () => {
		const P: Pt[] = [[0, 0], [10, 0], [3, 8]]; // prettier-ignore
		const f = slab(P, [1, 5, -2]);
		P.forEach((p, i) => expect(f(p)).toBeCloseTo([1, 5, -2][i], 12));
		const g = slab(P.slice(0, 2), [1, 5]);
		expect(g([5, 100])).toBeCloseTo(3, 12);
		expect(hull([[0, 0], [2, 0], [1, 1], [2, 2], [0, 2]])).toHaveLength(4); // prettier-ignore
	});
});

describe('fences: the contour lines of an edge labelling', () => {
	const A = annulus();
	const loose = (psi: number[]) => fences(A, psi).filter((f) => f.loose).length;
	it('pairs neighbours of opposite sign and leaves the sum over', () => {
		expect(pairUp([1, -1])).toEqual({ pairs: [[0, 1]], left: [] });
		expect(pairUp([1, 1, -1]).left).toHaveLength(1);
		expect(pairUp([1, 1, 1]).left).toHaveLength(3);
	});
	it('fences end in mid-air exactly |curl| times in each triangle', () => {
		expect(loose(A.psi)).toBe(0);
		for (let e = 0; e < A.edges.length; e++) {
			const psi = A.psi.map((x, i) => x + (i === e ? 2 : 0));
			expect(loose(psi)).toBe(A.tris!.reduce((s, t) => s + Math.abs(curl(A, psi, t)), 0));
		}
	});
	it('stay inside their triangles', () => {
		const inSome = (p: Pt) => Math.max(...A.tris!.map((t) => margin(p, t.map((v) => A.pos[v]))));
		const F = fences(A, A.psi);
		// two pieces through the triangles, and a stub at the hole and at the rim
		expect(F).toHaveLength(4);
		for (const f of F.slice(0, 2)) for (const u of [0.1, 0.3, 0.5, 0.7, 0.9]) expect(inSome(pointOn(f, u))).toBeGreaterThan(0);
	});
	it('after smoothing, one step is a sixth', () => {
		expect(denominator(A.harmonic)).toBe(6);
		expect(denominator(A.psi)).toBe(1);
	});
	it('lowering a₁ by one carries the fence to its other side', () => {
		const psi = A.psi.map((x, e) => x - (A.edges[e][1] === 1 ? 1 : 0) + (A.edges[e][0] === 1 ? 1 : 0));
		const on = A.edges.flatMap(([a, b], e) => (psi[e] ? [`${a}${b}:${psi[e]}`] : []));
		expect(on.sort()).toEqual(['04:1', '12:1', '14:1', '15:1', '34:1']);
	});
});

describe('the annulus: closed but not exact', () => {
	const A = annulus();
	it('has V, E, F = 6, 12, 6 and H¹ of dimension 1', () => {
		expect([A.n, A.edges.length, A.tris!.length]).toEqual([6, 12, 6]);
		expect(bettis(A)).toEqual([1, 1, 0]);
		const { K } = toComplex(A);
		expect(K.eulerCharacteristic()).toBe(0);
	});
	it('ψ passes all six triangle tests but sums to 1 around the hole', () => {
		for (const t of A.tris!) expect(curl(A, A.psi, t)).toBe(0);
		expect(pathSum(A, A.psi, [0, 1, 2, 0])).toBe(1);
		expect(pathSum(A, A.psi, [3, 4, 5, 3])).toBe(1);
		// a loop that bounds (sector 0) sums to 0
		expect(pathSum(A, A.psi, [0, 3, 4, 1, 0])).toBe(0);
	});
	it('adding a bump δ(1ᵥ) changes no triangle test and no loop sum', () => {
		for (let v = 0; v < 6; v++) {
			const bump = A.edges.map(([t, h]) => (h === v ? 1 : 0) - (t === v ? 1 : 0));
			const psi2 = A.psi.map((x, e) => x + bump[e]);
			for (const t of A.tris!) expect(curl(A, psi2, t)).toBe(0);
			expect(pathSum(A, psi2, [0, 1, 2, 0])).toBe(1);
		}
	});
	it('the harmonic representative is 1/3 around, −1/6 on rungs, +1/6 on diagonals', () => {
		const H = hodge(A, A.psi);
		H.harmonic.forEach((h, e) => expect(close(h, A.harmonic[e], 1e-9)).toBe(true));
		expect(H.curl.every((x) => x === 0)).toBe(true);
		expect(pathSum(A, H.harmonic, [0, 1, 2, 0])).toBeCloseTo(1, 12);
		expect(pathSum(A, H.harmonic, [3, 4, 5, 3])).toBeCloseTo(1, 12);
		// divergence-free: at every vertex, inflow = outflow
		for (let v = 0; v < 6; v++) {
			const div = A.edges.reduce((s, [t, h], e) => s + (h === v ? H.harmonic[e] : 0) - (t === v ? H.harmonic[e] : 0), 0);
			expect(Math.abs(div)).toBeLessThan(1e-12);
		}
	});
});

describe('Hodge decomposition example (3, 3, 3, 2, −2)', () => {
	const H = hodge(hodgeGraph, hodgeGraph.flow);
	it('gradient (1,1,2,−1,1) from heights (0,1,2,1)', () => {
		// edges in our order: 1→2, 2→3, 1→3, 3→4, 1→4
		expect(H.gradient).toEqual([1, 1, 2, -1, 1]);
		expect(H.potential).toEqual([0, 1, 2, 1]);
	});
	it('curl (1,1,−1,0,0): a unit swirl around the filled triangle 1→2→3', () => {
		expect(H.curl).toEqual([1, 1, -1, 0, 0]);
	});
	it('harmonic (1,1,2,3,−3), loop sum 8 around the hole along both routes', () => {
		expect(H.harmonic).toEqual([1, 1, 2, 3, -3]);
		expect(pathSum(hodgeGraph, H.harmonic, [0, 2, 3, 0])).toBe(8);
		expect(pathSum(hodgeGraph, H.harmonic, [0, 1, 2, 3, 0])).toBe(8);
		// the original flow's loop sums differ along the two routes (7 vs 10): the curl part
		expect(pathSum(hodgeGraph, hodgeGraph.flow, [0, 2, 3, 0])).toBe(7);
		expect(pathSum(hodgeGraph, hodgeGraph.flow, [0, 1, 2, 3, 0])).toBe(10);
	});
	it('Pythagoras: 35 = 8 + 3 + 24, and the three parts are orthogonal', () => {
		expect(norm2(hodgeGraph.flow)).toBe(35);
		expect([norm2(H.gradient), norm2(H.curl), norm2(H.harmonic)]).toEqual([8, 3, 24]);
		const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0);
		expect(dot(H.gradient, H.curl)).toBe(0);
		expect(dot(H.gradient, H.harmonic)).toBe(0);
		expect(dot(H.curl, H.harmonic)).toBe(0);
	});
	it('the presets are pure: heights, swirl, around the hole', () => {
		const g = hodge(hodgeGraph, [2, 1, 3, -2, 1]);
		expect(g.curl).toEqual([0, 0, 0, 0, 0]);
		expect(g.harmonic).toEqual([0, 0, 0, 0, 0]);
		const c = hodge(hodgeGraph, [1, 1, -1, 0, 0]);
		expect(c.gradient).toEqual([0, 0, 0, 0, 0]);
		expect(c.harmonic).toEqual([0, 0, 0, 0, 0]);
		const h = hodge(hodgeGraph, [1, 1, 2, 3, -3]);
		expect(h.gradient).toEqual([0, 0, 0, 0, 0]);
		expect(h.curl).toEqual([0, 0, 0, 0, 0]);
	});
	it('the ranking read from the heights is 3 > 2 = 4 > 1', () => {
		const p = H.potential;
		expect(p[2] > p[1] && p[1] === p[3] && p[3] > p[0]).toBe(true);
	});
	it('H¹ of the graph with one filled triangle is 1-dimensional', () => {
		expect(bettis(hodgeGraph)).toEqual([1, 1, 0]);
	});
});

describe('arbitrage', () => {
	const r = market.rates;
	it('the fair pound→yen rate is 200: the loop product is 1', () => {
		expect(r[0] * r[1] * 200 * r[3]).toBeCloseTo(1, 12);
	});
	it('the logarithm loses when the rate is below 200, and gains the other way round', () => {
		const back = 1 / (r[0] * r[1] * 192 * r[3]);
		expect(1000 / back).toBeCloseTo(960, 9);
		expect(back).toBeGreaterThan(1);
	});
	it('$1000 around the loop ends as $5r; at r = 202 that is $1010', () => {
		for (const x of [190, 200, 202, 210]) expect(1000 * r[0] * r[1] * x * r[3]).toBeCloseTo(5 * x, 9);
		expect(765 * 202).toBe(154530);
	});
	it('the log loop sum is ln(r/200); log-rates of a fair market are differences of log-values', () => {
		const ln = Math.log;
		const s = ln(0.9) + ln(0.85) + ln(202) + ln(1 / 153);
		expect(s).toBeCloseTo(ln(202 / 200), 12);
		// values in dollars: $1, €1/0.9, £1/(0.9·0.85), ¥1/153
		const V = [1, 1 / 0.9, 1 / (0.9 * 0.85), 1 / 153];
		const fair = [0.9, 0.85, 200, 1 / 153];
		market.edges.forEach(([t, h], e) => expect(fair[e]).toBeCloseTo(V[t] / V[h], 9));
	});
	it('with a € ↔ ¥ market at 170, the triangle $€¥ is fair and €£¥ carries the arbitrage', () => {
		expect((0.9 * 170) / 153).toBeCloseTo(1, 12);
		expect((0.85 * 202) / 170).toBeCloseTo(202 / 200, 12);
	});
});

describe('the gear ring', () => {
	it('even rings mesh everywhere; odd rings clash at exactly one mesh', () => {
		for (let n = 3; n <= 12; n++) {
			const G = gearRing(n);
			const errs = Array.from({ length: n }, (_, i) => meshError(G, i));
			for (let i = 0; i < n - 1; i++) expect(errs[i]).toBeLessThan(1e-9);
			if (n % 2 === 0) {
				expect(errs[n - 1]).toBeLessThan(1e-9);
				expect(G.spin[n - 1]).toBe(-G.spin[0]);
			} else {
				// the last gear spins the same way as the first: the mesh between them is impossible
				expect(G.spin[n - 1]).toBe(G.spin[0]);
			}
		}
	});
	it('the ℤ/2 loop sum is n mod 2', () => {
		for (let n = 3; n <= 12; n++) expect((n * 1) % 2).toBe(n % 2 === 0 ? 0 : 1);
	});
});

describe('impossible objects are possible from one viewpoint', () => {
	it('the staircase: step N would sit exactly in front of step 0', () => {
		const st = penroseStairs([4, 4, 4, 4], { ws: [1.25, 1.25, 0.55, 0.55], W: 1.3, k: 1.8, thickness: 1.3 });
		expect(st.N).toBe(20);
		const s0 = st.steps[0].center;
		const want: V3 = [s0[0] + st.shift[0], s0[1] + st.shift[1], s0[2] + st.shift[2]];
		st.next.forEach((x, i) => expect(x).toBeCloseTo(want[i], 9));
		// the shift is parallel to the view direction, so it is invisible
		const [a, b] = project(st.next, st.view);
		const [c, d] = project(s0, st.view);
		expect(a).toBeCloseTo(c, 9);
		expect(b).toBeCloseTo(d, 9);
		// every step rises by h; one lap rises N·h
		st.steps.forEach((s, i) => expect(s.top).toBeCloseTo(i * st.h, 12));
	});
	it('the tribar: the far end projects onto the near end', () => {
		const T = penroseTribar(4.2, 1);
		const [a, b] = project(T.shift, T.view);
		expect(Math.abs(a) + Math.abs(b)).toBeLessThan(1e-12);
	});
	it('a solid made of boxes is drawn with one skin and one outline', () => {
		// two unit cubes side by side: 5 + 5 square faces, and the 12 edges of a 2×1×1 box
		const pair = [
			{ center: [0.5, 0.5, 0.5] as V3, size: [1, 1, 1] as V3, index: 0, top: 1 },
			{ center: [1.5, 0.5, 0.5] as V3, size: [1, 1, 1] as V3, index: 1, top: 1 }
		];
		// two triangles of three corners with three coordinates for every square
		expect(unionSkin(pair, 1).reduce((s, f) => s + f.length, 0) / 18).toBe(10);
		const { edges } = unionOutline(pair, 1);
		const long = edges.reduce((s, [p, q]) => s + Math.hypot(...p.map((x, i) => x - q[i])), 0);
		expect(long).toBeCloseTo(4 * (2 + 1 + 1), 9);
	});
});

describe('the mirror: one triangle, heights 1, 3, 6', () => {
	const T: OGraph = { n: 3, edges: [[0, 1], [1, 2], [0, 2]], tris: [[0, 1, 2]] };
	it('⟨δφ, c⟩ = 2 + 3 and ⟨φ, ∂c⟩ = 6 − 1 for the path c = AB + BC', () => {
		const d = gradient(T, [1, 3, 6]);
		expect(d).toEqual([2, 3, 5]);
		expect(pathSum(T, d, [0, 1, 2])).toBe(5);
		expect(6 - 1).toBe(5);
		expect(curl(T, d, [0, 1, 2])).toBe(0);
	});
});

describe('formatting', () => {
	it('signs', () => {
		expect([signed(3), signed(-3), signed(0), signed(3, false)]).toEqual(['+3', '−3', '0', '3']);
	});
	it('fractions', () => {
		expect(frac(1 / 3)).toEqual({ p: 1, q: 3 });
		expect(fracText(-1 / 6)).toBe('−1/6');
		expect(fracText(2)).toBe('2');
		expect(fracTeX(-1 / 6)).toBe('-\\tfrac{1}{6}');
		expect(fracTeX(0)).toBe('0');
	});
});
