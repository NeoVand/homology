// Two boxes change places: why πₙ is commutative for n ≥ 2 and need not be for n = 1.
// Everything happens in the unit square (or on the unit interval); s runs from 0 to 1:
// shrink until SHRUNK, move until MOVED, grow again.

export type Box = { x: number; y: number; w: number; h: number };
const SHRUNK = 0.24;
const MOVED = 0.76;
/** the size of a box while it travels */
const [SW, SH] = [0.3, 0.32];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);

/** how far each of the three parts has come */
export function parts(s: number) {
	return {
		shrink: ease(clamp(s / SHRUNK)),
		move: ease(clamp((s - SHRUNK) / (MOVED - SHRUNK))),
		grow: ease(clamp((s - MOVED) / (1 - MOVED)))
	};
}

/** The boxes of f and g in the square; x and y are their centres. They go half a turn round each other. */
export function boxes(s: number): [Box, Box] {
	const { shrink, move, grow } = parts(s);
	const small = shrink - grow;
	const w = 0.5 + (SW - 0.5) * small;
	const h = 1 + (SH - 1) * small;
	const a = Math.PI * (1 - move);
	const [dx, dy] = [0.25 * Math.cos(a), -0.27 * Math.sin(a)];
	return [
		{ x: 0.5 + dx, y: 0.5 + dy, w, h },
		{ x: 0.5 - dx, y: 0.5 - dy, w, h }
	];
}

/** The two segments on the line. They can only move towards each other until they touch. */
export function segments(s: number): { f: [number, number]; g: [number, number]; stuck: boolean } {
	const { shrink, move } = parts(s);
	const w = 0.5 + (SW - 0.5) * shrink;
	const step = Math.min(0.25 - SW / 2, 0.5 * move);
	const [f, g] = [0.25 + step, 0.75 - step];
	return { f: [f - w / 2, f + w / 2], g: [g - w / 2, g + w / 2], stuck: step > 0.25 - SW / 2 - 1e-9 };
}
