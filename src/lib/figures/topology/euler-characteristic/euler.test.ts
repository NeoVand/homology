import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { SimplicialComplex, isClosedSurface, isOrientable } from '$lib/math/complex';
import * as ex from '$lib/math/examples';
import { solids, counts, angleDefects, crooked, degrees, edgesOf, normalized, type Polyhedron } from './polyhedra';
import { cornerOf, seat, unfold, wholes } from './corner';
import { cubeAt, HALF } from './cube';
import { network, take } from './removal';
import { addCrossCap, addHandle, chiOf } from './surfaces';
import { splitEdge, starFace, addDiagonal, meshCounts, meshEdges, isClosedOrientedSurface, bestDiagonal, newParts, type PolyMesh } from './mesh';
import { cavityBox, crestedCube, pictureFrame, tunnelSlab, tunnelWalls, slab } from './tunnels';
import { countOff, schedule, type Kind } from './counting';
import { countingOrder } from './glassSolid';
import { TALLY, place, rounds, RADIUS } from './swell';
import { torusCount, torusCuts } from './cutTorus';
import { analyseGraph, fundamentalLoop, rng, shuffled, DSU, type Edge } from './graph';
import {
	cubeLayouts,
	triangles,
	removalOrder,
	outerEdges,
	cubeEdges,
	cubeFaces,
	diagonals,
	edgeFaces,
	planarFaces
} from './cauchy';

const expected: Record<string, [number, number, number]> = {
	tetrahedron: [4, 6, 4],
	cube: [8, 12, 6],
	octahedron: [6, 12, 8],
	dodecahedron: [20, 30, 12],
	icosahedron: [12, 30, 20],
	prism: [12, 18, 8],
	pyramid: [5, 8, 5],
	soccer: [60, 90, 32]
};

describe('the polyhedron gallery', () => {
	it('has the right counts and V − E + F = 2 for every solid', () => {
		for (const [k, s] of Object.entries(solids)) {
			const P = s.make();
			const c = counts(P);
			expect([c.V, c.E, c.F], k).toEqual(expected[k]);
			expect(c.chi).toBe(2);
		}
	});
	it('every corner, edge and face is counted once, from the top down, and every face looks outward', () => {
		for (const [k, s] of Object.entries(solids)) {
			const P = normalized(s.make());
			const o = countingOrder(P.verts, P.faces);
			const all = { V: o.P.length, E: o.edges.length, F: o.faces.length };
			for (const kind of ['V', 'E', 'F'] as Kind[]) expect([...o.order[kind]].sort((a, b) => a - b), `${k} ${kind}`).toEqual(Array.from({ length: all[kind] }, (_, i) => i));
			expect(o.beside.every((q) => q.length === 2)).toBe(true);
			const top = o.P[o.order.V[0]].y;
			expect(o.P.every((p) => p.y <= top + 1e-9)).toBe(true);
			o.faces.forEach((f, q) => expect(o.normals[q].dot(o.P[f[0]])).toBeGreaterThan(0));
		}
	});
	it('the sum is written term by term, each when its kind has been counted', () => {
		for (const still of [false, true]) {
			const total = { V: 12, E: 30, F: 20 };
			const run = schedule(['V', 'E', 'F'], total, still);
			let last = { V: -1, E: -1, F: -1, written: -1 };
			for (run.t = 0; run.t < 12; run.t += 0.02) {
				const { done, written, over } = countOff(run);
				if (written > 0) expect(done.V).toBe(12);
				if (written > 1) expect(done.E).toBe(30);
				if (written > 2) expect(done.F).toBe(20);
				if (done.E > 0) expect(done.V).toBe(12);
				if (done.F > 0) expect(done.E).toBe(30);
				for (const k of ['V', 'E', 'F'] as Kind[]) expect(done[k]).toBeGreaterThanOrEqual(last[k]);
				expect(written).toBeGreaterThanOrEqual(last.written);
				if (over) expect(written).toBe(4);
				last = { ...done, written };
			}
			expect(last).toEqual({ ...total, written: 4 });
		}
		// one kind alone: the others stay as they are, and so does the sum
		const run = schedule(['E'], { V: 8, E: 12, F: 6 });
		expect(countOff(run)).toMatchObject({ done: { V: 8, E: 0, F: 6 }, written: 4 });
	});
	it('the soccer ball has 12 pentagons and 20 hexagons', () => {
		const P = solids.soccer.make();
		const sizes = P.faces.map((f) => f.length);
		expect(sizes.filter((n) => n === 5).length).toBe(12);
		expect(sizes.filter((n) => n === 6).length).toBe(20);
	});
	it('Descartes: the angle defects add up to 720° (4π)', () => {
		for (const s of Object.values(solids)) {
			const d = angleDefects(normalized(s.make()));
			expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(4 * Math.PI, 9);
			expect(d.every((x) => x > 0)).toBe(true);
		}
		const cube = angleDefects(solids.cube.make());
		expect(cube.every((x) => Math.abs(x - Math.PI / 2) < 1e-9)).toBe(true);
		const ball = angleDefects(solids.soccer.make());
		expect(ball.every((x) => Math.abs((x * 180) / Math.PI - 12) < 1e-9)).toBe(true);
	});
	it('every edge borders exactly two faces', () => {
		for (const s of Object.values(solids)) {
			const P = s.make();
			for (const [a, b] of edgesOf(P)) {
				const n = P.faces.filter((f) => f.some((v, i) => (v === a && f[(i + 1) % f.length] === b) || (v === b && f[(i + 1) % f.length] === a))).length;
				expect(n).toBe(2);
			}
			expect(isClosedOrientedSurface({ pos: P.verts, faces: P.faces })).toBe(true);
		}
	});
});

