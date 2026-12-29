// A closed way on flat ground, for the one in the boat: where it runs, how long it is, how far somebody has to turn who never
// takes their eyes off the walker, and how it gives way when the reader pulls it. A way is a list of points, the last one next to the first.
import { distToPolyline, liftAngle, type Pt } from '$lib/figures/topology/homotopy/geom';

export type { Pt };
const TAU = Math.PI * 2;
/** how many points a way has */
export const N = 480;
/** so near the way counts as lying on the one with the lamp, and there is no direction left to point in */
export const NEAR = 0.2;

export type Walk = 'once' | 'twice' | 'back' | 'other';

/** The way of a walk round the point `c`, before anybody has pulled it. With less room it is drawn in, but it never comes nearer than 1.1. */
export function lay(walk: Walk, c: Pt = [0, 0], room = 1): Pt[] {
	return Array.from({ length: N }, (_, i) => {
		const u = i / N;
		const a = TAU * u;
		let [turn, r] = [a, 0];
		if (walk === 'twice') [turn, r] = [2 * a, 2.02 + 0.68 * Math.cos(a) + 0.06 * Math.sin(3 * a)];
		// (half way round and home again, the way back a little further in)
		else if (walk === 'back') [turn, r] = [0.58 * Math.PI * (1 - Math.cos(a)), 2.12 + 0.36 * Math.sin(a) + 0.1 * Math.cos(2 * a)];
		else {
			if (walk === 'other') turn = -a;
			r = 2.32 + 0.24 * Math.cos(2 * a + 0.6) + 0.17 * Math.sin(3 * a - 0.4);
		}
		r = 1.1 + (r - 1.1) * room;
		return [c[0] + r * Math.cos(turn), c[1] + r * Math.sin(turn)];
	});
}

/** How far along the way each point is; the last number is the length of all of it. */
export function along(p: Pt[]): number[] {
	const l = [0];
	for (let i = 1; i <= p.length; i++) l.push(l[i - 1] + Math.hypot(p[i % p.length][0] - p[i - 1][0], p[i % p.length][1] - p[i - 1][1]));
	return l;
}

/** The same way with its points at even distances, from the same start. */
export function even(p: Pt[], n = p.length): Pt[] {
	const l = along(p);
	const m = p.length;
	let j = 0;
	return Array.from({ length: n }, (_, i) => {
		const d = (l[m] * i) / n;
		while (j < m - 1 && l[j + 1] < d) j++;
		const k = (d - l[j]) / Math.max(1e-9, l[j + 1] - l[j]);
		const [a, b] = [p[j], p[(j + 1) % m]];
		return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
	});
}

// Near the shore there is less and less room. Seen from the middle, `wide` spreads the last stretch before the circle of radius `rim`
// out until it never ends, and `home` brings it back. Whoever pulls out there comes ever nearer to the shore, and the way gets no corner.
const BANK = 0.55;
const stretch = (q: Pt, f: (r: number) => number): Pt => {
	const r = Math.hypot(q[0], q[1]);
	const k = r > 1e-9 ? f(r) / r : 1;
	return [q[0] * k, q[1] * k];
};
const wide = (q: Pt, rim: number) => stretch(q, (r) => (r < rim - BANK ? r : rim - BANK + BANK * Math.atanh(Math.min(0.97, (r - rim + BANK) / BANK))));
const home = (q: Pt, rim: number) => stretch(q, (r) => (r < rim - BANK ? r : rim - BANK + BANK * Math.tanh((r - rim + BANK) / BANK)));

/** The way after it has been pulled at its point i by d. What lies further off along the way gives way less; nothing leaves the circle of radius `rim`. */
export function pull(p: Pt[], i: number, d: Pt, reach: number, rim = Infinity): Pt[] {
	const l = along(p);
	const all = l[p.length];
	const [out, back] = rim < Infinity ? [(q: Pt) => wide(q, rim), (q: Pt) => home(q, rim)] : [(q: Pt) => q, (q: Pt) => q];
	const [a, b] = [out(p[i]), out([p[i][0] + d[0], p[i][1] + d[1]])];
	// whoever pulls along the way takes more of it with them, or it would fold over itself
	const [u, v] = [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length]];
	const [tx, ty] = [v[0] - u[0], v[1] - u[1]];
	const broad = Math.hypot(reach, (0.95 * ((b[0] - a[0]) * tx + (b[1] - a[1]) * ty)) / Math.max(1e-9, Math.hypot(tx, ty)));
	return p.map((q, j) => {
		const s = Math.abs(l[j] - l[i]);
		const w = Math.exp(-((Math.min(s, all - s) / broad) ** 2));
		if (w < 1e-6) return q;
		const [x, y] = out(q);
		return back([x + w * (b[0] - a[0]), y + w * (b[1] - a[1])]);
	});
}

