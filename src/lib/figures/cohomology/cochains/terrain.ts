// A landscape through given heights, and its contour lines: the ground under
// the trail map and the islands of §4.1. The surface is a thin-plate spline
// (the shape a springy metal sheet takes when it is pinned at the given
// points), so it passes exactly through every pinned height. Contour lines and
// the regions "at least this high" come from marching squares.
import type { Pt } from './graph';

const kernel = (d2: number) => (d2 < 1e-12 ? 0 : 0.5 * d2 * Math.log(d2));

/** Inverse of a square matrix (Gauss–Jordan with row swaps). */
export function invert(A: number[][]): number[][] {
	const n = A.length;
	const M = A.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
	for (let c = 0; c < n; c++) {
		let p = c;
		for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
		if (Math.abs(M[p][c]) < 1e-14) throw new Error('singular matrix');
		[M[c], M[p]] = [M[p], M[c]];
		const k = M[c][c];
		for (let j = c; j < 2 * n; j++) M[c][j] /= k;
		for (let r = 0; r < n; r++) {
			if (r === c || M[r][c] === 0) continue;
			const f = M[r][c];
			for (let j = c; j < 2 * n; j++) M[r][j] -= f * M[c][j];
		}
	}
	return M.map((row) => row.slice(n));
}

export interface Sheet {
	/** lower corner, spacing and size of the grid of sample points */
	x0: number;
	y0: number;
	dx: number;
	dy: number;
	nx: number;
	ny: number;
}

/**
 * A springy sheet pinned at `pins`. The pins stay put while the heights change,
 * so the expensive part is done once: `at(p)` returns the weight of every pin
 * at p, and a height there is the weighted sum of the pinned heights.
 */
export function springSheet(pins: Pt[], scale = 100) {
	const P = pins.map(([x, y]) => [x / scale, y / scale]);
	const n = P.length;
	const A: number[][] = [];
	for (let i = 0; i < n; i++) A.push([...P.map((q) => kernel((P[i][0] - q[0]) ** 2 + (P[i][1] - q[1]) ** 2)), 1, P[i][0], P[i][1]]);
	A.push([...P.map(() => 1), 0, 0, 0], [...P.map((q) => q[0]), 0, 0, 0], [...P.map((q) => q[1]), 0, 0, 0]);
	const B = invert(A);
	const at = ([px, py]: Pt): number[] => {
		const x = px / scale;
		const y = py / scale;
		const row = [...P.map((q) => kernel((x - q[0]) ** 2 + (y - q[1]) ** 2)), 1, x, y];
		return P.map((_, j) => row.reduce((s, r, i) => s + r * B[i][j], 0));
	};
	return {
		at,
		/** the weights at every node of a grid, row by row */
		over(s: Sheet): number[][] {
			const out: number[][] = [];
			for (let j = 0; j < s.ny; j++) for (let i = 0; i < s.nx; i++) out.push(at([s.x0 + i * s.dx, s.y0 + j * s.dy]));
			return out;
		}
	};
}

export const weigh = (w: number[], heights: number[]) => {
	let s = 0;
	for (let i = 0; i < w.length; i++) s += w[i] * heights[i];
	return s;
};

/**
 * The region {h ≥ level} of a sampled surface as closed polygons. Outside the
 * grid counts as infinitely low, so a region that runs off the sheet is closed
 * along the sheet's edge.
 */
export function regionAbove(h: ArrayLike<number>, s: Sheet, level: number): Pt[][] {
	const { nx, ny } = s;
	const val = (i: number, j: number) => (i < 0 || j < 0 || i >= nx || j >= ny ? -Infinity : h[j * nx + i]);
	const node = (i: number, j: number): Pt => [s.x0 + i * s.dx, s.y0 + j * s.dy];
	const W = nx + 2;
	// every grid edge has an id: twice the id of its lower node, plus 1 when it is vertical
	const id = (i: number, j: number, vertical: boolean) => 2 * ((j + 1) * W + (i + 1)) + (vertical ? 1 : 0);
	const next = new Map<number, number>();
	const where = new Map<number, Pt>();
	const cut = (key: number, i0: number, j0: number, i1: number, j1: number) => {
		if (where.has(key)) return;
		const a = val(i0, j0);
		const b = val(i1, j1);
		const A = node(i0, j0);
		const B = node(i1, j1);
		if (a === -Infinity) return void where.set(key, B);
		if (b === -Infinity) return void where.set(key, A);
		const u = (level - a) / (b - a);
		where.set(key, [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u]);
	};
	for (let j = -1; j < ny; j++) {
		for (let i = -1; i < nx; i++) {
			const v = [val(i, j), val(i + 1, j), val(i + 1, j + 1), val(i, j + 1)];
			const inside = v.map((x) => x >= level);
			const m = inside.filter(Boolean).length;
			if (m === 0 || m === 4) continue;
			const keys = [id(i, j, false), id(i + 1, j, true), id(i, j + 1, false), id(i, j, true)];
			cut(keys[0], i, j, i + 1, j);
			cut(keys[1], i + 1, j, i + 1, j + 1);
			cut(keys[2], i, j + 1, i + 1, j + 1);
			cut(keys[3], i, j, i, j + 1);
			// going round the cell, side k runs from corner k to corner k + 1
			const change = [0, 1, 2, 3].map((k) => (inside[k] === inside[(k + 1) % 4] ? 0 : inside[k] ? -1 : 1));
			const outs = [0, 1, 2, 3].filter((k) => change[k] === -1);
			// at a saddle, the middle decides which two corners are joined
			const cutLow = outs.length === 1 || v.reduce((a, b) => a + b, 0) / 4 >= level;
			for (const k of outs) {
				let q = k;
				do q = (q + (cutLow ? 1 : 3)) % 4;
				while (change[q] !== 1);
				next.set(keys[k], keys[q]);
			}
		}
	}
	const loops: Pt[][] = [];
	while (next.size) {
		const start = next.keys().next().value as number;
		const loop: Pt[] = [];
		let k: number | undefined = start;
		while (k !== undefined && next.has(k)) {
			loop.push(where.get(k)!);
			const to: number = next.get(k)!;
			next.delete(k);
			k = to;
		}
		loops.push(loop);
	}
	return loops;
}

