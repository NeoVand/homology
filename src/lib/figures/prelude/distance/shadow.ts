// The 72 portraits of the fifth film as points in 784 dimensions, seen from four directions at right angles to each other. The first points from
// Leibniz to Descartes; at right angles to it, the portraits differ most in the other three. (shadow.json is made by scripts/portrait-shadow.py.)
import FACES from '$lib/figures/homology/persistence/faces.json';
import DATA from './shadow.json';

export const keys: string[] = DATA.keys;
const C = DATA.c;
/** where each of them is on the sheet with all the portraits of the book */
export const card = keys.map((k) => FACES.keys.indexOf(k));

/** The real distance between two of them, with all 784 squares under the root. */
export function real(i: number, j: number): number {
	if (i === j) return 0;
	const [a, b] = i > j ? [i, j] : [j, i];
	return DATA.far[(a * (a - 1)) / 2 + b] / 100;
}

/** The shadow of portrait i when the cloud has been turned: `a` sideways, `b` up and down (in radians); the last number says how near it is. */
export function cast(i: number, a: number, b: number): [number, number, number] {
	const c = C[i];
	return [Math.cos(a) * c[1] + Math.sin(a) * c[0], Math.cos(b) * c[2] + Math.sin(b) * c[3], Math.cos(a) * c[0] - Math.sin(a) * c[1]];
}

/** How far apart two of them are in that shadow. */
export function apart(i: number, j: number, a: number, b: number): number {
	const [p, q] = [cast(i, a, b), cast(j, a, b)];
	return Math.hypot(p[0] - q[0], p[1] - q[1]);
}
