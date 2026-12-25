import { describe, expect, it } from 'vitest';
import {
	reduce,
	barsOf,
	bettiAt,
	bettiSteps,
	dist,
	ringWithStraggler,
	reductionTrace,
	ripsFiltration,
	cechFiltration,
	complexAt,
	minEnclosingRadius,
	RipsPH,
	sublevelBars,
	bottleneck,
	presetCloud,
	jiggle,
	type FSimplex,
	type Preset,
	type Pt,
	type DgmPt
} from './ph';
import { ripsAt } from './draw';
import * as oct from './octahedron';
import { flipbook } from './flipbook';
import { ripsPersistence, noisyCircle, twoCircles, figureEightCloud, blobCloud } from '$lib/math/persistence';
import { BitVec, rankZ2Columns } from '$lib/math/linalg';

const close = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) < eps;
const fmt = (bars: { dim: number; birth: number; death: number }[]) =>
	bars.map((b) => `H${b.dim}[${b.birth.toFixed(4)},${b.death === Infinity ? 'inf' : b.death.toFixed(4)})`).sort();

const hexagon: Pt[] = Array.from({ length: 6 }, (_, k) => [Math.cos((Math.PI * k) / 3), Math.sin((Math.PI * k) / 3)]);
const triangle: Pt[] = [
	[0, 0],
	[2, 0],
	[1, Math.sqrt(3)]
];
const square: Pt[] = [
	[0, 0],
	[1, 0],
	[1, 1],
	[0, 1]
];

describe('the tiny filtration of the reduction stepper', () => {
	// vertices 0,1,2 at time 0; edges 01 @1, 12 @2, 02 @3; triangle 012 @4
	const tiny: FSimplex[] = [
		{ verts: [0], value: 0 },
		{ verts: [1], value: 0 },
		{ verts: [2], value: 0 },
		{ verts: [0, 1], value: 1 },
		{ verts: [1, 2], value: 2 },
		{ verts: [0, 2], value: 3 },
		{ verts: [0, 1, 2], value: 4 }
	];
	it('pairs: H0 [0,∞), [0,1), [0,2); H1 [3,4)', () => {
		const red = reduce(tiny);
		expect(fmt(barsOf(red))).toEqual(fmt([
			{ dim: 0, birth: 0, death: Infinity },
			{ dim: 0, birth: 0, death: 1 },
			{ dim: 0, birth: 0, death: 2 },
			{ dim: 1, birth: 3, death: 4 }
		]));
		// the birth/death simplices: (1, 01), (2, 12), (02, 012); vertex 0 is essential
		const pairs = red.pairs.filter((p) => p.deathIdx >= 0).map((p) => [p.birthIdx, p.deathIdx]);
		expect(pairs.sort()).toEqual([[1, 3], [2, 4], [5, 6]].sort());
		// column 02 reduces to zero, and V records the cycle 01 + 12 + 02
		expect(red.R[5]).toEqual([]);
		expect(red.V[5]).toEqual([3, 4, 5]);
	});
	it('trace: the steps the stepper shows', () => {
		const steps = reductionTrace(tiny);
		expect(steps.map((s) => `${s.j}:${s.kind}${s.other !== undefined ? '+' + s.other : ''}`)).toEqual([
			'0:vertex',
			'1:vertex',
			'2:vertex',
			'3:pivot',
			'4:pivot',
			'5:clash+4',
			'5:clash+3',
			'5:zero',
			'6:pivot'
		]);
		const last = steps[steps.length - 1];
		expect(last.pairs).toEqual([
			[1, 3],
			[2, 4],
			[5, 6]
		]);
		// after adding column 12 to column 02, the column is {0, 1} (low = vertex 1)
		expect(steps[5].R[5]).toEqual([0, 1]);
	});
});