describe('subdividing never changes V − E + F', () => {
	it('random sequences of moves on the cube and the tetrahedron', () => {
		for (const name of ['cube', 'tetrahedron', 'octahedron']) {
			const P = solids[name].make();
			let m: PolyMesh = { pos: P.verts, faces: P.faces };
			const rand = rng(name.length * 977);
			for (let step = 0; step < 120; step++) {
				const before = meshCounts(m);
				const r = rand();
				let next: PolyMesh | null = null;
				if (r < 0.4) {
					const es = [...new Set(m.faces.flatMap((f) => f.map((v, i) => [v, f[(i + 1) % f.length]].sort((a, b) => a - b).join(','))))];
					const [a, b] = es[Math.floor(rand() * es.length)].split(',').map(Number);
					next = splitEdge(m, a, b);
					const after = meshCounts(next);
					expect([after.V - before.V, after.E - before.E, after.F - before.F]).toEqual([1, 1, 0]);
				} else if (r < 0.75) {
					const fi = Math.floor(rand() * m.faces.length);
					next = addDiagonal(m, fi);
					if (next) {
						const after = meshCounts(next);
						expect([after.V - before.V, after.E - before.E, after.F - before.F]).toEqual([0, 1, 1]);
					}
				} else {
					const fi = Math.floor(rand() * m.faces.length);
					const k = m.faces[fi].length;
					next = starFace(m, fi);
					const after = meshCounts(next);
					expect([after.V - before.V, after.E - before.E, after.F - before.F]).toEqual([1, k, k - 1]);
				}
				if (next) m = next;
				expect(meshCounts(m).chi).toBe(2);
				expect(isClosedOrientedSurface(m)).toBe(true);
			}
		}
	});
	it('a triangle has no diagonal; a square has one', () => {
		const P = solids.tetrahedron.make();
		expect(bestDiagonal({ pos: P.verts, faces: P.faces }, 0)).toBeNull();
		const C = solids.cube.make();
		expect(bestDiagonal({ pos: C.verts, faces: C.faces }, 0)).not.toBeNull();
		// after splitting an edge, the face has 5 corners, three of them on one side;
		// a diagonal must not run along that side
		const m1 = splitEdge({ pos: C.verts, faces: C.faces }, C.faces[0][0], C.faces[0][1]);
		const d = bestDiagonal(m1, 0)!;
		expect(d).not.toBeNull();
	});
});

