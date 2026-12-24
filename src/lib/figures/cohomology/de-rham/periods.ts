// Periods of closed 1-forms on the torus, seen as the unit square with opposite
// sides glued: x runs along the side a (round the tube), y along b (round the hole).
// ω = dF for the many-valued function F = p x + q y + s·h(x, y), where h is a
// genuine (doubly periodic) function: ds·h changes the picture, never the periods.
import type { Vec2 } from '$lib/figures/cohomology/differential-forms/calc';

export const TAU = 2 * Math.PI;

/** the wobble: a function on the torus */
export const h = (x: number, y: number) => 0.2 * Math.sin(TAU * x + 0.6) * Math.cos(TAU * y) + 0.1 * Math.sin(TAU * (x + y));
export const gradH = (x: number, y: number): Vec2 => {
	const c = 0.1 * TAU * Math.cos(TAU * (x + y));
	return [0.2 * TAU * Math.cos(TAU * x + 0.6) * Math.cos(TAU * y) + c, -0.2 * TAU * Math.sin(TAU * x + 0.6) * Math.sin(TAU * y) + c];
};
/** the same function in GLSL, for the shader of the round torus */
export const H_GLSL = /* glsl */ `
	float wobble(vec2 p) {
		return 0.2 * sin(6.2831853 * p.x + 0.6) * cos(6.2831853 * p.y) + 0.1 * sin(6.2831853 * (p.x + p.y));
	}
`;

/** level lines are drawn at the multiples of 1/LINES */
export const LINES = 4;

export const F = (p: number, q: number, s: number, x: number, y: number) => p * x + q * y + s * h(x, y);
/** the coefficients (P, Q) of ω = P dx + Q dy */
export const omega = (p: number, q: number, s: number, x: number, y: number): Vec2 => {
	const g = gradH(x, y);
	return [p + s * g[0], q + s * g[1]];
};

/** ∮ ω along the loop a at height y, computed from ω (not from F) */
export function alongA(p: number, q: number, s: number, y: number, n = 96): number {
	let sum = 0;
	for (let i = 0; i < n; i++) sum += omega(p, q, s, i / n, y)[0];
	return sum / n;
}
/** ∮ ω along the loop b at the place x */
export function alongB(p: number, q: number, s: number, x: number, n = 96): number {
	let sum = 0;
	for (let i = 0; i < n; i++) sum += omega(p, q, s, x, i / n)[1];
	return sum / n;
}
