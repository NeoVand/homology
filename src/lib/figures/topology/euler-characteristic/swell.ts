// The cube that is cut finer and finer and then swells into a sphere, from the first film. Every point of it is a
// face and two coordinates from −1 to 1 on that face; the cuts are straight lines in these coordinates.
import * as THREE from 'three';
import type { NetEdge } from '$lib/three/lines';

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
/** each face: which way it looks, and its two directions */
export const FACES: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
	[v(0, 0, 1), v(1, 0, 0), v(0, 1, 0)],
	[v(1, 0, 0), v(0, 0, -1), v(0, 1, 0)],
	[v(0, 0, -1), v(-1, 0, 0), v(0, 1, 0)],
	[v(-1, 0, 0), v(0, 0, 1), v(0, 1, 0)],
	[v(0, 1, 0), v(1, 0, 0), v(0, 0, -1)],
	[v(0, -1, 0), v(1, 0, 0), v(0, 0, 1)]
];
/** the radius of the sphere, for a cube of side 2 */
export const RADIUS = 1.42;

const ray = new THREE.Vector3();
/** The point (x, y) of a face: on the cube for `mix` = 0, on the sphere for 1, on its way in between. */
export function place(face: number, x: number, y: number, mix: number, out: THREE.Vector3, lift = 0): THREE.Vector3 {
	const [n, a, b] = FACES[face];
	out.copy(n).addScaledVector(a, x).addScaledVector(b, y);
	ray.copy(out).normalize().multiplyScalar(RADIUS);
	return out.lerp(ray, mix).multiplyScalar(1 + lift);
}

/** A cut on a face, from (x0, y0) to (x1, y1), drawn from `birth` on in so many seconds of its round's own clock. */
export interface Cut {
	face: number;
	from: [number, number];
	to: [number, number];
	birth: number;
	seconds: number;
}

/**
 * The rounds of cutting: 0 is the cube itself (each edge drawn once for either face), 1 a single diagonal, 2 the
 * diagonals of the other faces, and in rounds 3, 4 and 5 every edge is halved and every triangle cut into four.
 */
export function rounds(): Cut[][] {
	const R: Cut[][] = [[], [], [], [], [], []];
	for (let f = 0; f < 6; f++) {
		for (const [x0, y0, x1, y1] of [[-1, -1, 1, -1], [1, 1, -1, 1], [1, -1, 1, 1], [-1, 1, -1, -1]]) R[0].push({ face: f, from: [x0, y0], to: [x1, y1], birth: -1, seconds: 0.1 });
		R[f ? 2 : 1].push({ face: f, from: [-1, -1], to: [1, 1], birth: 0.05 * f, seconds: f ? 0.7 : 1.1 });
		for (const [round, n] of [[3, 2], [4, 4], [5, 8]]) {
			const step = 2 / n;
			for (let i = 0; i < n / 2; i++) {
				const m = -1 + (2 * i + 1) * step;
				const birth = 0.35 * (i / n) + 0.03 * f;
				R[round].push({ face: f, from: [m, -1], to: [m, 1], birth, seconds: 0.8 }, { face: f, from: [-1, m], to: [1, m], birth: birth + 0.05, seconds: 0.8 });
			}
			// the new diagonals x − y = c, for the odd multiples c of the step
			for (let k = 1; k < n; k += 2)
				for (const c of [k * step, -k * step]) {
					const x0 = Math.max(-1, -1 + c);
					const x1 = Math.min(1, 1 + c);
					R[round].push({ face: f, from: [x0, x0 - c], to: [x1, x1 - c], birth: 0.2 + 0.25 * (k / n), seconds: 0.8 });
				}
		}
	}
	return R;
}

/** When the last cut of a round is finished. */
export const lasts = (cuts: Cut[]) => Math.max(...cuts.map((c) => c.birth + c.seconds));

/** What there is to count after each round. */
export const TALLY = [
	{ V: 8, E: 12, F: 6 },
	{ V: 8, E: 13, F: 7 },
	{ V: 8, E: 18, F: 12 },
	{ V: 26, E: 72, F: 48 },
	{ V: 98, E: 288, F: 192 },
	{ V: 386, E: 1152, F: 768 }
];

/** The same cuts for a Net: u is the number of the cut, v runs along it. */
export const asNet = (cuts: Cut[]): NetEdge[] => cuts.map((c, i) => [i, 0, i, 1, c.birth, c.seconds]);
