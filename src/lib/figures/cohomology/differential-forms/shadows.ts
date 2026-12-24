// The three signed shadows of a parallelogram in space: dy∧dz, dz∧dx and dx∧dy
// of the pair (u, v) are the components of u × v.
import type { V3 } from './flux3d';

/** [dy∧dz, dz∧dx, dx∧dy] of the pair (u, v) */
export const shadows = (u: V3, v: V3): V3 => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];

const U0: V3 = [2, 0, 0];
const V0: V3 = [0.6, 1.5, 0];
/** the area of the piece itself, the same in every position */
export const AREA = 3;

/** Tilt a vector about the x-axis, then turn it about the vertical (angles in degrees). */
function place([x, y, z]: V3, tilt: number, turn: number): V3 {
	const a = (tilt * Math.PI) / 180;
	const b = (turn * Math.PI) / 180;
	const y1 = y * Math.cos(a) - z * Math.sin(a);
	const z1 = y * Math.sin(a) + z * Math.cos(a);
	return [x * Math.cos(b) - y1 * Math.sin(b), x * Math.sin(b) + y1 * Math.cos(b), z1];
}

/** The two arrows of the piece, tilted and turned; `swap` exchanges them. */
export function piece(tilt: number, turn: number, swap = false): { u: V3; v: V3 } {
	const u = place(U0, tilt, turn);
	const v = place(V0, tilt, turn);
	return swap ? { u: v, v: u } : { u, v };
}
