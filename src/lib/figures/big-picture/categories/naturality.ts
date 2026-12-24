// The two squares of §5.1: evaluation V → V** (natural) versus the
// "dual basis" map β: V → V* (it depends on a choice, and is not natural).
// Everything is 2 × 2, with V = W = ℝ² and the standard basis.

export type M2 = [[number, number], [number, number]];
export type V2 = [number, number];

export const apply = (T: M2, v: V2): V2 => [T[0][0] * v[0] + T[0][1] * v[1], T[1][0] * v[0] + T[1][1] * v[1]];
export const transpose2 = (T: M2): M2 => [
	[T[0][0], T[1][0]],
	[T[0][1], T[1][1]]
];
export const det2 = (T: M2) => T[0][0] * T[1][1] - T[0][1] * T[1][0];
export function inverse2(T: M2): M2 | null {
	const d = det2(T);
	if (Math.abs(d) < 1e-12) return null;
	return [
		[T[1][1] / d, -T[0][1] / d],
		[-T[1][0] / d, T[0][0] / d]
	];
}

/**
 * The evaluation square, in coordinates. ev(v) ∈ V** has coordinates v in the
 * double-dual basis, and T** has matrix (Tᵀ)ᵀ = T. So
 *   right-then-down:  T**(ev v) = T v,     down-then-right:  ev(T v) = T v.
 */
export function evSquare(T: M2, v: V2): { across: V2; down: V2 } {
	return { across: apply(transpose2(transpose2(T)), v), down: apply(T, v) };
}

/**
 * The basis square for an invertible T (a change of perspective V → V).
 * β(v) = "dot with v" has coordinates v in the dual basis. The right-hand edge
 * must be covariant, so it is (T⁻¹)* with matrix (T⁻¹)ᵀ. So
 *   right-then-down:  (T⁻¹)* β(v) = (T⁻¹)ᵀ v,    down-then-right:  β(T v) = T v.
 * They agree for every v exactly when TᵀT = I (T is a rotation or a reflection).
 */
export function betaSquare(T: M2, v: V2): { across: V2; down: V2 } | null {
	const Ti = inverse2(T);
	if (!Ti) return null;
	return { across: apply(transpose2(Ti), v), down: apply(T, v) };
}

export function isOrthogonal(T: M2, eps = 1e-9): boolean {
	const a = T[0][0] * T[0][0] + T[1][0] * T[1][0];
	const b = T[0][0] * T[0][1] + T[1][0] * T[1][1];
	const c = T[0][1] * T[0][1] + T[1][1] * T[1][1];
	return Math.abs(a - 1) < eps && Math.abs(b) < eps && Math.abs(c - 1) < eps;
}

/** The matrix a fraction s of the way from the identity to T (for the animation). */
export const towards = (T: M2, s: number): M2 => [
	[1 + s * (T[0][0] - 1), s * T[0][1]],
	[s * T[1][0], 1 + s * (T[1][1] - 1)]
];

export const presetsT: { id: string; T: M2 }[] = [
	{ id: 'id', T: [[1, 0], [0, 1]] },
	{ id: 'rot', T: [[0, -1], [1, 0]] },
	{ id: 'flip', T: [[1, 0], [0, -1]] },
	{ id: 'double', T: [[2, 0], [0, 2]] },
	{ id: 'shear', T: [[1, 1], [0, 1]] },
	{ id: 'stretch', T: [[2, 0], [0, 1]] }
];

export type Seg2 = { a: V2; b: V2 };

/**
 * The measurement φ = (c₁, c₂) drawn as its level lines φ = …, −1, 0, 1, 2, …: long segments, clipped by the picture.
 * They are perpendicular to the vector (c₁, c₂), and 1/|c| apart.
 */
export function levelLines(c: V2, reach = 7): Seg2[] {
	const n = Math.hypot(c[0], c[1]);
	if (n < 1e-9) return [];
	const d: V2 = [-c[1] / n, c[0] / n];
	const K = Math.ceil(n * reach);
	return Array.from({ length: 2 * K + 1 }, (_, i) => {
		const h = (i - K) / (n * n);
		const p: V2 = [h * c[0], h * c[1]];
		return { a: [p[0] - 9 * d[0], p[1] - 9 * d[1]], b: [p[0] + 9 * d[0], p[1] + 9 * d[1]] };
	});
}
