// Fences: a picture of an edge labelling on a triangulated surface, after
// Hatcher (Algebraic Topology, pp. 188–189). Think of the numbers as climbs
// and draw the contour lines: an edge with number n is crossed by |n| fences,
// each facing uphill. Inside a triangle the crossings are joined in pairs, one
// that is climbed with one that is descended; a triangle whose numbers add up
// to c ≠ 0 leaves |c| fences without a partner, and those end in mid-air.
import { frac, type OGraph, type Pt } from './graph';

export interface Fence {
	/** a cubic curve, or a stub when the fence ends inside the triangle */
	from: Pt;
	c1: Pt;
	c2: Pt;
	to: Pt;
	loose: boolean;
	/** +1 when uphill lies to the left of the direction of travel on screen, −1 when to the right */
	uphill: 1 | -1;
}

interface Crossing {
	p: Pt;
	/** unit vector into the triangle */
	n: Pt;
	/** unit vector along the side, in the direction the triangle is walked */
	u: Pt;
	/** +1 when that walk climbs over the fence, −1 when it descends */
	s: 1 | -1;
}

/** Join opposite neighbours round a circle until only one sign is left. */
export function pairUp(signs: number[]): { pairs: [number, number][]; left: number[] } {
	const stack: number[] = [];
	const pairs: [number, number][] = [];
	signs.forEach((s, i) => {
		const top = stack[stack.length - 1];
		if (top !== undefined && signs[top] === -s) pairs.push([stack.pop()!, i]);
		else stack.push(i);
	});
	return { pairs, left: stack };
}

/** The common denominator of all the labels (null when it is large or there is none). */
export function denominator(psi: number[], max = 12): number | null {
	for (let d = 1; d <= max; d++) if (psi.every((x) => frac(x * d, 1))) return d;
	return null;
}

export interface FenceOptions {
	/** drawing units between neighbouring fences on one edge */
	gap?: number;
	/** where along an edge its fences cross (0…1, tail to head; default the middle) */
	centre?: (e: number) => number;
	/** how far a fence runs on beyond the rim of the surface */
	stub?: number;
}

/**
 * All fences of an integer labelling. Every edge carries its crossings
 * symmetrically about one point, the same places for both neighbouring
 * triangles, so the pieces fit together.
 */
