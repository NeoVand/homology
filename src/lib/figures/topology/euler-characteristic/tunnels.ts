// Lhuilier's exceptions to Euler's formula (§2.6): the picture frame, a slab of cubes with g square tunnels
// (whose surface has χ = 2 − 2g), a cube with a cavity, and a small cube standing on a big one.
import type { V3 } from './polyhedra';

export interface QuadSurface {
	pos: V3[];
	/** faces as vertex loops, consistently oriented (each edge is run once each way) */
	faces: number[][];
}

/**
 * The classic "picture frame": a square frame with a square hole.
 * 16 vertices, 32 edges, 16 faces (8 trapezoids on top and bottom, 8 walls).
 */
export function pictureFrame(outer = 3, inner = 1, height = 1): QuadSurface {
	const o = outer / 2;
	const i = inner / 2;
	const h = height / 2;
	const sq = (r: number, y: number): V3[] => [
		[-r, y, -r],
		[r, y, -r],
		[r, y, r],
		[-r, y, r]
	];
	// 0–3 outer top, 4–7 inner top, 8–11 outer bottom, 12–15 inner bottom
	const pos = [...sq(o, h), ...sq(i, h), ...sq(o, -h), ...sq(i, -h)];
	const faces: number[][] = [];
	for (let k = 0; k < 4; k++) {
		const n = (k + 1) % 4;
		faces.push([k, 4 + k, 4 + n, n]); // top trapezoid (seen from above)
		faces.push([8 + k, 8 + n, 12 + n, 12 + k]); // bottom trapezoid
		faces.push([k, n, 8 + n, 8 + k]); // outer wall
		faces.push([4 + k, 12 + k, 12 + n, 4 + n]); // inner wall (tunnel)
	}
	return { pos, faces };
}

/**
 * A slab made of unit cubes, W × 3 cells, with g square holes punched through
 * (W = max(3, 2g + 1); the holes sit at cells (1,1), (3,1), …). Its surface is
 * cut into unit squares; it is a closed surface of genus g.
 */
export function tunnelSlab(g: number): QuadSurface & { cells: [number, number][]; W: number; H: number } {
	const W = Math.max(3, 2 * g + 1);
	return slab(W, 3, Array.from({ length: g }, (_, i) => [2 * i + 1, 1] as [number, number]));
}

/** A W × H slab of unit cubes with the given cells drilled out (holes must not touch). */
export function slab(W: number, H: number, holes: [number, number][]): QuadSurface & { cells: [number, number][]; W: number; H: number } {
	const holeSet = new Set(holes.map(([x, y]) => `${x},${y}`));
	const hole = (x: number, y: number) => holeSet.has(`${x},${y}`);
	const solid = (x: number, y: number, z: number) => x >= 0 && x < W && y >= 0 && y < H && z === 0 && !hole(x, y);
	const vid = new Map<string, number>();
	const pos: V3[] = [];
	const V = (x: number, y: number, z: number) => {
		const k = `${x},${y},${z}`;
		if (!vid.has(k)) {
			vid.set(k, pos.length);
			pos.push([x, z, y]); // y is "up" in the 3D figure: slab lies flat
		}
		return vid.get(k)!;
	};
	const faces: number[][] = [];
	const cells: [number, number][] = [];
	for (let x = 0; x < W; x++)
		for (let y = 0; y < H; y++) {
			if (!solid(x, y, 0)) continue;
			cells.push([x, y]);
			// six neighbours: add the shared square when the neighbour is empty.
			// Loops are listed so the outward normal follows the right-hand rule in (x, y, z).
			if (!solid(x, y, 1)) faces.push([V(x, y, 1), V(x + 1, y, 1), V(x + 1, y + 1, 1), V(x, y + 1, 1)]);
			if (!solid(x, y, -1)) faces.push([V(x, y, 0), V(x, y + 1, 0), V(x + 1, y + 1, 0), V(x + 1, y, 0)]);
			if (!solid(x + 1, y, 0)) faces.push([V(x + 1, y, 0), V(x + 1, y + 1, 0), V(x + 1, y + 1, 1), V(x + 1, y, 1)]);
			if (!solid(x - 1, y, 0)) faces.push([V(x, y, 0), V(x, y, 1), V(x, y + 1, 1), V(x, y + 1, 0)]);
			if (!solid(x, y + 1, 0)) faces.push([V(x, y + 1, 0), V(x, y + 1, 1), V(x + 1, y + 1, 1), V(x + 1, y + 1, 0)]);
			if (!solid(x, y - 1, 0)) faces.push([V(x, y, 0), V(x + 1, y, 0), V(x + 1, y, 1), V(x, y, 1)]);
		}
	return { pos, faces, cells, W, H };
}

