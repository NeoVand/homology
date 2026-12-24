// Geometry of the figure "Lay it flat" (§3.1): a straw, a pair of trousers and a
// T-shirt, each as a disk with holes that has been folded into shape. Every
// garment is cut into cells, one around each hole of the flat disk. A cell is a
// fan of threads running from the rim of its hole to its outline, and each
// thread knows where it lies when the garment is worn and when it is spread out
// flat. Neighbouring cells share their threads' end points along the seams, so
// the pieces fit without cracks at every moment in between.

export type Vec = [number, number, number];
export type GarmentId = 'straw' | 'trousers' | 'tshirt';

/** One thread of cloth: from the hole's rim (s = 0) to the cell's outline (s = 1). */
interface Thread {
	/** flat ends (x, z) */
	f0: [number, number];
	f1: [number, number];
	/** worn: a curve from w0 to w1 pulled towards the control point wq */
	w0: Vec;
	wq: Vec;
	w1: Vec;
}

export interface Cell {
	/** centre of the cell's hole in the flat disk (x, z) */
	centre: [number, number];
	threads: Thread[]; // closed: the last equals the first
}

export interface Rim {
	/** which opening this is */
	id: string;
	/** true for the rim that becomes the outer edge of the flat disk */
	outer: boolean;
	worn: Vec[];
	flat: Vec[];
	/** where the rim's name stands: worn, and flat */
	labelWorn: Vec;
	labelFlat: Vec;
}

export interface Garment {
	cells: Cell[];
	rims: Rim[];
	/** how far the flat sheet is tipped towards the reader (radians about the x-axis), so that its outside shows */
	tilt: number;
}

/** radius of the flat disk */
export const FLAT_R = 1.85;
/** how strongly a worn thread is pulled towards its control point */
const PULL = 2.2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const TAU = 2 * Math.PI;

/** A point of a worn thread: a rational quadratic curve, so that it hugs its control point (an armpit, a crotch). */
function wornPoint(t: Thread, s: number, out: Vec): Vec {
	const a = (1 - s) * (1 - s);
	const b = 2 * PULL * s * (1 - s);
	const c = s * s;
	const w = a + b + c;
	for (let k = 0; k < 3; k++) out[k] = (a * t.w0[k] + b * t.wq[k] + c * t.w1[k]) / w;
	return out;
}

/** The point at s along a thread, while the garment is flattened from tau = 0 (worn) to tau = 1 (flat). */
export function threadPoint(t: Thread, s: number, tau: number, out: Vec): Vec {
	wornPoint(t, s, out);
	out[0] = lerp(out[0], lerp(t.f0[0], t.f1[0], s), tau);
	out[1] = lerp(out[1], 0, tau);
	out[2] = lerp(out[2], lerp(t.f0[1], t.f1[1], s), tau);
	return out;
}

/** One stretch of a cell's outline: flat points, and where each lies when worn. */
type Outline = { flat: [number, number]; worn: Vec }[];

/** Build a cell from its outline (in order round the hole, closed) and the worn rim and waypoint for each direction. */
function makeCell(centre: [number, number], rho: number, outline: Outline, rim: (th: number) => Vec, way: (th: number) => Vec): Cell {
	const pts = [...outline, outline[0]];
	return {
		centre,
		threads: pts.map((p) => {
			const th = Math.atan2(p.flat[1] - centre[1], p.flat[0] - centre[0]);
			return {
				f0: [centre[0] + rho * Math.cos(th), centre[1] + rho * Math.sin(th)],
				f1: p.flat,
				w0: rim(th),
				wq: way(th),
				w1: p.worn
			};
		})
	};
}

const steps = (n: number) => Array.from({ length: n }, (_, i) => i / n);
const ring = (n: number, f: (th: number) => Vec) => Array.from({ length: n + 1 }, (_, i) => f((TAU * (i % n)) / n));
const flatRing = (n: number, c: [number, number], r: number) => ring(n, (th) => [c[0] + r * Math.cos(th), 0, c[1] + r * Math.sin(th)]);
const RIM = 120;

function straw(): Garment {
	const r = 0.5;
	const h = 1.35;
	const rho = 0.5;
	const at = (y: number) => (th: number): Vec => [r * Math.cos(th), y, r * Math.sin(th)];
	const outline: Outline = steps(RIM).map((x) => ({ flat: [FLAT_R * Math.cos(TAU * x), FLAT_R * Math.sin(TAU * x)], worn: at(h)(TAU * x) }));
	return {
		cells: [makeCell([0, 0], rho, outline, at(-h), at(0))],
		rims: [
			{ id: 'top', outer: true, worn: ring(RIM, at(h)), flat: flatRing(RIM, [0, 0], FLAT_R), labelWorn: [1.05, h, 0], labelFlat: [0, 0, -(FLAT_R + 0.2)] },
			{ id: 'bottom', outer: false, worn: ring(RIM, at(-h)), flat: flatRing(RIM, [0, 0], rho), labelWorn: [1.15, -h, 0], labelFlat: [0, 0, -(rho + 0.2)] }
		],
		tilt: -1.3
	};
}

