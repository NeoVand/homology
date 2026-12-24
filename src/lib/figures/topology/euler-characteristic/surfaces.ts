// The list of closed connected surfaces (§2.6), and what a handle or a cross-cap does to them.
export interface ClosedSurface {
	orientable: boolean;
	/** handles if orientable, cross-caps (at least 1) if not */
	n: number;
}

export const chiOf = (s: ClosedSurface) => (s.orientable ? 2 - 2 * s.n : 2 - s.n);

/** Beside a cross-cap a handle is worth two cross-caps (Dyck). */
export const addHandle = (s: ClosedSurface): ClosedSurface => ({ orientable: s.orientable, n: s.n + (s.orientable ? 1 : 2) });
export const addCrossCap = (s: ClosedSurface): ClosedSurface => ({ orientable: false, n: s.orientable ? 2 * s.n + 1 : s.n + 1 });

/** The outline of a surface with g handles in a row: rings of half-width a and half-height b, d apart, joined by waists. */
export function chainOutline(g: number, a: number, b: number, d: number, waist = 0.72): string {
	const centres = Array.from({ length: g }, (_, k) => (k - (g - 1) / 2) * d);
	const L = centres[g - 1] + a;
	const half = (x: number) => {
		const u = Math.min(...centres.map((c) => Math.abs(x - c))) / a;
		const ring = b * Math.sqrt(Math.max(0, 1 - u * u));
		// between two rings the outline does not fall below the waist; a high power mean rounds the corner off
		return Math.abs(x) >= centres[g - 1] ? ring : Math.pow(ring ** 8 + (b * waist) ** 8, 1 / 8) * (1 - 0.04 * u);
	};
	const xs = Array.from({ length: 81 }, (_, i) => -L * Math.cos((Math.PI * i) / 80));
	const pts = [...xs.map((x) => [x, -half(x)]), ...xs.reverse().map((x) => [x, half(x)])];
	return `M ${pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L ')} Z`;
}
