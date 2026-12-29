// Who looks like whom, at ten scales among the 72 portraits of the fifth film
// (scales.json is made by scripts/portrait-scales.py).
import DATA from './scales.json';

/** the same picture cut into so many tiles across and down */
export const sizes: number[] = DATA.sizes;
export const keys: string[] = DATA.keys;

/** Who is closest to this person at the scale number s, and how far away. */
export function closest(who: string, s: number): { who: string; far: number } {
	const i = keys.indexOf(who);
	return { who: keys[DATA.near[i][s]], far: DATA.distance[i][s] };
}

/** The same person several scales in a row: from the scale `from`, `long` of them. */
export function runs(who: string): { who: string; from: number; long: number }[] {
	const out: { who: string; from: number; long: number }[] = [];
	sizes.forEach((_, s) => {
		const near = closest(who, s).who;
		const last = out[out.length - 1];
		if (last?.who === near) last.long++;
		else out.push({ who: near, from: s, long: 1 });
	});
	return out;
}

/** The mean brightness of n × n tiles, from a square picture of `side` pixels in a row: every pixel counts as much as lies in the tile. */
export function average(gray: Float32Array, side: number, n: number): Float32Array {
	const weigh = Array.from({ length: n }, (_, k) => {
		const [a, b] = [(k * side) / n, ((k + 1) * side) / n];
		const list: [number, number][] = [];
		for (let i = Math.floor(a + 1e-9); i < b - 1e-9; i++) list.push([i, (Math.min(i + 1, b) - Math.max(i, a)) / (b - a)]);
		return list;
	});
	const half = new Float32Array(n * side); // first across
	for (let y = 0; y < side; y++) for (let k = 0; k < n; k++) for (const [i, w] of weigh[k]) half[y * n + k] += w * gray[y * side + i];
	const out = new Float32Array(n * n);
	for (let q = 0; q < n; q++) for (const [i, w] of weigh[q]) for (let k = 0; k < n; k++) out[q * n + k] += w * half[i * n + k];
	return out;
}

export function difference(a: Float32Array, b: Float32Array): number {
	let s = 0;
	for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2;
	return Math.sqrt(s);
}
