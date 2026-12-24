// A triangulated disk X with a wide collar A, for the excision figure of §3.6.
// The simplices of X that do not lie in A are the ones relative homology counts;
// cutting triangles of A away leaves them, and therefore H(X, A), untouched.
// Checked in excision.test.ts.
import { smith } from '$lib/math/linalg';
import type { HomologyGroup } from '$lib/math/homology';

/** the whole hexagonal patch, and the part of it outside A, as numbers of rings */
export const RINGS = 4;
export const CORE = 2;

export interface LatticeVertex {
	q: number;
	r: number;
	/** distance from the centre, in edges */
	ring: number;
	/** position in the plane, edge length 1, y up */
	x: number;
	y: number;
}

const ringOf = (q: number, r: number) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));

export const vertices: LatticeVertex[] = [];
const index = new Map<string, number>();
for (let r = -RINGS; r <= RINGS; r++)
	for (let q = -RINGS; q <= RINGS; q++) {
		const ring = ringOf(q, r);
		if (ring > RINGS) continue;
		index.set(`${q},${r}`, vertices.length);
		vertices.push({ q, r, ring, x: q + r / 2, y: (r * Math.sqrt(3)) / 2 });
	}

/** triangles as increasing triples of vertex indices */
export const triangles: [number, number, number][] = [];
for (const { q, r } of vertices) {
	const v = (a: number, b: number) => index.get(`${a},${b}`);
	// the triangles above and below the edge from (q, r) to (q + 1, r)
	for (const t of [
		[v(q, r), v(q + 1, r), v(q, r + 1)],
		[v(q, r), v(q + 1, r), v(q + 1, r - 1)]
	])
		if (t.every((i) => i !== undefined)) triangles.push([...(t as number[])].sort((a, b) => a - b) as [number, number, number]);
}

/** does the simplex with these vertices lie in the collar A? (A is the full subcomplex on the outer rings) */
export const inCollar = (s: readonly number[]) => s.every((v) => vertices[v].ring >= CORE);

/** the corners of the inner hexagon, where A begins, in order around it */
export const frontier: LatticeVertex[] = vertices.filter((v) => v.ring === CORE).sort((a, b) => Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));

export interface RelativeCount {
	/** simplices of X∖Z outside A∖Z, by dimension */
	counted: [number, number, number];
	/** H₀, H₁, H₂ of the pair (X∖Z, A∖Z) */
	H: [HomologyGroup, HomologyGroup, HomologyGroup];
}

const key = (s: readonly number[]) => s.join(',');

/** Cut the open triangles in `cut` away (with the edges and corners that then belong to nothing) and compute H(X∖Z, A∖Z). */
export function relativeCount(cut: ReadonlySet<number>): RelativeCount {
	const verts: number[][] = [];
	const edges: number[][] = [];
	const tris: number[][] = [];
	const seen = new Set<string>();
	const add = (list: number[][], s: number[]) => {
		const k = key(s);
		if (seen.has(k) || inCollar(s)) return;
		seen.add(k);
		list.push(s);
	};
	triangles.forEach((s, i) => {
		if (cut.has(i)) return;
		const [a, b, c] = s;
		add(tris, s);
		for (const e of [
			[b, c],
			[a, c],
			[a, b]
		])
			add(edges, e);
		for (const v of s) add(verts, [v]);
	});
	const matrix = (rows: number[][], cols: number[][]) => {
		const at = new Map(rows.map((s, i) => [key(s), i]));
		const M = rows.map(() => new Array<number>(cols.length).fill(0));
		cols.forEach((s, j) =>
			s.forEach((_, drop) => {
				const i = at.get(key(s.filter((__, n) => n !== drop)));
				if (i !== undefined) M[i][j] = drop % 2 ? -1 : 1;
			})
		);
		return M;
	};
	const none = { rank: 0, diagonal: [] as number[] };
	const s1 = verts.length && edges.length ? smith(matrix(verts, edges)) : none;
	const s2 = edges.length && tris.length ? smith(matrix(edges, tris)) : none;
	const torsion = (d: number[]) => d.filter((x) => x > 1);
	return {
		counted: [verts.length, edges.length, tris.length],
		H: [
			{ rank: verts.length - s1.rank, torsion: torsion(s1.diagonal) },
			{ rank: edges.length - s1.rank - s2.rank, torsion: torsion(s2.diagonal) },
			{ rank: tris.length - s2.rank, torsion: [] }
		]
	};
}

/** ready-made cuts */
export const cuts = {
	/** six triangles around one corner in the middle of the collar */
	hole: new Set(
		triangles.flatMap((s, i) => {
			const centre = index.get('3,0')!;
			return s.includes(centre) ? [i] : [];
		})
	),
	/** the outermost ring of triangles */
	outside: new Set(triangles.flatMap((s, i) => (s.some((v) => vertices[v].ring === RINGS) ? [i] : []))),
	/** every triangle of A */
	all: new Set(triangles.flatMap((s, i) => (inCollar(s) ? [i] : [])))
};
