// A small round disk about a point of a glued square, as it lies in the square before the gluing.
// The square is [0,1] × [0,1]. Copies of it cover the whole plane, and each copy carries a gluing
// back to the square; the disk is cut along the edges of the copies and every piece is sent home.

export type P = [number, number];
export type Glue = 'torus' | 'klein';

/** From the copy in column m and row n back to the square. On the Klein bottle odd rows are mirrored. */
export const home = (glue: Glue, m: number, n: number, [x, y]: P): P => {
	const u = x - m;
	return [glue === 'klein' && n % 2 !== 0 ? 1 - u : u, y - n];
};

/** The part of a polygon on one side of a line parallel to an axis. */
function cut(poly: P[], axis: 0 | 1, at: number, above: boolean): P[] {
	const inside = (p: P) => (above ? p[axis] >= at : p[axis] <= at);
	const out: P[] = [];
	poly.forEach((a, i) => {
		const b = poly[(i + 1) % poly.length];
		if (inside(a)) out.push(a);
		if (inside(a) !== inside(b)) {
			const s = (at - a[axis]) / (b[axis] - a[axis]);
			const p: P = [a[0] + s * (b[0] - a[0]), a[1] + s * (b[1] - a[1])];
			p[axis] = at;
			out.push(p);
		}
	});
	return out;
}

export const area = (poly: P[]) => Math.abs(poly.reduce((s, a, i) => s + a[0] * poly[(i + 1) % poly.length][1] - poly[(i + 1) % poly.length][0] * a[1], 0)) / 2;

export interface Piece {
	/** which copy of the square it lies in */
	m: number;
	n: number;
	/** the piece where the disk is whole, and the same piece in the square */
	whole: P[];
	flat: P[];
	/** where the centre of the disk lies for this piece, in the square */
	centre: P;
}

export function pieces(glue: Glue, p: P, r: number, sides = 120): Piece[] {
	const disk = Array.from({ length: sides }, (_, i): P => {
		const a = (2 * Math.PI * (i + 0.5)) / sides;
		return [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)];
	});
	const out: Piece[] = [];
	for (const n of [0, -1, 1])
		for (const m of [0, -1, 1]) {
			const whole = cut(cut(cut(cut(disk, 0, m, true), 0, m + 1, false), 1, n, true), 1, n + 1, false);
			if (whole.length < 3 || area(whole) < 1e-6) continue;
			out.push({ m, n, whole, flat: whole.map((q) => home(glue, m, n, q)), centre: home(glue, m, n, p) });
		}
	return out;
}