/** no turn of a line is drawn tighter than this, or the edge of the line would fold over itself and look torn */
export const TIGHT = 0.055;
/** The way as it is drawn: 2N points at even distances, and every turn at least as wide as the line needs it. */
export function drawn(p: Pt[]): Pt[] {
	let q = even(p);
	const n = q.length;
	for (let k = 1, on = true; on && k <= 60; k++) {
		on = false;
		q = q.map((v, i) => {
			const [a, b] = [q[(i + n - 1) % n], q[(i + 1) % n]];
			const [x, y] = [0.5 * (a[0] + b[0]) - v[0], 0.5 * (a[1] + b[1]) - v[1]];
			// (four times over all of it, then only where it is too tight: that is how high the arc stands over its chord)
			if (k > 4 && ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) / 8 >= TIGHT * Math.hypot(x, y)) return v;
			on = true;
			return [v[0] + 0.5 * x, v[1] + 0.5 * y];
		});
		if (k % 5 === 0) q = even(q);
	}
	// twice as many points, on a smooth curve through these
	q = even(q);
	return q.flatMap((b, i) => {
		const [a, c, d] = [q[(i + n - 1) % n], q[(i + 1) % n], q[(i + 2) % n]];
		return [b, [(9 * (b[0] + c[0]) - a[0] - d[0]) / 16, (9 * (b[1] + c[1]) - a[1] - d[1]) / 16] as Pt];
	});
}

/** how much of the way one turns round for the glove */
const FETCH = 0.62;
/**
 * Somebody has dropped a glove: at `at` (from 0 to 1) they turn back, fetch it, and go on. k says how much of that there is, from 0
 * to 1. The three stretches lie side by side, `side` apart, so that one can tell them from each other, with a round turn at both ends.
 */
export function goBack(p: Pt[], at: number, k: number, side = 0.17): { way: Pt[]; glove: Pt } {
	const n = p.length;
	const len = along(p);
	const all = len[n];
	const on = (l: number): Pt => {
		l = ((l % all) + all) % all;
		let [lo, hi] = [0, n];
		while (hi - lo > 1) {
			const m = (lo + hi) >> 1;
			if (len[m] <= l) lo = m;
			else hi = m;
		}
		const f = (l - len[lo]) / Math.max(1e-9, len[hi] - len[lo]);
		const [a, b] = [p[lo], p[hi % n]];
		return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
	};
	// where one turns, and how quickly one changes from one lane to the next
	const [turn, quick] = [0.72, 0.2];
	const put = (from: number): Pt => {
		const x = (from - at * all) / FETCH;
		const l = from - 2.9 * k * FETCH * x * Math.exp((-x * x) / 2);
		const e = Math.min(1, Math.max(0, (Math.abs(x) - 1.9) / 1.7));
		const lane = 0.5 * (Math.tanh((x - turn) / quick) + Math.tanh((x + turn) / quick)) * (1 - e * e * (3 - 2 * e));
		const [q, a, b] = [on(l), on(l - 0.09), on(l + 0.09)];
		const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
		const s = (side * k * lane) / Math.max(1e-9, Math.hypot(dx, dy));
		return [q[0] + dy * s, q[1] - dx * s];
	};
	return { way: k ? p.map((_, i) => put(len[i])) : p, glove: put(at * all + turn * FETCH) };
}

export interface Turned {
	/** the direction of the walker at every point of the way, from the first to the first again, in radians and without a jump */
	angle: number[];
	/** how often round, all in all: a whole number, or null while the way runs through the one with the lamp */
	turns: number | null;
}
/** What the one at `c` does who always points at the walker. Nothing here knows what the answer should be: the small turns are added up. */
export function turned(p: Pt[], c: Pt): Turned {
	const { turns, total } = liftAngle(p, c, true);
	return { angle: turns.map((x) => TAU * x), turns: distToPolyline(c, p, true) < NEAR ? null : Math.round(total) || 0 };
}
