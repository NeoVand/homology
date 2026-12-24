import { describe, expect, it } from 'vitest';
import { wedding } from './weddings';
import type { V3 } from '../../topology/euler-characteristic/polyhedra';

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mean = (ps: V3[]): V3 => [0, 1, 2].map((k) => ps.reduce((s, p) => s + p[k], 0) / ps.length) as V3;
const near = (a: V3, b: V3) => a.forEach((x, k) => expect(x).toBeCloseTo(b[k], 9));

describe('Kepler’s weddings', () => {
	it.each([
		['cube', [8, 12, 6], 3],
		['dodecahedron', [20, 30, 12], 3],
		['tetrahedron', [4, 6, 4], 3]
	] as const)('%s: the partner has the counts in the opposite order, cell by cell', (kind, [V, E, F], deg) => {
		const { P, Q, inner, outer } = wedding(kind);
		expect([P.verts.length, P.edges.length, P.faces.length]).toEqual([V, E, F]);
		expect([Q.faces.length, Q.edges.length, Q.verts.length]).toEqual([V, E, F]);
		for (const list of [Q.faces, Q.edges]) expect(new Set(list.map((c) => [...c].sort((a, b) => a - b).join())).size).toBe(list.length);
		// three faces meet at each corner of P, so the partner's faces are triangles
		expect(Q.faces.every((f) => f.length === deg)).toBe(true);
		P.edges.forEach(([a, b], i) => {
			const [c, d] = Q.edges[i];
			// partner edges cross at their middles, at a right angle
			near(mean([P.verts[a], P.verts[b]]), mean([Q.verts[c], Q.verts[d]]));
			expect(dot(sub(P.verts[b], P.verts[a]), sub(Q.verts[d], Q.verts[c]))).toBeCloseTo(0, 9);
			// face relation reversed: v is an end of e exactly when e* is a side of v*
			for (let v = 0; v < V; v++) expect(Q.faces[v].includes(c) && Q.faces[v].includes(d)).toBe(v === a || v === b);
		});
		// at the inner scale the partner's corners are the middles of the faces, at the outer scale the roles are swapped
		P.faces.forEach((f, i) => near(mean(f.map((v) => P.verts[v])), Q.verts[i].map((x) => x * inner) as V3));
		P.verts.forEach((v, i) => near(mean(Q.faces[i].map((w) => Q.verts[w])).map((x) => x * outer) as V3, v));
	});
});