export function fences(g: OGraph & { pos: Pt[] }, psi: number[], { gap = 13, stub = 14, centre = () => 0.5 }: FenceOptions = {}): Fence[] {
	const out: Fence[] = [];
	const sides = g.edges.map(() => 0);
	const crossings = (e: number, forwards: boolean, inward: Pt): Crossing[] => {
		const [a, b] = g.edges[e];
		const [A, B] = [g.pos[a], g.pos[b]];
		const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
		const u: Pt = [(B[0] - A[0]) / len, (B[1] - A[1]) / len];
		const n = Math.abs(psi[e]);
		const step = Math.min(gap, (0.7 * len) / (n + 1));
		const list = Array.from({ length: n }, (_, k): Crossing => {
			const at = len * centre(e) + (k - (n - 1) / 2) * step;
			return {
				p: [A[0] + u[0] * at, A[1] + u[1] * at],
				n: inward,
				u: forwards ? u : [-u[0], -u[1]],
				s: (Math.sign(psi[e]) * (forwards ? 1 : -1)) as 1 | -1
			};
		});
		return forwards ? list : list.reverse();
	};
	const cross = (a: Pt, b: Pt) => a[0] * b[1] - a[1] * b[0];
	const inwardOf = (a: Pt, b: Pt, c: Pt): Pt => {
		const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const n: Pt = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
		return n[0] * (c[0] - a[0]) + n[1] * (c[1] - a[1]) > 0 ? n : [-n[0], -n[1]];
	};
	for (const t of g.tris ?? []) {
		const list: Crossing[] = [];
		t.forEach((v, i) => {
			const w = t[(i + 1) % 3];
			const e = g.edges.findIndex(([x, y]) => (x === v && y === w) || (x === w && y === v));
			sides[e]++;
			list.push(...crossings(e, g.edges[e][0] === v, inwardOf(g.pos[v], g.pos[w], g.pos[t[(i + 2) % 3]])));
		});
		const { pairs, left } = pairUp(list.map((c) => c.s));
		// uphill at a crossing is the way it is climbed: along the walk, or against it
		const side = (c: Crossing) => (cross(c.n, [c.u[0] * c.s, c.u[1] * c.s]) < 0 ? 1 : -1) as 1 | -1;
		for (const [i, j] of pairs) {
			const [P, Q] = [list[i], list[j]];
			// leave both sides at right angles, and bend tightly enough to stay well inside the triangle
			let k = 0.42 * Math.hypot(P.p[0] - Q.p[0], P.p[1] - Q.p[1]);
			let f: Fence;
			do {
				f = {
					from: P.p,
					c1: [P.p[0] + P.n[0] * k, P.p[1] + P.n[1] * k],
					c2: [Q.p[0] + Q.n[0] * k, Q.p[1] + Q.n[1] * k],
					to: Q.p,
					loose: false,
					uphill: side(P)
				};
				k *= 0.85;
			} while (k > 2 && [0.25, 0.4, 0.5, 0.6, 0.75].some((u) => margin(pointOn(f, u), t.map((v) => g.pos[v])) < 7));
			out.push(f);
		}
		const mid: Pt = [0, 1].map((k) => t.reduce((s, v) => s + g.pos[v][k], 0) / 3) as Pt;
		for (const i of left) {
			const P = list[i];
			const reach = 0.62 * Math.max(16, (mid[0] - P.p[0]) * P.n[0] + (mid[1] - P.p[1]) * P.n[1]);
			const to: Pt = [P.p[0] + P.n[0] * reach, P.p[1] + P.n[1] * reach];
			out.push({ from: P.p, c1: P.p, c2: to, to, loose: true, uphill: side(P) });
		}
	}
	// beyond the rim: a short straight piece on every edge that has only one triangle
	g.edges.forEach(([a, b], e) => {
		if (sides[e] !== 1 || psi[e] === 0) return;
		const t = g.tris!.find((x) => x.includes(a) && x.includes(b))!;
		const third = t.find((v) => v !== a && v !== b)!;
		const n = inwardOf(g.pos[a], g.pos[b], g.pos[third]);
		for (const c of crossings(e, true, [-n[0], -n[1]])) {
			const to: Pt = [c.p[0] + c.n[0] * stub, c.p[1] + c.n[1] * stub];
			out.push({ from: c.p, c1: c.p, c2: to, to, loose: false, uphill: (cross(c.n, [c.u[0] * c.s, c.u[1] * c.s]) < 0 ? 1 : -1) as 1 | -1 });
		}
	});
	return out;
}

export const pointOn = (f: Fence, u: number): Pt =>
	[0, 1].map((k) => (1 - u) ** 3 * f.from[k] + 3 * (1 - u) ** 2 * u * f.c1[k] + 3 * (1 - u) * u * u * f.c2[k] + u ** 3 * f.to[k]) as Pt;

/** Distance from p to the nearest side of a triangle, negative outside. */
export function margin(p: Pt, T: Pt[]): number {
	return Math.min(
		...T.map((a, i) => {
			const b = T[(i + 1) % 3];
			const c = T[(i + 2) % 3];
			const at = (q: Pt) => ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
			return at(p) * Math.sign(at(c));
		})
	);
}

export const fencePath = (f: Fence) => `M${f.from} C${f.c1} ${f.c2} ${f.to}`;

/** Short ticks on the uphill side of a fence. */
export function fenceTicks(f: Fence, size = 5, every = 15): string {
	const chord = Math.hypot(f.to[0] - f.from[0], f.to[1] - f.from[1]);
	const n = Math.max(1, Math.round((chord * 1.08) / every));
	let d = '';
	for (let i = 0; i < n; i++) {
		const u = (i + 0.5) / n;
		const [x, y] = pointOn(f, u);
		const [back, on] = [pointOn(f, u - 0.01), pointOn(f, u + 0.01)];
		const [tx, ty] = [on[0] - back[0], on[1] - back[1]];
		const l = Math.hypot(tx, ty) || 1;
		// on screen y points down, so the left of (tx, ty) is (ty, −tx)
		const [lx, ly] = [(f.uphill * ty) / l, (-f.uphill * tx) / l];
		d += `M${x.toFixed(1)} ${y.toFixed(1)}l${(lx * size).toFixed(1)} ${(ly * size).toFixed(1)}`;
	}
	return d;
}