function trousers(): Garment {
	const rho = 0.36;
	const d = 0.88; // flat: the cuffs' centres at (±d, 0)
	const [wx, wz, top] = [0.8, 0.46, 1.3]; // the waist
	const crotch = 0.12;
	const [cx, cuff, bottom] = [0.66, 0.34, -1.45];
	const waist = (ph: number): Vec => [wx * Math.cos(ph), top, wz * Math.sin(ph)];
	// the seam from the front of the waist down between the legs and up the back
	const seam = (q: number): Vec => {
		const a = Math.abs(q);
		const z = a < 0.45 ? wz * Math.sin((a / 0.45) * (Math.PI / 2)) : wz;
		const y = a < 0.45 ? crotch + 0.42 * (1 - Math.cos((a / 0.45) * (Math.PI / 2))) : lerp(crotch + 0.42, top, (a - 0.45) / 0.55);
		return [0, y, Math.sign(q) * z];
	};
	const n = 60;
	const leg = (side: 1 | -1): Cell => {
		const outline: Outline = [];
		// the half of the waist on this side, from front (z > 0) to back when side = −1 and back to front when side = 1
		for (const x of steps(n)) {
			const ph = side === 1 ? lerp(-Math.PI / 2, Math.PI / 2, x) : lerp(Math.PI / 2, 1.5 * Math.PI, x);
			outline.push({ flat: [FLAT_R * Math.cos(ph), FLAT_R * Math.sin(ph)], worn: waist(ph) });
		}
		for (const x of steps(n)) {
			const q = side === 1 ? 1 - 2 * x : 2 * x - 1;
			outline.push({ flat: [0, FLAT_R * q], worn: seam(q) });
		}
		const c = side * cx;
		return makeCell(
			[side * d, 0],
			rho,
			outline,
			(th) => [c + cuff * Math.cos(th), bottom, cuff * Math.sin(th)],
			(th) => [side * 0.45 + 0.42 * Math.cos(th), 0.02, 0.44 * Math.sin(th)]
		);
	};
	const cuffRim = (side: 1 | -1, id: string): Rim => ({
		id,
		outer: false,
		worn: ring(RIM, (th) => [side * cx + cuff * Math.cos(th), bottom, cuff * Math.sin(th)]),
		flat: flatRing(RIM, [side * d, 0], rho),
		labelWorn: [side * 1.55, bottom, 0],
		labelFlat: [side * d, 0, -(rho + 0.2)]
	});
	return {
		cells: [leg(1), leg(-1)],
		rims: [
			{ id: 'waist', outer: true, worn: ring(RIM, waist), flat: flatRing(RIM, [0, 0], FLAT_R), labelWorn: [1.3, top, 0], labelFlat: [0, 0, -(FLAT_R + 0.2)] },
			cuffRim(-1, 'left'),
			cuffRim(1, 'right')
		],
		tilt: -1.3
	};
}

