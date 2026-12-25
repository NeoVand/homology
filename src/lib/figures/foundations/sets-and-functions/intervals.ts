// The arithmetic behind the two interval figures of 1.1: which numbers an interval holds, how it is
// written, and the numbers 0.9, 0.99, 0.999, … that creep up on 1.

/** An end of an interval: a whole number, or null when the interval goes on for ever that way. */
export interface Interval {
	a: number | null;
	b: number | null;
	/** does the end itself belong? (an endless side never has one) */
	inA: boolean;
	inB: boolean;
}

export type Kind = 'closed' | 'open' | 'right-open' | 'left-open' | 'endless-right' | 'endless-left';

export function kindOf(i: Interval): Kind {
	if (i.b === null) return 'endless-right';
	if (i.a === null) return 'endless-left';
	if (i.inA) return i.inB ? 'closed' : 'right-open';
	return i.inB ? 'left-open' : 'open';
}

export function contains(i: Interval, x: number): boolean {
	const left = i.a === null || x > i.a || (i.inA && x === i.a);
	const right = i.b === null || x < i.b || (i.inB && x === i.b);
	return left && right;
}

/** e.g. [1, 4) */
export function bracketTex(i: Interval): string {
	const l = i.a !== null && i.inA ? '[' : '(';
	const r = i.b !== null && i.inB ? ']' : ')';
	return `${l}${i.a ?? String.raw`-\infty`},\\,${i.b ?? String.raw`\infty`}${r}`;
}

/** e.g. 1 \le x \lt 4, with any TeX in the place of x */
export function conditionTex(i: Interval, x = 'x'): string {
	const left = i.a === null ? '' : `${i.a} ${i.inA ? String.raw`\le` : String.raw`\lt`} `;
	const right = i.b === null ? '' : ` ${i.inB ? String.raw`\le` : String.raw`\lt`} ${i.b}`;
	// an endless interval has one condition, and it reads better with x in front
	if (i.b === null && i.a !== null) return `${x} ${i.inA ? String.raw`\ge` : String.raw`\gt`} ${i.a}`;
	return `${left}${x}${right}`;
}

/** 1 − 10^(−n) written out: 0, 0.9, 0.99, … As text, so that no digit is lost to rounding. */
export function nines(n: number): string {
	return n <= 0 ? '0' : `0.${'9'.repeat(n)}`;
}

/** The number half-way between nines(n) and 1: 0.5, 0.95, 0.995, … */
export function halfway(n: number): string {
	return `0.${'9'.repeat(Math.max(0, n))}5`;
}

export interface Tick {
	key: string;
	/** distance from 1 on the screen, in pixels */
	px: number;
	/** 0 … 1: how far the tick has come out of the crowd */
	grown: number;
	/** the decade it belongs to; j = 1 is the number nines(n), j = 5 is halfway(n − 1) */
	n: number;
	j: number;
}

/**
 * The ticks 1 − j·10^(−n) that a window of `width` pixels to the left of 1 shows, when the distance
 * from 0 to 1 would be unit·10^zoom pixels long. The picture at zoom + 1 is the picture at zoom.
 */
export function ticksNearOne(zoom: number, unit: number, width: number, finest = 3): Tick[] {
	const out: Tick[] = [];
	for (let n = Math.max(1, Math.floor(zoom) - 1); ; n++) {
		const step = unit * Math.pow(10, zoom - n);
		if (step < finest) break;
		for (let j = 1; j <= 9; j++) {
			const px = j * step;
			if (px > width) break;
			out.push({ key: `${n}.${j}`, px, grown: Math.min(1, (step - finest) / 22), n, j });
		}
	}
	return out;
}
