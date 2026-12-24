// Tidy round piles: k equal chips packed in a hexagonal pattern around (0, 0).

type Pt = [number, number];

/** Positions of k chips at mutual distance ≥ d, as round a pile as possible, in reading order (row by row). */
export function hexPile(k: number, d: number): Pt[] {
	const h = (d * Math.sqrt(3)) / 2;
	// the pile may be centred on a chip, on a gap between two chips or on a gap between three
	const centres: Pt[] = [
		[0, 0],
		[d / 2, 0],
		[d / 2, h / 3]
	];
	let best: Pt[] = [];
	let bestR = Infinity;
	for (const [cx, cy] of centres) {
		const pts: Pt[] = [];
		for (let r = -6; r <= 6; r++) for (let c = -7; c <= 7; c++) pts.push([(c + (Math.abs(r) % 2) / 2) * d - cx, r * h - cy]);
		pts.sort((p, q) => Math.hypot(...p) - Math.hypot(...q) || p[1] - q[1] || p[0] - q[0]);
		const take = pts.slice(0, k);
		const mx = take.reduce((s, p) => s + p[0], 0) / k;
		const my = take.reduce((s, p) => s + p[1], 0) / k;
		const shifted = take.map(([x, y]) => [x - mx, y - my] as Pt);
		const R = pileRadius(shifted);
		if (R < bestR - 1e-6) {
			bestR = R;
			best = shifted;
		}
	}
	return best.sort((p, q) => (Math.abs(p[1] - q[1]) > 1 ? p[1] - q[1] : p[0] - q[0]));
}

/** Distance from the centre to the farthest chip centre. */
export function pileRadius(pts: Pt[]): number {
	return Math.max(0, ...pts.map((p) => Math.hypot(...p)));
}
