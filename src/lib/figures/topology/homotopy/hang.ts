// A picture on a string wound round two nails, as a small simulation: a chain
// of beads that cannot stretch (but can go slack), a heavy picture that hangs
// from its two ends, nails without friction, and a floor. The word of the
// winding decides what the picture does when a nail is pulled out, and the
// simulation finds that out by itself (see hang.test.ts).
//
// A letter is one turn of the string round a nail, clockwise from the left
// corner's point of view (up, over the nail from left to right, down): a, b for
// the two nails, A, B for the same turns the other way.
import type { Letter, Pt } from './geom';

export type Nail = 'a' | 'b';
export const nailAt: Record<Nail, Pt> = { a: [258, 72], b: [382, 72] };
export const NAIL_R = 11;
export const VIEW = { w: 640, h: 456 };
export const FLOOR = 440;
export const PICTURE = { w: 128, h: 88, eye: 50 }; // the string is tied `eye` to either side of the middle
const CX = VIEW.w / 2;

const SEG = 6; // length of a link
const GRAVITY = 1500;
const DT = 1 / 480;
const LAYER = 5; // later turns round a nail lie outside earlier ones

export interface Rope {
	/** x and y of the beads; the first and last are tied to the picture */
	x: Float64Array;
	y: Float64Array;
	/** where they were one step ago */
	px: Float64Array;
	py: Float64Array;
	/** how far from the centre of a nail each bead has to stay */
	r: Float64Array;
	link: number;
	/** the middle of the picture's top edge */
	cx: number;
	cy: number;
	vx: number;
	vy: number;
	nails: Record<Nail, boolean>;
	onFloor: boolean;
}

/** a loose path that winds round the nails as the word says */
function route(word: readonly Letter[], y: number): { pts: Pt[]; layer: number[] } {
	const Q: Pt = [CX, y - 26];
	const pts: Pt[] = [[CX - PICTURE.eye, y], Q];
	const layer = [0, 0];
	const used: Record<Nail, number> = { a: 0, b: 0 };
	for (const x of word) {
		const nail = x.toLowerCase() as Nail;
		const [nx, ny] = nailAt[nail];
		const k = used[nail]++;
		const R = NAIL_R + 8;
		for (let i = 0; i <= 16; i++) {
			const f = x === nail ? i / 16 : 1 - i / 16;
			const a = Math.PI * (1 - f); // from the left side over the top to the right side
			pts.push([nx + R * Math.cos(a), ny - R * Math.sin(a)]);
			layer.push(k);
		}
		pts.push(Q);
		layer.push(k);
	}
	pts.push([CX + PICTURE.eye, y]);
	layer.push(0);
	return { pts, layer };
}

export function hang(word: readonly Letter[], length: number): Rope {
	const top = 186;
	const { pts, layer } = route(word, top);
	const cum = [0];
	for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
	const total = cum[cum.length - 1];
	const n = Math.round(length / SEG);
	const rope: Rope = {
		x: new Float64Array(n + 1),
		y: new Float64Array(n + 1),
		px: new Float64Array(n + 1),
		py: new Float64Array(n + 1),
		r: new Float64Array(n + 1),
		link: total / n,
		cx: CX,
		cy: top,
		vx: 0,
		vy: 0,
		nails: { a: true, b: true },
		onFloor: false
	};
	let j = 1;
	for (let i = 0; i <= n; i++) {
		const s = (total * i) / n;
		while (j < pts.length - 1 && cum[j] < s) j++;
		const f = (s - cum[j - 1]) / (cum[j] - cum[j - 1] || 1);
		rope.x[i] = rope.px[i] = pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * f;
		rope.y[i] = rope.py[i] = pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * f;
		rope.r[i] = NAIL_R + 2 + LAYER * (layer[j - 1] + (layer[j] - layer[j - 1]) * f);
	}
	// draw the string in to its true length, and let everything come to rest
	const from = rope.link;
	const to = length / n;
	for (let k = 0; k < 1500; k++) {
		rope.link = from + (to - from) * Math.min(1, k / 900);
		step(rope, 6);
	}
	return rope;
}

const scratch = new Map<number, Float64Array[]>();
function buffers(n: number) {
	let b = scratch.get(n);
	if (!b) scratch.set(n, (b = Array.from({ length: 6 }, () => new Float64Array(n))));
	return b;
}

