// The endless stack above the trefoil's complement (its infinite cyclic cover).
//
// Each floor is a copy of the trefoil's Seifert surface: a torus with a disk cut
// out. It is drawn as a regular hexagon with opposite sides glued and a hole in
// the middle, in the coordinates of the lattice spanned by a = (1, 0) and
// b = (1/2, √3/2). Between two floors there is only air (surface × interval).
// The shift t carries each floor to the next one up, turned by a sixth of a turn.
export type P2 = [number, number];

const S3 = Math.sqrt(3);
/** corner radius of the hexagon, when a has length 1 */
export const R = 1 / S3;
export const HOLE = 0.2 * R;

export const turn = ([x, y]: P2, angle: number): P2 => [
	x * Math.cos(angle) - y * Math.sin(angle),
	x * Math.sin(angle) + y * Math.cos(angle)
];

/** Corners, at 30°, 90°, 150°, … so that the middles of the sides lie at 0°, 60°, 120°, … */
export const corners: P2[] = Array.from({ length: 6 }, (_, k) => turn([R, 0], Math.PI / 6 + (k * Math.PI) / 3));

/** The loop a on its floor, beside the hole: from the side at 180° straight across to the side at 0°. */
export const OFF = -0.33 * R;
export const loopA: [P2, P2] = [
	[-0.5, OFF],
	[0.5, OFF]
];

/** the loop t^k a, slid straight down to floor 0 (k may be a fraction while it is on its way) */
export const loop = (k: number): [P2, P2] => loopA.map((p) => turn(p, (k * Math.PI) / 3)) as [P2, P2];

/** its class in H₁ of the floor, as [m, n] for m·a + n·b: the shift sends a to b and b to b − a */
export function shifted(k: number): [number, number] {
	let [m, n] = [1, 0];
	for (let i = 0; i < k; i++) [m, n] = [-n, m + n];
	return [m, n];
}

export function classTeX([m, n]: [number, number]): string {
	const term = (c: number, s: string) => (c === 1 ? s : c === -1 ? `-${s}` : `${c}${s}`);
	if (!m && !n) return '0';
	if (!n) return term(m, 'a');
	if (!m) return term(n, 'b');
	// write the positive term first: b - a, a - b
	if (m < 0 && n > 0) return `${term(n, 'b')} - ${term(-m, 'a')}`;
	return `${term(m, 'a')} ${n < 0 ? '-' : '+'} ${term(Math.abs(n), 'b')}`;
}
