// Where a lasso sits on a strand of a knot diagram, in page coordinates (y down).
// The lasso goes round the strand as seen by someone running along it: beneath
// the strand from their left to their right (θ from 0 to π), and back over the
// top (θ from π to 2π). With this sense, and loops read from left to right, the
// lassos at a crossing of sign ε satisfy  out = overᵋ · in · over⁻ᵋ.
import type { V2 } from '$lib/knots/diagram';

export const R_ACROSS = 27;
export const R_ALONG = 9;

/** the strand's left-hand side, in page coordinates */
export const leftOf = (dir: V2): V2 => [dir[1], -dir[0]];

export function hoop(m: V2, dir: V2, th: number): V2 {
	const l = leftOf(dir);
	const c = R_ACROSS * Math.cos(th);
	const s = R_ALONG * Math.sin(th);
	return [m[0] + l[0] * c + dir[0] * s, m[1] + l[1] * c + dir[1] * s];
}
/** part of the hoop as an SVG path */
export function hoopPath(m: V2, dir: V2, a0: number, a1: number): string {
	const pts: string[] = [];
	for (let i = 0; i <= 24; i++) pts.push(hoop(m, dir, a0 + ((a1 - a0) * i) / 24).map((v) => v.toFixed(1)).join(' '));
	return 'M ' + pts.join(' L ');
}

/** a curve by arc length: the point and the unit direction at distance s from its start */
export function runner(pts: V2[]) {
	const c = [0];
	for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
	const length = c[c.length - 1];
	const at = (s: number): V2 => {
		const x = Math.max(0, Math.min(length, s));
		let i = 1;
		while (i < pts.length - 1 && c[i] < x) i++;
		const f = (x - c[i - 1]) / (c[i] - c[i - 1] || 1);
		return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f];
	};
	const dir = (s: number): V2 => {
		const a = at(s - 4);
		const b = at(s + 4);
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
	};
	return { length, at, dir };
}

const pow = (x: string, e: number) => (e > 0 ? x : `${x}^{-1}`);
/** out = overᵋ · in · over⁻ᵋ */
export const outgoing = (over: string, inn: string, out: string, sign: number) => `${out} = ${pow(over, sign)}\\,${inn}\\,${pow(over, -sign)}`;
/** the same relation read off the lasso once it has been slid through: in = over⁻ᵋ · out · overᵋ */
export const slid = (over: string, inn: string, out: string, sign: number) => `${inn} = ${pow(over, -sign)}\\,${out}\\,${pow(over, sign)}`;
