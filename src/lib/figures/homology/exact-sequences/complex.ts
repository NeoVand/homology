// Points of the plane as numbers: what the figure on complex numbers calculates with.

export type C = [number, number];

export const times = ([a, b]: C, [c, d]: C): C => [a * c - b * d, a * d + b * c];

export const size2 = ([a, b]: C) => a * a + b * b;

/** The number that brings z back to 1: turn by the opposite angle, and undo the stretch. */
export const inverse = (z: C): C => [z[0] / size2(z), -z[1] / size2(z)];

/** The angle in degrees, from −180 (left out) to 180. */
export const angle = ([a, b]: C) => (Math.atan2(b, a) * 180) / Math.PI;

/** On the way from 1 to z: turned by the share t of the angle, stretched by the share t of the way. */
export function part(z: C, t: number): C {
	const r = Math.pow(Math.sqrt(size2(z)), t);
	const th = Math.atan2(z[1], z[0]) * t;
	return [r * Math.cos(th), r * Math.sin(th)];
}

const num = (v: number, d: number) => String(Math.round(v * 10 ** d) / 10 ** d + 0);

/** x + iy as one writes it by hand: 2+i, −1.5i, 0. */
export function texC([x, y]: C, d = 2): string {
	const [a, b] = [num(x, d), num(y, d)];
	if (b === '0') return a;
	const im = (b === '1' ? '' : b === '-1' ? '-' : b) + 'i';
	return a === '0' ? im : `${a}${im.startsWith('-') ? '' : '+'}${im}`;
}

/** The square root of n, left as a root unless it comes out even. */
export function texRoot(n: number): string {
	const r = Math.sqrt(n);
	return Number.isInteger(r * 2) ? num(r, 1) : `\\sqrt{${num(n, 2)}}`;
}
