// The cube of Cauchy's proof in space, and what becomes of it when its front face has been taken away: the hole
// is pulled wide open and the other five faces are laid flat (a Schlegel diagram).
import { cubeLayouts } from './cauchy';
import type { V3 } from './polyhedra';

/** Half the side of the cube, when the flat network fills the square [−1, 1]². */
export const HALF = 0.74;

/** Where the corners are when the network has been opened by u: from 0, on the cube, to 1, flat in the plane z = 0. Corners 0–3 belong to the front face, 4–7 to the back one, in the order of cauchy.ts. */
export function cubeAt(u: number): V3[] {
	return cubeLayouts.flat.map(([x, y], i) => {
		const z = i < 4 ? HALF : -HALF;
		return [(1 - u) * Math.sign(x) * HALF + u * x, (1 - u) * Math.sign(y) * HALF + u * y, (1 - u) * z];
	});
}