describe('polyhedra with tunnels', () => {
	it('Lhuilier’s picture frame: 16 − 32 + 16 = 0', () => {
		const F = pictureFrame();
		const c = meshCounts(F);
		expect([c.V, c.E, c.F, c.chi]).toEqual([16, 32, 16, 0]);
		expect(isClosedOrientedSurface(F)).toBe(true);
		const d = angleDefects({ verts: F.pos, faces: F.faces });
		expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(0, 9);
	});
	it('a slab with g tunnels has χ = 2 − 2g', () => {
		for (let g = 0; g <= 6; g++) {
			const S = tunnelSlab(g);
			const c = meshCounts(S);
			expect(c.chi, `g=${g}`).toBe(2 - 2 * g);
			expect(isClosedOrientedSurface(S)).toBe(true);
			const d = angleDefects({ verts: S.pos, faces: S.faces });
			expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(2 * Math.PI * (2 - 2 * g), 8);
		}
		expect(meshCounts(tunnelSlab(1))).toMatchObject({ V: 32, E: 64, F: 32 });
		expect(meshCounts(tunnelSlab(2))).toMatchObject({ V: 48, E: 100, F: 50 });
	});
});

describe('χ of every surface we have met', () => {
	it('matches 2 − 2g and 2 − k', () => {
		expect(ex.sphereTetra().eulerCharacteristic()).toBe(2);
		expect(ex.sphereOcta().eulerCharacteristic()).toBe(2);
		expect(ex.torus7().eulerCharacteristic()).toBe(0);
		expect(ex.torusGrid(3, 3).eulerCharacteristic()).toBe(0);
		expect(ex.kleinGrid(3, 3).eulerCharacteristic()).toBe(0);
		expect(ex.projectivePlane6().eulerCharacteristic()).toBe(1);
		const G2 = ex.genus2();
		expect(G2.fVector).toEqual([11, 39, 26]);
		expect(G2.eulerCharacteristic()).toBe(-2);
		expect(isClosedSurface(G2) && isOrientable(G2)).toBe(true);
		expect(ex.disk().eulerCharacteristic()).toBe(1);
		expect(ex.mobius5().eulerCharacteristic()).toBe(0);
		expect(ex.ball().eulerCharacteristic()).toBe(1);
		// the boundary of the 4-simplex (a 3-sphere): 5 − 10 + 10 − 5 = 0
		const S3 = new SimplicialComplex([
			[0, 1, 2, 3],
			[0, 1, 2, 4],
			[0, 1, 3, 4],
			[0, 2, 3, 4],
			[1, 2, 3, 4]
		]);
		expect(S3.fVector).toEqual([5, 10, 10, 5]);
		expect(S3.eulerCharacteristic()).toBe(0);
	});
	it('Heawood-style bounds: a triangulated surface needs n with C(n,2) ≥ 3(n − χ)', () => {
		// edges of a triangulated closed surface: E = 3(V − χ)
		for (const K of [ex.sphereTetra(), ex.torus7(), ex.projectivePlane6(), ex.torusGrid(3, 3), ex.genus2()]) {
			const [V, E] = K.fVector;
			expect(E).toBe(3 * (V - K.eulerCharacteristic()));
		}
		const minimal = (chi: number) => {
			for (let n = 3; ; n++) if ((n * (n - 1)) / 2 >= 3 * (n - chi) && n >= 4) return n;
		};
		expect(minimal(2)).toBe(4);
		expect(minimal(1)).toBe(6);
		expect(minimal(0)).toBe(7);
	});
});

