// Graphs, layouts and starting data for the figures of §4.1.
// Positions are in SVG user units of each figure's viewBox.
import type { OGraph, Pt } from './graph';

export interface Layout extends OGraph {
	pos: Pt[];
	/** optional vertex names */
	names?: string[];
}

/** Put each triangle in counter-clockwise order as seen on screen (SVG y points down). */
export function ccwTris(pos: Pt[], tris: [number, number, number][]): [number, number, number][] {
	return tris.map(([a, b, c]) => {
		const [ax, ay] = pos[a];
		const [bx, by] = pos[b];
		const [cx, cy] = pos[c];
		const cross = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
		// with y down, a negative cross product means counter-clockwise on screen
		return cross < 0 ? [a, b, c] : [a, c, b];
	});
}

// ── a mountain trail map ───────────────────────────────

export const trailMap: Layout & { heights: number[] } = {
	n: 7,
	// 0 trailhead, 1 meadow, 2 spring, 3 lake, 4 ridge, 5 hut, 6 summit
	pos: [
		[62, 292],
		[198, 300],
		[112, 172],
		[258, 196],
		[214, 70],
		[398, 262],
		[404, 96]
	],
	edges: [
		[0, 1],
		[0, 2],
		[1, 3],
		[2, 3],
		[2, 4],
		[3, 4],
		[3, 5],
		[4, 6],
		[5, 6]
	],
	heights: [1200, 1350, 1460, 1530, 1780, 1610, 1920]
};

/** The three loops of the trail map, as closed vertex walks (for the loop-sum readout). */
export const trailLoops: number[][] = [
	[0, 1, 3, 2, 0],
	[2, 3, 4, 2],
	[3, 5, 6, 4, 3]
];

// ── islands (H⁰): three components ─────────────────────────────────────────

/** Three islands: vertices 0 1 2 (a triangle of trails), 3 4 (one trail), 5 6 7 (a path). The first starts out sloping. */
export const islands: Layout & { heights: number[] } = {
	n: 8,
	pos: [
		[74, 152],
		[140, 52],
		[206, 160],
		[238, 286],
		[334, 268],
		[312, 60],
		[418, 74],
		[408, 190]
	],
	edges: [
		[0, 1],
		[1, 2],
		[0, 2],
		[3, 4],
		[5, 6],
		[6, 7]
	],
	heights: [240, 330, 300, 120, 120, 450, 450, 450]
};

// ── "find the potential" puzzles ───────────────────────────────────────────

export interface Puzzle extends Layout {
	id: string;
	psi: number[];
}

export const puzzles: Puzzle[] = [
	{
		id: 'tree',
		n: 6,
		pos: [
			[80, 230],
			[190, 160],
			[180, 280],
			[310, 110],
			[320, 220],
			[420, 170]
		],
		edges: [
			[0, 1],
			[0, 2],
			[1, 3],
			[1, 4],
			[4, 5]
		],
		psi: [2, -1, 3, 1, -2]
	},
	{
		id: 'closes',
		n: 4,
		pos: [
			[120, 270],
			[340, 270],
			[340, 70],
			[120, 70]
		],
		edges: [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 0]
		],
		psi: [2, 3, -1, -4]
	},
	{
		id: 'staircase',
		n: 4,
		pos: [
			[120, 270],
			[340, 270],
			[340, 70],
			[120, 70]
		],
		edges: [
			[0, 1],
			[1, 2],
			[2, 3],
			[3, 0]
		],
		psi: [1, 1, 1, 1]
	},
	{
		id: 'two-loops',
		n: 5,
		pos: [
			[70, 180],
			[200, 70],
			[200, 290],
			[330, 180],
			[440, 180]
		],
		edges: [
			[0, 1],
			[0, 2],
			[1, 3],
			[2, 3],
			[1, 2],
			[3, 4]
		],
		psi: [3, 1, 2, 5, -2, 1]
	}
];

// ── the triangulated annulus (local vs global) ─────────────────────────────

/**
 * Inner triangle a0 a1 a2 (ids 0,1,2), outer triangle b0 b1 b2 (ids 3,4,5).
 * Circumferential edges go around counter-clockwise, rungs go aᵢ → bᵢ,
 * diagonals go aᵢ → bᵢ₊₁. Triangles [aᵢ, aᵢ₊₁, bᵢ₊₁] and [aᵢ, bᵢ, bᵢ₊₁].
 */
