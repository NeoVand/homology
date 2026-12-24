// The rubber sheet of Figure 2.1.1. Every pull is a small push of the whole
// sheet, strongest under the finger and dying out within REACH of it and towards
// the edge of the frame; as each push is very short it is a homeomorphism of the
// frame, and so is everything made of them, however long the reader plays. Tearing and
// gluing are done to the sheet at rest, before the pushes: a tear opens a gap
// along a jagged line, gluing squeezes a segment until its two ends meet.

export type P = [number, number];

/** the frame the sheet is stretched on; its edge never moves */
export const FRAME = { x0: 24, x1: 616, y0: 18, y1: 382 };

/** the length of one push, how far it reaches, the soft margin along the edge, and how near the edge a finger may go */
const STEP = 5;
const REACH = 165;
const MARGIN = 80;
const KEEP = 30;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
/** keep the finger a little away from the edge of the frame */
export const inFrame = (p: P): P => [clamp(p[0], FRAME.x0 + KEEP, FRAME.x1 - KEEP), clamp(p[1], FRAME.y0 + KEEP, FRAME.y1 - KEEP)];

/** 0 on the edge of the frame, 1 at a distance MARGIN from it */
function freedom(p: P) {
	const r = (d: number) => 1 - (1 - clamp(d / MARGIN, 0, 1)) ** 2;
	return r(p[0] - FRAME.x0) * r(FRAME.x1 - p[0]) * r(p[1] - FRAME.y0) * r(FRAME.y1 - p[1]);
}

/**
 * One push, by the vector `by`, of the point q when the finger is at `at`. The bump (1 − s²)² has slope
 * at most 1.55/REACH and the second factor at most 2/(MARGIN·freedom(at)), so a push of length STEP moves
 * no two points by amounts that differ by as much as their distance: it is injective.
 */
export function push(q: P, at: P, by: P): P {
	const s2 = ((q[0] - at[0]) ** 2 + (q[1] - at[1]) ** 2) / (REACH * REACH);
	if (s2 >= 1) return q;
	const w = (1 - s2) ** 2 * Math.min(1, freedom(q) / freedom(at));
	return [q[0] + by[0] * w, q[1] + by[1] * w];
}

// The drawing on the sheet at rest.
export const loopRest: P[] = Array.from({ length: 240 }, (_, i) => {
	const a = (i / 240) * Math.PI * 2;
	const r = 106 + 9 * Math.sin(3 * a) + 7 * Math.cos(2 * a);
	return [230 + r * Math.cos(a), 204 + r * Math.sin(a)];
});
export const curveRest: P[] = Array.from({ length: 90 }, (_, i) => {
	const s = i / 89;
	return [66 + 330 * s, 138 + 26 * s + 13 * Math.sin(s * Math.PI * 3.2)];
});
export const inRest: P = [206, 254];
export const outRest: P = [476, 116];
export const pinsRest: P[] = [
	[96, 78],
	[360, 74],
	[548, 224],
	[112, 326],
	[372, 322]
];

/** where the loop is glued to itself: its leftmost and rightmost points on the line y = 204 */
export const GLUE = { left: loopRest[120], right: loopRest[0], y: 204 };

// the tear: a jagged line across the top of the loop
export const TEAR = { x: 230, y: 98, half: 43, open: 17, reach: 120 };
const zig = (y: number) => 4 * Math.abs((((y - TEAR.y) / 13) % 2) + (y < TEAR.y ? 2 : 0) - 1) - 2;
export const tearLine = (y: number) => TEAR.x + zig(y);
/** half the width of the gap at height y, when the tear has opened by s ∈ [0, 1] */
export function gap(y: number, s: number) {
	const v = (y - TEAR.y) / (TEAR.half * Math.min(1, 0.35 + s));
	return Math.abs(v) >= 1 ? 0 : TEAR.open * s * Math.sqrt(1 - v * v) * (1 - 0.25 * v * v);
}
/** Which side of the tear a point is on; points on the line itself go with the side asked for. */
export function tear(p: P, s: number, side = 0): P {
	const w = gap(p[1], s);
	if (w === 0) return p;
	const x0 = tearLine(p[1]);
	const u = p[0] - x0;
	const sg = side || Math.sign(u) || 1;
	const a = Math.abs(u);
	return a >= TEAR.reach ? p : [x0 + sg * (a + w * (1 - a / TEAR.reach) ** 2), p[1]];
}

