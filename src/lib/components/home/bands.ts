// Rubber bands on a flat sheet with one round hole. A closed curve is a ring of
// beads; every bead moves to the middle of its neighbours (which shortens the
// curve), and none may enter the hole. A band that does not go round the hole
// slips off and shrinks to a point; one that does is caught at the rim.
export const BEADS = 96;

export interface Hole {
	x: number;
	z: number;
	r: number;
}

/** how often the closed curve goes round the hole (anticlockwise seen from above, y up: x towards −z) */
export function winding(p: ArrayLike<number>, hole: Hole): number {
	const n = p.length / 2;
	let sum = 0;
	for (let i = 0; i < n; i++) {
		const j = (i + 1) % n;
		const [ax, az] = [p[2 * i] - hole.x, p[2 * i + 1] - hole.z];
		const [bx, bz] = [p[2 * j] - hole.x, p[2 * j + 1] - hole.z];
		sum += Math.atan2(ax * bz - az * bx, ax * bx + az * bz);
	}
	return -Math.round(sum / (2 * Math.PI)) + 0;
}

/** a ring of BEADS beads, equally far apart along a closed path of any number of points */
export function ring(path: ArrayLike<number>): Float32Array {
	const n = path.length / 2;
	const upTo = new Float32Array(n + 1);
	for (let i = 0; i < n; i++) {
		const j = (i + 1) % n;
		upTo[i + 1] = upTo[i] + Math.hypot(path[2 * j] - path[2 * i], path[2 * j + 1] - path[2 * i + 1]);
	}
	const out = new Float32Array(2 * BEADS);
	let i = 0;
	for (let k = 0; k < BEADS; k++) {
		const want = (k / BEADS) * upTo[n];
		while (i < n - 1 && upTo[i + 1] < want) i++;
		const f = (want - upTo[i]) / Math.max(1e-9, upTo[i + 1] - upTo[i]);
		const j = (i + 1) % n;
		out[2 * k] = path[2 * i] + (path[2 * j] - path[2 * i]) * f;
		out[2 * k + 1] = path[2 * i + 1] + (path[2 * j + 1] - path[2 * i + 1]) * f;
	}
	return out;
}

/** move every bead out of the hole, straight to its rim */
export function clear(p: Float32Array, hole: Hole) {
	for (let i = 0; i < p.length; i += 2) {
		const dx = p[i] - hole.x;
		const dz = p[i + 1] - hole.z;
		const d = Math.hypot(dx, dz);
		if (d >= hole.r) continue;
		const k = d < 1e-6 ? 0 : hole.r / d;
		p[i] = hole.x + (k ? dx * k : hole.r);
		p[i + 1] = hole.z + dz * k;
	}
}

/** pull the band tighter, `times` small steps */
export function tighten(p: Float32Array, hole: Hole, times: number) {
	const n = p.length / 2;
	for (let s = 0; s < times; s++) {
		// even beads, then odd ones: no copy needed, and stable at full strength
		for (let odd = 0; odd < 2; odd++) {
			for (let i = odd; i < n; i += 2) {
				const a = 2 * ((i - 1 + n) % n);
				const b = 2 * ((i + 1) % n);
				p[2 * i] = (p[a] + p[b]) / 2;
				p[2 * i + 1] = (p[a + 1] + p[b + 1]) / 2;
			}
		}
		clear(p, hole);
	}
}

export function perimeter(p: ArrayLike<number>): number {
	const n = p.length / 2;
	let sum = 0;
	for (let i = 0; i < n; i++) {
		const j = (i + 1) % n;
		sum += Math.hypot(p[2 * j] - p[2 * i], p[2 * j + 1] - p[2 * i + 1]);
	}
	return sum;
}
