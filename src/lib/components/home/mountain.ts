// The mountain of the landing page: a landscape of triangles with one peak, and a
// trail that winds up its near side to the summit. Pure geometry (three.js only
// for its vectors), so that it can be tested.
import * as THREE from 'three';
import { seeded } from './stardust';

/** the turns of the trail seen from above, with the summit at the origin and the reader at +z */
const TURNS: [number, number][] = [
	[-7.4, 9.6],
	[-5.0, 8.6],
	[-2.2, 8.6],
	[0.6, 8.9],
	[2.7, 8.0],
	[2.5, 6.6],
	[0.5, 6.0],
	[-1.8, 5.8],
	[-3.5, 4.9],
	[-3.1, 3.9],
	[-1.2, 3.75],
	[1.0, 3.8],
	[2.5, 3.1],
	[2.2, 2.3],
	[0.7, 2.25],
	[-0.9, 2.2],
	[-1.75, 1.5],
	[-1.1, 1.0],
	[0.0, 1.15],
	[0.85, 0.75],
	[0.5, 0.25],
	[0, 0]
];
export const SUMMIT = 7.4;

const plan = new THREE.CatmullRomCurve3(
	TURNS.map(([x, z]) => new THREE.Vector3(x, 0, z)),
	false,
	'centripetal'
);

/** how high the ground is, on the whole, at a distance from the summit */
const slope = (d: number) => SUMMIT * Math.exp(-Math.pow(d / 4.4, 1.15));

/** the trail, climbing steadily; u runs from 0 at the foot to 1 at the summit, evenly along its length */
export const trail = (() => {
	const N = 900;
	const pts: THREE.Vector3[] = [];
	let y = 0;
	for (let i = 0; i <= N; i++) {
		const p = plan.getPoint(i / N);
		// never down again, even where a bend swings outwards
		y = Math.max(y, slope(Math.hypot(p.x, p.z)));
		pts.push(new THREE.Vector3(p.x, y, p.z));
	}
	// spread the climb: a few passes of averaging take out the level stretches
	const ys = pts.map((p) => p.y);
	for (let s = 0; s < 160; s++) for (let i = 1; i < N; i++) ys[i] = (ys[i - 1] + 2 * ys[i] + ys[i + 1]) / 4;
	pts.forEach((p, i) => (p.y = ys[i]));
	const upTo = [0];
	for (let i = 1; i <= N; i++) upTo.push(upTo[i - 1] + pts[i].distanceTo(pts[i - 1]));
	const length = upTo[N];
	return {
		length,
		points: pts,
		at(u: number, out = new THREE.Vector3()): THREE.Vector3 {
			const want = Math.min(1, Math.max(0, u)) * length;
			let lo = 0;
			let hi = N;
			while (hi - lo > 1) {
				const mid = (lo + hi) >> 1;
				if (upTo[mid] <= want) lo = mid;
				else hi = mid;
			}
			return out.lerpVectors(pts[lo], pts[hi], (want - upTo[lo]) / (upTo[hi] - upTo[lo]));
		}
	};
})();

/** where the k-th of n stations stands along the trail; the first has a little way before it, the last is just below the summit */
export const stationAt = (k: number, n: number) => 0.045 + (0.9 * k) / (n - 1);

// ── the ground ─────────────────────────────────────────────────────────────

function hash(i: number, j: number) {
	const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
	return s - Math.floor(s);
}
/** smooth random hills, between 0 and 1 */
function hills(x: number, z: number) {
	const i = Math.floor(x);
	const j = Math.floor(z);
	const f = (t: number) => t * t * (3 - 2 * t);
	const [u, v] = [f(x - i), f(z - j)];
	const a = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * u;
	const b = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * u;
	return a + (b - a) * v;
}
/** sharp crests, between 0 and 1 */
const crests = (x: number, z: number) => 1 - Math.abs(2 * hills(x, z) - 1);

/** lower peaks round the main one: x, z, height, width */
const RANGE: [number, number, number, number][] = [
	[-7.4, -1.6, 3.2, 2.9],
	[6.6, -0.8, 3.5, 2.7],
	[11.6, -3.4, 2.9, 3],
	[-12.6, -3.2, 2.4, 3.2],
	[-9.6, 4.4, 1.5, 2.2],
	[9.2, 4.2, 1.6, 2.4]
];

