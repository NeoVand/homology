// The geometry behind three flat figures of §3.5: a singular triangle made of a
// quadratic Bézier patch, a loop that slides onto the edges of a triangulation, and
// a map lying on the floor of the room it shows. Checked in singular.test.ts.

export type Pt = [number, number];

const lerp = (a: Pt, b: Pt, s: number): Pt => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];

// ── a singular 2-simplex ───────────────────────────────────────────────────

/** Control points: the images of e0, e1, e2, then the handles of the sides e0e1, e1e2, e0e2. */
export type Patch = [Pt, Pt, Pt, Pt, Pt, Pt];

/** σ at the point of the triangle with barycentric coordinates (a, b, c): a quadratic map. */
export function patchAt(P: Patch, a: number, b: number, c: number): Pt {
	const w = [a * a, b * b, c * c, 2 * a * b, 2 * b * c, 2 * a * c];
	return [w.reduce((s, x, i) => s + x * P[i][0], 0), w.reduce((s, x, i) => s + x * P[i][1], 0)];
}

/** The small triangles of the standard simplex cut into n² pieces, as barycentric corner triples. */
export function smallTriangles(n: number): [number, number, number][][] {
	const at = (i: number, j: number): [number, number, number] => [(n - i - j) / n, i / n, j / n];
	const out: [number, number, number][][] = [];
	for (let i = 0; i < n; i++)
		for (let j = 0; j < n - i; j++) {
			out.push([at(i, j), at(i + 1, j), at(i, j + 1)]);
			if (i + j < n - 1) out.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
		}
	return out;
}

const area = (a: Pt, b: Pt, c: Pt) => ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;

export type Shape = 'point' | 'curve' | 'folded' | 'plain';

/** What the picture of σ looks like: a point, a curve, folded over itself, or neither. */
export function shapeOf(P: Patch, n = 14): Shape {
	const xs = P.map((p) => p[0]);
	const ys = P.map((p) => p[1]);
	const size = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
	if (size < 4) return 'point';
	let plus = 0;
	let minus = 0;
	for (const t of smallTriangles(n)) {
		const s = area(patchAt(P, ...t[0]), patchAt(P, ...t[1]), patchAt(P, ...t[2]));
		if (s > 0) plus += s;
		else minus -= s;
	}
	if (plus + minus < 0.012 * size * size) return 'curve';
	return Math.min(plus, minus) > 0.02 * (plus + minus) ? 'folded' : 'plain';
}

// ── a triangulated ring, and a loop that slides onto its edges ─────────────

export interface Ring {
	points: Pt[];
	triangles: [number, number, number][];
	/** boundary polygons */
	outer: number[];
	inner: number[];
}

/** A hexagonal patch of the triangular lattice, 3 triangles deep, with the middle hexagon taken out. */
export function latticeRing(cx: number, cy: number, step: number): Ring {
	const N = 3;
	const idx = new Map<string, number>();
	const points: Pt[] = [];
	for (let q = -N; q <= N; q++)
		for (let r = Math.max(-N, -q - N); r <= Math.min(N, -q + N); r++) {
			if (q === 0 && r === 0) continue;
			idx.set(`${q},${r}`, points.length);
			// nudged off the lattice, so that it looks like any other triangulation
			const k = points.length;
			const inside = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) === 2;
			const dx = inside ? 0.17 * Math.sin(12.9 * k) : 0;
			const dy = inside ? 0.17 * Math.sin(78.2 * k + 1) : 0;
			points.push([cx + step * (q + r / 2 + dx), cy + step * ((Math.sqrt(3) / 2) * r + dy)]);
		}
	const triangles: [number, number, number][] = [];
	for (let q = -N; q <= N; q++)
		for (let r = -N; r <= N; r++) {
			const a = idx.get(`${q},${r}`);
			const b = idx.get(`${q + 1},${r}`);
			const c = idx.get(`${q},${r + 1}`);
			const d = idx.get(`${q + 1},${r - 1}`);
			if (a !== undefined && b !== undefined && c !== undefined) triangles.push([a, b, c]);
			if (a !== undefined && b !== undefined && d !== undefined) triangles.push([a, d, b]);
		}
	const hexagon = (n: number) => {
		const out: number[] = [];
		let q = n;
		let r = 0;
		for (const [dq, dr] of [[-1, 1], [-1, 0], [0, -1], [1, -1], [1, 0], [0, 1]])
			for (let i = 0; i < n; i++) {
				out.push(idx.get(`${q},${r}`)!);
				q += dq;
				r += dr;
			}
		return out;
	};
	return { points, triangles, outer: hexagon(N), inner: hexagon(1) };
}

export interface Placed {
	tri: [number, number, number];
	/** barycentric coordinates */
	b: [number, number, number];
}

/** The triangle a point lies in, with its barycentric coordinates (null in the hole or outside). */
export function locate(R: Ring, p: Pt): Placed | null {
	for (const tri of R.triangles) {
		const [A, B, C] = tri.map((i) => R.points[i]);
		const d = area(A, B, C);
		const b: [number, number, number] = [area(p, B, C) / d, area(A, p, C) / d, area(A, B, p) / d];
		if (b.every((x) => x >= -1e-9)) return { tri, b };
	}
	return null;
}

