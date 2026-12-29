// One corner of a polyhedron, cut along an edge and unfolded: the faces that meet there are hinged along
// their common edges, and the hinges open until everything lies in one plane. Laid flat, the angles do
// not fill the full turn: what is missing is Descartes's angle defect (§2.6). Where they add up to more
// than a full turn, as around the tunnel of a picture frame, the last face comes to lie over the first.
import type { Polyhedron, V3 } from './polyhedra';

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => mul(a, 1 / (Math.hypot(...a) || 1));
/** turn p by the angle w about the unit axis k */
const turn = (p: V3, k: V3, w: number): V3 =>
	add(add(mul(p, Math.cos(w)), mul(cross(k, p), Math.sin(w))), mul(k, dot(k, p) * (1 - Math.cos(w))));

/** The faces at one corner, each in the coordinates of its own plane (corner at the origin, first edge along x). */
export interface Corner {
	/** which faces of the solid these are */
	ids: number[];
	/** the angle of each face at the corner, in radians, in order round the corner */
	angles: number[];
	/** the outline of each face; the first point is the corner itself */
	outlines: [number, number][][];
	/** the angle through which each face is folded against the one before it (the first entry is unused) */
	folds: number[];
	/** 2π minus the sum of the angles */
	defect: number;
	/** the plane of the first face, in the coordinates of the solid: along its first edge, across it, and out of the solid */
	plane: [V3, V3, V3];
}

/** Collect the faces round the vertex v, in order (counter-clockwise seen from outside), beginning at the edge to `cut`. */
export function cornerOf(P: Polyhedron, v: number, cut?: number): Corner {
	const at = new Map<number, { loop: number[]; prev: number; id: number }>(); // by the vertex that follows v
	for (const [id, f] of P.faces.entries()) {
		const i = f.indexOf(v);
		if (i < 0) continue;
		const loop = [...f.slice(i), ...f.slice(0, i)];
		at.set(loop[1], { loop, prev: loop[loop.length - 1], id });
	}
	const start = cut !== undefined && at.has(cut) ? cut : [...at.keys()][0];
	const ring: number[][] = [];
	const ids: number[] = [];
	let next = start;
	do {
		const { loop, prev, id } = at.get(next)!;
		ring.push(loop);
		ids.push(id);
		next = prev;
	} while (next !== start && ring.length <= at.size);
	const frames = ring.map((loop) => {
		const o = P.verts[loop[0]];
		const e1 = unit(sub(P.verts[loop[1]], o));
		const last = unit(sub(P.verts[loop[loop.length - 1]], o));
		const n = unit(cross(e1, last));
		return { o, e1, last, n, e2: cross(n, e1), loop };
	});
	const angles = frames.map((f) => Math.acos(Math.max(-1, Math.min(1, dot(f.e1, f.last)))));
	const outlines = frames.map((f) =>
		f.loop.map((w) => {
			const d = sub(P.verts[w], f.o);
			return [dot(d, f.e1), dot(d, f.e2)] as [number, number];
		})
	);
	const folds = frames.map((f, i) => {
		if (i === 0) return 0;
		const p = frames[i - 1];
		return Math.atan2(dot(cross(p.n, f.n), f.e1), dot(p.n, f.n));
	});
	return { ids, angles, outlines, folds, defect: 2 * Math.PI - angles.reduce((a, b) => a + b, 0), plane: [frames[0].e1, frames[0].e2, frames[0].n] };
}

export interface Unfolded {
	/** the outline of each face in space; the first point is the corner, at the origin */
	faces: V3[][];
	/** the edges at the corner, as unit vectors: one more than the faces, since the cut edge counts twice */
	rays: V3[];
	/** which way the gap opens (the middle of the missing angle) */
	gap: V3;
	/** for each face, the axes of its own plane: along its first edge, across it, and out of the solid */
	planes: [V3, V3, V3][];
}

/**
 * The corner with its hinges opened by s: 0 as it is on the solid, 1 flat. The corner is at the origin and
 * points up the z-axis; the cut faces towards −y, so the gap opens there.
 */
export function unfold(c: Corner, s: number): Unfolded {
	const faces: V3[][] = [];
	const rays: V3[] = [];
	const normals: V3[] = [];
	const planes: [V3, V3, V3][] = [];
	let e1: V3 = [1, 0, 0];
	let n: V3 = [0, 0, 1];
	const half = c.angles.reduce((a, b) => a + b, 0) / 2;
	let run = 0;
	let middle: V3 = e1;
	c.angles.forEach((a, i) => {
		n = turn(n, e1, c.folds[i] * (1 - s));
		const e2 = cross(n, e1);
		faces.push(c.outlines[i].map(([x, y]) => add(mul(e1, x), mul(e2, y))));
		normals.push(n);
		planes.push([e1, e2, n]);
		rays.push(e1);
		if (half >= run - 1e-9 && half <= run + a + 1e-9) middle = add(mul(e1, Math.cos(half - run)), mul(e2, Math.sin(half - run)));
		run += a;
		e1 = add(mul(e1, Math.cos(a)), mul(e2, Math.sin(a)));
	});
	rays.push(e1);
	const z = unit(normals.reduce((a, b) => add(a, b), [0, 0, 0] as V3));
	const y = unit(sub(middle, mul(z, dot(middle, z))));
	const x = cross(y, z);
	const to = (p: V3): V3 => [dot(p, x), dot(p, y), dot(p, z)];
	const R = rays.map(to);
	// the middle of the gap: between the two copies of the cut edge, on the side away from the fan
	const mid = add(add(R[0], R[R.length - 1]), [0, -0.25 * s, 0]);
	return { faces: faces.map((f) => f.map(to)), rays: R, gap: unit(mid), planes: planes.map((p) => p.map(to) as [V3, V3, V3]) };
}

/** How the corner sits on its solid: where the axes of the closed corner (`unfold(c, 0)`) point in the coordinates of the solid. */
export function seat(c: Corner): [V3, V3, V3] {
	const [e1, e2, n] = unfold(c, 0).planes[0];
	const [E1, E2, N] = c.plane;
	// the axis number k has the coordinates (e1[k], e2[k], n[k]) in the plane of the first face
	const axis = (k: 0 | 1 | 2): V3 => add(add(mul(E1, e1[k]), mul(E2, e2[k])), mul(N, n[k]));
	return [axis(0), axis(1), axis(2)];
}

/** A point of the arc from a to b (unit vectors less than half a turn apart). */
export function arc(a: V3, b: V3, u: number): V3 {
	const w = Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
	if (w < 1e-6) return a;
	return unit(add(mul(a, Math.sin((1 - u) * w)), mul(b, Math.sin(u * w))));
}

/** Whole numbers for the parts of a whole: each is rounded, and what the rounding gets wrong goes where it does the least harm. */
export function wholes(parts: number[], total: number): number[] {
	const out = parts.map(Math.floor);
	const rest = parts.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0]);
	for (let k = total - out.reduce((a, b) => a + b, 0), i = 0; k > 0; k--, i++) out[rest[i % rest.length][1]]++;
	return out;
}