/** one time step; `drag` slows everything down (per second) */
export function step(o: Rope, drag = 1.1) {
	const { x, y, px, py, r } = o;
	const n = x.length - 1;
	const keep = Math.exp(-(drag + 1.2) * DT);
	for (let i = 1; i < n; i++) {
		const vx = (x[i] - px[i]) * keep;
		const vy = (y[i] - py[i]) * keep;
		px[i] = x[i];
		py[i] = y[i];
		x[i] += vx;
		y[i] += vy + GRAVITY * DT * DT;
	}
	const ox = o.cx;
	const oy = o.cy;
	o.vx *= Math.exp(-drag * DT);
	o.vy *= Math.exp(-0.5 * drag * DT);
	o.cx += o.vx * DT;
	o.cy += (o.vy + GRAVITY * DT) * DT;
	const rest = FLOOR - PICTURE.h;

	const [ux, uy, C, up, rhs, lam] = buffers(n);
	const W = 1 / 80; // inverse mass of the picture at each of its two ends (a bead has 1)
	for (let it = 0; it < 4; it++) {
		if (o.cy > rest) o.cy = rest;
		x[0] = o.cx - PICTURE.eye;
		x[n] = o.cx + PICTURE.eye;
		y[0] = y[n] = o.cy;
		// all links at once: a tridiagonal system for the tensions
		for (let i = 0; i < n; i++) {
			const dx = x[i + 1] - x[i];
			const dy = y[i + 1] - y[i];
			const l = Math.hypot(dx, dy) || 1e-9;
			ux[i] = dx / l;
			uy[i] = dy / l;
			C[i] = l - o.link;
		}
		for (let i = 0; i < n; i++) {
			const wl = i === 0 ? W : 1;
			const wr = i === n - 1 ? W : 1;
			let lower = 0;
			let upper = 0;
			let diag = wl + wr;
			let b = C[i];
			if (C[i] <= 0) {
				diag = 1;
				b = 0;
			} else {
				if (i > 0 && C[i - 1] > 0) lower = -wl * (ux[i] * ux[i - 1] + uy[i] * uy[i - 1]);
				if (i < n - 1 && C[i + 1] > 0) upper = -wr * (ux[i] * ux[i + 1] + uy[i] * uy[i + 1]);
			}
			const m = diag - (i > 0 ? lower * up[i - 1] : 0);
			up[i] = upper / m;
			rhs[i] = (b - (i > 0 ? lower * rhs[i - 1] : 0)) / m;
		}
		for (let i = n - 1; i >= 0; i--) lam[i] = Math.max(0, rhs[i] - (i < n - 1 ? up[i] * lam[i + 1] : 0));
		for (let i = 1; i < n; i++) {
			x[i] += lam[i] * ux[i] - lam[i - 1] * ux[i - 1];
			y[i] += lam[i] * uy[i] - lam[i - 1] * uy[i - 1];
		}
		o.cx += (W / 2) * (lam[0] * ux[0] - lam[n - 1] * ux[n - 1]);
		o.cy += (W / 2) * (lam[0] * uy[0] - lam[n - 1] * uy[n - 1]);
		// the nails and the floor
		for (const k of ['a', 'b'] as const) {
			if (!o.nails[k]) continue;
			const [nx, ny] = nailAt[k];
			for (let i = 1; i < n; i++) {
				const dx = x[i] - nx;
				const dy = y[i] - ny;
				const R = r[i];
				if (dx * dx + dy * dy < R * R) {
					const l = Math.hypot(dx, dy) || 1e-9;
					x[i] = nx + (dx / l) * R;
					y[i] = ny + (dy / l) * R;
				}
			}
		}
		for (let i = 1; i < n; i++) if (y[i] > FLOOR - 2) y[i] = FLOOR - 2;
	}
	if (o.cy >= rest - 0.01) {
		o.cy = rest;
		o.onFloor = true;
	}
	o.vx = (o.cx - ox) / DT;
	o.vy = (o.cy - oy) / DT;
	x[0] = px[0] = o.cx - PICTURE.eye;
	x[n] = px[n] = o.cx + PICTURE.eye;
	y[0] = y[n] = py[0] = py[n] = o.cy;
}

/** the largest stretch of a link, as a fraction of its length */
export function stretch(o: Rope): number {
	let s = 0;
	for (let i = 1; i < o.x.length; i++) s = Math.max(s, Math.hypot(o.x[i] - o.x[i - 1], o.y[i] - o.y[i - 1]) / o.link - 1);
	return s;
}

/** the windings on offer, and a string of the right length for each */
export const windings = {
	ab: { word: ['a', 'b'] as Letter[], length: 396 },
	abA: { word: ['a', 'b', 'A'] as Letter[], length: 566 },
	abAB: { word: ['a', 'b', 'A', 'B'] as Letter[], length: 776 }
};
export type Winding = keyof typeof windings;

export function clone(o: Rope): Rope {
	return { ...o, x: o.x.slice(), y: o.y.slice(), px: o.px.slice(), py: o.py.slice(), nails: { ...o.nails } };
}
