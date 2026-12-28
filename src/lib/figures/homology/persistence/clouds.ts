// The two clouds of the first film (scene "data"): 420 points near a torus in space of four dimensions, and 170
// points near a circle in space of ten. The bars were computed from these very points with Ripser, for the
// Vietoris–Rips filtration; the test computes all that happens up to r = 0.3 once more.
import raw from './clouds.json';

export interface Bar {
	dim: number;
	birth: number;
	/** Infinity for the one that never ends */
	death: number;
}
export interface Cloud {
	dim: number;
	/** the points, each with `dim` coordinates */
	points: number[][];
	/** all bars, by the radius r: two points are joined once they are no further apart than 2r. Longest first. */
	bars: Bar[];
	/** pairs of points that are near each other, with half their distance, nearest first */
	near: [number, number, number][];
}

/** Only links up to this radius are drawn; beyond it they would cover everything. */
export const DRAWN = 0.21;

function read(name: keyof typeof raw): Cloud {
	const { dim, points: P, bars: B } = raw[name];
	const points = Array.from({ length: P.length / dim }, (_, i) => P.slice(i * dim, (i + 1) * dim).map((v) => v / 1000));
	const bars: Bar[] = [{ dim: 0, birth: 0, death: Infinity }];
	B.forEach((b, d) => {
		for (let i = 0; i < b.length; i += 2) bars.push({ dim: d, birth: b[i] / 2000, death: b[i + 1] / 2000 });
	});
	const near: Cloud['near'] = [];
	for (let i = 0; i < points.length; i++)
		for (let j = 0; j < i; j++) {
			const r = Math.hypot(...points[i].map((v, k) => v - points[j][k])) / 2;
			if (r < DRAWN) near.push([i, j, r]);
		}
	return { dim, points, bars, near: near.sort((a, b) => a[2] - b[2]) };
}
export const clouds = { torus: read('torus'), circle: read('circle') };
export type CloudName = keyof typeof clouds;

// ── turning in more dimensions than three, and the shadow that is left of it in three ──

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** directions at right angles to each other, of length one, made from any that are independent (Gram and Schmidt) */
export function upright(A: number[][]): number[][] {
	const out: number[][] = [];
	for (const a of A) {
		let v = [...a];
		for (const b of out) {
			const d = v.reduce((s, x, i) => s + x * b[i], 0);
			v = v.map((x, i) => x - d * b[i]);
		}
		const l = Math.hypot(...v);
		out.push(v.map((x) => x / l));
	}
	return out;
}
const rnd = (seed: number) => {
	let s = seed;
	return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
const r = rnd(11);
const ANY = [0, 1, 2].map(() => Array.from({ length: 10 }, () => r() - 0.5));

type Put = (i: number, x: number, y: number, z: number) => void;
/** Ten dimensions: the eye looks along seven directions at once, and three are left. rest = 1 is the view that shows the circle. */
export function shadowOfTen(points: number[][], time: number, rest: number, put: Put) {
	const F = upright(ANY.map((a, k) => a.map((x, i) => lerp(1.2 * x + 0.5 * Math.cos(0.5 * time + 1.7 * i + 2.1 * k), i === k ? 1 : 0, rest))));
	points.forEach((p, i) => {
		const [x, y, z] = F.map((f) => f.reduce((s, v, k) => s + v * p[k], 0));
		put(i, x, y, z);
	});
}
/** Four dimensions: two turns at once, each in a plane of its own, and then the view from a point in the fourth direction. */
export function shadowOfFour(points: number[][], time: number, rest: number, put: Put) {
	const [a, b] = [(1 - rest) * 1.35, (1 - rest) * (0.8 + 0.5 * time)];
	const [c, s, c2, s2] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
	points.forEach((p, i) => {
		const [x, v] = [p[0] * c - p[3] * s, p[0] * s + p[3] * c];
		const [y, u] = [p[1] * c2 - p[2] * s2, p[1] * s2 + p[2] * c2];
		const q = 1.62 / (1.95 - v);
		put(i, x * q, u * q, y * q);
	});
}
