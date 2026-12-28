// Threads that run evenly round a torus: p times the long way round and q times around the tube, all together.
import { gcd } from '$lib/figures/prelude/toolkit/toolkit';

export interface TorusThreads {
	/** how many threads it takes */
	count: number;
	/** what each of them does: how often the long way round, and how often around the tube */
	long: number;
	tube: number;
	/** where each of them begins, as (u, v) with u the long way round; they lie at equal distances */
	starts: [number, number][];
}

export function torusThreads(p: number, q: number): TorusThreads {
	const count = gcd(p, q);
	const [long, tube] = [p / count, q / count];
	// a step (x, y) that leads from one thread to the next: long·y − tube·x = 1
	let [x, y] = [0, 1];
	while (long * y - tube * x !== 1) {
		if (long * y - tube * x > 1) x++;
		else y++;
	}
	return { count, long, tube, starts: Array.from({ length: count }, (_, k) => [(k * x) / count, (k * y) / count]) };
}

/** the k-th thread at x from 0 to 1, in turns the long way round and around the tube */
export function onThread(t: TorusThreads, k: number, x: number): [number, number] {
	const [u, v] = t.starts[k];
	return [u + t.long * x, v + t.tube * x];
}

/** half the least distance between two neighbours on a torus of radii R and r, measured where it is narrowest */
export function halfway(p: number, q: number, R: number, r: number): number {
	return 0.5 / Math.hypot(p / (2 * Math.PI * r), q / (2 * Math.PI * (R - r)));
}

/** the name in the tables of the knot that a single thread makes; '' for a circle, null where the tables of this book end */
export function threadKnot(long: number, tube: number): string | null {
	const [a, b] = long < tube ? [long, tube] : [tube, long];
	if (a <= 1) return '';
	return ({ '2,3': '3_1', '2,5': '5_1', '2,7': '7_1', '3,4': '8_{19}', '3,5': '10_{124}' } as Record<string, string>)[`${a},${b}`] ?? null;
}