describe('Čech versus Rips', () => {
	it('smallest enclosing circles', () => {
		expect(close(minEnclosingRadius(triangle), 2 / Math.sqrt(3))).toBe(true);
		// obtuse: half the longest side
		expect(close(minEnclosingRadius([[0, 0], [4, 0], [2, 0.5]]), 2)).toBe(true);
		expect(close(minEnclosingRadius(square), Math.SQRT2 / 2)).toBe(true);
	});
	it('equilateral triangle (side 2): Čech has a hole on [1, 2/√3), Rips never does', () => {
		const cech = barsOf(reduce(cechFiltration(triangle, 2)));
		const rips = barsOf(reduce(ripsFiltration(triangle, 2)));
		const c1 = cech.filter((b) => b.dim === 1);
		expect(c1.length).toBe(1);
		expect(close(c1[0].birth, 1)).toBe(true);
		expect(close(c1[0].death, 2 / Math.sqrt(3))).toBe(true);
		expect(rips.filter((b) => b.dim === 1).length).toBe(0);
		// at r = 1.08: Čech b1 = 1, Rips b1 = 0
		expect(bettiAt(cech, 1.08)).toEqual([1, 1, 0]);
		expect(bettiAt(rips, 1.08)).toEqual([1, 0, 0]);
	});
	it('regular hexagon (circumradius 1): Rips is an octahedron for √3/2 ≤ r < 1', () => {
		const rips = barsOf(reduce(ripsFiltration(hexagon, 3)), 2);
		const cech = barsOf(reduce(cechFiltration(hexagon, 3)), 2);
		expect(fmt(rips.filter((b) => b.dim >= 1))).toEqual(fmt([
			{ dim: 1, birth: 0.5, death: Math.sqrt(3) / 2 },
			{ dim: 2, birth: Math.sqrt(3) / 2, death: 1 }
		]));
		expect(fmt(cech.filter((b) => b.dim >= 1))).toEqual(fmt([{ dim: 1, birth: 0.5, death: 1 }]));
		expect(bettiAt(rips, 0.93)).toEqual([1, 0, 1]);
		expect(bettiAt(cech, 0.93)).toEqual([1, 1, 0]);
	});
	it('Čech ⊆ Rips at every radius (same vertices and edges)', () => {
		const pts = presetCloud('random', 5).slice(0, 7);
		const C = cechFiltration(pts, 2);
		const R = new Map(ripsFiltration(pts, 2).map((s) => [s.verts.join(','), s.value]));
		for (const s of C) {
			const rv = R.get(s.verts.join(','))!;
			expect(rv).toBeLessThanOrEqual(s.value + 1e-12);
			if (s.verts.length <= 2) expect(close(rv, s.value)).toBe(true);
			// and Rips_r ⊆ Čech_{(2/√3) r} in the plane (Jung's theorem)
			expect(s.value).toBeLessThanOrEqual((2 / Math.sqrt(3)) * rv + 1e-9);
		}
	});
});

describe('square (exercise): unit square corners', () => {
	it('H0: [0,∞) + 3×[0,1/2); H1: [1/2, √2/2)', () => {
		const bars = barsOf(reduce(ripsFiltration(square, 3)), 2);
		expect(fmt(bars)).toEqual(fmt([
			{ dim: 0, birth: 0, death: Infinity },
			{ dim: 0, birth: 0, death: 0.5 },
			{ dim: 0, birth: 0, death: 0.5 },
			{ dim: 0, birth: 0, death: 0.5 },
			{ dim: 1, birth: 0.5, death: Math.SQRT2 / 2 }
		]));
		const ph = new RipsPH(square);
		expect(fmt(ph.bars)).toEqual(fmt(bars));
	});
});

