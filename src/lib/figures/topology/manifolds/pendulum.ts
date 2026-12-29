// How a pendulum swings, and how two of them swing when one hangs from the other (from the fourth film). The rods are
// all 1 long and the weights all alike; an angle is measured from hanging straight down.

/** The angles of the two rods, and how fast they turn. */
export type Swing = [a: number, b: number, u: number, v: number];

/** how strongly things fall */
export const PULL = 3.5;

type Law = (y: number[]) => number[];

export const oneLaw: Law = ([a, , u]) => [u, 0, -PULL * Math.sin(a), 0];

export const twoLaw: Law = ([a, b, u, v]) => {
	const d = a - b;
	const D = 3 - Math.cos(2 * d);
	const [s, c] = [Math.sin(d), Math.cos(d)];
	return [
		u,
		v,
		(-3 * PULL * Math.sin(a) - PULL * Math.sin(a - 2 * b) - 2 * s * (v * v + u * u * c)) / D,
		(2 * s * (2 * u * u + 2 * PULL * Math.cos(a) + v * v * c)) / D
	];
};

/** The state `seconds` later, in small steps (fourth-order Runge–Kutta). */
export function swing(law: Law, y: Swing, seconds: number, h = 1 / 600): Swing {
	let s: number[] = y;
	const n = Math.max(1, Math.round(seconds / h));
	const step = seconds / n;
	const ahead = (k: number[], x: number) => s.map((q, j) => q + x * k[j]);
	for (let i = 0; i < n; i++) {
		const k1 = law(s);
		const k2 = law(ahead(k1, step / 2));
		const k3 = law(ahead(k2, step / 2));
		const k4 = law(ahead(k3, step));
		s = s.map((q, j) => q + (step / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
	}
	return s as Swing;
}

/** Its energy, which never changes while it swings by itself. */
export const energy = ([a, b, u, v]: Swing) => u * u + (v * v) / 2 + u * v * Math.cos(a - b) - PULL * (2 * Math.cos(a) + Math.cos(b));

/** The place of the double pendulum on the torus with radii R and r: once round for each of its angles. */
export const onRing = (R: number, r: number, a: number, b: number): [number, number, number] => {
	const w = R - r * Math.cos(b);
	return [w * Math.sin(a), r * Math.sin(b), w * Math.cos(a)];
};
