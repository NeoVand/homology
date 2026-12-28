// Games of two players with two moves each, and Nash's map of the square of their mixtures. A point (p, q) says how
// often the first and the second player choose their first move.
type Pair = [number, number];
export type Mix = Pair;
export interface Game {
	/** what the first player wins: rows are their own moves, columns the moves of the other */
	one: [Pair, Pair];
	/** what the second player wins, in the same places */
	two: [Pair, Pair];
}

/** what each player wins on average with each of their two moves, while the other keeps to the mixture */
function wins(g: Game, [p, q]: Mix): { one: Pair; two: Pair } {
	const at = (a: number, b: number, k: number) => k * a + (1 - k) * b;
	return {
		one: [at(g.one[0][0], g.one[0][1], q), at(g.one[1][0], g.one[1][1], q)],
		two: [at(g.two[0][0], g.two[1][0], p), at(g.two[0][1], g.two[1][1], p)]
	};
}

/** how much more each move would win than the present mixture; nothing if it would win less */
export function gains(g: Game, z: Mix): { one: Pair; two: Pair } {
	const w = wins(g, z);
	const over = ([a, b]: Pair, k: number): Pair => {
		const now = k * a + (1 - k) * b;
		return [Math.max(0, a - now), Math.max(0, b - now)];
	};
	return { one: over(w.one, z[0]), two: over(w.two, z[1]) };
}

/** Nash's map: add the gains to the weights, and shrink until they add up to 1 again */
export function nash(g: Game, z: Mix): Mix {
	const { one, two } = gains(g, z);
	return [(z[0] + one[0]) / (1 + one[0] + one[1]), (z[1] + two[0]) / (1 + two[0] + two[1])];
}

/** all equilibria of a game in which no player is ever indifferent between two moves against a definite move */
export function equilibria(g: Game): Mix[] {
	const out: Mix[] = [];
	for (const p of [1, 0])
		for (const q of [1, 0]) {
			const { one, two } = gains(g, [p, q]);
			if (one[0] + one[1] + two[0] + two[1] === 0) out.push([p, q]);
		}
	// a mixture is worth playing only if the other one makes both moves win the same
	const even = (a: number, b: number, c: number, d: number) => (d - b) / (a - b - c + d); // k·a + (1−k)·b = k·c + (1−k)·d
	const q = even(g.one[0][0], g.one[0][1], g.one[1][0], g.one[1][1]);
	const p = even(g.two[0][0], g.two[1][0], g.two[0][1], g.two[1][1]);
	if (p > 0 && p < 1 && q > 0 && q < 1) out.push([p, q]);
	return out;
}

export const GAMES = {
	pennies: { one: [[1, -1], [-1, 1]], two: [[-1, 1], [1, -1]] },
	double: { one: [[2, -1], [-1, 1]], two: [[-2, 1], [1, -1]] },
	meeting: { one: [[2, 0], [0, 1]], two: [[1, 0], [0, 2]] },
	suspects: { one: [[2, 0], [3, 1]], two: [[2, 3], [0, 1]] }
} satisfies Record<string, Game>;
export type GameName = keyof typeof GAMES;

// ── the stirred points of the first film (scenes "brouwer" and "nash") ──

/** points spread evenly over the disk like the seeds of a sunflower, and carried from the disk to the square */
export function seeds(n = 1500): Mix[] {
	return Array.from({ length: n }, (_, k) => {
		const r = Math.sqrt((k + 0.5) / n) * 0.985;
		const a = k * 2.399963;
		const [x, y] = [r * Math.cos(a), r * Math.sin(a)];
		const s = r / Math.max(Math.abs(x), Math.abs(y));
		return [(1 + x * s) / 2, (1 + y * s) / 2];
	});
}

type RGB = [number, number, number];
/** the five inks, and the grey of the middle, by night and by day */
const INKS: { round: RGB[]; middle: RGB }[] = [
	{ round: [[246, 196, 104], [244, 134, 178], [172, 156, 255], [92, 218, 208], [130, 178, 255]], middle: [186, 186, 186] },
	{ round: [[196, 134, 16], [200, 52, 124], [118, 88, 216], [10, 136, 128], [48, 110, 210]], middle: [122, 126, 146] }
];
/** a colour for every place of the square, running once round the middle */
export function ink([p, q]: Mix, day = false): string {
	const { round: K, middle } = INKS[day ? 1 : 0];
	const [x, y] = [2 * p - 1, 2 * q - 1];
	const a = ((Math.atan2(y, x) / (2 * Math.PI) + 1) % 1) * 5;
	const i = Math.floor(a);
	const r = Math.min(1, Math.hypot(x, y) * 1.5);
	return `rgb(${middle.map((m, k) => Math.round(m + r * (K[i % 5][k] + (a - i) * (K[(i + 1) % 5][k] - K[i % 5][k]) - m))).join(', ')})`;
}
