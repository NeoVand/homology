// Cut along a loop, and count the pieces: the sphere and the torus of the figure CutLoops.
//
// The torus is a square with the coordinates a and b (0 to 1): a goes the long way round, from one edge of the cut
// around the tube to the other, and b goes round the tube, from one edge of the long cut to the other. Opened, it keeps
// its lengths: the long way becomes an arc of a larger circle, and so does the way round the tube, until both are straight
// and the torus is a flat sheet. From the eighth film (scene `loops`), where the sheet was still missing.
import * as THREE from 'three';
import { clamp, key, lerp, seg, TAU } from '$lib/three/motion';

export const R = 1.5;
export const r = 0.7;
/** the radius of the sphere */
export const RS = 1.5;

export type Surface = 'sphere' | 'torus';
/** small: a loop like those on the sphere; tube: once round the tube; long: once the long way; both: those two */
export type Kind = 'small' | 'tube' | 'long' | 'both';

/** where the two cuts are, in turns: on the side of the reader, and on top of the tube */
const CUT_A = 1.15 / TAU;
const CUT_B = 1.3 / TAU;

/** sin(x)/x: where the middle of an arc is */
const sinc = (x: number) => (x < 1e-6 ? 1 : Math.sin(x) / x);

// ── what the loops look like ──────────────────────────────────────────────

/** How a wiggled loop strays from its place, in turns. It closes up after one turn of s. */
const strayA = (s: number) => 0.017 * Math.sin(TAU * 2 * s + 0.5) + 0.007 * Math.sin(TAU * 3 * s + 2);
const strayB = (s: number) => 0.045 * Math.sin(TAU * 3 * s) + 0.015 * Math.sin(TAU * 5 * s + 1);
/** how much further out a wiggled closed curve is in the direction f (an angle) than a round one */
const swell = (f: number) => 0.2 * Math.sin(3 * f + 0.4) + 0.1 * Math.sin(5 * f + 2.2) + 0.05 * Math.sin(2 * f);

/** The loop on the sphere: how far from the pole it is (an angle) in the direction f, for a loop of size `at`. */
export const sphereLoop = (f: number, at: number, wiggle: number) => at + wiggle * 1.15 * swell(f) * Math.min(at, Math.PI - at, 0.9);

/** A small loop on the torus, or on the sheet: the place of its middle, and its half widths. */
export interface Patch {
	a: number;
	b: number;
	da: number;
	db: number;
}
/** on the closed torus it is on the side of the reader; on the sheet it is in the middle */
export const SMALL: Patch = { a: 0.13, b: 0.86, da: 0.036, db: 0.094 };
export const THIRD: Patch = { a: 0.5, b: 0.52, da: 0.08, db: 0.17 };

/** The edge of a patch in the direction f. */
export function patchEdge(p: Patch, f: number, wiggle: number, out: [number, number]): [number, number] {
	const k = 1 + wiggle * swell(f);
	out[0] = p.a + k * p.da * Math.cos(f);
	out[1] = p.b + k * p.db * Math.sin(f);
	return out;
}

// ── the torus, closed or open ─────────────────────────────────────────────

/** the angle that is left of a full circle when it is open: the long way, and round the tube */
const OPEN = { tube: 2.5, long: 3.8, flat: 0.02 };

export interface Opening {
	/** the angle that the long way takes, and the one that the way round the tube takes: 2π when it is closed */
	A: number;
	B: number;
}
/** How open the torus is when the cut along `kind` has come as far as x (0 to 1). */
export function opening(kind: Kind, x: number): Opening {
	if (kind === 'tube') return { A: lerp(TAU, OPEN.tube, x), B: TAU };
	if (kind === 'long') return { A: TAU, B: lerp(TAU, OPEN.long, x) };
	// first it unbends into a straight tube, then the tube unrolls
	if (kind === 'both') return { A: lerp(TAU, OPEN.flat, seg(x, 0, 0.62)), B: lerp(TAU, OPEN.flat, seg(x, 0.4, 1)) };
	return { A: TAU, B: TAU };
}

export class TorusAt {
	/** how far the two loops stray */
	strayA = 0;
	strayB = 0;
	private A = TAU;
	private B = TAU;
	private q = new THREE.Quaternion();
	private scale = 1;
	private shift = new THREE.Vector3();