export function annulus(cx = 240, cy = 226, r = 68, R = 200, turn = 20): Layout & { psi: number[]; harmonic: number[] } {
	// outer vertices: b0 at the top, then counter-clockwise on screen; the inner triangle
	// is turned a little towards the next corner, which leaves all six triangles roomy
	const ang = (i: number) => -Math.PI / 2 - (2 * Math.PI * i) / 3;
	const off = (turn * Math.PI) / 180;
	const pos: Pt[] = [];
	for (let i = 0; i < 3; i++) pos.push([cx + r * Math.cos(ang(i) - off), cy + r * Math.sin(ang(i) - off)]);
	for (let i = 0; i < 3; i++) pos.push([cx + R * Math.cos(ang(i)), cy + R * Math.sin(ang(i))]);
	const a = (i: number) => i % 3;
	const b = (i: number) => 3 + (i % 3);
	const edges: [number, number][] = [];
	for (let i = 0; i < 3; i++) edges.push([a(i), a(i + 1)]); // 0,1,2: inner
	for (let i = 0; i < 3; i++) edges.push([b(i), b(i + 1)]); // 3,4,5: outer
	for (let i = 0; i < 3; i++) edges.push([a(i), b(i)]); // 6,7,8: rungs
	for (let i = 0; i < 3; i++) edges.push([a(i), b(i + 1)]); // 9,10,11: diagonals
	const tris: [number, number, number][] = [];
	for (let i = 0; i < 3; i++) {
		tris.push([a(i), a(i + 1), b(i + 1)]);
		tris.push([a(i), b(i), b(i + 1)]);
	}
	// ψ = 1 on a0→a1, a0→b1, b0→b1 (a radial "fence" between sectors 0 and 1)
	const psi = edges.map(([t, h]) => ((t === 0 && h === 1) || (t === 0 && h === 4) || (t === 3 && h === 4) ? 1 : 0));
	const harmonic = [1 / 3, 1 / 3, 1 / 3, 1 / 3, 1 / 3, 1 / 3, -1 / 6, -1 / 6, -1 / 6, 1 / 6, 1 / 6, 1 / 6];
	return {
		n: 6,
		pos,
		edges,
		tris: ccwTris(pos, tris),
		names: ['a₀', 'a₁', 'a₂', 'b₀', 'b₁', 'b₂'],
		psi,
		harmonic
	};
}

// ── Hodge decomposition example (research §4.4) ────────────────────────────

/** Vertices 1,2,3,4 → ids 0,1,2,3. Triangle {1,2,3} is filled; {1,3,4} is a hole. */
export const hodgeGraph: Layout & { flow: number[] } = {
	n: 4,
	names: ['1', '2', '3', '4'],
	pos: [
		[44, 128],
		[150, 34],
		[256, 128],
		[150, 222]
	],
	edges: [
		[0, 1], // 1→2
		[1, 2], // 2→3
		[0, 2], // 1→3
		[2, 3], // 3→4
		[0, 3] // 1→4
	],
	tris: [[0, 2, 1]],
	flow: [3, 3, 3, 2, -2]
};

// ── a small currency market ────────────────────────────────────────────────

export const currencies = ['USD', 'EUR', 'GBP', 'JPY'];
export const currencySymbols = ['$', '€', '£', '¥'];

/** Exchange rates (units of head currency per unit of tail currency). £→¥ is the fair 200. */
export const market = {
	n: 4,
	pos: [
		[110, 80],
		[370, 80],
		[370, 270],
		[110, 270]
	] as Pt[],
	edges: [
		[0, 1],
		[1, 2],
		[2, 3],
		[3, 0]
	] as [number, number][],
	rates: [0.9, 0.85, 200, 1 / 153]
};

// ── a patch of ten triangles (the discrete Stokes theorem) ─────────────────

/** Rows of 3, 4 and 3 vertices, bottom row first; edges point to the right and upwards. */
export const patch: Layout & { any: number[]; heights: number[] } = (() => {
	const side = 124;
	const up = (side * Math.sqrt(3)) / 2;
	const row = (n: number, y: number) => Array.from({ length: n }, (_, i): Pt => [220 + (i - (n - 1) / 2) * side, y]);
	const edges: [number, number][] = [
		[0, 1], [1, 2], [3, 4], [4, 5], [5, 6], [7, 8], [8, 9],
		[0, 3], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6],
		[3, 7], [4, 7], [4, 8], [5, 8], [5, 9], [6, 9]
	]; // prettier-ignore
	// every triangle counter-clockwise
	const tris: [number, number, number][] = [
		[0, 4, 3], [0, 1, 4], [1, 5, 4], [1, 2, 5], [2, 6, 5],
		[3, 4, 7], [4, 8, 7], [4, 5, 8], [5, 9, 8], [5, 6, 9]
	]; // prettier-ignore
	return {
		n: 10,
		pos: [...row(3, 2 * up), ...row(4, up), ...row(3, 0)],
		edges,
		tris,
		any: [-1, 1, 4, -2, 2, -2, 2, -3, 3, 3, 1, -2, 3, 2, 1, -3, -1, 2, 2],
		heights: [0, 2, 3, 1, 3, 4, 6, 2, 5, 7]
	};
})();
