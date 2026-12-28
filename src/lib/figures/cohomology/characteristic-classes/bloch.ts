// The two bands of a simple model crystal (Qi, Wu and Zhang, 2006), as in the first film. At each momentum k = (kx, ky) an
// electron is like a spin in the field d(k), so the curvature over a small patch of momenta is half the solid angle that the
// direction of d sweeps out there. Added up over a mesh of triangles, the solid angles of a map from a closed surface to the
// sphere make a whole number of spheres, exactly, however coarse the mesh.
import type { TriMesh } from './mesh';

type V3 = [number, number, number];

/** the field in which the electron with momentum (kx, ky) sits, in the model whose dial stands at m */
export const field = (kx: number, ky: number, m: number): V3 => [Math.sin(kx), Math.sin(ky), m - Math.cos(kx) - Math.cos(ky)];

/** The momenta at which the field vanishes: there the two bands touch and no line can be chosen. */
export function touching(m: number): [number, number][] {
	const near = (x: number) => Math.abs(m - x) < 1e-9;
	if (near(2)) return [[0, 0]];
	if (near(0)) return [[Math.PI, 0], [0, Math.PI]];
	if (near(-2)) return [[Math.PI, Math.PI]];
	return [];
}

/** the solid angle of the triangle with corners in the directions a, b, c; positive if they run anticlockwise seen from outside */
export function solidAngle(a: V3, b: V3, c: V3): number {
	const [x, y, z] = [Math.hypot(...a), Math.hypot(...b), Math.hypot(...c)];
	const det = a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
	const dot = (p: V3, q: V3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
	return 2 * Math.atan2(det, x * y * z + dot(a, b) * z + dot(b, c) * x + dot(c, a) * y);
}

/**
 * The curvature of the band over a mesh of the torus of momenta: `uv` holds (kx, ky) of every corner. Writes each corner's
 * share into `out` (divided by its share of the momenta) and returns the positive and the negative part of the total.
 * The sign follows the paper: the total is 2π for 0 < m < 2.
 */
export function bandCurvature(uv: Float64Array, tri: TriMesh['tri'], m: number, out: Float64Array, cell: number): { pos: number; neg: number } {
	const n = uv.length / 2;
	const d: V3[] = Array.from({ length: n }, (_, i) => field(uv[2 * i], uv[2 * i + 1], m));
	// which way round the triangles run in the plane of momenta
	const at = (i: number) => [uv[2 * tri[i]], uv[2 * tri[i] + 1]];
	const [p, q, r] = [at(0), at(1), at(2)];
	const way = -Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
	out.fill(0);
	let [pos, neg] = [0, 0];
	for (let t = 0; t < tri.length; t += 3) {
		const [a, b, c] = [tri[t], tri[t + 1], tri[t + 2]];
		const F = (way * solidAngle(d[a], d[b], d[c])) / 2;
		if (F > 0) pos += F;
		else neg += F;
		out[a] += F / 3 / cell;
		out[b] += F / 3 / cell;
		out[c] += F / 3 / cell;
	}
	return { pos, neg };
}
