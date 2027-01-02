// The bridges of Königsberg, in 1735 and today (from the ninth film). Four pieces of land, the bridges between them, and every walk that
// crosses no bridge twice. Where all of it lies in the picture is in cityMap.ts.

/** the north bank, the south bank, the island with the cathedral (Kneiphof), and the island in the east (Lomse) */
export type Land = 'N' | 'S' | 'K' | 'L';
export const LANDS: Land[] = ['N', 'S', 'K', 'L'];
export interface Bridge {
	id: string;
	a: Land;
	b: Land;
}
export type Year = 'old' | 'now';

export const bridgesOf: Record<Year, Bridge[]> = {
	old: [
		{ id: 'Kraemer', a: 'N', b: 'K' },
		{ id: 'Schmiede', a: 'N', b: 'K' },
		{ id: 'Gruene', a: 'S', b: 'K' },
		{ id: 'Koettel', a: 'S', b: 'K' },
		{ id: 'Honig', a: 'K', b: 'L' },
		{ id: 'Holz', a: 'N', b: 'L' },
		{ id: 'Hohe', a: 'S', b: 'L' }
	],
	// two bridges were never rebuilt; where two others had been, a highway crosses the river twice, with stairs down to the island
	now: [
		{ id: 'RoadN', a: 'N', b: 'K' },
		{ id: 'RoadS', a: 'K', b: 'S' },
		{ id: 'Honig', a: 'K', b: 'L' },
		{ id: 'Holz', a: 'N', b: 'L' },
		{ id: 'Hohe', a: 'S', b: 'L' }
	]
};

/** how many bridges there are at this piece of land */
export const count = (year: Year, land: Land) => bridgesOf[year].filter((b) => b.a === land || b.b === land).length;

/** the other end of a bridge, or null if it doesn't begin here */
export const across = (b: Bridge, from: Land): Land | null => (b.a === from ? b.b : b.b === from ? b.a : null);

export interface Walk {
	start: Land;
	/** the bridges in the order in which they were crossed */
	over: string[];
}

/** where the walk has come to */
export function end(year: Year, w: Walk): Land {
	let at = w.start;
	for (const id of w.over) at = across(bridgesOf[year].find((b) => b.id === id)!, at)!;
	return at;
}
/** the bridges that are not used yet */
export const left = (year: Year, w: Walk) => bridgesOf[year].filter((b) => !w.over.includes(b.id));
/** the bridges over which one can go on from here */
export const open = (year: Year, w: Walk) => {
	const at = end(year, w);
	return left(year, w).filter((b) => across(b, at));
};

/** Every walk there is: from every beginning, with every choice, until it gets stuck. */
export function everyWalk(year: Year): Walk[] {
	const all: Walk[] = [];
	const go = (w: Walk) => {
		const on = open(year, w);
		if (!on.length) all.push(w);
		for (const b of on) go({ start: w.start, over: [...w.over, b.id] });
	};
	for (const start of LANDS) go({ start, over: [] });
	return all;
}