function tshirt(): Garment {
	const rn = 0.34; // flat: neck in the middle, sleeves at (±d, 0)
	const rs = 0.32;
	const d = 1.18;
	const X = 0.6; // the flat seams x = ±X between the neck and the sleeves
	const zX = Math.sqrt(FLAT_R * FLAT_R - X * X);
	const [hx, hz, hem] = [0.74, 0.4, -1.3];
	const [sx, sy] = [0.6, 0.98]; // the shoulder point
	const phX = Math.atan2(zX, X);
	const hemAt = (ph: number): Vec => [hx * Math.cos(ph), hem, hz * Math.sin(ph)];
	const end = hemAt(phX);
	// the line from the front hem over the shoulder and down the back
	const line = (side: 1 | -1, q: number): Vec => {
		const a = Math.abs(q);
		const drop = 0.5;
		if (a < 0.4) {
			const w = (a / 0.4) * (Math.PI / 2);
			return [side * lerp(sx, 0.56, a / 0.4), sy - drop * (1 - Math.cos(w)), Math.sign(q) * 0.37 * Math.sin(w)];
		}
		const x = (a - 0.4) / 0.6;
		return [side * lerp(0.56, end[0], x), lerp(sy - drop, hem, x), Math.sign(q) * lerp(0.37, end[2], x)];
	};
	const n = 48;
	const neck: Outline = [];
	for (const x of steps(n)) neck.push({ flat: [X, lerp(-zX, zX, x)], worn: line(1, 2 * x - 1) });
	for (const x of steps(n)) {
		const ph = lerp(phX, Math.PI - phX, x);
		neck.push({ flat: [FLAT_R * Math.cos(ph), FLAT_R * Math.sin(ph)], worn: hemAt(ph) });
	}
	for (const x of steps(n)) neck.push({ flat: [-X, lerp(zX, -zX, x)], worn: line(-1, 1 - 2 * x) });
	for (const x of steps(n)) {
		const ph = lerp(Math.PI + phX, TAU - phX, x);
		neck.push({ flat: [FLAT_R * Math.cos(ph), FLAT_R * Math.sin(ph)], worn: hemAt(ph) });
	}
	const neckRim = (th: number): Vec => [0.27 * Math.cos(th), 1.1 - 0.07 * Math.sin(th), 0.2 * Math.sin(th)];
	// the sleeves: they leave the shoulder outwards and a little down
	const dir = 0.62;
	const [cs, sn] = [Math.cos(dir), Math.sin(dir)];
	const cuffC: [number, number] = [1.36, 0.42];
	const cuffR = 0.25;
	// th = 0 points away from the neck when flat: under the arm when worn
	const cuffAt = (side: 1 | -1) => (th: number): Vec => {
		const c = side * Math.cos(th);
		return [side * (cuffC[0] - cuffR * c * sn), cuffC[1] - cuffR * c * cs, cuffR * Math.sin(th)];
	};
	const sleeve = (side: 1 | -1): Cell => {
		const outline: Outline = [];
		for (const x of steps(n)) {
			const ph = side === 1 ? lerp(-phX, phX, x) : lerp(Math.PI - phX, Math.PI + phX, x);
			outline.push({ flat: [FLAT_R * Math.cos(ph), FLAT_R * Math.sin(ph)], worn: hemAt(ph) });
		}
		for (const x of steps(n)) {
			const q = side === 1 ? 1 - 2 * x : 2 * x - 1;
			outline.push({ flat: [side * X, zX * q], worn: line(side, q) });
		}
		return makeCell([side * d, 0], rs, outline, cuffAt(side), (th) => {
			const c = side * Math.cos(th);
			return [side * (0.74 - 0.04 * c), 0.62 - 0.32 * c, 0.34 * Math.sin(th)];
		});
	};
	return {
		cells: [
			makeCell([0, 0], rn, neck, neckRim, (th) => [0.4 * Math.cos(th), 0.98 - 0.1 * Math.abs(Math.sin(th)), 0.36 * Math.sin(th)]),
			sleeve(1),
			sleeve(-1)
		],
		rims: [
			{ id: 'hem', outer: true, worn: ring(RIM, hemAt), flat: flatRing(RIM, [0, 0], FLAT_R), labelWorn: [1.25, hem, 0], labelFlat: [0, 0, FLAT_R + 0.2] },
			{ id: 'neck', outer: false, worn: ring(RIM, neckRim), flat: flatRing(RIM, [0, 0], rn), labelWorn: [0, 1.45, 0], labelFlat: [0, 0, rn + 0.2] },
			{ id: 'lsleeve', outer: false, worn: ring(RIM, cuffAt(-1)), flat: flatRing(RIM, [-d, 0], rs), labelWorn: [-1.72, 0.02, 0], labelFlat: [-d, 0, rs + 0.2] },
			{ id: 'rsleeve', outer: false, worn: ring(RIM, cuffAt(1)), flat: flatRing(RIM, [d, 0], rs), labelWorn: [1.72, 0.02, 0], labelFlat: [d, 0, rs + 0.2] }
		],
		tilt: 1.1
	};
}

export const garments: Record<GarmentId, Garment> = { straw: straw(), trousers: trousers(), tshirt: tshirt() };

// ── a mesh that can be flattened ────────────────────────────────────────────

/** The cloth as one triangle mesh; `place(tau)` rewrites positions and normals in place. */
export interface ClothMesh {
	positions: Float32Array;
	normals: Float32Array;
	uvs: Float32Array;
	index: number[];
	/** for each vertex, the first vertex lying at the same place in the cloth (seams) */
	weld: Int32Array;
	place(tau: number): void;
}

/**
 * The pattern on the cloth: rings round each hole that merge into rings round
 * all of them, and threads crossing the rings at right angles. They are the
 * level lines of Σ log|z − cⱼ| and of Σ arg(z − cⱼ) over the holes cⱼ; the
 * angles are measured so that nothing jumps inside a cell, and from one cell to
 * the next the first number changes by whole turns only.
 */
