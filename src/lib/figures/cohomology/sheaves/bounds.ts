// The two properties of the gluing figure, on the pieces U_n = (n − 1, n + 1).

export type Mode = 'bounded' | 'one';
/** the function whose restrictions are glued */
export function glued(mode: Mode, x: number): number {
	return mode === 'bounded' ? x : 0.82 * Math.sin(1.25 * x) + 0.18 * Math.sin(3.1 * x + 0.5);
}
/** a bound for |f| on U_n */
export const ownBound = (mode: Mode, n: number) => (mode === 'bounded' ? Math.abs(n) + 1 : 1);
/** Does |f| stay at or below the ceiling B on the whole open interval U_n? */
export const fits = (mode: Mode, n: number, B: number) => ownBound(mode, n) <= B + 1e-9;
