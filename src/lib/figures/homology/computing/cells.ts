// The square cut along one diagonal, with its sides glued in three ways: the
// torus, the Klein bottle and the projective plane, each from two triangles.
//
//            top (a)
//          Q ─────── R          the bottom is always a, left to right;
//          │ U    ╱  │          the right side is always b, upwards;
//  left    │    ╱ c  │ right    the diagonal is c, from S to R;
//  (b)     │  ╱   L  │ (b)      the gluing decides which way a runs along
//          S ─────── T          the top and b along the left side.
//            bottom (a)
import type { HomologyGroup } from '$lib/math/homology';
import { matmul, smith, type Matrix } from '$lib/math/linalg';

export type Gluing = 'torus' | 'klein' | 'rp2';

export interface TwoTriangles {
	/** +1 if a runs left to right along the top, −1 if right to left */
	top: 1 | -1;
	/** +1 if b runs upwards along the left side, −1 if downwards */
	left: 1 | -1;
	/** the glued vertices, and which one sits at the corners S, T, R, Q */
	vertices: string[];
	corners: [number, number, number, number];
	/** +1 if U is walked counterclockwise like L; on the torus its arrows run clockwise */
	turnU: 1 | -1;
	/** rows: vertices; columns: a, b, c */
	d1: Matrix;
	/** rows: a, b, c; columns: L, U */
	d2: Matrix;
}

export function twoTriangles(kind: Gluing): TwoTriangles {
	const top = kind === 'torus' ? 1 : -1;
	const left = kind === 'rp2' ? -1 : 1;
	// glue the corners: the start of a (S, and one end of the top), its end, the same for b
	const corners: [number, number, number, number] = kind === 'rp2' ? [0, 1, 0, 1] : [0, 0, 0, 0];
	const [S, T, R] = corners;
	const vertices = kind === 'rp2' ? ['P', 'Q'] : ['v'];
	const column = (from: number, to: number) => vertices.map((_, i) => (i === to ? 1 : 0) - (i === from ? 1 : 0));
	const ends = [column(S, T), column(T, R), column(S, R)];
	const d1 = vertices.map((_, i) => ends.map((e) => e[i]));
	const turnU = kind === 'torus' ? -1 : 1;
	// L: along the bottom, up the right side, back down the diagonal.
	// U counterclockwise: up the diagonal, right to left along the top, down the left side.
	const L = [1, 1, -1];
	const U = [-top * turnU, -left * turnU, turnU];
	const d2 = [0, 1, 2].map((i) => [L[i], U[i]]);
	return { top, left, vertices, corners, turnU, d1, d2 };
}

/** The Smith normal form as a full matrix of the same shape. */
export function normalForm(M: Matrix): Matrix {
	const { diagonal } = smith(M);
	return M.map((row, i) => row.map((_, j) => (i === j ? (diagonal[i] ?? 0) : 0)));
}

/** H₀, H₁ and H₂, read off from the two normal forms. */
export function groups(K: TwoTriangles): HomologyGroup[] {
	const s1 = smith(K.d1);
	const s2 = smith(K.d2);
	return [
		{ rank: K.d1.length - s1.rank, torsion: s1.diagonal.filter((d) => d > 1) },
		{ rank: 3 - s1.rank - s2.rank, torsion: s2.diagonal.filter((d) => d > 1) },
		{ rank: 2 - s2.rank, torsion: [] }
	];
}

export const dd = (K: TwoTriangles) => matmul(K.d1, K.d2);
