// Helpers for §3.2: the small complexes drawn in the figures, chains written
// as TeX, the boundary of an *ordered* simplex (any vertex order), and the
// bookkeeping behind the "boundary of a boundary" pictures.
import { SimplicialComplex, boundaryFaces, key, type Simplex } from '$lib/math/complex';
import { boundaryZ2 } from '$lib/math/homology';

export type Pt = [number, number];

// ── complexes used by the figures ──────────────────────────────────────────

const hex = (i: number, r: number, cx: number, cy: number): Pt => {
	const th = (Math.PI / 3) * i;
	return [Math.round((cx + r * Math.cos(th)) * 10) / 10, Math.round((cy + r * Math.sin(th)) * 10) / 10];
};

/**
 * The fan of Figure 3.2.1: a hexagon around a centre 0, with five of its six
 * triangles filled; the sixth, [0,1,6], is an empty hole (its edges are present).
 */
export const fan = {
	K: new SimplicialComplex([
		[0, 1, 2],
		[0, 2, 3],
		[0, 3, 4],
		[0, 4, 5],
		[0, 5, 6],
		[0, 6],
		[0, 1],
		[1, 6]
	]),
	// vertex 0 in the middle; 1 bottom-left, then anticlockwise on screen: 2 bottom-right, 3 right, 4 top-right, 5 top-left, 6 left
	pos: [[300, 180] as Pt, hex(2, 140, 300, 180), hex(1, 140, 300, 180), hex(0, 140, 300, 180), hex(5, 140, 300, 180), hex(4, 140, 300, 180), hex(3, 140, 300, 180)]
};

/** Two triangles sharing the diagonal [1,2] of a square (Figure 3.2.5). */
export const square = {
	K: new SimplicialComplex([
		[0, 1, 2],
		[1, 2, 3]
	]),
	// 0 bottom-left, 1 bottom-right, 2 top-left, 3 top-right (screen coordinates)
	pos: [[120, 330] as Pt, [360, 330] as Pt, [120, 90] as Pt, [360, 90] as Pt]
};

/** The square plus an empty triangle on top (Figures 3.2.7–3.2.8): a hole at 2-3-4. */
export const house = {
	K: new SimplicialComplex([
		[0, 1, 2],
		[1, 2, 3],
		[2, 4],
		[3, 4]
	]),
	pos: [[120, 300] as Pt, [280, 300] as Pt, [120, 150] as Pt, [280, 150] as Pt, [200, 40] as Pt]
};

// ── writing chains ─────────────────────────────────────────────────────────

/** [0,1,2] as TeX. A vertex is written with its brackets too: a bare "1 - 0" would read as arithmetic. */
export const simplexTeX = (s: number[]) => `[${s.join(',')}]`;

/**
 * An integer chain as TeX, e.g. "[0,1] - [0,2] + 2[1,2]". `wrap` can colour
 * each term. The zero chain is written "0".
 */
export function chainTeX(K: SimplicialComplex, k: number, coeffs: number[], wrap: (t: string, i: number) => string = (t) => t): string {
	const parts: string[] = [];
	coeffs.forEach((c, i) => {
		if (!c) return;
		const body = simplexTeX(K.simplices[k][i]);
		const mag = Math.abs(c) === 1 ? '' : String(Math.abs(c));
		const term = wrap(`${mag}${body}`, i);
		if (parts.length === 0) parts.push(c < 0 ? `-${term}` : term);
		else parts.push(c < 0 ? `- ${term}` : `+ ${term}`);
	});
	return parts.length ? parts.join(' ') : '0';
}

/** A mod-2 chain (a set of simplex indices) as TeX: "[0,1] + [1,2]", or "0". */
export function setTeX(K: SimplicialComplex, k: number, idx: number[], wrap: (t: string, i: number) => string = (t) => t): string {
	const sorted = [...idx].sort((a, b) => a - b);
	if (!sorted.length) return '0';
	return sorted.map((i) => wrap(simplexTeX(K.simplices[k][i]), i)).join(' + ');
}

// ── ordered simplices ──────────────────────────────────────────────────────

/** Sign of the permutation that sorts `order` (+1 even, −1 odd). */
export function permSign(order: number[]): 1 | -1 {
	let sign = 1;
	const a = [...order];
	for (let i = 0; i < a.length; i++)
		for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) sign = -sign;
	return sign as 1 | -1;
}

/**
 * The boundary of the ordered simplex [w0, …, wk] (vertices in any order),
 * term by term: face (in the order inherited from w) and its sign (−1)^i.
 */
export function orderedBoundaryTerms(order: number[]): { omit: number; face: number[]; sign: 1 | -1 }[] {
	return order.map((_, i) => ({ omit: order[i], face: order.filter((_, j) => j !== i), sign: (i % 2 === 0 ? 1 : -1) as 1 | -1 }));
}

/**
 * The same boundary rewritten with every face in increasing order: a face
 * written in another order equals ± the sorted face, by the sign of the
 * reordering. Returns sorted-face key → coefficient.
 */
export function orderedBoundary(order: number[]): Map<string, number> {
	const out = new Map<string, number>();
	for (const { face, sign } of orderedBoundaryTerms(order)) {
		const sorted = [...face].sort((a, b) => a - b);
		const k = key(sorted);
		out.set(k, (out.get(k) ?? 0) + sign * permSign(face));
	}
	return out;
}

// ── the tetrahedron cascade (Figure 3.2.3) ─────────────────────────────────

export interface TetraFace {
	face: Simplex; // sorted
	sign: 1 | -1; // its sign in ∂[0,1,2,3]
	/** its three edges, each with the direction induced by the signed face: [from, to] */
	edges: { edge: Simplex; from: number; to: number }[];
}