describe('claims made in the prose of §2.6', () => {
	it('the twisted 3 × 3 grid (Klein bottle) has f-vector (9, 27, 18)', () => {
		expect(ex.kleinGrid(3, 3).fVector).toEqual([9, 27, 18]);
		const cyl = gridSurfaceCylinder();
		expect(cyl.eulerCharacteristic()).toBe(0);
	});
	it('picture frame: outer corners fall 90° short, tunnel corners overshoot by 90°', () => {
		const F = pictureFrame();
		const d = angleDefects({ verts: F.pos, faces: F.faces }).map((x) => Math.round((x * 180) / Math.PI));
		expect(d.slice(0, 4)).toEqual([90, 90, 90, 90]); // outer top
		expect(d.slice(4, 8)).toEqual([-90, -90, -90, -90]); // inner top
		expect(d.slice(8, 12)).toEqual([90, 90, 90, 90]);
		expect(d.slice(12, 16)).toEqual([-90, -90, -90, -90]);
	});
	it('drilling a tunnel changes (V, E, F) by (0, +4, +2), so χ drops by 2', () => {
		const c0 = meshCounts(slab(5, 3, []));
		const c1 = meshCounts(slab(5, 3, [[1, 1]]));
		const c2 = meshCounts(slab(5, 3, [
			[1, 1],
			[3, 1]
		]));
		expect([c1.V - c0.V, c1.E - c0.E, c1.F - c0.F]).toEqual([0, 4, 2]);
		expect([c2.V - c1.V, c2.E - c1.E, c2.F - c1.F]).toEqual([0, 4, 2]);
		expect([c0.chi, c1.chi, c2.chi]).toEqual([2, 0, -2]);
	});
	it('the crested cube: 16 − 24 + 11 = 3, and one more edge gives 2', () => {
		expect(16 - 24 + 11).toBe(3);
		expect(16 - 25 + 11).toBe(2);
	});
	it('K4 has 7 different loops but 3 independent ones', () => {
		// enumerate edge subsets of K4 that form a single cycle
		const E: Edge[] = [
			[0, 1],
			[0, 2],
			[0, 3],
			[1, 2],
			[1, 3],
			[2, 3]
		];
		let cycles = 0;
		for (let m = 1; m < 1 << 6; m++) {
			const es = E.filter((_, i) => m & (1 << i));
			const deg = new Map<number, number>();
			for (const [a, b] of es) {
				deg.set(a, (deg.get(a) ?? 0) + 1);
				deg.set(b, (deg.get(b) ?? 0) + 1);
			}
			if (![...deg.values()].every((d) => d === 2)) continue;
			const g = analyseGraph([...deg.keys()], es);
			if (g.pieces === 1) cycles++;
		}
		expect(cycles).toBe(7);
		expect(analyseGraph([0, 1, 2, 3], E).loops).toBe(3);
	});
	it('mystery surfaces: consistency of the counts', () => {
		expect(10 - 30 + 20).toBe(0);
		expect(3 * 20).toBe(2 * 30);
		expect(12 - 42 + 28).toBe(-2);
		expect(3 * 28).toBe(2 * 42);
		expect(3 * 20).not.toBe(2 * 31);
	});
});

function gridSurfaceCylinder() {
	return ex.gridSurface('cylinder', 3, 3).complex;
}

describe('graphs', () => {
	it('V − E = pieces − loops', () => {
		const tri = analyseGraph([0, 1, 2], [
			[0, 1],
			[1, 2],
			[0, 2]
		]);
		expect(tri).toMatchObject({ V: 3, E: 3, chi: 0, pieces: 1, loops: 1 });
		const K4: Edge[] = [
			[0, 1],
			[0, 2],
			[0, 3],
			[1, 2],
			[1, 3],
			[2, 3]
		];
		expect(analyseGraph([0, 1, 2, 3], K4)).toMatchObject({ chi: -2, pieces: 1, loops: 3 });
		const two = analyseGraph([0, 1, 2, 3, 4], [
			[0, 1],
			[2, 3]
		]);
		expect(two).toMatchObject({ chi: 3, pieces: 3, loops: 0 });
		for (let s = 1; s < 30; s++) {
			const r = rng(s);
			const n = 3 + Math.floor(r() * 6);
			const es: Edge[] = [];
			for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (r() < 0.4) es.push([i, j]);
			const g = analyseGraph(
				Array.from({ length: n }, (_, i) => i),
				es
			);
			expect(g.chi).toBe(g.pieces - g.loops);
			expect(g.inTree.filter(Boolean).length).toBe(n - g.pieces);
		}
	});
	it('each extra edge closes a loop', () => {
		const es: Edge[] = [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 0],
			[0, 2]
		];
		const g = analyseGraph([0, 1, 2, 3], es);
		expect(g.loops).toBe(2);
		const extra = g.inTree.map((t, i) => (t ? -1 : i)).filter((i) => i >= 0);
		expect(extra.length).toBe(2);
		for (const e of extra) {
			const loop = fundamentalLoop(es, g.inTree, e);
			// every vertex on the loop is touched by exactly two loop edges
			const deg = new Map<number, number>();
			for (const i of loop) for (const v of es[i]) deg.set(v, (deg.get(v) ?? 0) + 1);
			expect([...deg.values()].every((d) => d === 2)).toBe(true);
		}
	});
});

