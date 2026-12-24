// The annulus of the Lefschetz duality figure, in polar coordinates [r, θ] about
// its centre (θ unrolled, growing anticlockwise): a test path whose ends lie on
// the rim, and test loops going round the ring, with their signed crossings.
//
// The fence along a curve counts +1 when it is crossed from its left to its right.
// The core circle C runs anticlockwise, so its right is the outside; the rung R
// runs from the outer rim to the inner one, so its right is anticlockwise.
export type Polar = [r: number, theta: number];
export interface Crossing {
	at: Polar;
	sign: 1 | -1;
}
/** an end of the test path: an angle, on the inner (0) or the outer (1) rim */
export interface End {
	theta: number;
	rim: 0 | 1;
}

export const R0 = 70;
export const R1 = 150;
export const RC = 110;
const TAU = 2 * Math.PI;

/** The test path from a to b; with both ends on the same rim it reaches across C and comes back. */
export function testPath(a: End, b: End, n = 240): Polar[] {
	return Array.from({ length: n + 1 }, (_, i) => {
		const s = i / n;
		const theta = a.theta + (b.theta - a.theta) * s;
		const rim = a.rim ? R1 : R0;
		const r = a.rim === b.rim ? rim + (RC + (a.rim ? -22 : 22) - rim) * Math.sin(Math.PI * s) : R0 + (R1 - R0) * (a.rim ? 1 - s : s);
		return [r, theta];
	});
}

/** Where a path crosses the core circle: +1 on the way out, −1 on the way in. */
export function crossCore(path: Polar[]): Crossing[] {
	const out: Crossing[] = [];
	for (let i = 0; i + 1 < path.length; i++) {
		const [[r, t], [r2, t2]] = [path[i], path[i + 1]];
		if (r < RC === r2 < RC) continue;
		const u = (RC - r) / (r2 - r);
		out.push({ at: [RC, t + (t2 - t) * u], sign: r2 > r ? 1 : -1 });
	}
	return out;
}

/** A closed loop going `times` times round the ring (anticlockwise if positive); 0: a small loop about the point [RC, centre]. */
export function testLoop(times: number, centre = 0, n = 480): Polar[] {
	return Array.from({ length: n + 1 }, (_, i) => {
		const s = (TAU * i) / n + 0.123; // (not to begin on the rung itself)
		if (!times) {
			const x = RC + 24 * Math.cos(s);
			const y = 30 * Math.sin(s);
			return [Math.hypot(x, y), centre + Math.atan2(y, x)];
		}
		// more than one turn: a wide and a narrow lap, passing through each other once
		return [RC + (Math.abs(times) > 1 ? 18 * Math.cos(s) : 7 * Math.cos(3 * s)), times * s];
	});
}

/** Where a loop crosses the rung at angle phi: +1 anticlockwise, −1 clockwise. */
export function crossRung(loop: Polar[], phi: number): Crossing[] {
	const out: Crossing[] = [];
	const laps = (t: number) => Math.floor((t - phi) / TAU);
	for (let i = 0; i + 1 < loop.length; i++) {
		const [[r, t], [r2, t2]] = [loop[i], loop[i + 1]];
		const k = laps(t2) - laps(t);
		if (!k) continue;
		const u = (phi + TAU * Math.max(laps(t), laps(t2)) - t) / (t2 - t);
		out.push({ at: [r + (r2 - r) * u, phi], sign: k > 0 ? 1 : -1 });
	}
	return out;
}
