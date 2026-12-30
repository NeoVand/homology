// Every field between the lines of a closed path has a number of its own (from the sixth film): how often the path goes round it. The same
// question, asked for every point of a page, is how a computer fills the outline of a letter. (y points downwards here, as on a screen.)
import DATA from './fields.json';
import { catmullRomClosed, type Pt } from './geom';

/** the path of the film, which crosses itself seven times */
export const path = (): Pt[] => catmullRomClosed(DATA.path as Pt[], 24);
/** the outlines of a few letters of EB Garamond, as a font has them */
export const letters = DATA.letters as unknown as Record<string, Pt[][]>;

/** Where the lines cross the height y, from left to right: the place, and by how much the number changes there. */
export function cuts(curves: Pt[][], y: number): [number, number][] {
	const out: [number, number][] = [];
	for (const c of curves)
		for (let i = 0; i < c.length; i++) {
			const [a, b] = [c[i], c[(i + 1) % c.length]];
			if (a[1] > y === b[1] > y) continue;
			out.push([a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), a[1] > b[1] ? -1 : 1]);
		}
	return out.sort((p, q) => p[0] - q[0]);
}
/** How often the curves go round the point, anticlockwise: count the lines that a ray to the left meets, each with its sign. */
export function around(curves: Pt[][], x: number, y: number): number {
	let n = 0;
	for (const [at, d] of cuts(curves, y)) {
		if (at >= x) break;
		n += d;
	}
	return n;
}
/** How far the point is from the nearest line. */
export function apart(curves: Pt[][], x: number, y: number): number {
	let m = Infinity;
	for (const c of curves)
		for (let i = 0; i < c.length; i++) {
			const [a, b] = [c[i], c[(i + 1) % c.length]];
			const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
			const h = Math.min(1, Math.max(0, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
			m = Math.min(m, Math.hypot(x - a[0] - dx * h, y - a[1] - dy * h));
		}
	return m;
}

export interface Field {
	n: number;
	/** the place in it that is furthest from all lines, and how far that is */
	at: Pt;
	room: number;
}
/** The fields inside the box, each with its number and the best place to write it. */
export function fields(curves: Pt[][], [x0, y0, x1, y1]: [number, number, number, number], cell = 16): Field[] {
	const [nx, ny] = [Math.floor((x1 - x0) / cell), Math.floor((y1 - y0) / cell)];
	const num: number[] = [];
	const room: number[] = [];
	for (let j = 0; j < ny; j++) {
		const y = y0 + (j + 0.5) * cell;
		const row = cuts(curves, y);
		let [k, n] = [0, 0];
		for (let i = 0; i < nx; i++) {
			const x = x0 + (i + 0.5) * cell;
			while (k < row.length && row[k][0] < x) n += row[k++][1];
			num.push(n);
			// (the edge of the box counts as a line, or the field outside would write its number in the corner)
			room.push(Math.min(apart(curves, x, y), x - x0, x1 - x, y - y0, y1 - y));
		}
	}
	const seen = new Uint8Array(nx * ny);
	const out: Field[] = [];
	for (let s = 0; s < nx * ny; s++) {
		if (seen[s]) continue;
		const heap = [s];
		seen[s] = 1;
		let best = s;
		while (heap.length) {
			const c = heap.pop()!;
			if (room[c] > room[best]) best = c;
			const [i, j] = [c % nx, Math.floor(c / nx)];
			for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) {
				const q = b * nx + a;
				// (two cells belong together if no line runs between them)
				if (a < 0 || b < 0 || a >= nx || b >= ny || seen[q] || num[q] !== num[c] || room[q] + room[c] < 0.55 * cell) continue;
				seen[q] = 1;
				heap.push(q);
			}
		}
		out.push({ n: num[best], at: [x0 + ((best % nx) + 0.5) * cell, y0 + (Math.floor(best / nx) + 0.5) * cell], room: room[best] });
	}
	return out.filter((f) => f.room > 0.6 * cell).sort((a, b) => b.room - a.room);
}
