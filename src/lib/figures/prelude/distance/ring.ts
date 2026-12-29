// The cloud of the fifth film: twenty points. Nobody has drawn a ring here; it is only in the distances.
import { RipsPH, type Pt } from '$lib/figures/homology/persistence/ph';

// prettier-ignore
export const points: Pt[] = [
	[2.0455, 0.3927], [2.691, 0.9758], [1.9847, 1.3233], [1.3644, 1.083], [1.5367, 2.3023], [-0.2837, 2.1891], [-1.0801, 2.3369],
	[-1.957, 1.7187], [-1.3855, 1.3115], [-2.0115, 0.4036], [-2.9234, -0.1985], [-2.5713, -1.3281], [-1.5301, -0.6012], [-1.4, -1.6273],
	[-1.4524, -2.3083], [0.1111, -1.8048], [0.5412, -2.2859], [1.7403, -2.0197], [2.0246, -0.972], [1.7216, -0.4164]
];

const ph = new RipsPH(points);

/** all pairs of neighbours, the closest first; three who are all neighbours of each other make a small face */
export const pairs = Array.from(ph.eR, (r, i) => ({ a: ph.eU[i], b: ph.eV[i], d: 2 * r }));
export const faces = Array.from(ph.tR, (r, i) => ({ corners: [ph.tA[i], ph.tB[i], ph.tC[i]], d: 2 * r }));

export interface Ring {
	/** the distance at which it opens and the one at which it closes */
	from: number;
	to: number;
	/** the pairs of neighbours it is made of */
	way: [number, number][];
}
/** the rings that ever appear, by the distance at which they open */
export const rings: Ring[] = ph.bars.filter((b) => b.dim === 1).map((b) => ({ from: 2 * b.birth, to: 2 * b.death, way: ph.cycle(b) }));

/** how many separate pieces there are when points at most d apart are joined */
export const pieces = (d: number) => ph.bars.filter((b) => b.dim === 0 && 2 * b.death > d).length;
