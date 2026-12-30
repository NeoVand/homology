// Degrees and radians: which part of a whole turn an angle is, and how one writes it with π.
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** The angle as the part a/b of a whole turn, in lowest terms; `nice` if one would say it like that (b is at most 24). */
export function part(deg: number): { a: number; b: number; nice: boolean } {
	const g = gcd(deg, 360) || 1;
	return { a: deg / g, b: 360 / g, nice: 360 / g <= 24 };
}
/** The same angle in radians, as a fraction of π, in TeX. */
export function pies(deg: number): string {
	if (!deg) return '0';
	const g = gcd(deg, 180);
	const [a, b] = [deg / g, 180 / g];
	const top = a === 1 ? '\\pi' : `${a}\\pi`;
	return b === 1 ? top : `\\tfrac{${top}}{${b}}`;
}