/** ∂[0,1,2,3] face by face, with the induced direction of every edge of every face. */
export function tetraCascade(): TetraFace[] {
	return boundaryFaces([0, 1, 2, 3]).map(({ face, sign }) => ({
		face,
		sign,
		edges: boundaryFaces(face).map(({ face: e, sign: s2 }) => {
			const c = sign * s2; // coefficient of the sorted edge e in ∂(sign·face)
			return { edge: e, from: c > 0 ? e[0] : e[1], to: c > 0 ? e[1] : e[0] };
		})
	}));
}

// ── pushing a side of a triangle inwards (Figures 3.2.2 and 3.2.5) ─────────

/** The point of a triangle where its three angle bisectors meet (equally far from all sides). */
export function incentre(t: Pt[]): Pt {
	const d = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
	const w = [d(t[1], t[2]), d(t[0], t[2]), d(t[0], t[1])];
	const s = w[0] + w[1] + w[2];
	return [0, 1].map((k) => (w[0] * t[0][k] + w[1] * t[1][k] + w[2] * t[2][k]) / s) as Pt;
}

/** The triangle shrunk towards its incentre: every side moves in by the same distance. */
export function inset(t: Pt[], scale: number): Pt[] {
	const c = incentre(t);
	return t.map((p) => [c[0] + scale * (p[0] - c[0]), c[1] + scale * (p[1] - c[1])] as Pt);
}

// ── walks round many triangles (Figure 3.2.6) ──────────────────────────────

/** A point of the grid of triangles, or of the grid on a torus. */
export type Knot = [i: number, j: number];

/** A six-sided patch of triangles, n rings of them, all walked round anticlockwise. */
export function patch(n: number): { tri: [Knot, Knot, Knot]; ring: number }[] {
	const far = ([i, j]: Knot) => Math.max(Math.abs(i), Math.abs(j), Math.abs(i + j));
	const out: { tri: [Knot, Knot, Knot]; ring: number }[] = [];
	for (let i = -n; i <= n; i++)
		for (let j = -n; j <= n; j++)
			for (const tri of [[[i, j], [i + 1, j], [i, j + 1]], [[i + 1, j], [i + 1, j + 1], [i, j + 1]]] as [Knot, Knot, Knot][]) {
				const ring = Math.max(...tri.map(far));
				if (ring <= n) out.push({ tri, ring });
			}
	return out;
}

/** The triangles of a torus: nu × nv four-sided pieces, each cut along its diagonal. */
export function torusTriangles(nu: number, nv: number): [Knot, Knot, Knot][] {
	const out: [Knot, Knot, Knot][] = [];
	for (let i = 0; i < nu; i++)
		for (let j = 0; j < nv; j++) {
			out.push([[i, j], [i + 1, j], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i, j + 1]]);
		}
	return out;
}

/** Walk once round every triangle: how many steps there are, and which are left when a step and its way back cancel. */
export function walkRound(tris: [Knot, Knot, Knot][], name = (k: Knot) => k.join()) {
	const left = new Map<string, number>();
	for (const t of tris)
		for (let i = 0; i < 3; i++) {
			const [a, b] = [name(t[i]), name(t[(i + 1) % 3])];
			const back = left.get(`${b} ${a}`) ?? 0;
			if (back) left.set(`${b} ${a}`, back - 1);
			else left.set(`${a} ${b}`, (left.get(`${a} ${b}`) ?? 0) + 1);
		}
	const rest = [...left].flatMap(([s, n]) => Array<string>(n).fill(s));
	return { triangles: tris.length, steps: 3 * tris.length, left: rest.length, rest };
}

// ── the conveyor belt (Figure 3.2.8): chains of the house, mod 2 ────────────

/** One chain of the house: its dimension and the indices of its simplices. */
export interface Chain {
	k: 0 | 1 | 2;
	set: number[];
}

/** ∂ of a chain of the house, mod 2 (∂ of a 0-chain is null: the belt ends there). */
export function houseBoundary(c: Chain): Chain | null {
	if (c.k === 0) return null;
	return { k: (c.k - 1) as 0 | 1, set: boundaryZ2(house.K, c.k, c.set) };
}

export const chainKey = (c: Chain) => `${c.k}:${[...c.set].sort((a, b) => a - b).join(',')}`;

const e = (...pairs: [number, number][]) => pairs.map((p) => house.K.indexOf(p)).sort((a, b) => a - b);

/** The chains drawn on the belt. C₂ and Z₁ are complete; of the rest of C₁ and of C₀ only samples are shown. */
export const belt = (() => {
	const c2: Chain[] = [[], [0], [1], [0, 1]].map((set) => ({ k: 2, set }));
	// B₁: the rims of the four 2-chains
	const b1 = c2.map((c) => houseBoundary(c)!);
	// the cycles that are not boundaries: the empty triangle 2-3-4, plus each of the four boundaries
	const roof = e([2, 3], [2, 4], [3, 4]);
	const rest: Chain[] = b1.map((b) => ({ k: 1, set: [...roof, ...b.set].filter((x, _, a) => a.filter((y) => y === x).length === 1).sort((x, y) => x - y) }));
	// three 1-chains with loose ends
	const open: Chain[] = [e([2, 4]), e([0, 1], [1, 3]), e([0, 2], [1, 3])].map((set) => ({ k: 1, set }));
	const c0: Chain[] = [{ k: 0, set: [] }, ...open.map((c) => houseBoundary(c)!)];
	// a single point: a 0-chain that is not a boundary
	const odd: Chain = { k: 0, set: [4] };
	return { c2, b1, rest, open, c0, odd };
})();
