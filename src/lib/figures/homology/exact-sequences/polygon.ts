// Where the sides of a polygon whose rim spells an edge word lie in a drawing.
// Side i runs counterclockwise from corner i to corner i + 1; a word of one or
// two letters gets a round polygon.

export type Pt = [number, number];

export interface PolygonSide {
	/** SVG path from corner i to corner i + 1 */
	d: string;
	mid: Pt;
	/** unit direction of travel at the midpoint */
	tan: Pt;
	/** unit direction away from the centre at the midpoint */
	out: Pt;
	/** the point a fraction f of the way along the side */
	at(f: number): Pt;
}
export interface PolygonGeometry {
	corners: Pt[];
	sides: PolygonSide[];
	/** the whole rim as one closed path */
	outline: string;
}

const unit = (x: number, y: number): Pt => {
	const L = Math.hypot(x, y) || 1;
	return [x / L, y / L];
};

export function polygonGeometry(m: number, cx: number, cy: number, r: number): PolygonGeometry {
	/** the point at angle a (counterclockwise on screen, 0 = to the right) */
	const on = (a: number): Pt => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
	if (m <= 2) {
		// corner 0 at the bottom of a circle (one side), or at its left end (two sides)
		const a0 = m === 1 ? -Math.PI / 2 : Math.PI;
		const step = (2 * Math.PI) / m;
		const corners = Array.from({ length: m }, (_, i) => on(a0 + i * step));
		const sides = corners.map((c, i): PolygonSide => {
			const at = (f: number) => on(a0 + (i + f) * step);
			const mid = at(0.5);
			const a = a0 + (i + 0.5) * step;
			return {
				// two arcs, so that a full circle can be drawn too
				d: `M ${c} A ${r} ${r} 0 0 0 ${mid} A ${r} ${r} 0 0 0 ${at(1)}`,
				mid,
				tan: [-Math.sin(a), -Math.cos(a)],
				out: [Math.cos(a), -Math.sin(a)],
				at
			};
		});
		return { corners, sides, outline: `M ${on(0)} A ${r} ${r} 0 0 0 ${on(Math.PI)} A ${r} ${r} 0 0 0 ${on(0)} Z` };
	}
	const corners = Array.from({ length: m }, (_, i) => on(-Math.PI / 2 - Math.PI / m + (2 * Math.PI * i) / m));
	const sides = corners.map((a, i): PolygonSide => {
		const b = corners[(i + 1) % m];
		const at = (f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
		const mid = at(0.5);
		return { d: `M ${a} L ${b}`, mid, tan: unit(b[0] - a[0], b[1] - a[1]), out: unit(mid[0] - cx, mid[1] - cy), at };
	});
	return { corners, sides, outline: `M ${corners.join(' L ')} Z` };
}

/** An arrowhead at p pointing along the unit direction u (or against it, for dir = −1). */
export function chevron(p: Pt, u: Pt, dir: number, size = 8): string {
	const x = u[0] * dir * size;
	const y = u[1] * dir * size;
	return `M ${p[0] - x - y * 0.75} ${p[1] - y + x * 0.75} L ${p[0] + x * 0.5} ${p[1] + y * 0.5} L ${p[0] - x + y * 0.75} ${p[1] - y - x * 0.75}`;
}