export function ground(x: number, z: number): number {
	const d = Math.hypot(x, z);
	let h = slope(d);
	for (const [px, pz, top, w] of RANGE) h = Math.max(h, 0.45 * h + top * Math.exp(-Math.pow(Math.hypot(x - px, z - pz) / w, 1.25)));
	const rough = Math.min(1, d / 1.6);
	// spurs that run down from the summit, and crests and gullies across them
	const a = Math.atan2(x, z);
	const spurs = crests(a * 1.75 + 5.3 + 0.12 * d, 0.16 * d + 2);
	h += rough * (0.3 * h * (spurs - 0.55) + (1.25 * (crests(x * 0.4 + 3.1, z * 0.4 + 1.7) - 0.6) + 0.55 * (crests(x * 0.95, z * 0.95 + 7) - 0.6)) * (0.42 + 0.1 * h));
	// the trail lies on a gentle shelf of its own
	let near = Infinity;
	let y = 0;
	for (let i = 0; i < trail.points.length; i += 3) {
		const p = trail.points[i];
		const q = (p.x - x) ** 2 + (p.z - z) ** 2;
		if (q < near) [near, y] = [q, p.y];
	}
	const k = Math.exp(-near / 0.5);
	return h + (y - 0.05 - h) * k;
}

export interface Mesh {
	/** three corners for every triangle */
	position: Float32Array;
	normal: Float32Array;
	/** which corner of its triangle: (1,0,0), (0,1,0) or (0,0,1) */
	corner: Float32Array;
	/** a random number per triangle */
	chance: Float32Array;
	/** every corner once */
	vertices: Float32Array;
}

/** the landscape: a lattice of triangles, shaken a little and denser towards the summit */
export function landscape(cols = 66, rows = 50): Mesh {
	const rand = seeded(1899);
	const at = (i: number, j: number) => j * (cols + 1) + i;
	const v: THREE.Vector3[] = [];
	for (let j = 0; j <= rows; j++) {
		for (let i = 0; i <= cols; i++) {
			let x = ((i + (j % 2 ? 0.5 : 0)) / cols - 0.5) * 34 + (rand() - 0.5) * 0.3;
			let z = (j / rows) * 24 - 11 + (rand() - 0.5) * 0.3;
			const d = Math.hypot(x, z);
			const k = 0.24 + 0.76 * Math.min(1, d / 10) ** 0.75;
			[x, z] = [x * k, z * k];
			v.push(new THREE.Vector3(x, 0, z));
		}
	}
	// one corner is the summit itself
	let top = v[0];
	for (const p of v) if (Math.hypot(p.x, p.z) < Math.hypot(top.x, top.z)) top = p;
	top.set(0, 0, 0);
	for (const p of v) p.y = p === top ? SUMMIT : ground(p.x, p.z);

	const position: number[] = [];
	const normal: number[] = [];
	const corner: number[] = [];
	const chance: number[] = [];
	const [ab, ac] = [new THREE.Vector3(), new THREE.Vector3()];
	const tri = (a: number, b: number, c: number) => {
		const [A, B, C] = [v[a], v[b], v[c]];
		const n = ab.subVectors(B, A).cross(ac.subVectors(C, A)).normalize();
		const r = rand();
		[A, B, C].forEach((p, k) => {
			position.push(p.x, p.y, p.z);
			normal.push(n.x, n.y, n.z);
			corner.push(k === 0 ? 1 : 0, k === 1 ? 1 : 0, k === 2 ? 1 : 0);
			chance.push(r);
		});
	};
	for (let j = 0; j < rows; j++) {
		for (let i = 0; i < cols; i++) {
			const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)];
			if (j % 2) (tri(a, c, d), tri(a, d, b));
			else (tri(a, c, b), tri(b, c, d));
		}
	}
	return {
		position: Float32Array.from(position),
		normal: Float32Array.from(normal),
		corner: Float32Array.from(corner),
		chance: Float32Array.from(chance),
		vertices: Float32Array.from(v.flatMap((p) => [p.x, p.y, p.z]))
	};
}
