// From a PD code back to a picture. The code says which strand pieces meet at
// each crossing, and in what order round it, and that already fixes the planar
// graph of the diagram and its faces. Put one face outside, its boundary on a
// circle, and every other crossing, edge and face at the average of its
// neighbours (Tutte's embedding): the graph lies in the plane with nothing
// crossing that should not. The picture is crowded in the middle; letting it
// repel itself flat (scripts/knot-shapes.ts) spreads it out.
import { diagramFromPD, strands, type PD, type V2, type V3 } from './diagram';

/** the faces of a diagram, each as its corners [crossing, slot] in order, with the face on the left hand as you walk */
export function facesOf(pd: PD[]): [number, number][][] {
	const ends = new Map<number, [number, number][]>();
	pd.forEach((x, c) => x.forEach((e, s) => ends.set(e, [...(ends.get(e) ?? []), [c, s]])));
	const seen = new Set<string>();
	const faces: [number, number][][] = [];
	pd.forEach((_, c0) => {
		for (let s0 = 0; s0 < 4; s0++) {
			if (seen.has(`${c0},${s0}`)) continue;
			const face: [number, number][] = [];
			let c = c0;
			let s = s0;
			while (!seen.has(`${c},${s}`)) {
				seen.add(`${c},${s}`);
				face.push([c, s]);
				// out along slot s, in at the other end of that edge, then on along the slot to its right
				const [p, q] = ends.get(pd[c][s])!;
				const [c1, s1] = p[0] === c && p[1] === s ? q : p;
				c = c1;
				s = (s1 + 3) % 4;
			}
			faces.push(face);
		}
	});
	return faces;
}

/** a knot in space whose shadow has the given PD code; `outer` picks the face left outside (by default the largest) */
export function planarKnot(pd: PD[], outer?: number, h = 0.12): V3[][] {
	const n = pd.length;
	const faces = facesOf(pd);
	const out = outer ?? faces.reduce((best, f, i) => (f.length > faces[best].length ? i : best), 0);
	// vertices: crossings 0…n−1, edges n…3n−1 (edge label e at n + e − 1), faces after them
	const edge = (e: number) => n + e - 1;
	const near: number[][] = Array.from({ length: 3 * n + faces.length }, () => []);
	const join = (a: number, b: number) => (near[a].push(b), near[b].push(a));
	pd.forEach((x, c) => x.forEach((e) => join(c, edge(e))));
	faces.forEach((f, i) => {
		if (i === out) return;
		for (const [c, s] of f) {
			join(3 * n + i, c);
			join(3 * n + i, edge(pd[c][s]));
		}
	});
	const at: V2[] = near.map(() => [0, 0]);
	const rim = faces[out].flatMap(([c, s]) => [c, edge(pd[c][s])]);
	// walking with the outer face on the left goes clockwise round everything else
	rim.forEach((v, i) => (at[v] = [Math.cos((-2 * Math.PI * i) / rim.length), Math.sin((-2 * Math.PI * i) / rim.length)]));
	const fixed = new Set(rim);
	for (let k = 0; k < 4000; k++)
		near.forEach((ns, v) => {
			if (fixed.has(v) || !ns.length) return;
			at[v] = [ns.reduce((a, u) => a + at[u][0], 0) / ns.length, ns.reduce((a, u) => a + at[u][1], 0) / ns.length];
		});
	// follow the knot: edge 1, the crossing where it ends, edge 2, …
	const D = diagramFromPD(pd);
	const ending = new Map<number, V3>();
	pd.forEach((x, c) => {
		const { under, over } = strands(x, D.signs[c]);
		ending.set(under[0], [...at[c], -h]);
		ending.set(over[0], [...at[c], h]);
	});
	let pts: V3[] = [];
	for (let e = 1; e <= 2 * n; e++) pts.push([...at[edge(e)], 0], ending.get(e)!);
	// round the corners off (Chaikin)
	for (let k = 0; k < 4; k++)
		pts = pts.flatMap((p, i) => {
			const q = pts[(i + 1) % pts.length];
			return [p.map((x, d) => 0.75 * x + 0.25 * q[d]) as V3, p.map((x, d) => 0.25 * x + 0.75 * q[d]) as V3];
		});
	return [pts];
}
