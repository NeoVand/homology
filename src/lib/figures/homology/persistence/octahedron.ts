// The Rips complex of six evenly spaced points on the unit circle, for √3/2 ≤ r < 1: every pair is
// joined except opposite points. Raise the points 0, 2, 4 by √2 and it stands up as a regular
// octahedron, whose shadow on the plane is the flat drawing we started from.

export const LIFT = Math.SQRT2;

/** where point k lies on the page */
export const onPage = (k: number): [number, number] => [Math.cos((k * Math.PI) / 3), Math.sin((k * Math.PI) / 3)];

/** its height above the page once the complex has been stood up, if the lower triangle hovers at `base` */
export const height = (k: number, base = 0) => base + (k % 2 === 0 ? LIFT : 0);

export const joined = (i: number, j: number) => i !== j && (i + 3) % 6 !== j;

export const edges: [number, number][] = [];
export const triangles: [number, number, number][] = [];
for (let i = 0; i < 6; i++)
	for (let j = i + 1; j < 6; j++) {
		if (!joined(i, j)) continue;
		edges.push([i, j]);
		for (let k = j + 1; k < 6; k++) if (joined(i, k) && joined(j, k)) triangles.push([i, j, k]);
	}