describe('Cauchy’s proof on the flattened cube', () => {
	it('flattening and triangulating', () => {
		// flat network: V − E + F = 8 − 12 + 5 = 1
		expect(8 - cubeEdges.length + cubeFaces.length).toBe(1);
		// triangulated: 8 − 17 + 10 = 1
		expect(8 - (cubeEdges.length + diagonals.length) + triangles.length).toBe(1);
		const K = new SimplicialComplex(triangles);
		expect(K.fVector).toEqual([8, 17, 10]);
		expect(K.eulerCharacteristic()).toBe(1);
	});
	it('removing triangles one at a time keeps a disk and keeps V − E + F = 1', () => {
		const order = removalOrder();
		expect(order.length).toBe(9);
		let left = triangles.map((_, i) => i);
		let V = 8;
		let E = 17;
		let F = 10;
		for (const r of order) {
			const outer = outerEdges(left.map((i) => triangles[i]));
			for (const [a, b] of r.edges) expect(outer.has(a < b ? `${a},${b}` : `${b},${a}`)).toBe(true);
			left = left.filter((i) => i !== r.tri);
			if (r.kind === 'one') {
				E -= 1;
				F -= 1;
			} else {
				V -= 1;
				E -= 2;
				F -= 1;
			}
			const K = new SimplicialComplex(left.map((i) => triangles[i]));
			expect(K.fVector).toEqual([V, E, F]);
			expect(V - E + F).toBe(1);
			// still a disk: every edge in ≤ 2 triangles, outer edges form one cycle
			const outerNow = [...outerEdges(left.map((i) => triangles[i]))].map((e) => e.split(',').map(Number));
			const deg = new Map<number, number>();
			for (const [a, b] of outerNow) {
				deg.set(a, (deg.get(a) ?? 0) + 1);
				deg.set(b, (deg.get(b) ?? 0) + 1);
			}
			expect([...deg.values()].every((d) => d === 2)).toBe(true);
			expect(outerNow.length).toBe(deg.size); // a single cycle visits each outer vertex once
			const dsu = new DSU();
			for (const [a, b] of outerNow) dsu.union(a, b);
			expect(new Set([...deg.keys()].map((v) => dsu.find(v))).size).toBe(1);
		}
		expect([V, E, F]).toEqual([3, 3, 1]);
		expect(order.some((r) => r.kind === 'one') && order.some((r) => r.kind === 'two')).toBe(true);
	});
	it('two trees: a spanning tree and the dual tree use up all 12 edges', () => {
		const ef = edgeFaces();
		expect(ef.every(([a, b]) => a >= 0 && b >= 0 && a !== b)).toBe(true);
		for (let s = 1; s <= 40; s++) {
			const order = shuffled(cubeEdges.length, rng(s));
			const g = analyseGraph([0, 1, 2, 3, 4, 5, 6, 7], cubeEdges, order);
			expect(g.inTree.filter(Boolean).length).toBe(7);
			// dual edges of the non-tree edges
			const dual = ef.filter((_, i) => !g.inTree[i]);
			expect(dual.length).toBe(5);
			const d = analyseGraph(
				planarFaces.map((_, i) => i),
				dual
			);
			expect(d.pieces).toBe(1); // connected …
			expect(d.loops).toBe(0); // … and without loops: a tree
		}
	});
});

