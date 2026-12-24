// Kepler's weddings: a Platonic solid and its dual, whose corners sit over the
// middles of the faces of the first. The dual is built by polar reciprocation in
// the sphere that touches the edges, so at equal rank (scale 1) every edge
// crosses its partner at a right angle.
import { convexPolyhedron, edgesOf, normalized, solids, type V3 } from '../../topology/euler-characteristic/polyhedra';

export interface Solid {
	verts: V3[];
	/** corners of each face, in order round it */
	faces: number[][];
	edges: [number, number][];
}

export interface Wedding {
	P: Solid;
	/** the partner at scale 1; its cells are listed so that index i is the partner of index i:
	 *  Q.verts[i] ↔ P.faces[i], Q.edges[i] ↔ P.edges[i], Q.faces[i] ↔ P.verts[i] */
	Q: Solid;
	/** scale of the partner at which its corners lie in the faces of P */
	inner: number;
	/** scale at which the corners of P lie in the faces of the partner */
	outer: number;
}

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a: V3) => Math.sqrt(dot(a, a));
const times = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const mean = (ps: V3[]): V3 => times(ps.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]] as V3, [0, 0, 0] as V3), 1 / ps.length);

/** The entry of `list` closest in direction to `d`. */
function facing(d: V3, list: V3[]): number {
	let best = 0;
	list.forEach((p, i) => {
		if (dot(p, d) / len(p) > dot(list[best], d) / len(list[best]) + 1e-9) best = i;
	});
	return best;
}

export function wedding(kind: 'cube' | 'dodecahedron' | 'tetrahedron'): Wedding {
	const hull = normalized(solids[kind].make(), 1);
	const P: Solid = { ...hull, edges: edgesOf(hull) };
	const middle = (S: { verts: V3[] }, e: number[]) => mean(e.map((v) => S.verts[v]));
	const m = len(middle(P, P.edges[0])); // radius of the sphere touching the edges
	// for these solids a face's plane is perpendicular to the line to its middle
	const centres = P.faces.map((f) => middle(P, f));
	const d = len(centres[0]);
	const verts = centres.map((c) => times(c, (m * m) / (d * d)));
	const dual = convexPolyhedron(verts);
	const faceMid = dual.faces.map((f) => middle(dual, f));
	const faces = P.verts.map((v) => dual.faces[facing(v, faceMid)]);
	const dualEdges = edgesOf(dual);
	const edgeMid = dualEdges.map((e) => middle(dual, e));
	const edges = P.edges.map((e) => dualEdges[facing(middle(P, e), edgeMid)]);
	return { P, Q: { verts, faces, edges }, inner: (d * d) / (m * m), outer: 1 / (m * m) };
}