describe('the fast Rips engine', () => {
	const clouds: Record<string, Pt[]> = {
		circle: noisyCircle(24, 1, 0.05, 3),
		two: twoCircles(30),
		eight: figureEightCloud(30),
		blob: blobCloud(22),
		pcircle: presetCloud('circle', 2),
		ptwo: presetCloud('two', 3),
		prandom: presetCloud('random', 4)
	};
	for (const [name, pts] of Object.entries(clouds)) {
		it(`agrees with the shared engine and with the generic reduction (${name})`, () => {
			const ph = new RipsPH(pts);
			// shared engine uses the diameter convention: halve
			const shared = ripsPersistence(pts, Infinity).bars.map((b) => ({ dim: b.dim, birth: b.birth / 2, death: b.death / 2 }));
			expect(fmt(ph.bars)).toEqual(fmt(shared.filter((b) => b.death - b.birth > 1e-12)));
			if (pts.length <= 26) {
				const generic = barsOf(reduce(ripsFiltration(pts, 2)), 1);
				expect(fmt(ph.bars)).toEqual(fmt(generic));
			}
		});
	}

	it('representative cycles are cycles born with their bar and dying with it', () => {
		for (const pts of [clouds.circle, clouds.eight, clouds.ptwo, clouds.prandom]) {
			const ph = new RipsPH(pts);
			const n = pts.length;
			for (const bar of ph.bars.filter((b) => b.dim === 1)) {
				const z = ph.cycle(bar);
				// a cycle: every vertex has even degree
				const deg = new Array(n).fill(0);
				for (const [u, v] of z) {
					deg[u]++;
					deg[v]++;
				}
				expect(deg.every((d) => d % 2 === 0)).toBe(true);
				// it contains the creating edge, and all its edges exist at the birth radius
				expect(z.some(([u, v]) => (u === bar.creator[0] && v === bar.creator[1]) || (u === bar.creator[1] && v === bar.creator[0]))).toBe(true);
				for (const [u, v] of z) expect(ph.edgeRadius(u, v)).toBeLessThanOrEqual(bar.birth + 1e-12);
				// it is a boundary at the death radius, but not just before it
				expect(isBoundary(ph, z, bar.death)).toBe(true);
				expect(isBoundary(ph, z, bar.death - 1e-9)).toBe(false);
			}
		}
	});

	it('H0 components: the dying component is a union of whole clusters at its death', () => {
		const ph = new RipsPH(clouds.ptwo);
		for (const bar of ph.bars.filter((b) => b.dim === 0 && b.death < Infinity)) {
			const comp = ph.components.get(bar.id)!;
			expect(comp).toContain(bar.creator[0]);
			// the merging edge joins the component to a vertex outside it
			const [u, v] = bar.destroyer!;
			expect(comp.includes(u) !== comp.includes(v)).toBe(true);
			// the elder (smallest label) of the component is the creator
			expect(Math.min(...comp)).toBe(bar.creator[0]);
		}
	});

	it('Betti numbers of the presets look like the shapes', () => {
		const circle = new RipsPH(presetCloud('circle', 1));
		const long1 = circle.bars.filter((b) => b.dim === 1 && b.death - b.birth > 0.4);
		expect(long1.length).toBe(1);
		const two = new RipsPH(presetCloud('two', 1));
		expect(two.bars.filter((b) => b.dim === 1 && b.death - b.birth > 0.2).length).toBe(2);
		const eight = new RipsPH(presetCloud('eight', 1));
		expect(eight.bars.filter((b) => b.dim === 1 && b.death - b.birth > 0.3).length).toBe(2);
		const blob = new RipsPH(presetCloud('blob', 1));
		expect(blob.bars.filter((b) => b.dim === 1 && b.death - b.birth > 0.15).length).toBe(0);
	});

	it('is fast enough for 64 points', () => {
		const pts = presetCloud('random', 9);
		while (pts.length < 64) pts.push([Math.sin(pts.length) * 2, Math.cos(pts.length * 1.7)]);
		const t0 = performance.now();
		const ph = new RipsPH(pts);
		for (const b of ph.bars) if (b.dim === 1) ph.cycle(b);
		const t = performance.now() - t0;
		expect(t).toBeLessThan(1500);
	});
});

