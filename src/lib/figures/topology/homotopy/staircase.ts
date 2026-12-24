// The lifts drawn in the staircase figure: for each loop of the circle, the
// storey (a real number, in turns) at which its lift stands at time s, counted
// from the storey it set out from.

const smooth = (x: number) => x * x * (3 - 2 * x);

/** a smooth walk through the given (time, storey) stops, resting an instant at each */
function walk(stops: [number, number][]) {
	return (s: number): number => {
		if (s <= stops[0][0]) return stops[0][1];
		for (let i = 1; i < stops.length; i++) {
			const [s0, y0] = stops[i - 1];
			const [s1, y1] = stops[i];
			if (s <= s1) return y0 + (y1 - y0) * smooth((s - s0) / (s1 - s0));
		}
		return stops[stops.length - 1][1];
	};
}

export type LoopName = 'once' | 'twice' | 'back' | 'wander';
export const lifts: Record<LoopName, (s: number) => number> = {
	once: (s) => s,
	twice: (s) => 2 * s,
	back: (s) => -s,
	wander: walk([
		[0, 0],
		[0.42, 0.85],
		[0.82, -0.4],
		[1, 0]
	])
};
