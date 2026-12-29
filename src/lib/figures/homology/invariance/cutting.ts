// One torus, cut into triangles in more than one way (from the fourth film): n places the long way round, m round the
// tube, a diagonal in every piece, and as crooked as one likes. What it is glued from decides its homology, so we calculate.
import { SimplicialComplex } from '$lib/math/complex';
import { homology, type HomologyGroup } from '$lib/math/homology';

/** between 0 and 1, always the same for the same numbers (the film's own) */
const rnd = (i: number, k = 0) => {
	const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453;
	return x - Math.floor(x);
};

export interface Cutting {
	n: number;
	m: number;
	/** from (u, v) to (u, v) on the torus, u once the long way round and v once round the tube */
	edges: [number, number, number, number][];
	/** the corners of every triangle, by number, and where they lie */
	triangles: [number, number, number][];
	where: [number, number][][];
}

/** `crooked` is how far a corner may be from its place in the even net, in steps of the net; with `seed` one gets another. */
export function cutting(n: number, m: number, crooked = 0, seed = 0): Cutting {
	const name = (i: number, k: number) => (((i % n) + n) % n) * m + (((k % m) + m) % m);
	const at = (i: number, k: number): [number, number] => {
		const c = name(i, k) + 1000 * seed;
		return [(i + crooked * (rnd(c, 1) - 0.5)) / n, (k + crooked * (rnd(c, 2) - 0.5)) / m];
	};
	const edges: Cutting['edges'] = [];
	const triangles: Cutting['triangles'] = [];
	const where: Cutting['where'] = [];
	for (let i = 0; i < n; i++)
		for (let k = 0; k < m; k++) {
			edges.push([...at(i, k), ...at(i + 1, k)], [...at(i, k), ...at(i, k + 1)], [...at(i, k), ...at(i + 1, k + 1)]);
			for (const [a, b] of [
				[[1, 0], [1, 1]],
				[[1, 1], [0, 1]]
			]) {
				triangles.push([name(i, k), name(i + a[0], k + a[1]), name(i + b[0], k + b[1])]);
				where.push([at(i, k), at(i + a[0], k + a[1]), at(i + b[0], k + b[1])]);
			}
		}
	return { n, m, edges, triangles, where };
}

export const complexOf = (c: Cutting) => new SimplicialComplex(c.triangles);

/** V, E and F, and the homology with whole numbers, calculated from the list of triangles alone. */
export function answer(c: Cutting): { V: number; E: number; F: number; H: HomologyGroup[] } {
	const K = complexOf(c);
	const [V, E, F] = K.fVector;
	return { V, E, F, H: homology(K, 'Z') };
}

/** The two cuttings of the film, with what comes out (the test calculates it again). */
export const opening = (): [Cutting, Cutting] => [cutting(7, 4), cutting(14, 8, 0.32)];
export const TORUS: HomologyGroup[] = [
	{ rank: 1, torsion: [] },
	{ rank: 2, torsion: [] },
	{ rank: 1, torsion: [] }
];