function isBoundary(ph: RipsPH, z: [number, number][], r: number): boolean {
	// is the edge set z in the image of ∂₂ restricted to the triangles present at radius r?
	const n = ph.n;
	const key = (u: number, v: number) => (u < v ? u * n + v : v * n + u);
	const rows = new Map<number, number>();
	const row = (u: number, v: number) => {
		const k = key(u, v);
		if (!rows.has(k)) rows.set(k, rows.size);
		return rows.get(k)!;
	};
	const T = ph.trianglesAt(r);
	const cols: number[][] = [];
	for (let t = 0; t < T; t++) {
		const a = ph.tA[t];
		const b = ph.tB[t];
		const c = ph.tC[t];
		cols.push([row(a, b), row(a, c), row(b, c)]);
	}
	const zc = z.map(([u, v]) => row(u, v));
	const N = rows.size;
	const toBits = (c: number[]) => BitVec.from(N, c);
	const base = rankZ2Columns(cols.map(toBits));
	const withZ = rankZ2Columns([...cols.map(toBits), toBits(zc)]);
	return base === withZ;
}

describe('the flip-book pentagon', () => {
	it('tells the intended story, simplex by simplex', () => {
		const { simplices, steps } = flipbook();
		const story = steps.map((s) => (s.added < 0 ? s.kind : `${s.kind}:${simplices[s.added].verts.join('')}`));
		expect(story).toEqual([
			'start',
			'merge:01',
			'merge:12',
			'merge:34',
			'merge:23',
			'loop:04',
			'instant-loop:02',
			'instant-fill:012',
			'instant-loop:03',
			'instant-fill:023',
			'fill:034'
		]);
		// the elder rule: 34 makes vertex 4 die; 23 then makes vertex 3 die
		expect(steps[3].ring).toBe(4);
		expect(steps[4].ring).toBe(3);
		// no other triangles or diagonals sneak in before the film stops
		expect(simplices.length).toBe(15);
	});
});

describe('exercise: reduction by hand on a square with a diagonal', () => {
	// vertices 0–3 at 0; 01, 12 @1; 23 @2; 03 @3; 02 @4; 012 @4; 023 @5
	const f: FSimplex[] = [
		{ verts: [0], value: 0 },
		{ verts: [1], value: 0 },
		{ verts: [2], value: 0 },
		{ verts: [3], value: 0 },
		{ verts: [0, 1], value: 1 },
		{ verts: [1, 2], value: 1 },
		{ verts: [2, 3], value: 2 },
		{ verts: [0, 3], value: 3 },
		{ verts: [0, 2], value: 4 },
		{ verts: [0, 1, 2], value: 4 },
		{ verts: [0, 2, 3], value: 5 }
	];
	it('H0: [0,∞), [0,1), [0,1), [0,2); H1: [3,5) plus an instant pair (02, 012)', () => {
		const red = reduce(f);
		expect(fmt(barsOf(red))).toEqual(fmt([
			{ dim: 0, birth: 0, death: Infinity },
			{ dim: 0, birth: 0, death: 1 },
			{ dim: 0, birth: 0, death: 1 },
			{ dim: 0, birth: 0, death: 2 },
			{ dim: 1, birth: 3, death: 5 }
		]));
		const pairs = red.pairs.filter((p) => p.deathIdx >= 0).map((p) => [p.birthIdx, p.deathIdx]);
		expect(pairs).toContainEqual([8, 9]); // 02 born and killed at once by 012
		expect(pairs).toContainEqual([7, 10]); // the square loop (born with 03) dies with 023
		// column 023 = {02, 23, 03} → add column 012 → {01, 12, 23, 03}: the square
		expect(red.R[10]).toEqual([4, 5, 6, 7]);
	});
});

