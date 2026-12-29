// Three ways to measure how far one corner of a grid is from another: by taxi (along the streets), like a bird (straight), and like the
// king on a chessboard (to any square that touches his own). What each of them comes to, the way they go, and how far they get together.

export type Who = 'taxi' | 'bird' | 'king';
export type P2 = [number, number];
export const WHO: Who[] = ['taxi', 'bird', 'king'];

/**
 * One rule for all three, so that one can turn into the other: the q-th power of the sum of the (1/q)-th powers. q = 1 adds the two
 * numbers up, q = 1/2 is the theorem of Pythagoras, and q = 0 keeps the larger one.
 */
export function size(x: number, y: number, q: number): number {
	const [a, b] = [Math.abs(x), Math.abs(y)];
	const m = Math.max(a, b);
	if (!m || q < 0.012) return m;
	return m * ((a / m) ** (1 / q) + (b / m) ** (1 / q)) ** q;
}
export const Q: Record<Who, number> = { taxi: 1, bird: 0.5, king: 0 };
export const far = (who: Who, a: number, b: number) => (who === 'bird' ? Math.hypot(a, b) : size(a, b, Q[who]));

/** The way from the middle to (a, b), step by step. The taxi keeps as near as it can to the straight line; the king goes at a slant as long as that helps. */
export function way(who: Who, a: number, b: number): P2[] {
	const [A, B, sa, sb] = [Math.abs(a), Math.abs(b), Math.sign(a), Math.sign(b)];
	if (who === 'bird') return [[0, 0], [a, b]];
	if (who === 'king') return Array.from({ length: Math.max(A, B) + 1 }, (_, i): P2 => [sa * Math.min(i, A), sb * Math.min(i, B)]);
	const P: P2[] = [[0, 0]];
	for (let x = 0, y = 0; x < A || y < B; ) {
		if (y >= B || (x < A && (x + 0.5) * B <= (y + 0.5) * A)) x++;
		else y++;
		P.push([sa * x, sb * y]);
	}
	return P;
}

/** Everybody of a kind who is r away: the corners (for the bird, so many directions, and the places in them). */
export function goals(who: Who, r: number, rays = 32): P2[] {
	if (who === 'bird') return Array.from({ length: rays }, (_, i): P2 => [r * Math.cos((2 * Math.PI * i) / rays), r * Math.sin((2 * Math.PI * i) / rays)]);
	const out: P2[] = [];
	for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (far(who, a, b) === r) out.push([a, b]);
	return out;
}

/** All their ways together, every piece only once: from where to where, and how far its beginning is from the middle. */
export function spread(who: Who, r: number): { from: P2; to: P2; at: number }[] {
	const seen = new Map<string, { from: P2; to: P2; at: number }>();
	for (const [a, b] of goals(who, r)) {
		const P = way(who, a, b);
		for (let i = 1; i < P.length; i++) seen.set(`${P[i - 1]} ${P[i]}`, { from: P[i - 1], to: P[i], at: i - 1 });
	}
	return [...seen.values()];
}

/** The place after the way d along the points P, whose steps are all one long (for the bird: one step as long as it is). */
export function along(P: P2[], d: number): P2 {
	const whole = P.length === 2 ? Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) : P.length - 1;
	const x = P.length === 2 ? (whole ? Math.min(1, Math.max(0, d / whole)) : 0) : Math.min(whole, Math.max(0, d));
	const i = Math.min(P.length - 2, Math.floor(x));
	const f = x - i;
	return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f];
}
