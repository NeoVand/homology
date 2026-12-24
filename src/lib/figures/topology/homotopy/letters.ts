// The skeletons of ten capital letters, and the film that makes each of them as
// small as it can get. A skeleton (in a 100 × 140 box) is a graph made of
//   whiskers — strokes with a free end, which can be reeled in to their root;
//   loops    — closed strokes, which can only be rounded off into circles;
//   a bar    — in B: the stroke the two loops share, which can shrink to a point.
// `skeleton(letter, q)` is the picture at time q: q = 0 the letter, q = 1 a
// point, a circle or a figure eight.
import type { Pt } from './geom';

/** ≃ a point, a circle, a figure eight: the number of loops */
export type Kind = 0 | 1 | 2;

const lerp = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

/** a cubic Bézier arc as points, without its first one */
function bez(a: Pt, c: Pt, d: Pt, b: Pt, n = 24): Pt[] {
	return Array.from({ length: n }, (_, i) => {
		const s = (i + 1) / n;
		const u = 1 - s;
		const w = [u * u * u, 3 * u * u * s, 3 * u * s * s, s * s * s];
		return [w[0] * a[0] + w[1] * c[0] + w[2] * d[0] + w[3] * b[0], w[0] * a[1] + w[1] * c[1] + w[2] * d[1] + w[3] * b[1]] as Pt;
	});
}