function weave(g: Garment, k: number, along: number, x: number, z: number): [number, number] {
	let turns = 0;
	let level = 0;
	g.cells.forEach((c, j) => {
		const dx = x - c.centre[0];
		const dz = z - c.centre[1];
		level += Math.log(Math.hypot(dx, dz));
		const th = Math.atan2(dz, dx);
		if (j === k) {
			// follow the threads once round: the angle grows with `along`
			const t0 = g.cells[k].threads[0];
			const th0 = Math.atan2(t0.f1[1] - c.centre[1], t0.f1[0] - c.centre[0]);
			let d = (((th - th0) % TAU) + TAU) % TAU;
			if (along < 0.25 && d > Math.PI * 1.5) d -= TAU;
			if (along > 0.75 && d < Math.PI * 0.5) d += TAU;
			turns += th0 + d;
		} else {
			const away = Math.atan2(g.cells[k].centre[1] - c.centre[1], g.cells[k].centre[0] - c.centre[0]);
			turns += away + (((((th - away + Math.PI) % TAU) + TAU) % TAU) - Math.PI);
		}
	});
	return [turns / TAU, level];
}

export function clothMesh(g: Garment, rows = 40): ClothMesh {
	const counts = g.cells.map((c) => c.threads.length);
	const total = counts.reduce((a, n) => a + n * (rows + 1), 0);
	const positions = new Float32Array(3 * total);
	const normals = new Float32Array(3 * total);
	const uvs = new Float32Array(2 * total);
	const weld = new Int32Array(total);
	const index: number[] = [];
	const seen = new Map<string, number>();
	let base = 0;
	const starts: number[] = [];
	let lo = Infinity;
	let hi = -Infinity;
	for (const [k, c] of g.cells.entries()) {
		starts.push(base);
		const n = counts[k];
		for (let j = 0; j <= rows; j++)
			for (let i = 0; i < n; i++) {
				const v = base + j * n + i;
				const t = c.threads[i];
				const s = j / rows;
				const [a, b] = weave(g, k, i / (n - 1), lerp(t.f0[0], t.f1[0], s), lerp(t.f0[1], t.f1[1], s));
				uvs[2 * v] = a;
				uvs[2 * v + 1] = b;
				lo = Math.min(lo, b);
				hi = Math.max(hi, b);
				const key = `${lerp(t.f0[0], t.f1[0], s).toFixed(5)},${lerp(t.f0[1], t.f1[1], s).toFixed(5)}`.replace(/-0\.00000/g, '0.00000');
				if (!seen.has(key)) seen.set(key, v);
				weld[v] = seen.get(key)!;
				if (i < n - 1 && j < rows) index.push(v, v + n, v + 1, v + 1, v + n, v + n + 1);
			}
		base += n * (rows + 1);
	}
	for (let v = 0; v < total; v++) uvs[2 * v + 1] = (uvs[2 * v + 1] - lo) / (hi - lo);
	const p: Vec = [0, 0, 0];
	const place = (tau: number) => {
		g.cells.forEach((c, k) => {
			const n = counts[k];
			for (let j = 0; j <= rows; j++)
				for (let i = 0; i < n; i++) {
					threadPoint(c.threads[i], j / rows, tau, p);
					positions.set(p, 3 * (starts[k] + j * n + i));
				}
		});
		normals.fill(0);
		for (let f = 0; f < index.length; f += 3) {
			const [a, b, c] = [3 * index[f], 3 * index[f + 1], 3 * index[f + 2]];
			const ux = positions[b] - positions[a],
				uy = positions[b + 1] - positions[a + 1],
				uz = positions[b + 2] - positions[a + 2];
			const vx = positions[c] - positions[a],
				vy = positions[c + 1] - positions[a + 1],
				vz = positions[c + 2] - positions[a + 2];
			const nx = uy * vz - uz * vy,
				ny = uz * vx - ux * vz,
				nz = ux * vy - uy * vx;
			for (let m = 0; m < 3; m++) {
				const w = 3 * weld[index[f + m]];
				normals[w] += nx;
				normals[w + 1] += ny;
				normals[w + 2] += nz;
			}
		}
		for (let v = 0; v < total; v++) {
			const w = 3 * weld[v];
			if (weld[v] === v) {
				const l = Math.hypot(normals[w], normals[w + 1], normals[w + 2]) || 1;
				normals[w] /= l;
				normals[w + 1] /= l;
				normals[w + 2] /= l;
			} else for (let m = 0; m < 3; m++) normals[3 * v + m] = normals[w + m];
		}
	};
	place(0);
	return { positions, normals, uvs, index, weld, place };
}
