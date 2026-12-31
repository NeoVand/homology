// Three worlds in which all of Euclid's words make sense (Figure 0.8.1). In each of them there is a line ℓ, a point P beside it, and a second line
// through P, turned by an angle. Does it meet ℓ?
export type World = 'plane' | 'sphere' | 'disk';
export type Pt = [number, number];

/** the disk of Poincaré: the line ℓ is the arc of a circle about (0, −C) that meets the rim at right angles; P is the middle, so the lines through P are diameters */
export const C = 1.5;
export const ARC = Math.sqrt(C * C - 1);
/** the plane: ℓ is this far below P */
export const DROP = 0.62;
/** the sphere: how far north of ℓ, the equator, P lies, and how far we look down on it */
export const NORTH = (38 * Math.PI) / 180;
export const TILT = (24 * Math.PI) / 180;

/** where the line through P, turned by a (−π/2 … π/2), meets ℓ; null if it never does. On the sphere there are two such points, and this is the one on our side. */
export function meets(world: World, a: number): Pt | null {
	const [c, s] = [Math.cos(a), Math.sin(a)];
	if (world === 'plane') return Math.abs(s) < 1e-9 ? null : [(-DROP * c) / s, -DROP];
	if (world === 'disk') {
		// |r (c, s) − (0, −C)|² = C² − 1, so r² + 2 r s C + 1 = 0
		const q = s * s * C * C - 1;
		if (q <= 1e-12) return null;
		const r = -Math.sign(s) * (Math.abs(s) * C - Math.sqrt(q));
		return [r * c, r * s];
	}
	const n = normal(a);
	let e: [number, number, number] = [n[1], -n[0], 0];
	const l = Math.hypot(...e);
	e = [e[0] / l, e[1] / l, 0];
	return look(depth(e) < 0 ? [-e[0], -e[1], 0] : e);
}

type V = [number, number, number];
/** P on the sphere: x towards us, y to the right, z up */
export const P3: V = [Math.cos(NORTH), 0, Math.sin(NORTH)];
/** the direction in which the great circle leaves P */
const along = (a: number): V => [-Math.sin(a) * Math.sin(NORTH), Math.cos(a), Math.sin(a) * Math.cos(NORTH)];
/** the axis of the great circle through P */
export function normal(a: number): V {
	const [u, v] = [P3, along(a)];
	return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
}
export const circle = (a: number, s: number): V => {
	const v = along(a);
	return [0, 1, 2].map((i) => Math.cos(s) * P3[i] + Math.sin(s) * v[i]) as V;
};
/** how near to us a point of the sphere is; above 0 it is on our side */
export const depth = ([x, , z]: V) => x * Math.cos(TILT) + z * Math.sin(TILT);
/** where it is on the paper, up is up */
export const look = ([x, y, z]: V): Pt => [y, z * Math.cos(TILT) - x * Math.sin(TILT)];
