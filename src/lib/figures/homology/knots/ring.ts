// Closed two-strand braids drawn as rings: two strands run anticlockwise round
// a circle, one outside the other, and change places at n crossings. With all
// crossings right-handed the ring is the unknot with a twist (n = 1), the Hopf
// link (2), the trefoil (3), Solomon's knot (4), the cinquefoil (5).
export type P2 = [number, number];
/** right-handed, left-handed, or smoothed along the arrows */
export type Crossing = 1 | -1 | 0;

export interface Arc {
	pts: P2[];
	/** 0 or 1: which component the arc belongs to */
	comp: 0 | 1;
}
export interface Window {
	kind: Crossing;
	/** centre of the crossing */
	at: P2;
	/** the part of the upper strand that runs over the lower one */
	bridge: P2[];
	under: Arc;
	over: Arc;
}

/** half the angle a crossing takes up: the strands change places within it, at a clear angle */
const REACH = (66 * Math.PI) / 180;

/** The windows of the ring, one round each crossing; the first crossing sits at the top. SVG coordinates. */
export function ring(kinds: Crossing[], r = 60, w = 17): Window[] {
	const n = kinds.length;
	const half = Math.PI / n;
	const N = 2 * Math.max(14, Math.round(60 / n));
	const sharp = Math.max(1, half / REACH);
	// follow the strands to find the components: the strand that starts inside at the first window is number 0
	const swaps = kinds.filter((k) => k !== 0).length;
	const one = swaps % 2 === 1;
	let inside: 0 | 1 = 0;
	let outside: 0 | 1 = one ? 0 : 1;
	return kinds.map((kind, j) => {
		const mid = Math.PI / 2 + (j * 2 * Math.PI) / n;
		const point = (u: number, off: number): P2 => {
			const a = mid + u * half;
			return [(r + off) * Math.cos(a), -(r + off) * Math.sin(a)];
		};
		const arc = (from: 1 | -1): P2[] =>
			Array.from({ length: N + 1 }, (_, i) => {
				const u = -1 + (2 * i) / N;
				const s = Math.sin((Math.PI * Math.max(-1, Math.min(1, u * sharp))) / 2);
				// from = −1 starts inside, +1 outside; a crossing takes it to the other side, a smoothing back to its own
				const off = kind === 0 ? from * w * Math.sqrt((s * s + 0.16) / 1.16) : -from * w * s;
				return point(u, off);
			});
		const inner: Arc = { pts: arc(-1), comp: inside };
		const outer: Arc = { pts: arc(1), comp: outside };
		if (kind !== 0) [inside, outside] = [outside, inside];
		// both strands run anticlockwise, so the crossing is right-handed when the one coming from inside is on top
		const over = kind === -1 ? outer : inner;
		const under = kind === -1 ? inner : outer;
		const span = Math.round((N / 2) * Math.min(0.62, 0.62 / sharp));
		return { kind, at: point(0, 0), over, under, bridge: over.pts.slice(N / 2 - span, N / 2 + span + 1) };
	});
}

export const components = (kinds: Crossing[]) => (kinds.filter((k) => k !== 0).length % 2 === 1 ? 1 : 2);

/** Conway's polynomial of the ring with n right-handed crossings, as coefficients of 1, z, z², … */
export function conway(n: number): number[] {
	let [p, q] = [[0], [1]];
	for (let i = 0; i < n; i++) {
		const next = [0, ...q];
		p.forEach((c, k) => (next[k] = (next[k] ?? 0) + c));
		[p, q] = [q, next];
	}
	return trim(p);
}
const trim = (p: number[]) => {
	const q = p.slice();
	while (q.length > 1 && q.at(-1) === 0) q.pop();
	return q;
};

export function polyTeX(p: number[]): string {
	const terms = p.flatMap((c, k) => {
		if (!c) return [];
		const v = k === 0 ? '' : k === 1 ? 'z' : `z^${k}`;
		return [{ neg: c < 0, body: (Math.abs(c) === 1 && v ? '' : String(Math.abs(c))) + v }];
	});
	if (!terms.length) return '0';
	return terms.map((x, i) => (i ? (x.neg ? ' - ' : ' + ') : x.neg ? '-' : '') + x.body).join('');
}