describe('a corner unfolded', () => {
	const deg = (x: number) => (x * 180) / Math.PI;
	const len = (p: number[]) => Math.hypot(...p);
	const close = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i])) < 1e-9;
	const frame = (): Polyhedron => {
		const F = pictureFrame();
		return { verts: F.pos, faces: F.faces };
	};
	it('has Descartes’s defect: 180°, 90°, 120°, 36°, 60° and, for the football, 12°', () => {
		const want: Record<string, number> = { tetrahedron: 180, cube: 90, octahedron: 120, dodecahedron: 36, icosahedron: 60, soccer: 12 };
		for (const [k, d] of Object.entries(want)) {
			const c = cornerOf(solids[k].make(), 0);
			expect(deg(c.defect), k).toBeCloseTo(d, 6);
			expect(d * counts(solids[k].make()).V).toBe(720);
		}
	});
	it('closes up when folded, lies flat when open, and keeps the shape of every face', () => {
		const shapes: [Polyhedron, number][] = [...Object.values(solids).map((s) => [s.make(), 0] as [Polyhedron, number]), [frame(), 0], [frame(), 4]];
		for (const [P, v] of shapes) {
			const c = cornerOf(P, v);
			const shut = unfold(c, 0);
			expect(close(shut.rays[0], shut.rays[shut.rays.length - 1])).toBe(true);
			const flat = unfold(c, 1);
			for (const f of flat.faces) for (const p of f) expect(Math.abs(p[2])).toBeLessThan(1e-9);
			expect(flat.gap[0]).toBeCloseTo(0, 9); // the gap opens straight down
			expect(flat.gap[1]).toBeCloseTo(-1, 9);
			for (const s of [0, 0.3, 0.7, 1]) {
				const u = unfold(c, s);
				u.faces.forEach((f, i) => f.forEach((p, j) => expect(len(p)).toBeCloseTo(Math.hypot(...c.outlines[i][j]), 9)));
			}
		}
	});
	it('fits back on its solid when it is shut, whichever edge it is cut along', () => {
		for (const [P, v] of [[solids.cube.make(), 3], [solids.octahedron.make(), 2], [solids.soccer.make(), 11], [frame(), 1], [frame(), 6]] as [Polyhedron, number][])
			for (const [a, b] of edgesOf(P).filter((e) => e.includes(v))) {
				const cut = a === v ? b : a;
				const c = cornerOf(P, v, cut);
				const [X, Y, Z] = seat(c);
				const shut = unfold(c, 0);
				const home = (p: number[]) => P.verts[v].map((o, k) => o + p[0] * X[k] + p[1] * Y[k] + p[2] * Z[k]);
				shut.faces.forEach((f, i) => {
					const face = P.faces[c.ids[i]];
					const at = face.indexOf(v);
					f.forEach((p, j) => expect(close(home(p), P.verts[face[(at + j) % face.length]])).toBe(true));
				});
				// the edge that is cut comes first and last
				const along = P.verts[cut].map((x, k) => x - P.verts[v][k]);
				const cutRay = home(shut.rays[0]).map((x, k) => x - P.verts[v][k]);
				expect(close(cutRay, along.map((x) => x / len(along)))).toBe(true);
				// and the planes of the faces carry their outlines
				const u = unfold(c, 0.4);
				u.faces.forEach((f, i) => {
					const [x, y] = u.planes[i];
					f.forEach((p, j) => expect(close(p, x.map((e, k) => e * c.outlines[i][j][0] + y[k] * c.outlines[i][j][1]))).toBe(true));
				});
			}
	});
	it('overlaps by 90° at the tunnel of the picture frame', () => {
		expect(deg(cornerOf(frame(), 0).defect)).toBeCloseTo(90, 9);
		expect(deg(cornerOf(frame(), 4).defect)).toBeCloseTo(-90, 9);
	});
});

