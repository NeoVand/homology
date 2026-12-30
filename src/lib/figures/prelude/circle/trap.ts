// The circle between two polygons (from the sixth film): as many digits of π as they give, however many corners they have. Everything is
// worked out with whole numbers of 40 digits, because the two polygons of al-Kashi differ only from the 17th digit on.

const D = 40n;
const ONE = 10n ** D;
/** π with 40 digits, only to know where the two polygons end up; the digits that are shown come from them */
const PI = 31415926535897932384626433832795028841971n;

/** How long the way round the two polygons with n corners is, for a circle that is 1 wide: n sin(π/n) and n tan(π/n), times 10^40. */
export function trap(n: number): { inside: bigint; outside: bigint } {
	const x = PI / BigInt(n);
	const xx = (x * x) / ONE;
	// the series of sine and cosine: with six corners or more, 20 terms are far more than enough
	let [s, c, term] = [0n, 0n, ONE];
	for (let k = 0n; k < 20n; k++) {
		c += term;
		const odd = (term * x) / ONE / (2n * k + 1n);
		s += odd;
		term = (-term * xx) / ONE / ((2n * k + 1n) * (2n * k + 2n));
	}
	return { inside: BigInt(n) * s, outside: (BigInt(n) * s * ONE) / c };
}

const digits = (v: bigint, d: number) => {
	const t = v / 10n ** (D - BigInt(d));
	const s = String(t).padStart(d + 1, '0');
	return `${s.slice(0, -d)}.${s.slice(-d)}`;
};
/** The two numbers with d decimals, the smaller one cut off and the larger one rounded up, so that π is truly between them. */
export function bounds(n: number, d: number): [string, string] {
	const { inside, outside } = trap(n);
	return [digits(inside, d), digits(outside + 10n ** (D - BigInt(d)) - 1n, d)];
}
/** The digits that are certain: those on which the two polygons agree. */
export function certain(n: number): string {
	const { inside, outside } = trap(n);
	const [a, b] = [digits(inside, 30), digits(outside, 30)];
	let i = 0;
	while (a[i] === b[i]) i++;
	return a.slice(0, i).replace(/\.$/, '');
}
/** six corners, twelve, … : after 4 steps the 96 of Archimedes, after 27 the 805 306 368 of al-Kashi */
export const corners = (step: number) => 6 * 2 ** step;
