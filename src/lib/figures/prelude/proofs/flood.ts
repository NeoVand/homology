// Why corners − walls + fields = 2 (from the ninth film): water runs over a little planet, one gate for every new field, and the walls that
// stay closed are a tree. On a torus two walls too many stay closed. Everything here works for any order in which the gates are opened.
import type { World } from './worlds';

export interface Planet {
	/** how many corners and fields there are */
	corners: number;
	fields: number;
	/** every wall: the two corners that it joins … */
	walls: [number, number][];
	/** … and the two fields that it parts */
	sides: [number, number][];
}

/** The walls of a world, from its fields. */
export function planetOf(w: World): Planet {
	const found = new Map<string, number[]>();
	w.fields.forEach((ring, f) =>
		ring.forEach((a, i) => {
			const b = ring[(i + 1) % ring.length];
			const key = `${Math.min(a, b)} ${Math.max(a, b)}`;
			found.set(key, [...(found.get(key) ?? []), f]);
		})
	);
	const walls = [...found.keys()].map((k) => k.split(' ').map(Number) as [number, number]);
	return { corners: w.corners.length, fields: w.fields.length, walls, sides: [...found.values()] as [number, number][] };
}

export interface Flood {
	/** the fields under water, in the order in which they filled */
	wet: number[];
	/** the walls whose gates were opened, in this order */
	open: number[];
}
export const dryLand: Flood = { wet: [], open: [] };

/**
 * What would happen at this wall? 'go': there is water on one side only, and the gate can be opened; 'open': it is open already;
 * 'wet': there is water on both sides; 'dry': there is none.
 */
export type Case = 'go' | 'open' | 'wet' | 'dry';
export function at(p: Planet, f: Flood, wall: number): Case {
	if (f.open.includes(wall)) return 'open';
	const n = p.sides[wall].filter((s) => f.wet.includes(s)).length;
	return n === 1 ? 'go' : n ? 'wet' : 'dry';
}
/** the walls where a gate can be opened now */
export const ready = (p: Planet, f: Flood): number[] => p.walls.flatMap((_, i) => (at(p, f, i) === 'go' ? [i] : []));
/** the field that gets wet when this gate is opened */
export const behind = (p: Planet, f: Flood, wall: number) => p.sides[wall].find((s) => !f.wet.includes(s))!;
export function openGate(p: Planet, f: Flood, wall: number): Flood {
	return at(p, f, wall) === 'go' ? { wet: [...f.wet, behind(p, f, wall)], open: [...f.open, wall] } : f;
}
export const closed = (p: Planet, f: Flood): number[] => p.walls.flatMap((_, i) => (f.open.includes(i) ? [] : [i]));

/** Into how many pieces do these walls fall apart? (A corner without a wall is a piece of its own.) */
export function pieces(p: Planet, walls: number[]): number {
	const root = Array.from({ length: p.corners }, (_, i) => i);
	const top = (x: number): number => (root[x] === x ? x : (root[x] = top(root[x])));
	for (const w of walls) root[top(p.walls[w][0])] = top(p.walls[w][1]);
	return new Set(root.map((_, i) => top(i))).size;
}

export interface Step {
	wall: number;
	from: number;
	/** the new corner to which the wall leads */
	to: number;
	/** how many walls lie between this one and the beginning */
	depth: number;
}
/** Follow the walls from one corner: each step takes a wall to a new corner. What is left over are walls that only lead to old ones. */
export function follow(p: Planet, walls: number[], from: number): { steps: Step[]; over: number[] } {
	const seen = new Map([[from, 0]]);
	const steps: Step[] = [];
	for (let queue = [from]; queue.length; ) {
		const c = queue.shift()!;
		for (const w of walls) {
			const [a, b] = p.walls[w];
			const to = a === c ? b : b === c ? a : -1;
			if (to < 0 || seen.has(to)) continue;
			seen.set(to, seen.get(c)! + 1);
			steps.push({ wall: w, from: c, to, depth: seen.get(c)! });
			queue.push(to);
		}
	}
	const used = new Set(steps.map((s) => s.wall));
	return { steps, over: walls.filter((w) => !used.has(w)) };
}

/** one wall of a ring, and whether it is walked from its first corner to its second */
export interface Piece {
	wall: number;
	forward: boolean;
}
/** the shortest way through these walls from one corner to another */
function way(p: Planet, walls: number[], from: number, to: number): Piece[] | null {
	const came = new Map<number, Piece | null>([[from, null]]);
	for (let queue = [from]; queue.length; ) {
		const c = queue.shift()!;
		if (c === to) break;
		for (const w of walls) {
			const [a, b] = p.walls[w];
			for (const [x, y] of [[a, b], [b, a]])
				if (x === c && !came.has(y)) {
					came.set(y, { wall: w, forward: x === a });
					queue.push(y);
				}
		}
	}
	if (!came.has(to)) return null;
	const back: Piece[] = [];
	for (let c = to, q = came.get(c); q; c = p.walls[q.wall][q.forward ? 0 : 1], q = came.get(c)) back.push(q);
	return back.reverse();
}
/** Two shortest rings among these walls that are not the same ring (fewer, if there are no two). Each is walked round once. */
export function rings(p: Planet, walls: number[]): Piece[][] {
	const all: Piece[][] = [];
	for (const w of walls) {
		const [a, b] = p.walls[w];
		const rest = way(p, walls.filter((x) => x !== w), b, a);
		if (rest) all.push([{ wall: w, forward: true }, ...rest]);
	}
	const key = (r: Piece[]) => r.map((q) => q.wall).sort((x, y) => x - y).join(' ');
	all.sort((x, y) => x.length - y.length || (key(x) < key(y) ? -1 : 1));
	const second = all.find((r) => key(r) !== key(all[0]));
	return [...all.slice(0, 1), ...(second ? [second] : [])];
}

/** Do these walls keep the water from getting from one field to another, when all the other gates are open? */
export function parts(p: Planet, ring: number[]): boolean {
	const seen = new Set([0]);
	for (let queue = [0]; queue.length; ) {
		const f = queue.pop()!;
		p.sides.forEach(([a, b], w) => {
			const to = a === f ? b : b === f ? a : -1;
			if (to < 0 || seen.has(to) || ring.includes(w)) return;
			seen.add(to);
			queue.push(to);
		});
	}
	return seen.size < p.fields;
}