describe('exercise: an outlier at the centre of a circle', () => {
	it('shortens the loop’s bar from about 0.87R to R/2', () => {
		const R = 1;
		// 42 evenly spaced points: the inscribed equilateral triangle exists, and the loop dies with it
		const ring: Pt[] = Array.from({ length: 42 }, (_, k) => [R * Math.cos((2 * Math.PI * k) / 42), R * Math.sin((2 * Math.PI * k) / 42)]);
		const without = new RipsPH(ring).bars.filter((b) => b.dim === 1);
		const withC = new RipsPH([...ring, [0, 0]]).bars.filter((b) => b.dim === 1);
		const long = (bs: typeof without) => bs.reduce((m, b) => (b.death - b.birth > m.death - m.birth ? b : m));
		expect(close(long(without).death, Math.sqrt(3) / 2)).toBe(true);
		expect(close(long(withC).death, 0.5)).toBe(true);
		// and the playground's noisy-circle preset (R = 1.15) behaves the same way
		const P = presetCloud('circle', 1);
		const before = long(new RipsPH(P).bars.filter((b) => b.dim === 1));
		const after = long(new RipsPH([...P, [0, 0]]).bars.filter((b) => b.dim === 1));
		expect(before.death).toBeGreaterThan(0.9);
		expect(after.death).toBeLessThan(0.64);
	});
});

describe('water level (sublevel sets) and the elder rule', () => {
	it('exercise landscape: minima 1, 2, 0 and peaks 5, 6', () => {
		const bars = sublevelBars([4, 1, 5, 2, 6, 0, 3]);
		expect(bars.map((b) => [b.birth, b.death])).toEqual([
			[0, Infinity],
			[1, 6],
			[2, 5]
		]);
	});
	it('three valleys', () => {
		// minima at heights 1, 0, 2; peaks 3 (between first two) and 4 (between last two)
		const f = [5, 1, 3, 0, 4, 2, 6];
		const bars = sublevelBars(f);
		expect(bars.map((b) => [b.birth, b.death])).toEqual([
			[0, Infinity],
			[1, 3],
			[2, 4]
		]);
		// the younger valley (min 2) dies at the peak 4, the valley with min 1 at the peak 3
		expect(bars.find((b) => b.birth === 2)!.maxIdx).toBe(4);
	});
});

describe('bottleneck distance and stability', () => {
	it('basic cases', () => {
		expect(bottleneck([[0, 1]], [[0, 1]]).distance).toBe(0);
		expect(close(bottleneck([[0, 1]], []).distance, 0.5)).toBe(true);
		expect(close(bottleneck([[0, 1], [0.2, 0.3]], [[0.1, 1.05]]).distance, 0.1)).toBe(true);
		const m = bottleneck([[0, 1]], [[0.05, 1.1]]);
		expect(m.matching).toEqual([[0, 0]]);
	});
	it('moving every point by at most δ moves the diagram by at most δ (radius convention)', () => {
		for (const [kind, seed] of [['circle', 1], ['two', 2], ['random', 3], ['eight', 4]] as const) {
			const P = presetCloud(kind, seed);
			const A = new RipsPH(P);
			for (const delta of [0.02, 0.05, 0.1, 0.2]) {
				const B = new RipsPH(jiggle(P, delta, seed + 10));
				for (const dim of [0, 1]) {
					const a: DgmPt[] = A.bars.filter((b) => b.dim === dim && b.death < Infinity).map((b) => [b.birth, b.death]);
					const bb: DgmPt[] = B.bars.filter((b) => b.dim === dim && b.death < Infinity).map((b) => [b.birth, b.death]);
					expect(bottleneck(a, bb).distance).toBeLessThanOrEqual(delta + 1e-9);
				}
			}
		}
	});
});

// ─── the figures against independent computations ─────────────────────────