function cumulative(p: Pt[]): number[] {
	const c = [0];
	for (let i = 1; i < p.length; i++) c.push(c[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
	return c;
}
/** the first `f` (0 … 1) of a stroke, by length */
export function reel(p: Pt[], f: number): Pt[] {
	if (f >= 1) return p;
	const c = cumulative(p);
	const L = c[c.length - 1] * Math.max(0, f);
	const out: Pt[] = [p[0]];
	for (let i = 1; i < p.length; i++) {
		if (c[i] < L) out.push(p[i]);
		else {
			out.push(lerp(p[i - 1], p[i], (L - c[i - 1]) / (c[i] - c[i - 1] || 1)));
			break;
		}
	}
	return out;
}
/** n + 1 points along a stroke, evenly spaced */
export function resample(p: Pt[], n: number): Pt[] {
	const c = cumulative(p);
	const L = c[c.length - 1];
	const out: Pt[] = [];
	let i = 1;
	for (let k = 0; k <= n; k++) {
		const s = (L * k) / n;
		while (i < p.length - 1 && c[i] < s) i++;
		out.push(lerp(p[i - 1], p[i], (s - c[i - 1]) / (c[i] - c[i - 1] || 1)));
	}
	return out;
}

interface Letter {
	kind: Kind;
	/** each runs from its root to its free end */
	whiskers: Pt[][];
	/** the closed stroke, or for B the two halves from one end of the bar round to the other */
	loops: Pt[][];
}

const N = 96;
const loop = (p: Pt[]) => resample(p, N);
const bowl: Pt[] = [[20, 76], [20, 8], [54, 8], ...bez([54, 8], [88, 8], [88, 76], [54, 76]), [20, 76]];

export const letters: Record<string, Letter> = {
	A: {
		kind: 1,
		whiskers: [
			[[23.33, 92], [10, 134]],
			[[76.67, 92], [90, 134]]
		],
		loops: [loop([[23.33, 92], [50, 8], [76.67, 92], [23.33, 92]])]
	},
	B: {
		kind: 2,
		whiskers: [],
		loops: [
			loop([[20, 68], [20, 8], [56, 8], ...bez([56, 8], [85, 8], [85, 68], [56, 68])]),
			loop([[20, 68], [20, 134], [56, 134], ...bez([56, 134], [91, 134], [91, 68], [56, 68])])
		]
	},
	C: { kind: 0, whiskers: [[[16, 71], ...bez([16, 71], [16, 8], [66, 2], [84, 32])], [[16, 71], ...bez([16, 71], [16, 134], [66, 140], [84, 110])]], loops: [] },
	D: { kind: 1, whiskers: [], loops: [loop([[20, 71], [20, 8], [46, 8], ...bez([46, 8], [96, 8], [96, 134], [46, 134]), [20, 134], [20, 71]])] },
	E: {
		kind: 0,
		whiskers: [
			[[20, 71], [20, 8], [82, 8]],
			[[20, 71], [20, 134], [82, 134]],
			[[20, 71], [72, 71]]
		],
		loops: []
	},
	O: { kind: 1, whiskers: [], loops: [loop([[50, 8], ...bez([50, 8], [10, 8], [10, 134], [50, 134]), ...bez([50, 134], [90, 134], [90, 8], [50, 8])])] },
	P: { kind: 1, whiskers: [[[20, 76], [20, 134]]], loops: [loop(bowl)] },
	R: { kind: 1, whiskers: [[[20, 76], [20, 134]], [[50, 76], [86, 134]]], loops: [loop(bowl)] },
	T: {
		kind: 0,
		whiskers: [
			[[50, 8], [10, 8]],
			[[50, 8], [90, 8]],
			[[50, 8], [50, 134]]
		],
		loops: []
	},
	X: {
		kind: 0,
		whiskers: [
			[[50, 71], [14, 8]],
			[[50, 71], [86, 8]],
			[[50, 71], [14, 134]],
			[[50, 71], [86, 134]]
		],
		loops: []
	}
};
export const order = ['A', 'B', 'C', 'D', 'E', 'O', 'P', 'R', 'T', 'X'];

/** where every letter ends: round loops of these radii about the middle of the box */
const MID: Pt = [50, 71];
const R1 = 30;
const R2 = 24;

const area = (p: Pt[]) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * a[1], 0);
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/** a contractible letter moves to the middle of its box while it shrinks */
function drift(ch: string, q: number): Pt {
	if (letters[ch].kind !== 0) return [0, 0];
	const [x, y] = letters[ch].whiskers[0][0];
	return [(MID[0] - x) * ease(q), (MID[1] - y) * ease(q)];
}
/** the point a contractible letter shrinks to, at time q */
export function root(ch: string, q: number): Pt {
	const [x, y] = letters[ch].whiskers[0][0];
	const [dx, dy] = drift(ch, q);
	return [x + dx, y + dy];
}

/** the strokes of the skeleton at time q, and the point everything ends at (for a contractible letter) */
export function skeleton(ch: string, q: number): Pt[][] {
	const { whiskers, loops, kind } = letters[ch];
	// first the whiskers are reeled in, then what is left is rounded off
	const reeled = kind === 0 ? 1 - ease(q) : 1 - ease(q / 0.5);
	const round = whiskers.length ? ease((q - 0.45) / 0.55) : ease(q);
	const out: Pt[][] = [];
	const [dx, dy] = drift(ch, q);
	if (reeled > 0) for (const w of whiskers) out.push(reel(w, reeled).map(([x, y]) => [x + dx, y + dy] as Pt));
	if (kind === 1) {
		const p = loops[0];
		// the circle is entered at the angle of the first point, and run the same way round
		const c: Pt = [p.reduce((s, a) => s + a[0], 0) / p.length, p.reduce((s, a) => s + a[1], 0) / p.length];
		const a0 = Math.atan2(p[0][1] - c[1], p[0][0] - c[0]);
		const sgn = Math.sign(area(p));
		out.push(p.map((a, i) => lerp(a, [MID[0] + R1 * Math.cos(a0 + (sgn * 2 * Math.PI * i) / N), MID[1] + R1 * Math.sin(a0 + (sgn * 2 * Math.PI * i) / N)], round)));
	} else if (kind === 2) {
		// up the stem and over: clockwise on the page from the bottom of the upper circle;
		// down the stem and under: anticlockwise from the top of the lower one
		const up = loops[0].map((a, i) => lerp(a, [MID[0] - R2 * Math.sin((2 * Math.PI * i) / N), MID[1] - R2 + R2 * Math.cos((2 * Math.PI * i) / N)], round));
		const down = loops[1].map((a, i) => lerp(a, [MID[0] - R2 * Math.sin((2 * Math.PI * i) / N), MID[1] + R2 - R2 * Math.cos((2 * Math.PI * i) / N)], round));
		out.push(up, down, [up[0], up[N]]);
	}
	return out;
}
