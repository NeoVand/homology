// Gauss's law by counting: from a point charge, rays in evenly spread directions
// pierce a closed surface. Each crossing outwards counts +1, each inwards −1;
// along every ray the sum is 1 if the charge is inside and 0 if it is outside.
export type V3 = [number, number, number];
export const TAU = 2 * Math.PI;

/** the surface, a clover with three lobes: its distance from the centre in the direction (θ from the pole, φ round it) */
export const lobes = (theta: number, phi: number) => 1.1 + 0.64 * Math.cos(3 * phi) * Math.pow(Math.sin(theta), 3);
export const surfacePoint = (theta: number, phi: number): V3 => {
	const r = lobes(theta, phi);
	return [r * Math.sin(theta) * Math.cos(phi), r * Math.cos(theta), -r * Math.sin(theta) * Math.sin(phi)];
};
/** negative inside the surface, positive outside */
export function side(p: V3): number {
	const r = Math.hypot(p[0], p[1], p[2]);
	if (r < 1e-9) return -lobes(0, 0);
	return r - lobes(Math.acos(p[1] / r), Math.atan2(-p[2], p[0]));
}

export interface Crossing {
	/** distance from the charge along the ray */
	s: number;
	p: V3;
	/** +1 where the ray leaves the surface, −1 where it enters */
	sign: 1 | -1;
}
/** Where the ray from c in the unit direction u meets the surface. */
export function crossings(c: V3, u: V3, reach = 5, step = 0.02): Crossing[] {
	const at = (s: number): V3 => [c[0] + s * u[0], c[1] + s * u[1], c[2] + s * u[2]];
	const out: Crossing[] = [];
	let prev = side(c);
	for (let s = step; s <= reach; s += step) {
		const f = side(at(s));
		if (f > 0 !== prev > 0) {
			let lo = s - step;
			let hi = s;
			for (let k = 0; k < 24; k++) {
				const mid = (lo + hi) / 2;
				if (side(at(mid)) > 0 === f > 0) hi = mid;
				else lo = mid;
			}
			out.push({ s: hi, p: at(hi), sign: f > 0 ? 1 : -1 });
		}
		prev = f;
	}
	return out;
}

/** n directions, each standing for the same solid angle 4π/n (a Fibonacci sphere) */
export function directions(n: number): V3[] {
	const golden = Math.PI * (3 - Math.sqrt(5));
	return Array.from({ length: n }, (_, i) => {
		const y = 1 - (2 * (i + 0.5)) / n;
		const r = Math.sqrt(1 - y * y);
		return [r * Math.cos(golden * i), y, r * Math.sin(golden * i)];
	});
}

/** ∬ of the solid-angle form about c over the surface, computed as a sum over a fine grid (for the tests) */
export function solidAngle(c: V3, nt = 300, np = 600): number {
	let sum = 0;
	const dt = Math.PI / nt;
	const dp = TAU / np;
	const e = 1e-5;
	for (let i = 0; i < nt; i++)
		for (let j = 0; j < np; j++) {
			const th = (i + 0.5) * dt;
			const ph = j * dp;
			const P = surfacePoint(th, ph);
			const diff = (a: V3, b: V3): V3 => [(a[0] - b[0]) / (2 * e), (a[1] - b[1]) / (2 * e), (a[2] - b[2]) / (2 * e)];
			const U = diff(surfacePoint(th + e, ph), surfacePoint(th - e, ph));
			const V = diff(surfacePoint(th, ph + e), surfacePoint(th, ph - e));
			const d: V3 = [P[0] - c[0], P[1] - c[1], P[2] - c[2]];
			// the determinant with rows d, U, V, over |d|³; (∂θ, ∂φ) is the outward orientation
			const det = d[0] * (U[1] * V[2] - U[2] * V[1]) + d[1] * (U[2] * V[0] - U[0] * V[2]) + d[2] * (U[0] * V[1] - U[1] * V[0]);
			sum += (det / Math.pow(Math.hypot(...d), 3)) * dt * dp;
		}
	return sum;
}
