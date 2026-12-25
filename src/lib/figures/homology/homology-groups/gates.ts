// Two counters on the 3×3 torus grid. The grid is drawn as a square, 0 ≤ x, y ≤ 3,
// with opposite sides glued. One gate stands in the last column of small
// squares (between x = 2 and x = 3), the other in the last row. A walk is
// counted when it passes a gate: +1 to the right or up, −1 the other way.
import type { Chain } from './chains';
import type { FlatLayout, Pt } from './flat';

export interface Pass {
	/** abstract edge */
	e: number;
	/** where the drawn edge meets the gate, in layout coordinates */
	at: Pt;
	/** +1 if the edge, from its lower to its higher label, runs right (or up) */
	sign: 1 | -1;
	/** the glued second picture of an edge that is drawn on the other side too */
	copy: boolean;
}

/** Every drawn edge that meets the gate x = g (axis 0) or y = g (axis 1), 2 < g < 3. */
export function passes(L: FlatLayout, axis: 0 | 1, g: number): Pass[] {
	const out: Pass[] = [];
	for (const d of L.edges) {
		const a = L.verts[d.a].q;
		const b = L.verts[d.b].q;
		if (Math.min(a[axis], b[axis]) > g || Math.max(a[axis], b[axis]) < g) continue;
		const s = (g - a[axis]) / (b[axis] - a[axis]);
		const at: Pt = [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])];
		const other = 1 - axis;
		out.push({ e: d.e, at, sign: b[axis] > a[axis] ? 1 : -1, copy: a[other] === 3 && b[other] === 3 });
	}
	return out.sort((p, q) => p.at[1 - axis] - q.at[1 - axis]);
}

/** The signed numbers with which the 1-chain z passes the gate, one for each edge it uses there. */
export const readings = (ps: Pass[], z: Chain) => ps.filter((p) => !p.copy && z[p.e]).map((p) => p.sign * z[p.e]);

export const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

/** "1 - 1 + 1 = 1", or just the total when there is nothing to add up. */
export function sumTeX(xs: number[]): string {
	if (xs.length < 2) return String(total(xs));
	return xs.map((x, i) => (i ? (x < 0 ? ' - ' : ' + ') + Math.abs(x) : String(x))).join('') + ` = ${total(xs)}`;
}
