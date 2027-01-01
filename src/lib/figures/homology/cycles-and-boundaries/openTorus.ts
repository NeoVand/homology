// A torus cut open along a loop, for Figure 3.1.7. Along the meridian it unbends into a tube, as in the first
// film. Along the longitude the same thing happens the other way: the tube unrolls into a wide ring. A loop that
// winds both ways has no such simple opening in space; there the two edges of the cut only draw apart.
import * as THREE from 'three';
import { Laid, type Emb } from '$lib/three/lay';
import { glassMesh, type PaletteName } from '$lib/three/materials';
import { clamp, key, lerp, seg, TAU } from '$lib/three/motion';
import { unimodularPartner } from './graphs';

/** the angle that is left of a full circle when the torus is open */
const OPEN = { meridian: 2.4, longitude: 3.4 };
/** half the width of the open slit along a loop that winds both ways */
const SLIT = 0.13;

/** sin(x)/x, which places the middle of an arc */
const sinc = (x: number) => (x < 1e-6 ? 1 : Math.sin(x) / x);

/**
 * The torus of radii R and r cut along the (p, q) loop through (u0, v0), p and q coprime. A point has the
 * coordinates a along the loop and b across, from one edge of the cut (0) to the other (1).
 */
export class CutOpen {
	readonly shape: 'meridian' | 'longitude' | 'both';
	private r2: number;
	private s2: number;
	/** half the slit, as a fraction of the way from edge to edge */
	readonly slit: number;

	constructor(
		readonly R: number,
		readonly r: number,
		readonly p: number,
		readonly q: number,
		readonly u0: number,
		readonly v0: number
	) {
		[this.r2, this.s2] = unimodularPartner(p, q);
		this.shape = p === 0 ? 'meridian' : q === 0 ? 'longitude' : 'both';
		const width = (TAU * TAU * R * r) / (TAU * Math.hypot(p * R, q * r));
		this.slit = Math.min(0.16, SLIT / width);
	}
	uv(a: number, b: number): [number, number] {
		return [this.u0 + a * this.p + b * this.r2, this.v0 + a * this.q + b * this.s2];
	}
	/** how much smaller it is shown, so that no end of it leaves the picture as it gets longer or wider */
	size(x: number) {
		if (this.shape === 'both') return 1;
		if (this.shape === 'longitude') return lerp(1, 0.84, x);
		// how far the ends are from the middle, and how much of the picture that takes when one of them points at the reader
		const A = lerp(TAU, OPEN.meridian, x);
		const reach = ((TAU * this.R) / A) * Math.hypot(Math.sin(A / 2), Math.cos(A / 2) - sinc(A / 2));
		const takes = (d: number) => Math.pow((0.77 * d + 0.56) / 2.2, 8);
		return Math.pow(1 + takes(reach) - takes(this.R), -1 / 8);
	}
	/** Where the point (a, b) is when the torus is open by x (0 to 1), `lift` above the surface; `n` points outwards. */
	place(a: number, b: number, x: number, out: THREE.Vector3, n: THREE.Vector3, lift = 0) {
		if (this.shape === 'both') b = clamp(b, x * this.slit, 1 - x * this.slit);
		return this.surface(a, b, x, out, n, lift);
	}
	/** The same surface, going on beyond the edges of the cut: the edges are lines in it. */
	surface(a: number, b: number, x: number, out: THREE.Vector3, n: THREE.Vector3, lift = 0) {
		const { R, r } = this;
		const [u, v] = this.uv(a, b);
		if (this.shape === 'meridian') {
			// the core circle becomes an arc of the same length, seen from its own middle
			const A = lerp(TAU, OPEN.meridian, x);
			const rho = (TAU * R) / A;
			const mid = TAU * (this.u0 + 0.5 * this.r2);
			const at = mid + A * (b - 0.5) * this.r2;
			const back = -rho * sinc(A / 2);
			const phi = TAU * v;
			n.set(Math.cos(phi) * Math.cos(at), Math.sin(phi), Math.cos(phi) * Math.sin(at));
			const w = rho + (r + lift) * Math.cos(phi);
			return out.set(back * Math.cos(mid) + w * Math.cos(at), (r + lift) * Math.sin(phi), back * Math.sin(mid) + w * Math.sin(at));
		}
		const th = TAU * u;
		let phi = TAU * v;
		let [h, y] = [R, 0];
		let rad = r;
		if (this.shape === 'longitude') {
			const A = lerp(TAU, OPEN.longitude, x);
			const mid = TAU * (this.v0 + 0.5 * this.s2);
			rad = (TAU * r) / A;
			phi = mid + A * (b - 0.5) * this.s2;
			h -= rad * sinc(A / 2) * Math.cos(mid);
			y -= rad * sinc(A / 2) * Math.sin(mid);
		}
		n.set(Math.cos(phi) * Math.cos(th), Math.sin(phi), Math.cos(phi) * Math.sin(th));
		const w = h + (rad + lift) * Math.cos(phi);
		return out.set(w * Math.cos(th), y + (rad + lift) * Math.sin(phi), w * Math.sin(th));
	}
}