/** Which corner of its triangle a point is nearest to, in barycentric terms. */
export const nearest = (q: Placed) => q.tri[q.b.indexOf(Math.max(...q.b))];

/**
 * Slide a point towards the nearest corner of its own triangle: the coordinates are
 * raised to the power p ≥ 1 and scaled back to sum 1. On an edge the point stays on that
 * edge, so neighbouring triangles agree and the whole motion is one homotopy.
 */
export function slid(R: Ring, q: Placed, p: number): Pt {
	const m = Math.max(...q.b);
	const w = q.b.map((x) => Math.pow(Math.max(0, x) / m, p));
	const s = w[0] + w[1] + w[2];
	return [0, 1].map((k) => q.tri.reduce((acc, i, j) => acc + (w[j] / s) * R.points[i][k], 0)) as Pt;
}

/** The corners a sampled loop is slid onto, one after the other (closed; no corner twice in a row). */
export function cornerWalk(loop: Placed[]): number[] {
	const out: number[] = [];
	for (const q of loop) {
		const v = nearest(q);
		if (out[out.length - 1] !== v) out.push(v);
	}
	while (out.length > 1 && out[0] === out[out.length - 1]) out.pop();
	return out;
}

/** The walk as a 1-chain: edge "i,j" with i < j ↦ coefficient; steps there and back cancel. */
export function chainOfWalk(walk: number[]): Map<string, number> {
	const c = new Map<string, number>();
	walk.forEach((a, k) => {
		const b = walk[(k + 1) % walk.length];
		if (a === b) return;
		const key = a < b ? `${a},${b}` : `${b},${a}`;
		c.set(key, (c.get(key) ?? 0) + (a < b ? 1 : -1));
	});
	for (const [k, v] of c) if (v === 0) c.delete(k);
	return c;
}

function rng(seed: number) {
	let s = (seed * 2654435761) >>> 0 || 1;
	return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** A wiggly loop in the ring, once round the hole or not at all; sampled n times. */
export function wigglyLoop(cx: number, cy: number, step: number, round: boolean, seed: number, n = 720): Pt[] {
	const r = rng(seed + 1);
	// a few waves of random size and phase, kept small enough to stay inside the ring
	const wave = (sizes: number[]) => {
		const terms = sizes.map((a, k) => [a * (0.55 + 0.45 * r()), 2 * Math.PI * r(), k + 2] as const);
		return (x: number) => terms.reduce((s, [a, ph, k]) => s + a * Math.sin(k * x + ph), 0);
	};
	const a = wave([0.12, 0.13, 0.11, 0.1, 0.09, 0.08]);
	const b = wave([0.05, 0.05, 0.04, 0.03, 0.03, 0.02]);
	const turn = 2 * Math.PI * r();
	return Array.from({ length: n }, (_, i): Pt => {
		const x = (2 * Math.PI * i) / n;
		if (round) {
			const th = x + turn + b(x);
			const rad = step * (1.78 + a(x));
			return [cx + rad * Math.cos(th), cy + rad * Math.sin(th)];
		}
		const c: Pt = [cx + 1.78 * step * Math.cos(turn), cy + 1.78 * step * Math.sin(turn)];
		const rad = step * (0.56 + 0.45 * a(x));
		return [c[0] + rad * Math.cos(x), c[1] + rad * Math.sin(x)];
	});
}

// ── the map on the floor ───────────────────────────────────────────────────

/** The map as a function from the room to the room: turn by `angle`, shrink by `scale`, put its centre at c. */
export interface Drop {
	scale: number;
	angle: number;
	c: Pt;
}

/** Where on the floor the picture of the room's point p lies (the room is centred at 0). */
export function drop(D: Drop, p: Pt): Pt {
	const c = Math.cos(D.angle) * D.scale;
	const s = Math.sin(D.angle) * D.scale;
	return [D.c[0] + c * p[0] - s * p[1], D.c[1] + s * p[0] + c * p[1]];
}

/** The one point that lies exactly on its own picture. */
export function dropFixed(D: Drop): Pt {
	const a = 1 - Math.cos(D.angle) * D.scale;
	const b = Math.sin(D.angle) * D.scale;
	const det = a * a + b * b; // (I − sR)⁻¹ = (a −b; b a) / det
	return [(a * D.c[0] - b * D.c[1]) / det, (b * D.c[0] + a * D.c[1]) / det];
}

/** Keep the whole map inside a room of size W × H: the nearest allowed place for its centre. (It fits at every angle while scale ≤ H / √(W² + H²).) */
export function keepInside(D: Drop, W: number, H: number): Drop {
	const c = Math.abs(Math.cos(D.angle));
	const s = Math.abs(Math.sin(D.angle));
	const mx = Math.max(0, (W - D.scale * (W * c + H * s)) / 2);
	const my = Math.max(0, (H - D.scale * (W * s + H * c)) / 2);
	return { ...D, c: [Math.max(-mx, Math.min(mx, D.c[0])), Math.max(-my, Math.min(my, D.c[1]))] };
}

export { lerp };
