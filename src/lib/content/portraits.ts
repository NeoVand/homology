// Where the head is in each portrait of static/portraits, so that a history box can show
// everyone at the same size: the crown, the chin (under a beard, where the chin would be)
// and the middle of the head, as fractions of the square picture. A new or redrawn
// portrait needs its three numbers here (people.test.ts asks for them).
export type Head = [crown: number, chin: number, middle: number];

export const heads: Record<string, Head> = {
	abel: [.047, .517, .427],
	alexander: [.017, .700, .473],
	alexandrov: [.017, .783, .467],
	aristotle: [.027, .727, .490],
	artin: [.023, .707, .450],
	atiyah: [.053, .573, .510],
	betti: [.047, .600, .483],
	bott: [.047, .627, .480],
	brouwer: [.047, .593, .487],
	cantor: [.047, .623, .440],
	cartan: [.043, .617, .470],
	cauchy: [.043, .490, .480],
	cayley: [.047, .600, .480],
	cech: [.043, .667, .437],
	chern: [.050, .433, .490],
	conway: [.047, .627, .500],
	'de-rham': [.043, .617, .487],
	dedekind: [.040, .607, .473],
	descartes: [.050, .573, .593],
	dirac: [.027, .607, .513],
	dyck: [.047, .643, .483],
	eilenberg: [.033, .667, .507],
	'elie-cartan': [.033, .533, .463],
	escher: [.010, .787, .450],
	euler: [.043, .550, .450],
	frechet: [.053, .717, .467],
	galois: [.043, .517, .480],
	gauss: [.043, .527, .480],
	grothendieck: [.040, .533, .500],
	hausdorff: [.027, .727, .487],
	heegaard: [.043, .627, .500],
	hilbert: [.043, .583, .460],
	hirzebruch: [.043, .717, .467],
	hopf: [.047, .587, .477],
	hurewicz: [.063, .473, .510],
	jordan: [.043, .507, .460],
	kelvin: [.013, .387, .507],
	kepler: [.047, .590, .443],
	kirchhoff: [.033, .527, .477],
	klein: [.040, .613, .487],
	kolmogorov: [.033, .717, .520],
	lagrange: [.043, .520, .500],
	lefschetz: [.047, .650, .460],
	leibniz: [.047, .473, .453],
	leray: [.040, .683, .473],
	'lionel-penrose': [.033, .667, .503],
	listing: [.043, .533, .493],
	'liu-hui': [.067, .400, .607],
	'mac-lane': [.037, .600, .463],
	mayer: [.043, .640, .507],
	mobius: [.047, .520, .473],
	noether: [.043, .640, .510],
	poincare: [.060, .567, .480],
	pythagoras: [.017, .683, .487],
	reidemeister: [.010, .677, .437],
	riemann: [.047, .500, .483],
	seifert: [.010, .683, .497],
	smith: [.040, .573, .443],
	steenrod: [.033, .710, .507],
	stiefel: [.017, .760, .507],
	stokes: [.040, .527, .500],
	tait: [.043, .440, .417],
	'vaughan-jones': [.017, .600, .480],
	vietoris: [.023, .667, .443],
	weyl: [.043, .517, .513],
	whitney: [.033, .633, .497]
};

/** parts of a drawing left out when it is shown close up, as a CSS clip-path */
export const trims: Record<string, string> = {
	// the letter Kelvin is reading, whose corner would stand alone at the edge of the frame
	kelvin: 'polygon(0 0, 100% 0, 100% 46%, 69% 46%, 61% 60%, 61% 100%, 0 100%)'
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