/** The glass and the two edges of the cut, each a line of light. */
export class OpenTorus {
	group = new THREE.Group();
	glass: THREE.Group;
	private geometry = new THREE.BufferGeometry();
	private lips: Laid[];
	private along: number;
	private across: number;
	private x = -1;

	constructor(
		readonly cut: CutOpen,
		o: { color: PaletteName; width: number; opacity: number; grid: [number, number] }
	) {
		const turns = Math.abs(cut.p) + Math.abs(cut.q);
		const [r2, s2] = unimodularPartner(cut.p, cut.q);
		const [M, N] = cut.shape === 'meridian' ? [72, 180] : cut.shape === 'longitude' ? [180, 72] : [72 * turns, Math.max(64, 48 * (Math.abs(r2) + Math.abs(s2)))];
		[this.along, this.across] = [M, N];
		const count = (M + 1) * (N + 1);
		const uv = new Float32Array(2 * count);
		const index: number[] = [];
		for (let i = 0; i <= M; i++)
			for (let j = 0; j <= N; j++) {
				const k = i * (N + 1) + j;
				uv.set(cut.uv(i / M, j / N), 2 * k);
				if (i < M && j < N) index.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1);
			}
		for (const name of ['position', 'normal']) this.geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(3 * count), 3));
		this.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
		this.geometry.setIndex(index);
		this.bend(0);
		this.glass = glassMesh(this.geometry, { opacity: o.opacity, grid: o.grid });
		this.lips = [0, 1].map(() => new Laid({ n: cut.shape === 'both' ? 140 * turns : 200, color: o.color, width: 1.6 * o.width, least: 0.9 }));
		this.group.add(this.glass, ...this.lips.map((l) => l.group));
		this.open(0);
	}
	private point = new THREE.Vector3();
	private normal = new THREE.Vector3();

	private bend(x: number) {
		const { along: M, across: N, point, normal } = this;
		const pos = this.geometry.attributes.position as THREE.BufferAttribute;
		const nor = this.geometry.attributes.normal as THREE.BufferAttribute;
		const slit = this.cut.shape === 'both';
		// (a slit only moves the rows beside it)
		const moves = (j: number) => this.x < 0 || !slit || Math.min(j, N - j) / N <= this.cut.slit + 1 / N;
		for (let j = 0; j <= N; j++)
			if (moves(j))
				for (let i = 0; i <= M; i++) {
					this.cut.place(i / M, j / N, x, point, normal);
					pos.setXYZ(i * (N + 1) + j, point.x, point.y, point.z);
					nor.setXYZ(i * (N + 1) + j, normal.x, normal.y, normal.z);
				}
		pos.needsUpdate = nor.needsUpdate = true;
	}
	/** Open it by x, from 0 (whole) to 1. */
	open(x: number) {
		if (x === this.x) return;
		this.bend(x);
		this.x = x;
		this.group.scale.setScalar(this.cut.size(x));
		const on: Emb = (a, b, out) => this.cut.surface(a, b, x, out, this.normal);
		const edge = this.cut.shape === 'both' ? x * this.cut.slit : 0;
		// each edge keeps the half of its line that is on the glass: together, while the cut is closed, they are the loop
		this.lips.forEach((lip, side) => {
			const at = side ? 1 - edge : edge;
			lip.lay(on, (a) => [a, at], { hidden: 1.3, border: (_, b) => (side ? at - b : b - at) });
		});
	}
}

/**
 * The way the line goes round, from the first film: it stops, goes back, tries again, and closes up. `t` runs from
 * 0 to 1; a loop that winds only once is drawn in one go.
 */
export const wander = (t: number, winding: number) =>
	winding <= 2
		? key(t, [[0, 0], [1, 1]])
		: key(t, [[0, 0], [0.22, 0.24], [0.39, 0.45], [0.48, 0.455], [0.565, 0.33], [0.58, 0.34], [0.9, 0.93], [1, 1]]);

/**
 * Which part of the loop is drawn when the pen is `x` laps along it. Counted mod 2, a second lap over the same line
 * takes it away again.
 */
export function drawn(x: number): [from: number, to: number] {
	const lap = Math.min(Math.floor(x), Math.ceil(x) - 1);
	const y = x - lap;
	return x <= 0 ? [0, 0] : lap % 2 === 0 ? [0, y] : [y, 1];
}

const ray = new THREE.Vector3();
const spot = new THREE.Vector3();
/** How bright a point of light at p is for someone at `eye`: it dims as a whole where the torus stands before it, so that no rim cuts it. */
export function clearOfTorus(eye: THREE.Vector3, p: THREE.Vector3, R: number, r: number) {
	ray.copy(eye).sub(p).normalize();
	let m = 1;
	for (let k = 1; k <= 80; k++) {
		spot.copy(p).addScaledVector(ray, 0.06 * k);
		m = Math.min(m, Math.hypot(Math.hypot(spot.x, spot.z) - R, spot.y) - r);
	}
	return 0.16 + 0.84 * seg(m, -0.16, 0);
}