/** Closed polygons as the "d" of an SVG path. */
export function toPath(loops: Pt[][]): string {
	return loops.map((l) => 'M' + l.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z').join('');
}

/** The signed area enclosed by a closed polygon. */
export function area(loop: Pt[]): number {
	let s = 0;
	loop.forEach(([x, y], i) => {
		const [X, Y] = loop[(i + 1) % loop.length];
		s += x * Y - X * y;
	});
	return s / 2;
}

/** The convex outline of a set of points, in order. */
export function hull(points: Pt[]): Pt[] {
	const P = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const half = (Q: Pt[]) => {
		const out: Pt[] = [];
		for (const p of Q) {
			while (out.length > 1) {
				const [a, b] = [out[out.length - 2], out[out.length - 1]];
				if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break;
				out.pop();
			}
			out.push(p);
		}
		return out.slice(0, -1);
	};
	return [...half(P), ...half([...P].reverse())];
}

/** A shoreline round the points, about r away from them, with small bays and capes. */
export function shore(points: Pt[], r: number, wave = 3.2, n = 84): Pt[] {
	const near = points.flatMap(([x, y]) =>
		Array.from({ length: 40 }, (_, i): Pt => [x + r * Math.cos((Math.PI * i) / 20), y + r * Math.sin((Math.PI * i) / 20)])
	);
	const H = hull(near);
	const step = H.map((p, i) => Math.hypot(H[(i + 1) % H.length][0] - p[0], H[(i + 1) % H.length][1] - p[1]));
	const total = step.reduce((a, b) => a + b, 0);
	const out: Pt[] = [];
	let k = 0;
	let before = 0;
	for (let m = 0; m < n; m++) {
		const s = (m / n) * total;
		while (k < H.length - 1 && before + step[k] < s) before += step[k++];
		const [a, b] = [H[k], H[(k + 1) % H.length]];
		const u = (s - before) / (step[k] || 1);
		const [nx, ny] = [(b[1] - a[1]) / (step[k] || 1), -(b[0] - a[0]) / (step[k] || 1)];
		const f = (2 * Math.PI * m) / n;
		const d = wave * (Math.sin(5 * f + points[0][0]) + 0.6 * Math.sin(9 * f + points[0][1]) + 0.35 * Math.sin(14 * f));
		out.push([a[0] + (b[0] - a[0]) * u + nx * d, a[1] + (b[1] - a[1]) * u + ny * d]);
	}
	return out;
}

/** The flat (possibly sloping) piece of land through two or three points with given heights. */
export function slab(points: Pt[], heights: number[]): (p: Pt) => number {
	const [A, B] = points;
	const u: Pt = [B[0] - A[0], B[1] - A[1]];
	// with only two points, the land slopes along the line that joins them
	const C: Pt = points[2] ?? [A[0] - u[1], A[1] + u[0]];
	const hc = points[2] ? heights[2] : heights[0];
	const v: Pt = [C[0] - A[0], C[1] - A[1]];
	const det = u[0] * v[1] - u[1] * v[0];
	return ([x, y]) => {
		const s = ((x - A[0]) * v[1] - (y - A[1]) * v[0]) / det;
		const w = (u[0] * (y - A[1]) - u[1] * (x - A[0])) / det;
		return heights[0] + s * (heights[1] - heights[0]) + w * (hc - heights[0]);
	};
}

/** How far the ground at p has come up when the map rises into a landscape: first at its highest place, then further out. */
export function risen(p: Pt, top: Pt, far: number, k: number): number {
	const d = Math.min(1, Math.hypot(p[0] - top[0], p[1] - top[1]) / far);
	const x = Math.min(1, Math.max(0, (k - 0.4 * d) / 0.6));
	return x * x * (3 - 2 * x);
}