/** Pieces and holes of a union of disks, counted on a grid of pixels (no complex, no matrix). */
function countOnGrid(pts: Pt[], r: number, step = 0.01) {
	const x0 = Math.min(...pts.map((p) => p[0])) - r - 3 * step;
	const y0 = Math.min(...pts.map((p) => p[1])) - r - 3 * step;
	const nx = Math.ceil((Math.max(...pts.map((p) => p[0])) + r + 3 * step - x0) / step);
	const ny = Math.ceil((Math.max(...pts.map((p) => p[1])) + r + 3 * step - y0) / step);
	const inside = new Uint8Array(nx * ny);
	for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (pts.some((p) => Math.hypot(x0 + i * step - p[0], y0 + j * step - p[1]) <= r)) inside[j * nx + i] = 1;
	const seen = new Uint8Array(nx * ny);
	const count = [0, 0]; // components of the outside, of the inside
	for (let s = 0; s < nx * ny; s++) {
		if (seen[s]) continue;
		const v = inside[s];
		count[v]++;
		const stack = [s];
		seen[s] = 1;
		while (stack.length) {
			const c = stack.pop()!;
			const [i, j] = [c % nx, Math.floor(c / nx)];
			// the outside also runs diagonally, or a narrow notch between two disks would count as a hole
			const next = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]];
			if (!v) next.push([i - 1, j - 1], [i + 1, j - 1], [i - 1, j + 1], [i + 1, j + 1]);
			for (const [a, b] of next) {
				const n = b * nx + a;
				if (a >= 0 && a < nx && b >= 0 && b < ny && !seen[n] && inside[n] === v) (seen[n] = 1), stack.push(n);
			}
		}
	}
	return [count[1], count[0] - 1];
}

describe('Figure 3.8.2', () => {
	const pts = ringWithStraggler();
	const all = barsOf(reduce(cechFiltration(pts, 2)), 1);
	const bars = barsOf(reduce(cechFiltration(pts, 2)), 1, 0.001);

	it('leaves out only one hole, which lives for less than a thousandth', () => {
		const gone = all.filter((b) => !bars.some((c) => c.birth === b.birth && c.death === b.death && c.dim === b.dim));
		expect(gone.map((b) => b.dim)).toEqual([1]);
		expect(gone[0].death - gone[0].birth).toBeLessThan(0.001);
	});

	it('counts the pieces and holes of the union of disks, as a grid of pixels does', () => {
		for (const r of [0.05, 0.12, 0.2, 0.3, 0.33, 0.38, 0.44, 0.48, 0.6, 0.75, 0.9, 0.97, 1.1, 1.3]) expect(bettiAt(bars, r, 1), `r = ${r}`).toEqual(countOnGrid(pts, r));
	});

	it('changes where the text says: 0.36, 0.46 and 0.95', () => {
		const hole = bars.filter((b) => b.dim === 1);
		expect(hole).toHaveLength(1);
		expect(hole[0].birth).toBeCloseTo(0.36, 2);
		expect(hole[0].death).toBeCloseTo(0.95, 2);
		const last = Math.max(...bars.filter((b) => b.dim === 0 && b.death < Infinity).map((b) => b.death));
		expect(last).toBeCloseTo(0.46, 2);
	});

	it('draws the staircase of the readout', () => {
		for (const dim of [0, 1]) {
			const steps = bettiSteps(bars, dim, 1.3);
			for (let r = 0; r <= 1.3; r += 0.0037) {
				const now = steps.filter(([x]) => x <= r).pop()!;
				expect(now[1]).toBe(bettiAt(bars, r, 1)[dim]);
			}
		}
	});
});

