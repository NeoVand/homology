// Where the head is in each portrait of static/portraits, so that a history box can show
// everyone at the same size: the crown, the chin (under a beard, where the chin would be)
// and the middle of the head, as fractions of the square picture. A new or redrawn
// portrait needs its three numbers here (people.test.ts asks for them).
// The portraits were drawn in twos and threes on one plate, and cut apart
// (scripts/portrait-plates.py), people who share a box together. On a plate every head is at
// .100, .630, .500; six were drawn a little smaller, to leave room for long hair or a hand. Nash,
// Roger Penrose and Thouless were drawn one by one, in the same hand, for the first film of the book, and
// Euclid for the third; Archimedes, Cicero, Fourier and Garfield for the fifth; Aryabhata and al-Kashi for the sixth;
// Recorde, Hobbes, Fermat, Wallis, Goldbach, Laplace, Bowditch, Whitehead, Russell, Wiles and Viète for the seventh;
// Farkas and János Bolyai, Lobachevsky and Peano for the eighth.
export type Head = [crown: number, chin: number, middle: number];

export const heads: Record<string, Head> = {
	abel: [.104, .565, .498],
	'al-kashi': [.055, .565, .495],
	'al-khwarizmi': [.052, .540, .475],
	alexander: [.100, .630, .500],
	alexandrov: [.100, .630, .500],
	archimedes: [.072, .545, .500],
	aristotle: [.100, .630, .500],
	artin: [.100, .630, .500],
	aryabhata: [.090, .540, .500],
	atiyah: [.100, .630, .500],
	betti: [.100, .630, .500],
	bott: [.100, .630, .500],
	bowditch: [.068, .565, .500],
	brouwer: [.100, .630, .500],
	cantor: [.100, .630, .500],
	cartan: [.100, .630, .500],
	cauchy: [.102, .568, .493],
	cayley: [.100, .630, .500],
	cech: [.100, .630, .500],
	chern: [.100, .630, .500],
	cicero: [.068, .555, .475],
	conway: [.100, .630, .500],
	'de-rham': [.100, .630, .500],
	dedekind: [.100, .630, .500],
	descartes: [.102, .552, .508],
	dirac: [.100, .630, .500],
	dyck: [.100, .630, .500],
	eilenberg: [.100, .630, .500],
	'elie-cartan': [.100, .630, .500],
	escher: [.100, .630, .500],
	euclid: [.069, .503, .459],
	euler: [.100, .630, .500],
	'farkas-bolyai': [.065, .540, .510],
	fermat: [.072, .565, .500],
	fourier: [.080, .560, .497],
	frechet: [.100, .630, .500],
	galois: [.100, .630, .500],
	garfield: [.070, .555, .490],
	gauss: [.100, .630, .500],
	goldbach: [.070, .555, .490],
	grothendieck: [.096, .573, .503],
	hausdorff: [.100, .630, .500],
	heegaard: [.100, .630, .500],
	hilbert: [.100, .630, .500],
	hirzebruch: [.100, .630, .500],
	hobbes: [.080, .600, .495],
	hopf: [.100, .630, .500],
	hurewicz: [.100, .630, .500],
	'janos-bolyai': [.055, .545, .470],
	jordan: [.100, .630, .500],
	kelvin: [.100, .630, .500],
	kepler: [.100, .630, .500],
	khayyam: [.065, .552, .518],
	kirchhoff: [.100, .630, .500],
	klein: [.100, .630, .500],
	kolmogorov: [.100, .630, .500],
	lagrange: [.100, .630, .500],
	laplace: [.060, .535, .485],
	lefschetz: [.100, .630, .500],
	leibniz: [.104, .554, .500],
	leray: [.100, .630, .500],
	'lionel-penrose': [.100, .630, .500],
	listing: [.100, .630, .500],
	'liu-hui': [.099, .571, .490],
	lobachevsky: [.055, .535, .500],
	'mac-lane': [.100, .630, .500],
	mayer: [.100, .630, .500],
	mobius: [.100, .630, .500],
	nash: [.078, .643, .478],
	noether: [.100, .630, .500],
	peano: [.065, .545, .490],
	poincare: [.100, .630, .500],
	pythagoras: [.100, .630, .500],
	recorde: [.072, .580, .495],
	reidemeister: [.100, .630, .500],
	riemann: [.100, .630, .500],
	'roger-penrose': [.083, .640, .528],
	russell: [.065, .585, .470],
	seifert: [.100, .630, .500],
	smith: [.100, .630, .500],
	steenrod: [.100, .630, .500],
	stiefel: [.100, .630, .500],
	stokes: [.100, .630, .500],
	tait: [.100, .630, .500],
	thouless: [.060, .578, .488],
	'vaughan-jones': [.100, .630, .500],
	viete: [.042, .620, .470],
	vietoris: [.100, .630, .500],
	wallis: [.085, .585, .500],
	weyl: [.100, .630, .500],
	whitehead: [.080, .595, .475],
	whitney: [.100, .630, .500],
	wiles: [.060, .580, .500]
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
