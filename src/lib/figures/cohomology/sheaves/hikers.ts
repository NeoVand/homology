// Three hikers on a ring trail, each with an altimeter that measures from its
// own zero: the opening example of the chapter, and its first Čech cocycle.
//
// Angles are in degrees, anticlockwise seen from above. Hiker k walks the arc
// ARCS[k]; neighbouring arcs share 40°. (The same three arcs as in cech.ts.)

export const ARCS: [number, number][] = [
	[10, 170],
	[130, 290],
	[250, 410]
];
/** the middles of the three shared stretches: hikers 1|2, 2|3, 3|1 */
export const MEET = [150, 270, 390];

/** how far each altimeter's readings lie above the first one's, in metres */
export const BASE = [0, 40, 65];
/** what the third altimeter loses while its owner walks alone, in the second story */
export const DRIFT = 30;

/** the true height of the trail (metres, up to a constant) */
export function terrain(deg: number): number {
	const t = (deg * Math.PI) / 180;
	return 20 * Math.sin(t + 0.5) + 15 * Math.sin(2 * t + 1.9) + 9 * Math.sin(3 * t - 0.6);
}

const smooth = (x: number) => {
	const y = Math.max(0, Math.min(1, x));
	return y * y * (3 - 2 * y);
};

/** the reading of hiker k at an angle inside her arc */
export function reading(k: number, deg: number, drifts: boolean): number {
	const lost = drifts && k === 2 ? DRIFT * smooth((deg - 290) / 80) : 0;
	return terrain(deg) + BASE[k] - lost;
}

/**
 * How much higher the new hiker's numbers run at each of the three meetings,
 * walking 1 → 2 → 3 → 1, when hiker k has moved her zero up by f[k].
 */
export function gaps(f: number[], drifts: boolean): [number, number, number] {
	const r = (k: number, deg: number) => reading(k, deg, drifts) - f[k];
	return [r(1, 150) - r(0, 150), r(2, 270) - r(1, 270), r(0, 30) - r(2, 390)].map((x) => Math.round(x * 1e6) / 1e6) as [
		number,
		number,
		number
	];
}
