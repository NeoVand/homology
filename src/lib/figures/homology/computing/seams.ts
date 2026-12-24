// The sides of the triangles of a cut-open square, each triangle walked
// counterclockwise: 3 × 18 little arrows. Which ones cancel, and when?
import { torusGrid, kleinGrid } from '../homology-groups/complexes';
import type { FlatLayout, Pt } from '../homology-groups/flat';

export interface Side {
	/** the arrow, drawn a little inside its triangle (SVG coordinates) */
	from: Pt;
	to: Pt;
	/** abstract edge, and +1 if the arrow runs from the smaller label to the larger */
	e: number;
	sign: 1 | -1;
	/** drawn endpoints, in the direction of the walk */
	at: [number, number];
	/** where in the square the edge lies */
	where: 'inside' | 'left-right' | 'bottom-top';
}

export function sidesOf(L: FlatLayout, inset = 0.2): Side[] {
	const out: Side[] = [];
	const xs = L.verts.map((v) => v.q[0]);
	const ys = L.verts.map((v) => v.q[1]);
	const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
	for (const d of L.tris) {
		const walk = d.screen > 0 ? [d.a, d.b, d.c] : [d.a, d.c, d.b];
		const P = walk.map((i) => L.verts[i].p);
		const c: Pt = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
		const Q = P.map((p): Pt => [p[0] + (c[0] - p[0]) * inset, p[1] + (c[1] - p[1]) * inset]);
		for (let k = 0; k < 3; k++) {
			const i = walk[k];
			const j = walk[(k + 1) % 3];
			const [a, b] = [L.verts[i], L.verts[j]];
			const both = (axis: 0 | 1, v: number) => a.q[axis] === v && b.q[axis] === v;
			out.push({
				from: Q[k],
				to: Q[(k + 1) % 3],
				e: L.K.indexOf([Math.min(a.v, b.v), Math.max(a.v, b.v)]),
				sign: a.v < b.v ? 1 : -1,
				at: [i, j],
				where: both(0, x0) || both(0, x1) ? 'left-right' : both(1, y0) || both(1, y1) ? 'bottom-top' : 'inside'
			});
		}
	}
	return out;
}

/** What the arrows of one kind add up to, as a chain on the edges. */
export function total(L: FlatLayout, sides: Side[], where?: Side['where']): number[] {
	const c = new Array<number>(L.K.count(1)).fill(0);
	for (const s of sides) if (!where || s.where === where) c[s.e] += s.sign;
	return c;
}

export const grids = () => ({ torus: torusGrid(), klein: kleinGrid() });