	open(o: Opening) {
		this.A = o.A;
		this.B = o.B;
	}
	/** How it lies for the reader: turned, made smaller, moved. */
	pose(q: THREE.Quaternion, scale: number, shift: THREE.Vector3) {
		this.q.copy(q);
		this.scale = scale;
		this.shift.copy(shift);
	}
	/** The place of (a, b), and the direction that stands on the surface there, outwards. */
	place(a: number, b: number, out: THREE.Vector3, n?: THREE.Vector3): THREE.Vector3 {
		this.turns(a, b, this.uv);
		return this.at(this.uv[0], this.uv[1], out, n);
	}
	private uv: [number, number] = [0, 0];
	/** The same for the coordinates on the torus. */
	at(u: number, v: number, out: THREE.Vector3, n?: THREE.Vector3): THREE.Vector3 {
		const { A, B } = this;
		const midA = TAU * (CUT_A + 0.5);
		const midB = TAU * (CUT_B + 0.5);
		const th = midA + A * (u - CUT_A - 0.5);
		const ph = midB + B * (v - CUT_B - 0.5);
		const big = (TAU * R) / A;
		const tube = (TAU * r) / B;
		const back = big * sinc(A / 2);
		const mid = tube * sinc(B / 2);
		const w = big + tube * Math.cos(ph) - mid * Math.cos(midB);
		out.set(w * Math.cos(th) - back * Math.cos(midA), tube * Math.sin(ph) - mid * Math.sin(midB), w * Math.sin(th) - back * Math.sin(midA));
		out.applyQuaternion(this.q).multiplyScalar(this.scale).add(this.shift);
		n?.set(Math.cos(ph) * Math.cos(th), Math.sin(ph), Math.cos(ph) * Math.sin(th)).applyQuaternion(this.q);
		return out;
	}
	/** The coordinates on the torus, in turns. The edges of the square lie along the two loops, whatever shape they have. */
	turns(a: number, b: number, out: [number, number]): [number, number] {
		let u = CUT_A + a;
		let v = CUT_B + b;
		if (this.strayA && this.strayB)
			// (each loop strays by where one is on the other; this settles at once, since both stray little)
			for (let i = 0; i < 5; i++) {
				u = CUT_A + a + this.strayA * strayA(v);
				v = CUT_B + b + this.strayB * strayB(u);
			}
		else if (this.strayA) u += this.strayA * strayA(v);
		else if (this.strayB) v += this.strayB * strayB(u);
		out[0] = u;
		out[1] = v;
		return out;
	}
}

// ── how the open torus is shown ───────────────────────────────────────────

/** The turn that brings the flat sheet before the reader, leaning back a little, its inner side up (one looks into the open tube). */
export function sheetTurn(): THREE.Quaternion {
	const midA = TAU * (CUT_A + 0.5);
	const midB = TAU * (CUT_B + 0.5);
	const away = new THREE.Vector3(Math.cos(midA), 0, Math.sin(midA));
	const e1 = new THREE.Vector3(-Math.sin(midA), 0, Math.cos(midA));
	const e2 = away.clone().multiplyScalar(-Math.sin(midB)).setY(Math.cos(midB));
	const e3 = new THREE.Vector3().crossVectors(e1, e2);
	const t3 = new THREE.Vector3(0, 0.78, 0.62).normalize();
	// (e3 points out of the torus or into it; the inner side is the one to be seen)
	const out = away.clone().multiplyScalar(Math.cos(midB)).setY(Math.sin(midB));
	if (e3.dot(out) > 0) t3.negate();
	const turn = (side: number) => {
		const t1 = new THREE.Vector3(side, 0, 0);
		const t2 = new THREE.Vector3().crossVectors(t3, t1);
		const from = new THREE.Matrix4().makeBasis(e1, e2, e3);
		const to = new THREE.Matrix4().makeBasis(t1, t2, t3);
		return new THREE.Quaternion().setFromRotationMatrix(to.multiply(from.transpose()));
	};
	const [p, m] = [turn(1), turn(-1)];
	return Math.abs(p.w) > Math.abs(m.w) ? p : m;
}

const STEPS = 16;
/**
 * The open torus gets longer and wider than the closed one. How much smaller it is shown, and how far it is moved, so that it
 * stays whole and in the middle of the picture: measured once for the reader's first view, at a few moments.
 */
export class Pose {
	private turn = sheetTurn();
	private size: Record<string, [number, number][]> = {};
	private x: Record<string, [number, number][]> = {};
	private y: Record<string, [number, number][]> = {};
	private right = new THREE.Vector3();
	private up = new THREE.Vector3();
	private q = new THREE.Quaternion();
	private v = new THREE.Vector3();

