// A sheet of crystal in a strong magnetic field, from the first film. The field points down through the sheet, so the
// magnetic force on an electron, whose charge is negative, turns it clockwise as seen from above. In the middle of the sheet it
// goes round and round. At the rim its circle is cut off: it hits the rim, starts the next arc, and skips along,
// anticlockwise round the sheet. All lengths are those of the picture; nothing here is to scale.
export type P2 = [number, number];
const TAU = 2 * Math.PI;

/** from the middle of the sheet, a regular hexagon, to a corner */
export const R = 1.75;
const RIM = 0.985 * R;
const inside = (x: number, y: number, r = R) => {
	const [q, p] = [Math.abs(x), Math.abs(y)];
	return Math.max(q * 0.8660254 + p * 0.5, p) <= r * 0.8660254;
};
/** the corners, anticlockwise */
export const corners: P2[] = Array.from({ length: 6 }, (_, k) => [RIM * Math.cos((k * TAU) / 6), RIM * Math.sin((k * TAU) / 6)]);

/** The bonds of the honeycomb, as pairs of ends. */
export function honeycomb(a = 0.115): [P2, P2][] {
	const bonds: [P2, P2][] = [];
	for (let i = -30; i <= 30; i++)
		for (let j = -30; j <= 30; j++) {
			const [x, y] = [a * Math.sqrt(3) * (i + j / 2), a * 1.5 * j];
			for (const [dx, dy] of [
				[0, 1],
				[0.8660254, -0.5],
				[-0.8660254, -0.5]
			])
				if (inside(x, y) && inside(x + a * dx, y + a * dy)) bonds.push([[x, y], [x + a * dx, y + a * dy]]);
		}
	return bonds;
}

/** The middles of the circles inside the sheet, scattered but never too close, each with a phase of its own (0 … 1). */
export function middles(): { at: P2; phase: number }[] {
	let s = 5;
	const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
	const all: { at: P2; phase: number }[] = [];
	for (let k = 0; all.length < 62 && k < 9000; k++) {
		const [x, y] = [(2 * random() - 1) * R, (2 * random() - 1) * R];
		if (inside(x, y, R - 0.42) && all.every(({ at }) => Math.hypot(at[0] - x, at[1] - y) > 0.3)) all.push({ at: [x, y], phase: random() });
	}
	return all;
}

/** How wide the circles are when the filling is x (the weaker the field, the wider). */
export const radius = (x: number) => 0.095 + 0.05 * Math.min(1, x / 3.35);

/** the angle at which an electron comes in to the rim and leaves it again */
const SLANT = (75 * Math.PI) / 180;
/** the place at the distance b along the rim, anticlockwise from the first corner */
function onRim(b: number): P2 {
	const c = (((b / RIM) % 6) + 6) % 6;
	const [A, B, f] = [corners[Math.floor(c)], corners[(Math.floor(c) + 1) % 6], c - Math.floor(c)];
	return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f];
}

/** An electron that skips along the rim in arcs as wide as the circles inside. */
export class Skipper {
	/** where it last hit the rim, and how far it has run since */
	constructor(
		public hit: number,
		public run = 0
	) {}
	/** the arc of radius r that begins at the place b of the rim: how long it is, and the point s along it */
	private arc(b: number, r: number): { long: number; at: (s: number) => P2 } {
		const [from, to] = [onRim(b), onRim(b + 2 * r * Math.sin(SLANT))];
		const [ux, uy] = [to[0] - from[0], to[1] - from[1]];
		const chord = Math.hypot(ux, uy);
		// it turns clockwise, so the middle of its circle lies to the right of the way, outside the sheet
		const h = Math.sqrt(r * r - (chord * chord) / 4);
		const [cx, cy] = [(from[0] + to[0]) / 2 + (uy / chord) * h, (from[1] + to[1]) / 2 - (ux / chord) * h];
		const start = Math.atan2(from[1] - cy, from[0] - cx);
		return { long: 2 * r * Math.asin(chord / (2 * r)), at: (s) => [cx + r * Math.cos(start - s / r), cy + r * Math.sin(start - s / r)] };
	}
	/** Run on by the length d. */
	go(d: number, r: number) {
		this.run += d;
		for (let long = this.arc(this.hit, r).long; this.run > long; long = this.arc(this.hit, r).long) {
			this.run -= long;
			this.hit += 2 * r * Math.sin(SLANT);
		}
	}
	/** The last stretch of its way: n + 1 points, from where it is now back over the length d. */
	trail(d: number, n: number, r: number): P2[] {
		let [b, arc] = [this.hit, this.arc(this.hit, r)];
		let s = Math.min(this.run, arc.long);
		const out: P2[] = [];
		for (let k = 0; k <= n; k++) {
			while (s < 0) {
				b -= 2 * r * Math.sin(SLANT);
				arc = this.arc(b, r);
				s += arc.long;
			}
			out.push(arc.at(s));
			s -= d / n;
		}
		return out;
	}
}
/** once round the sheet, along the rim */
export const ROUND = 6 * RIM;

/** The staircase, as the film sketches it: the Hall conductance in units of e²/h, at the filling x = nh/(eB). */
export const staircase = (x: number) => [1, 2, 3].reduce((q, k) => q + 1 / (1 + Math.exp(-(x - (k - 0.5)) / 0.032)), 0);
