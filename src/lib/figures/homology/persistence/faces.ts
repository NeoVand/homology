// The 72 portraits of the book as 72 points with 784 coordinates (faces.json is made by scripts/portrait-cloud.py).
import DATA from './faces.json';
import TILES from './tiles.json';
import GRAYS from '$lib/three/grays.json';

/** how bright the 28 × 28 tiles of a few of them are, row by row */
export const grays = { ...GRAYS, ...TILES };

export const keys: string[] = DATA.keys;
export const n = keys.length;
/** the widest shadow of the cloud in three dimensions, and a narrow one in two */
export const shadow = DATA.shadow as [number, number, number][];
export const poor = DATA.poor as [number, number][];
/** the widest shadow in the plane, spread out until nobody hides anybody: for a wide picture and for a tall one */
export const map = DATA.map as [number, number][];
export const tall = DATA.tall as [number, number][];

/** The distance between two portraits in the space with 784 dimensions. */
export function distance(i: number, j: number): number {
	if (i === j) return 0;
	const [a, b] = i > j ? [i, j] : [j, i];
	return DATA.distances[(a * (a - 1)) / 2 + b] / 100;
}

/** Everybody else, the closest first. */
export const closest = (i: number) => keys.map((_, j) => j).filter((j) => j !== i).sort((a, b) => distance(i, a) - distance(i, b));

export interface Edge {
	i: number;
	j: number;
	d: number;
	/** how many separate pieces there are once this edge is in */
	pieces: number;
}

/** All pairs at most `far` apart, the closest first. */
export function edges(far: number): Edge[] {
	const list: Edge[] = [];
	for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (distance(i, j) <= far) list.push({ i, j, d: distance(i, j), pieces: n });
	list.sort((a, b) => a.d - b.d);
	const up = keys.map((_, i) => i);
	const root = (x: number): number => (up[x] === x ? x : (up[x] = root(up[x])));
	let pieces = n;
	for (const e of list) {
		const [a, b] = [root(e.i), root(e.j)];
		if (a !== b) {
			up[a] = b;
			pieces--;
		}
		e.pieces = pieces;
	}
	return list;
}

/** The triangles whose three sides are among these edges, each with the length of its longest side, the smallest first. */
export function triangles(list: Edge[]): { corners: [number, number, number]; d: number }[] {
	const has = new Map(list.map((e) => [e.i * n + e.j, e.d]));
	const out: { corners: [number, number, number]; d: number }[] = [];
	for (const { i, j, d } of list)
		for (let k = 0; k < j; k++) {
			const [a, b] = [has.get(i * n + k), has.get(j * n + k)];
			if (a !== undefined && b !== undefined) out.push({ corners: [i, j, k], d: Math.max(a, b, d) });
		}
	return out.sort((a, b) => a.d - b.d);
}
