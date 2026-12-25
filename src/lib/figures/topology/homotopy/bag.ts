// The square of a film that shrinks a loop, with three edges drawn together into one point.

export type P = [number, number];

const mix = (p: P, q: P, u: number): P => [p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])];

/**
 * Where the point (s, t) of the square goes when the bag is closed as far as m, from 0 (the flat
 * square from −1 to 1) to 1 (the round disk, with the basepoint at its top). The bottom edge bends
 * into a longer and longer arc of a circle, the belly of the bag; above it stands a neck, the three
 * other edges, which gets narrower and shorter until nothing is left of it but a point.
 */
export function bag(s: number, t: number, m: number): P {
	const turn = 2 * Math.PI * Math.max(m, 1e-6);
	const r = (2 + (2 * Math.PI - 2) * Math.pow(m, 1.6)) / turn;
	const arc = (a: number): P => [r * Math.sin(a), -1 + r * (1 - Math.cos(a))];
	const end = arc(turn / 2);
	const neck = 2 * (1 - m);
	const belly = (end[1] + 1) / (end[1] + 1 + neck);
	const mouth: P = [end[0] * (2 * s - 1), end[1]];
	return t < belly
		? mix(arc(turn * (s - 0.5)), mouth, t / belly)
		: mix(mouth, [mouth[0], end[1] + neck], belly < 1 ? (t - belly) / (1 - belly) : 0);
}
