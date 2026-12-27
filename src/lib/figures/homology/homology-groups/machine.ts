// The machine of the first film: shapes on a belt cross a line of light, and what comes out on the other side is
// their homology. Distances are in the scene's units, with the line at x = 0.

export type Shape = 'circle' | 'figure-eight' | 'sphere' | 'torus' | 'klein';
export const SHAPES: Shape[] = ['circle', 'figure-eight', 'sphere', 'torus', 'klein'];

/** H₀, H₁, H₂ over the integers and mod 2. Over the integers the Klein bottle has to wait for the next chapter. */
export const ANSWERS: Record<Shape, { Z: string[]; Z2: string[] }> = {
	circle: { Z: ['\\Z', '\\Z', '0'], Z2: ['\\Z/2', '\\Z/2', '0'] },
	'figure-eight': { Z: ['\\Z', '\\Z^2', '0'], Z2: ['\\Z/2', '(\\Z/2)^2', '0'] },
	sphere: { Z: ['\\Z', '0', '\\Z'], Z2: ['\\Z/2', '0', '\\Z/2'] },
	torus: { Z: ['\\Z', '\\Z^2', '\\Z'], Z2: ['\\Z/2', '(\\Z/2)^2', '\\Z/2'] },
	klein: { Z: ['\\Z', '?', '?'], Z2: ['\\Z/2', '(\\Z/2)^2', '\\Z/2'] }
};

/** the distance from one shape on the belt to the next */
export const GAP = 3.5;
const START = -1.75;
const END = 6.5;
/** the way the belt goes from the first shape waiting to the last answer out */
export const WAY = (SHAPES.length - 1) * GAP + END - START;

/** where shape k is when the belt has gone the part `run` (0 to 1) of its way */
export const shapeAt = (run: number, k: number) => START + run * WAY - k * GAP;
/** how far the belt has gone when shape k is at x */
export const runFor = (k: number, x: number) => (x - START + k * GAP) / WAY;

/** The algebra begins to come out when its shape is half in: the front end of the formula is this far ahead of the middle of the shape. */
export const LEAD = 0.15;
/**
 * Where the middle of a formula of width w (px) stands, in px to the right of the line, when its shape is at x.
 * `room` is the width (px) of what there is to the right of the line: the last answer comes to rest in the middle of it.
 */
export function formulaAt(x: number, w: number, px: number, last: boolean, room: number) {
	const at = (x + LEAD) * px - w / 2;
	const soft = 0.13 * room;
	const stop = room / 2 - soft;
	return last && at > stop ? stop + soft * (1 - Math.exp((stop - at) / soft)) : at;
}
/** the shape that is on its way through the line, or has just come through */
export function current(run: number) {
	let k = 0;
	while (k < SHAPES.length - 1 && shapeAt(run, k + 1) > -0.6) k++;
	return k;
}
