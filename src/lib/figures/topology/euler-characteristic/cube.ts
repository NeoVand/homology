// The cube of Cauchy's proof, seen by a camera that moves: from a distance, in a three-quarter view, to a
// place just in front of the face that has been taken away. From there one looks in through the hole and sees
// the other five faces spread out flat, none of them hiding another (a Schlegel diagram).
import type { P2 } from './cauchy';

/** Corners 0–3 belong to the front face (z = 1), 4–7 to the back face, in the order of cauchy.ts. */
const corners: [number, number, number][] = [
	[-1, -1, 1],
	[1, -1, 1],
	[1, 1, 1],
	[-1, 1, 1],
	[-1, -1, -1],
	[1, -1, -1],
	[1, 1, -1],
	[-1, 1, -1]
];

const FAR = 8;
/** At this distance from the centre the back face looks 0.4 times as large as the front face. */
const NEAR = 1 + 4 / 3;

/** Where the corners appear when the camera has gone the fraction u of its way (math coordinates, y up; at u = 1 the front face is [−1, 1]²). */
export function cubeView(u: number): P2[] {
	const yaw = 0.62 * (1 - u);
	const pitch = 0.42 * (1 - u);
	const D = FAR * Math.pow(NEAR / FAR, u);
	const scale = 0.74 * (FAR - 1) * Math.pow((NEAR - 1) / (0.74 * (FAR - 1)), u);
	return corners.map(([x, y, z]) => {
		const x1 = x * Math.cos(yaw) + z * Math.sin(yaw);
		const z1 = -x * Math.sin(yaw) + z * Math.cos(yaw);
		const y1 = y * Math.cos(pitch) - z1 * Math.sin(pitch);
		const z2 = y * Math.sin(pitch) + z1 * Math.cos(pitch);
		const w = scale / (D - z2);
		return [x1 * w, y1 * w];
	});
}
