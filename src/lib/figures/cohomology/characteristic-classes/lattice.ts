// The flow behind V − E + F, on the triangular lattice with edge length 1:
// downhill for f = cos k₁·x + cos k₂·x + cos k₃·x, which has its maxima at the
// lattice points, saddles at the midpoints of the edges and minima at the
// centres of the triangles. (y points up here.)

export type P = [number, number];

// k₁, k₂, k₃ with k·a ∈ 2πZ for every lattice vector a, and k₁ + k₂ + k₃ = 0
const q = (4 * Math.PI) / Math.sqrt(3);
const ks: P[] = [90, 210, 330].map((d) => [q * Math.cos((d * Math.PI) / 180), q * Math.sin((d * Math.PI) / 180)]);

export const height = (x: number, y: number) => ks.reduce((s, [a, b]) => s + Math.cos(a * x + b * y), 0);

/** Downhill direction (not normalised). */
export function flow(x: number, y: number): P {
	let u = 0;
	let v = 0;
	for (const [a, b] of ks) {
		const s = Math.sin(a * x + b * y);
		u += a * s;
		v += b * s;
	}
	return [u, v];
}

/** A lattice point's six neighbours, the midpoints of its edges, the centres of its triangles. */
export const neighbours: P[] = Array.from({ length: 6 }, (_, k) => [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3)]);
export const midpoints: P[] = neighbours.map(([x, y]) => [x / 2, y / 2]);
export const centres: P[] = Array.from({ length: 6 }, (_, k) => {
	const a = ((k + 0.5) * Math.PI) / 3;
	return [Math.cos(a) / Math.sqrt(3), Math.sin(a) / Math.sqrt(3)];
});

/** Follow the flow from the lattice point 0, leaving in direction `angle`, until it is near a sink. */
export function streamline(angle: number, r0 = 0.1, r1 = 0.09, step = 0.01): P[] {
	let x = r0 * Math.cos(angle);
	let y = r0 * Math.sin(angle);
	const out: P[] = [[x, y]];
	for (let i = 0; i < 400; i++) {
		const [u, v] = flow(x, y);
		const l = Math.hypot(u, v) || 1;
		const [mu, mv] = flow(x + (0.5 * step * u) / l, y + (0.5 * step * v) / l);
		const m = Math.hypot(mu, mv) || 1;
		x += (step * mu) / m;
		y += (step * mv) / m;
		out.push([x, y]);
		if (centres.some((c) => Math.hypot(c[0] - x, c[1] - y) < r1)) break;
	}
	return out;
}