/** The faces that wall a tunnel: upright, and not on the outside of the slab or frame. */
export function tunnelWalls(s: QuadSurface): Set<number> {
	const lim = [0, 2].map((k) => [Math.min(...s.pos.map((p) => p[k])), Math.max(...s.pos.map((p) => p[k]))]);
	const out = new Set<number>();
	s.faces.forEach((f, i) => {
		[0, 2].forEach((k, j) => {
			const x = s.pos[f[0]][k];
			if (f.every((v) => s.pos[v][k] === x) && x !== lim[j][0] && x !== lim[j][1]) out.add(i);
		});
	});
	return out;
}

const box = (r: number, y0: number, y1: number): V3[] => [
	[-r, y0, -r],
	[r, y0, -r],
	[r, y0, r],
	[-r, y0, r],
	[-r, y1, -r],
	[r, y1, -r],
	[r, y1, r],
	[-r, y1, r]
];
/** the faces of a box whose corners start at index n, counter-clockwise seen from outside: bottom, top, four walls */
export const boxFaces = (n: number): number[][] =>
	[
		[0, 1, 2, 3],
		[7, 6, 5, 4],
		[0, 4, 5, 1],
		[1, 5, 6, 2],
		[2, 6, 7, 3],
		[3, 7, 4, 0]
	].map((f) => f.map((v) => v + n));

/** A cube with a cube-shaped cavity inside: two separate surfaces, 16 − 24 + 12 = 4. Faces 0–5 are outside, 6–11 inside. */
export function cavityBox(): QuadSurface {
	return { pos: [...box(1, -1, 1), ...box(0.45, -0.45, 0.45)], faces: [...boxFaces(0), ...boxFaces(8).map((f) => [...f].reverse())] };
}

export interface CrestedCube extends QuadSurface {
	/** the four quadrilaterals that fill the ring, for drawing it */
	ring: number[][];
}

/**
 * A small cube on the top face of a big one. The top of the big cube, face 0, is then a ring: its outline is in
 * two pieces, so it is not a disk, and its vertex loop is left empty (the edges belong to other faces too):
 * 16 − 24 + 11 = 3. With `cut`, a new edge from the inner outline to the outer one joins the two, and the ring
 * becomes a disk whose outline runs along that edge twice: 16 − 25 + 11 = 2.
 */
export function crestedCube(cut: boolean): CrestedCube {
	const pos = [...box(1, -1, 1), ...box(0.45, 1, 1.9)];
	const big = boxFaces(0).filter((_, i) => i !== 1); // all but the top
	const small = boxFaces(8).filter((_, i) => i !== 0); // all but the bottom
	return {
		pos,
		faces: [cut ? [7, 6, 5, 4, 7, 11, 8, 9, 10, 11] : [], ...big, ...small],
		ring: [
			[7, 6, 10, 11],
			[6, 5, 9, 10],
			[5, 4, 8, 9],
			[4, 7, 11, 8]
		]
	};
}

/** Fit a point set into a ball of radius r around the origin. */
export function fitPositions(pos: V3[], r = 1.6): V3[] {
	const c = pos.reduce((a, p) => [a[0] + p[0] / pos.length, a[1] + p[1] / pos.length, a[2] + p[2] / pos.length] as V3, [0, 0, 0] as V3);
	const R = Math.max(...pos.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])));
	return pos.map((p) => [((p[0] - c[0]) * r) / R, ((p[1] - c[1]) * r) / R, ((p[2] - c[2]) * r) / R]);
}