describe('the picture, the readout and the barcode of the playground', () => {
	const kinds: Preset[] = ['circle', 'two', 'eight', 'blob', 'random'];
	it('agree just before, at and just after every event', () => {
		for (const k of kinds) {
			const pts = presetCloud(k, 2);
			const ph = new RipsPH(pts);
			const ends = [...new Set(ph.bars.flatMap((b) => [b.birth, b.death]))].filter((x) => x < Infinity);
			for (const e of ends)
				for (const r of [e - 1e-7, e, e + 1e-7]) {
					if (r < 0) continue;
					const { edges, tris } = ripsAt(pts, r);
					expect(edges.length).toBe(ph.edgesAt(r));
					expect(tris.length).toBe(ph.trianglesAt(r));
					// an edge is drawn exactly when the two disks meet
					for (const [i, j] of edges) expect(dist(pts[i], pts[j])).toBeLessThanOrEqual(2 * r + 1e-9);
					// b₀ of the picture, by walking along its edges
					const parent = pts.map((_, i) => i);
					const find = (x: number): number => (parent[x] === x ? x : find(parent[x]));
					for (const [i, j] of edges) parent[find(i)] = find(j);
					expect(ph.betti(r)[0], `${k} at ${r}`).toBe(pts.filter((_, i) => find(i) === i).length);
				}
		}
	});

	it('show what the text promises, for every one of the first twelve samples', () => {
		const loops = (k: Preset, s: number) =>
			new RipsPH(presetCloud(k, s)).bars
				.filter((b) => b.dim === 1)
				.map((b) => b.death - b.birth)
				.sort((a, b) => b - a)
				.concat(0, 0, 0);
		for (let s = 1; s <= 12; s++) {
			const circle = loops('circle', s);
			expect(circle[0]).toBeGreaterThan(0.6);
			expect(circle[1]).toBeLessThan(0.1);
			const eight = loops('eight', s);
			expect(eight[1]).toBeGreaterThan(0.3);
			expect(eight[2]).toBeLessThan(0.1);
			expect(loops('blob', s)[0]).toBeLessThan(0.2);
			expect(loops('random', s)[0]).toBeLessThan(0.6 * circle[0]);
			const ph = new RipsPH(presetCloud('two', s));
			const [big, small] = ph.bars.filter((b) => b.dim === 1).sort((a, b) => b.death - b.birth - (a.death - a.birth));
			expect(small.death - small.birth).toBeGreaterThan(0.2);
			expect(small.death).toBeLessThan(big.death);
			const pieces = ph.bars.filter((b) => b.dim === 0 && b.death < Infinity).map((b) => b.death).sort((a, b) => b - a);
			expect(pieces[0]).toBeGreaterThan(1.7 * pieces[1]);
		}
	});
});

describe('Figure 3.8.10: the hexagon stands up as an octahedron', () => {
	it('has the simplices of the Rips complex at r = 0.9', () => {
		const at = complexAt(ripsFiltration(hexagon, 3), 0.9).map((s) => s.verts.join(''));
		expect(at.filter((s) => s.length === 2)).toEqual(expect.arrayContaining(oct.edges.map((e) => e.join(''))));
		expect(at.filter((s) => s.length === 2)).toHaveLength(oct.edges.length);
		expect(at.filter((s) => s.length === 3).sort()).toEqual(oct.triangles.map((f) => f.join('')).sort());
		expect(at.filter((s) => s.length === 4)).toEqual([]);
	});
	it('is a regular octahedron once lifted: all twelve edges are equal, all six corners equally far from the middle', () => {
		const P = Array.from({ length: 6 }, (_, k) => [...oct.onPage(k), oct.height(k)]);
		const d = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]));
		for (const [i, j] of oct.edges) expect(d(P[i], P[j])).toBeCloseTo(Math.sqrt(3), 12);
		for (const p of P) expect(d(p, [0, 0, oct.LIFT / 2])).toBeCloseTo(Math.sqrt(1.5), 12);
	});
	it('the middle is free of the disks until r = 1', () => {
		for (const p of hexagon) expect(Math.hypot(...p)).toBeCloseTo(1, 12);
		expect(countOnGrid(hexagon, 0.9)).toEqual([1, 1]);
		expect(countOnGrid(hexagon, 1.01)).toEqual([1, 0]);
	});
});
