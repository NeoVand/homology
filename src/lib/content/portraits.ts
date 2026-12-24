// Where the head is in each portrait of static/portraits, so that a history box can show
// everyone at the same size: the crown, the chin (under a beard, where the chin would be)
// and the middle of the head, as fractions of the square picture. A new or redrawn
// portrait needs its three numbers here (people.test.ts asks for them).
// People who share a box were drawn together, as one plate, and cut apart
// (scripts/portrait-plates.py): they all have the numbers .100, .630, .500.
export type Head = [crown: number, chin: number, middle: number];

export const heads: Record<string, Head> = {
	abel: [.047, .517, .427],
	alexander: [.100, .630, .500],
	alexandrov: [.100, .630, .500],
	aristotle: [.100, .630, .500],
	artin: [.023, .707, .450],
	atiyah: [.100, .630, .500],
	betti: [.047, .600, .483],
	bott: [.100, .630, .500],
	brouwer: [.047, .593, .487],
	cantor: [.047, .623, .440],
	cartan: [.043, .617, .470],
	cauchy: [.043, .490, .480],
	cayley: [.100, .630, .500],
	cech: [.100, .630, .500],
	chern: [.050, .433, .490],
	conway: [.047, .627, .500],
	'de-rham': [.100, .630, .500],
	dedekind: [.040, .607, .473],
	descartes: [.050, .573, .593],
	dirac: [.027, .607, .513],
	dyck: [.047, .643, .483],
	eilenberg: [.100, .630, .500],
	'elie-cartan': [.100, .630, .500],
	escher: [.100, .630, .500],
	euler: [.043, .550, .450],
	frechet: [.100, .630, .500],
	galois: [.100, .630, .500],
	gauss: [.043, .527, .480],
	grothendieck: [.040, .533, .500],
	hausdorff: [.100, .630, .500],
	heegaard: [.043, .627, .500],
	hilbert: [.100, .630, .500],
	hirzebruch: [.100, .630, .500],
	hopf: [.047, .587, .477],
	hurewicz: [.063, .473, .510],
	jordan: [.043, .507, .460],
	kelvin: [.100, .630, .500],
	kepler: [.047, .590, .443],
	kirchhoff: [.033, .527, .477],
	klein: [.100, .630, .500],
	kolmogorov: [.100, .630, .500],
	lagrange: [.043, .520, .500],
	lefschetz: [.047, .650, .460],
	leibniz: [.047, .473, .453],
	leray: [.040, .683, .473],
	'lionel-penrose': [.100, .630, .500],
	listing: [.100, .630, .500],
	'liu-hui': [.067, .400, .607],
	'mac-lane': [.100, .630, .500],
	mayer: [.100, .630, .500],
	mobius: [.047, .520, .473],
	noether: [.043, .640, .510],
	poincare: [.060, .567, .480],
	pythagoras: [.100, .630, .500],
	reidemeister: [.010, .677, .437],
	riemann: [.100, .630, .500],
	seifert: [.010, .683, .497],
	smith: [.040, .573, .443],
	steenrod: [.033, .710, .507],
	stiefel: [.017, .760, .507],
	stokes: [.100, .630, .500],
	tait: [.043, .440, .417],
	'vaughan-jones': [.017, .600, .480],
	vietoris: [.100, .630, .500],
	weyl: [.100, .630, .500],
	whitney: [.033, .633, .497]
};

/** the frame a portrait is shown in, in units of its width */
export const FRAME = { height: 0.96, crown: 0.115, head: 0.53 };

/**
 * How to lay a picture into its frame: its width and the place of its left and top edges, in units of
 * the frame's width. People side by side get heads of exactly the same height, crowns level.
 * Someone alone keeps more of the drawing as it was made (`strict` = false): halfway to that size.
 */
export function place([crown, chin, middle]: Head, strict: boolean) {
	const full = FRAME.head / (chin - crown);
	const size = strict ? full : Math.sqrt(full);
	const head = (chin - crown) * size;
	const top = FRAME.crown + (FRAME.head - head) * 0.35 - crown * size;
	return { size, left: 0.5 - middle * size, top };
}
