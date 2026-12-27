// The clock of a count: corners, edges and faces are ticked off one after the other, each kind in its turn, and the
// sum V − E + F = … is written term by term behind them.

export type Kind = 'V' | 'E' | 'F';

export interface Run {
	/** seconds since the start */
	t: number;
	total: Record<Kind, number>;
	/** when the first of each kind is counted, for the kinds that are counted at all, and the time between two */
	starts: Partial<Record<Kind, number>>;
	step: Partial<Record<Kind, number>>;
	/** when each kind has been counted */
	ends: Partial<Record<Kind, number>>;
	end: number;
}

/** `still`: for readers who want no motion, each kind comes in at once. */
export function schedule(kinds: Kind[], total: Record<Kind, number>, still = false): Run {
	const run: Run = { t: 0, total, starts: {}, step: {}, ends: {}, end: 0 };
	let at = still ? 0 : 0.45;
	for (const k of kinds) {
		const step = still ? 0 : Math.max(0.028, Math.min(0.26, 1.7 / total[k]));
		run.starts[k] = at;
		run.step[k] = step;
		run.ends[k] = at + (total[k] - 1) * step;
		at = run.ends[k]! + 0.95;
	}
	run.end = at - 0.95 + (kinds.length > 1 ? 1.1 : 0.7);
	return run;
}

/** How many of each kind have been counted at this moment, and how many terms of the sum stand there. */
export function countOff(run: Run): { done: Record<Kind, number>; written: number; over: boolean } {
	const done = { ...run.total };
	const kinds = Object.keys(run.starts) as Kind[];
	for (const k of kinds) {
		const [a, d, n] = [run.starts[k]!, run.step[k]!, run.total[k]];
		done[k] = run.t < a ? 0 : d === 0 ? n : Math.min(n, 1 + Math.floor((run.t - a) / d + 1e-9));
	}
	const all = kinds.length === 3;
	const written = all ? kinds.filter((k) => run.t >= run.ends[k]! + 0.25).length + (run.t >= run.ends.F! + 0.85 ? 1 : 0) : 4;
	return { done, written, over: run.t >= run.end };
}