const smooth = (a: number, b: number, x: number) => {
	const k = clamp((x - a) / (b - a), 0, 1);
	return k * k * (3 - 2 * k);
};
/** Squeeze the segment between the two points to be glued; at s = 1 it is a single point. */
export function glue(p: P, s: number): P {
	const cx = (GLUE.left[0] + GLUE.right[0]) / 2;
	const h = (GLUE.right[0] - GLUE.left[0]) / 2;
	const u = p[0] - cx;
	const m = s * Math.exp(-((p[1] - GLUE.y) ** 2) / (2 * 40 * 40));
	const reach = cx - FRAME.x0;
	return [cx + u * (1 - m * (1 - smooth(h, reach, Math.abs(u)))), p[1]];
}

/** The deformation made by the pushes, remembered on a fine grid and read off by interpolation. */
export class Sheet {
	static readonly nx = 64;
	static readonly ny = 40;
	x: Float64Array;
	y: Float64Array;
	constructor() {
		const { nx, ny } = Sheet;
		this.x = new Float64Array((nx + 1) * (ny + 1));
		this.y = new Float64Array((nx + 1) * (ny + 1));
		for (let j = 0; j <= ny; j++)
			for (let i = 0; i <= nx; i++) {
				const k = j * (nx + 1) + i;
				this.x[k] = FRAME.x0 + ((FRAME.x1 - FRAME.x0) * i) / nx;
				this.y[k] = FRAME.y0 + ((FRAME.y1 - FRAME.y0) * j) / ny;
			}
	}
	/** carry whatever is at a to b, in short pushes */
	pull(a: P, b: P) {
		const A = inFrame(a);
		const B = inFrame(b);
		const n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / STEP);
		const by: P = [(B[0] - A[0]) / n, (B[1] - A[1]) / n];
		for (let i = 0; i < n; i++) {
			const at: P = [A[0] + by[0] * i, A[1] + by[1] * i];
			for (let k = 0; k < this.x.length; k++) {
				const q = push([this.x[k], this.y[k]], at, by);
				this.x[k] = q[0];
				this.y[k] = q[1];
			}
		}
	}
	/** where the point that was at p on the unpulled sheet is now */
	at(p: P): P {
		const { nx, ny } = Sheet;
		const u = clamp(((p[0] - FRAME.x0) / (FRAME.x1 - FRAME.x0)) * nx, 0, nx);
		const v = clamp(((p[1] - FRAME.y0) / (FRAME.y1 - FRAME.y0)) * ny, 0, ny);
		const i = Math.min(nx - 1, Math.floor(u));
		const j = Math.min(ny - 1, Math.floor(v));
		const a = u - i;
		const b = v - j;
		const k = j * (nx + 1) + i;
		const mix = (f: Float64Array) => (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + nx + 1] * (1 - a) + f[k + nx + 2] * a) * b;
		return [mix(this.x), mix(this.y)];
	}
}

export function lengthOf(pts: P[]) {
	return pts.reduce((s, a, i) => {
		const b = pts[(i + 1) % pts.length];
		return s + Math.hypot(b[0] - a[0], b[1] - a[1]);
	}, 0);
}
export function areaOf(pts: P[]) {
	return Math.abs(
		pts.reduce((s, a, i) => {
			const b = pts[(i + 1) % pts.length];
			return s + a[0] * b[1] - b[0] * a[1];
		}, 0) / 2
	);
}
/** how many times the closed polygon goes round q */
export function winding(pts: P[], q: P) {
	let w = 0;
	pts.forEach((a, i) => {
		const b = pts[(i + 1) % pts.length];
		const left = (b[0] - a[0]) * (q[1] - a[1]) - (q[0] - a[0]) * (b[1] - a[1]);
		if (a[1] <= q[1] && b[1] > q[1] && left > 0) w++;
		else if (a[1] > q[1] && b[1] <= q[1] && left < 0) w--;
	});
	return w;
}
/** how many times the closed polygon A meets the open polyline B */
export function crossings(A: P[], B: P[]) {
	const side = (a: P, b: P, c: P) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
	let n = 0;
	A.forEach((a, i) => {
		const b = A[(i + 1) % A.length];
		for (let j = 0; j < B.length - 1; j++)
			if (side(a, b, B[j]) * side(a, b, B[j + 1]) < 0 && side(B[j], B[j + 1], a) * side(B[j], B[j + 1], b) < 0) n++;
	});
	return n;
}
