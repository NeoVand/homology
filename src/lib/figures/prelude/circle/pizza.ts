// A pizza that becomes a rectangle (from the fifth film): the crust unrolls. The slices of the upper half stay together along the crust
// and become a comb that points down, those of the lower half one that points up, and the two combs slide into each other.

export interface Slice {
	/** the tip, and the direction in which the slice looks */
	x: number;
	y: number;
	a: number;
}

const soft = (x: number) => {
	const c = Math.min(1, Math.max(0, x));
	return c * c * (3 - 2 * c);
};

/** Where the n slices (an even number) of a pizza of radius 1 lie: p = 0 is the whole pizza, p = 1 the row. The first half of them is the upper one. */
export function slices(n: number, p: number): Slice[] {
	const H = Math.PI / n;
	const half = n / 2;
	const c = 2 * Math.sin(H); // from corner to corner of one piece of crust
	const h = Math.cos(H); // from the tip to the middle of that line
	const [part, unroll, close] = [soft(p / 0.15), soft((p - 0.08) / 0.52), soft((p - 0.6) / 0.4)];
	const a = Array.from({ length: half }, (_, j) => {
		const own = (2 * j + 1) * H;
		return own + (Math.PI / 2 - own) * unroll;
	});
	// the crust, from its left end to its right end
	const P: [number, number][] = [[0, 0]];
	for (let k = 0; k < half; k++) {
		const x = a[half - 1 - k] - Math.PI / 2;
		P.push([P[k][0] + c * Math.cos(x), P[k][1] + c * Math.sin(x)]);
	}
	const T = a.map((x, j) => {
		const k = half - 1 - j;
		return [(P[k][0] + P[k + 1][0] - P[half][0]) / 2 - h * Math.cos(x), (P[k][1] + P[k + 1][1]) / 2 - h * Math.sin(x)];
	});
	let low = Infinity;
	T.forEach(([, y], j) => (low = Math.min(low, y, y + Math.sin(a[j] - H), y + Math.sin(a[j] + H))));
	const gap = 0.07 * part;
	const y0 = gap + (-h / 2 - gap) * close;
	const x0 = (c / 4) * unroll;
	const upper = T.map(([x, y], j) => ({ x: x - x0, y: y - low + y0, a: a[j] }));
	return [...upper, ...upper.map((q) => ({ x: -q.x, y: -q.y, a: q.a + Math.PI }))];
}
