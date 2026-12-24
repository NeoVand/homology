// Taking triangles away from the outside of the flat network of Cauchy's proof in any order one likes, and what
// that does to V, E and F. As long as the network stays in one piece V − E + F is 1; in general it is the number
// of pieces, since every piece can be shrunk to a point.
import { outerEdges } from './cauchy';
import { DSU } from './graph';

const ek = (a: number, b: number) => (a < b ? `${a},${b}` : `${b},${a}`);

export interface Network {
	V: number;
	E: number;
	F: number;
	/** pieces, where two triangles that share only a corner count as joined */
	pieces: number;
	/** true if somewhere two parts hang together at a single corner */
	pinched: boolean;
}

export function network(tris: number[][]): Network {
	const vs = new Set<number>();
	const es = new Map<string, number[]>();
	const byCorner = new DSU();
	const byEdge = new DSU();
	tris.forEach((tri, i) => {
		byEdge.find(i);
		tri.forEach((a, k) => {
			vs.add(a);
			byCorner.union(tri[0], a);
			const e = ek(a, tri[(k + 1) % 3]);
			es.set(e, [...(es.get(e) ?? []), i]);
		});
	});
	for (const [first, ...rest] of es.values()) for (const j of rest) byEdge.union(first, j);
	const pieces = new Set([...vs].map((v) => byCorner.find(v))).size;
	const solid = new Set(tris.map((_, i) => byEdge.find(i))).size;
	return { V: vs.size, E: es.size, F: tris.length, pieces, pinched: solid > pieces };
}

export interface Taken {
	/** the outer edges that disappear with the triangle, and the corners */
	edges: [number, number][];
	corners: number[];
}

/** What goes when triangle i is taken away; null if it has no edge on the outside. */
export function take(tris: number[][], i: number): Taken | null {
	const outer = outerEdges(tris);
	const tri = tris[i];
	const edges = tri.map((a, k) => [a, tri[(k + 1) % 3]] as [number, number]).filter(([a, b]) => outer.has(ek(a, b)));
	if (!edges.length) return null;
	const rest = new Set(tris.filter((_, j) => j !== i).flat());
	return { edges, corners: tri.filter((v) => !rest.has(v)) };
}
