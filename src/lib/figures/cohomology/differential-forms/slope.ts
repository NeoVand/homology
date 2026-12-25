// The curves of the magnifying-glass figure, with their slopes.
export type CurveId = 'square' | 'cube' | 'corner';

export interface Curve {
	f: (x: number) => number;
	/** the slope at x (at the corner: from the right) */
	d: (x: number) => number;
	/** pixels per unit of height */
	ky: number;
	ticks: number[];
	/** how far to the right the point may go */
	max: number;
}

export const CURVES: Record<CurveId, Curve> = {
	square: { f: (x) => x * x, d: (x) => 2 * x, ky: 11.6, ticks: [4, 9, 16], max: 3.2 },
	cube: { f: (x) => x * x * x, d: (x) => 3 * x * x, ky: 11.6, ticks: [1, 8], max: 1.6 },
	corner: { f: (x) => 1 + Math.abs(x - 2), d: (x) => (x < 2 ? -1 : 1), ky: 62, ticks: [1, 2, 3], max: 3.3 }
};

export const STEPS = [1, 0.5, 0.1, 0.01];

/** rise over run on the way from a to a + h */
export const slopeOver = (id: CurveId, a: number, h: number) => (CURVES[id].f(a + h) - CURVES[id].f(a)) / h;

/** a number without the dust of floating point: at most six decimals, no trailing zeros */
export const neat = (v: number) => String(Number(v.toFixed(6)) + 0);