	constructor(eye: THREE.Vector3, half: [number, number]) {
		const toEye = eye.clone().normalize();
		const d = eye.length();
		this.right.set(0, 1, 0).cross(toEye).normalize();
		this.up.copy(toEye).cross(this.right);
		const torus = new TorusAt();
		const p = new THREE.Vector3();
		for (const kind of ['small', 'tube', 'long', 'both'] as Kind[]) {
			const [s, x, y]: [number, number][][] = [[], [], []];
			for (let i = 0; i <= STEPS; i++) {
				const t = i / STEPS;
				torus.open(opening(kind, t));
				torus.pose(this.rotation(kind, t), 1, this.v.set(0, 0, 0));
				let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
				for (let j = 0; j <= 48; j++)
					for (let k = 0; k <= 24; k++) {
						torus.place(j / 48, k / 24, p);
						const near = d / (d - p.dot(toEye));
						const [px, py] = [near * p.dot(this.right), near * p.dot(this.up)];
						[x0, x1, y0, y1] = [Math.min(x0, px), Math.max(x1, px), Math.min(y0, py), Math.max(y1, py)];
					}
				const k = Math.min(1, (2 * half[0]) / (x1 - x0), (2 * half[1]) / (y1 - y0));
				s.push([t, k]);
				x.push([t, (-k * (x0 + x1)) / 2]);
				y.push([t, (-k * (y0 + y1)) / 2]);
			}
			[this.size[kind], this.x[kind], this.y[kind]] = [s, x, y];
		}
	}
	private rotation(kind: Kind, x: number) {
		return this.q.identity().slerp(this.turn, kind === 'both' ? seg(x, 0.15, 0.95) : 0);
	}
	/** Lay the torus for the reader when the cut has come as far as x. */
	show(torus: TorusAt, kind: Kind, x: number) {
		torus.pose(this.rotation(kind, x), key(x, this.size[kind]), this.v.copy(this.right).multiplyScalar(key(x, this.x[kind])).addScaledVector(this.up, key(x, this.y[kind])));
	}
}

// ── how many pieces? ──────────────────────────────────────────────────────

/**
 * Cut, and count: the surface is a chessboard of small cells, two neighbours hang together unless a loop runs between them, and
 * the pieces are what hangs together.
 */
export function pieces(o: { surface: Surface; kind?: Kind; third?: boolean; at?: number; wiggle?: number }): number {
	const wiggle = o.wiggle ?? 0;
	const [n, m] = [96, 96];
	const parent = Int32Array.from({ length: n * m }, (_, i) => i);
	const root = (i: number): number => {
		while (parent[i] !== i) i = parent[i] = parent[parent[i]];
		return i;
	};
	const join = (i: number, j: number) => void (parent[root(i)] = root(j));
	const edge: [number, number] = [0, 0];

	if (o.surface === 'sphere') {
		const beyond = (i: number, j: number) => ((j + 0.5) * Math.PI) / m > sphereLoop((TAU * i) / n, o.at ?? 1, wiggle);
		for (let i = 0; i < n; i++)
			for (let j = 0; j < m; j++) {
				const k = (i + 1) % n;
				if (beyond(i, j) === beyond(k, j)) join(i * m + j, k * m + j);
				if (j + 1 < m && beyond(i, j) === beyond(i, j + 1)) join(i * m + j, i * m + j + 1);
				// (round each pole all the cells meet)
				if (j === 0 || j === m - 1) join(i * m + j, j);
			}
	} else {
		const kind = o.kind ?? 'small';
		const tube = kind === 'tube' || kind === 'both';
		const long = kind === 'long' || kind === 'both';
		const patch = kind === 'small' ? SMALL : o.third ? THIRD : null;
		// in the coordinates of the square the two cuts are its sides, wiggled or not
		const inside = (i: number, j: number) => {
			if (!patch) return false;
			const [x, y] = [(i + 0.5) / n - patch.a, (j + 0.5) / m - patch.b];
			const f = Math.atan2(y / patch.db, x / patch.da);
			patchEdge(patch, f, wiggle, edge);
			return Math.hypot(x, y) < Math.hypot(edge[0] - patch.a, edge[1] - patch.b);
		};
		for (let i = 0; i < n; i++)
			for (let j = 0; j < m; j++) {
				const [k, l] = [(i + 1) % n, (j + 1) % m];
				if (!(tube && k === 0) && inside(i, j) === inside(k, j)) join(i * m + j, k * m + j);
				if (!(long && l === 0) && inside(i, j) === inside(i, l)) join(i * m + j, i * m + l);
			}
	}
	let count = 0;
	for (let i = 0; i < n * m; i++) if (root(i) === i) count++;
	return count;
}

/** The smallest and the largest loop of the slider, as an angle from the pole. */
export const sizeAt = (x: number) => lerp(0.42, 2.4, clamp(x));
