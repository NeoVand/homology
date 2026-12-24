// Fences and loops on the torus, in the coordinates (x, y) of the glued square:
// x runs along the side a (round the tube), y along the side b (round the hole).
// A fence is a closed curve; its "measurement" of a closed loop is the number of
// crossings counted with sign. The fence of α (α(a) = 1) stands parallel to b and
// is crossed positively from left to right; the fence of β (β(b) = 1) is parallel
// to a and is crossed positively upwards.

export type UV = [number, number];
export type Path = (s: number) => UV;
export type FenceKind = 'alpha' | 'beta' | 'small';
export type LoopKind = 'a' | 'b' | 'ab' | '2a-b' | 'small';

export interface FenceSpec {
	kind: FenceKind;
	/** wiggle amplitude (alpha, beta) in parameter units, at most MAX_WIGGLE in the figure */
	A: number;
}

export const MAX_WIGGLE = 0.14;
const TAU = 2 * Math.PI;

/** The loop as a path s ∈ [0,1] ↦ (x, y) (unwrapped), moved by an offset. */
export function loopPathOf(kind: LoopKind, [dx, dy]: UV = [0, 0]): Path {
	const at = (f: Path): Path => (s) => {
		const [x, y] = f(s);
		return [x + dx, y + dy];
	};
	switch (kind) {
		case 'a':
			return at((s) => [0.1 + s, 0.2]);
		case 'b':
			return at((s) => [0.1, 0.2 + s]);
		case 'ab':
			return at((s) => [0.1 + s, 0.2 + s]);
		case '2a-b':
			return at((s) => [0.1 + 2 * s, 0.325 - s]);
		case 'small':
			return at((s) => [0.12 + 0.055 * Math.cos(TAU * s), 0.2 + 0.045 * Math.sin(TAU * s)]);
	}
}

/** (p, q) with [γ] = p a + q b: the trips round the tube and round the hole, with sign. */
export function windings(kind: LoopKind): UV {
	return kind === 'a' ? [1, 0] : kind === 'b' ? [0, 1] : kind === 'ab' ? [1, 1] : kind === '2a-b' ? [2, -1] : [0, 0];
}

const ALPHA_X = 0.2;
const BETA_Y = 0.3;
const SMALL = { x: 0.18, y: 0.25, rx: 0.13, ry: 0.09 };

/** where the fence α stands at height y, and the fence β at the place x */
const alphaX = (y: number, A: number) => ALPHA_X - A * Math.cos(2 * TAU * (y - 0.25));
const betaY = (x: number, A: number) => BETA_Y - A * Math.cos(TAU * (x - 0.15));

/**
 * The fence as a path s ∈ [0,1] ↦ (x, y) (unwrapped), walked so that the side
 * towards which a crossing counts +1 lies on the left.
 */
export function fencePathOf(f: FenceSpec): Path {
	if (f.kind === 'alpha') return (s) => [alphaX(1 - s, f.A), 1 - s];
	if (f.kind === 'beta') return (s) => [s, betaY(s, f.A)];
	return (s) => [SMALL.x + SMALL.rx * Math.cos(TAU * s), SMALL.y + SMALL.ry * Math.sin(TAU * s)];
}

/**
 * A function on the plane whose passing through integers marks the fence. For alpha/beta it is the
 * unwrapped offset (crossings = integers passed); for the small fence it is distance − radius.
 */
function level(f: FenceSpec, x: number, y: number): number {
	if (f.kind === 'alpha') return x - alphaX(y, f.A);
	if (f.kind === 'beta') return y - betaY(x, f.A);
	// the small fence is an ellipse, using the nearest copy of its centre on the torus
	const dx = ((((x - SMALL.x + 0.5) % 1) + 1) % 1) - 0.5;
	const dy = ((((y - SMALL.y + 0.5) % 1) + 1) % 1) - 0.5;
	return Math.hypot(dx / SMALL.rx, dy / SMALL.ry) - 1;
}

export interface Crossing {
	/** the parameter of the loop at the crossing */
	s: number;
	sign: 1 | -1;
	/** the place of the crossing (unwrapped) */
	p: UV;
}

/** Signed crossings of a closed loop with a fence. */
export function crossings(f: FenceSpec, path: Path, samples = 4000): Crossing[] {
	const out: Crossing[] = [];
	const value = (s: number) => {
		const h = level(f, ...path(s));
		// inside the small fence counts as 1, outside as 0: going in is a step up
		return f.kind === 'small' ? (h < 0 ? 1 : 0) : Math.floor(h);
	};
	let prev = value(0);
	for (let i = 1; i <= samples; i++) {
		const cur = value(i / samples);
		if (cur !== prev) {
			const sign = cur > prev ? 1 : -1;
			const s = (i - 0.5) / samples;
			for (let k = prev; k !== cur; k += sign) out.push({ s, sign, p: path(s) });
			prev = cur;
		}
	}
	return out;
}

/** The pieces of a closed curve inside the square [0,1]², cut where it runs over the rim. */
export function wrapArcs(path: Path, samples = 480): UV[][] {
	const arcs: UV[][] = [];
	let cell: UV = [NaN, NaN];
	let arc: UV[] = [];
	let last: UV = path(0);
	for (let i = 0; i <= samples; i++) {
		const p = path(i / samples);
		const mid: UV = i ? [(p[0] + last[0]) / 2, (p[1] + last[1]) / 2] : [(p[0] + path(1 / samples)[0]) / 2, (p[1] + path(1 / samples)[1]) / 2];
		const c: UV = [Math.floor(mid[0]), Math.floor(mid[1])];
		if (c[0] !== cell[0] || c[1] !== cell[1]) {
			cell = c;
			arc = i ? [[last[0] - c[0], last[1] - c[1]]] : [];
			arcs.push(arc);
		}
		arc.push([p[0] - c[0], p[1] - c[1]]);
		last = p;
	}
	return arcs.filter((a) => a.length > 1);
}

/**
 * Little teeth along a fence, pointing the way in which a crossing counts +1:
 * [foot, tip] in the square, `n` of them, `len` long measured with the given scale.
 */
export function teeth(path: Path, n: number, len: number, sx = 1, sy = 1): { foot: UV; tip: UV }[] {
	return Array.from({ length: n }, (_, i) => {
		const s = (i + 0.5) / n;
		const [x, y] = path(s);
		const [x1, y1] = path(s + 1e-3);
		const [x0, y0] = path(s - 1e-3);
		const d: UV = [(x1 - x0) * sx, (y1 - y0) * sy];
		const l = Math.hypot(d[0], d[1]) || 1;
		return { foot: [x, y], tip: [x - ((d[1] / l) * len) / sx, y + ((d[0] / l) * len) / sy] };
	});
}

/** Between the straight fence and the wiggled one lies the patch on which g = ±1 (alpha and beta only). */
export function sweptPatch(f: FenceSpec, samples = 160): UV[] {
	if (f.kind === 'small') return [];
	const w = fencePathOf(f);
	const o = fencePathOf({ ...f, A: 0 });
	const at = (p: Path, i: number) => p(i / samples);
	const there = Array.from({ length: samples + 1 }, (_, i) => at(w, i));
	const back = Array.from({ length: samples + 1 }, (_, i) => at(o, samples - i));
	return [...there, ...back];
}