describe('Cauchy’s proof, continued', () => {
	it('begins with a cube and ends with the flat network, and the faces never cross on the way', () => {
		const far = (a: number[], b: number[]) => Math.hypot(...a.map((x, i) => x - b[i]));
		const cube = cubeAt(0);
		for (const [a, b] of cubeEdges) expect(far(cube[a], cube[b])).toBeCloseTo(2 * HALF, 9);
		cubeAt(1).forEach((p, i) => expect(far(p, [...cubeLayouts.flat[i], 0])).toBeLessThan(1e-9));
		for (let u = 0; u <= 1; u += 0.05) {
			const p = cubeAt(u);
			// the back square lies behind the hole and is never wider: every other face joins a side of one to the same side of the other
			if (u < 1) expect(p[4][2]).toBeLessThan(p[0][2]);
			expect(Math.abs(p[4][0])).toBeLessThanOrEqual(Math.abs(p[0][0]) + 1e-9);
			for (const q of p.slice(0, 4)) expect(q[2]).toBeCloseTo(p[0][2], 9);
			for (const q of p.slice(4)) expect(q[2]).toBeCloseTo(p[4][2], 9);
		}
	});
	it('in any order at all, V − E + F of what is left is the number of its pieces', () => {
		let split = 0;
		for (let s = 1; s <= 400; s++) {
			const r = rng(s);
			let left = [...triangles];
			while (left.length > 1) {
				const free = left.map((_, i) => i).filter((i) => take(left, i));
				const i = free[Math.floor(r() * free.length)];
				const loss = take(left, i)!;
				const before = network(left);
				left = left.filter((_, j) => j !== i);
				const after = network(left);
				expect([before.V - after.V, before.E - after.E, before.F - after.F]).toEqual([loss.corners.length, loss.edges.length, 1]);
				expect(after.V - after.E + after.F).toBe(after.pieces);
				// a change without a split or a loss of a whole piece is one of the three the messages describe
				if (after.pieces === before.pieces && after.pieces === 1) expect([`0,1`, `1,2`, `2,3`]).toContain(`${loss.corners.length},${loss.edges.length}`);
				if (after.pieces > 1) split++;
			}
		}
		expect(split).toBeGreaterThan(0);
	});
	it('the trap of the text: a pinch first, then a piece falls off', () => {
		const list = (...drop: number[]) => triangles.filter((_, i) => !drop.includes(i));
		const steps = [2, 3, 5, 0, 1]; // [0,1,5], [0,5,4], [1,6,5], [4,5,6], [4,6,7]
		steps.forEach((_, i) => expect(network(list(...steps.slice(0, i + 1)))).toMatchObject({ pieces: 1, pinched: false }));
		expect(network(list(...steps, 9))).toMatchObject({ pieces: 1, pinched: true }); // [3,4,7], whose third corner 3 is outside
		const bad = network(list(...steps, 9, 6)); // [2,3,7]: two outer edges, but corner 3 stays
		expect(bad).toMatchObject({ pieces: 2 });
		expect(bad.V - bad.E + bad.F).toBe(2);
	});
});

describe('Lhuilier’s other two exceptions', () => {
	it('four walls to each tunnel', () => {
		expect([...tunnelWalls(pictureFrame(3, 1.2, 1))]).toEqual([3, 7, 11, 15]);
		for (const g of [0, 1, 2, 3, 4]) expect(tunnelWalls(tunnelSlab(g)).size).toBe(4 * g);
	});
	/** every edge is run once each way */
	const closed = (faces: number[][]) => {
		const dir = new Map<string, number>();
		for (const f of faces) f.forEach((a, i) => dir.set(`${a},${f[(i + 1) % f.length]}`, (dir.get(`${a},${f[(i + 1) % f.length]}`) ?? 0) + 1));
		return [...dir].every(([k, n]) => n === 1 && dir.get(k.split(',').reverse().join(',')) === 1);
	};
	it('a cube with a cavity: two surfaces, χ = 4', () => {
		const b = cavityBox();
		expect(closed(b.faces)).toBe(true);
		expect(meshCounts(b)).toMatchObject({ V: 16, E: 24, F: 12, chi: 4 });
	});
	it('a cube on a cube: 3 with the ring, 2 once an edge cuts it open', () => {
		expect(meshCounts(crestedCube(false))).toMatchObject({ V: 16, E: 24, F: 11, chi: 3 });
		const cut = crestedCube(true);
		expect(meshCounts(cut)).toMatchObject({ V: 16, E: 25, F: 11, chi: 2 });
		expect(closed(cut.faces)).toBe(true);
	});
});

describe('the chart of closed surfaces', () => {
	it('a handle lowers χ by 2 and a cross-cap by 1, in any order', () => {
		const list = [0, 1, 2, 3].map((n) => ({ orientable: true, n })).concat([1, 2, 3, 4].map((n) => ({ orientable: false, n })));
		for (const s of list) {
			expect(chiOf(addHandle(s))).toBe(chiOf(s) - 2);
			expect(chiOf(addCrossCap(s))).toBe(chiOf(s) - 1);
			expect(addCrossCap(addHandle(s))).toEqual(addHandle(addCrossCap(s)));
		}
	});
});

describe('from cube to sphere', () => {
	/** the corners and edges of the cube after a round, read off the lines that are drawn */
	const drawn = (upTo: number) => {
		const n = [1, 1, 1, 2, 4, 8][upTo];
		const [corners, edges] = [new Set<string>(), new Set<string>()];
		const key = (f: number, x: number, y: number) => place(f, x, y, 0, new THREE.Vector3()).toArray().map((c) => Math.round(c * 1e4)).join();
		for (const cut of rounds().slice(0, upTo + 1).flat()) {
			const steps = Math.round((Math.max(Math.abs(cut.to[0] - cut.from[0]), Math.abs(cut.to[1] - cut.from[1])) * n) / 2);
			const at = (k: number) => key(cut.face, cut.from[0] + ((cut.to[0] - cut.from[0]) * k) / steps, cut.from[1] + ((cut.to[1] - cut.from[1]) * k) / steps);
			for (let k = 0; k < steps; k++) {
				corners.add(at(k)).add(at(k + 1));
				edges.add([at(k), at(k + 1)].sort().join(' '));
			}
		}
		return { V: corners.size, E: edges.size };
	};
	it('the lines that are drawn are the edges that are counted, and the sum is 2 after every round', () => {
		TALLY.forEach((c, r) => {
			expect(drawn(r), `round ${r}`).toEqual({ V: c.V, E: c.E });
			expect(c.V - c.E + c.F).toBe(2);
			// from round 2 on every face is a triangle
			if (r >= 2) expect(3 * c.F).toBe(2 * c.E);
		});
	});
	it('it ends as a sphere, and neighbouring faces stay joined on the way', () => {
		const p = new THREE.Vector3();
		for (let f = 0; f < 6; f++) for (const [x, y] of [[0, 0], [1, 1], [-0.3, 0.7]]) expect(place(f, x, y, 1, p).length()).toBeCloseTo(RADIUS, 9);
		// the right side of face 0 is the left side of face 1
		for (const mix of [0, 0.4, 1]) for (const y of [-1, 0.2, 1]) expect(place(0, 1, y, mix, new THREE.Vector3()).distanceTo(place(1, -1, y, mix, p))).toBeLessThan(1e-9);
	});
});

describe('the round torus', () => {
	it('is cut by 13 circles into 40 pieces, and by 40 diagonals into 80', () => {
		const { circles, diagonals } = torusCuts();
		expect([circles.length, diagonals.length]).toEqual([13, 40]);
		expect(torusCount(false)).toEqual({ V: 40, E: 80, F: 40, chi: 0 });
		expect(torusCount(true)).toEqual({ V: 40, E: 120, F: 80, chi: 0 });
	});
});

describe('what is new after a move', () => {
	const start: PolyMesh = { pos: solids.cube.make().verts, faces: solids.cube.make().faces };
	it('half an edge is no new edge, but a cut across a face is one', () => {
		const [a, b] = meshEdges(start)[0];
		expect(newParts(start, splitEdge(start, a, b))).toEqual({ corners: [8], edges: [] });
		expect(newParts(start, addDiagonal(start, 2)!)).toMatchObject({ corners: [] });
		expect(newParts(start, addDiagonal(start, 2)!).edges).toHaveLength(1);
		const star = newParts(start, starFace(start, 0));
		expect(star.corners).toEqual([8]);
		expect(star.edges).toHaveLength(4);
		expect(newParts(start, start)).toEqual({ corners: [], edges: [] });
	});
});

describe('the solid with no two corners alike', () => {
	it('is found quickly, is convex, and is missing two full turns', () => {
		const next = rng(4);
		let calls = 0;
		const random = () => (calls++, next());
		for (let k = 0; k < 20; k++) {
			const P = crooked(random);
			expect(counts(P)).toMatchObject({ V: 7, chi: 2 });
			expect(Math.max(...degrees(P))).toBeLessThan(6);
			const missing = angleDefects(P);
			expect(missing.reduce((a, b) => a + b, 0)).toBeCloseTo(4 * Math.PI, 9);
			const whole = wholes(missing.map((x) => (x * 180) / Math.PI), 720);
			expect(whole.reduce((a, b) => a + b, 0)).toBe(720);
			whole.forEach((x, i) => expect(Math.abs(x - (missing[i] * 180) / Math.PI)).toBeLessThan(1));
		}
		expect(calls).toBeLessThan(30000);
	});
});
