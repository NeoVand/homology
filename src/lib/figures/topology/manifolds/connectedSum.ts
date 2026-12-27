// The connected sum of two tori as one surface that moves: a tube grows out of the two round holes until its
// ends meet in the middle, and then the whole surface is smoothed into the surface of genus two.
//
// One mesh does it all. It is the mesh of the two tori with the finished tube (see `connectedSumShapes`); while
// the tube is still growing, the corners it has not reached yet wait on its free edge.
import { connectedSumShapes, genusShape, gradient, project, surfaceNets, torusField, type Field, type GenusShape, type Mesh } from './implicit';

type P3 = [number, number, number];
type Smoothed = { positions: Float32Array; normals: Float32Array };
const TAU = 2 * Math.PI;
const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** where fn changes from negative to positive between lo and hi */
function root(fn: (x: number) => number, lo: number, hi: number) {
	for (let i = 0; i < 26; i++) {
		const mid = (lo + hi) / 2;
		if (fn(mid) < 0) lo = mid;
		else hi = mid;
	}
	return (lo + hi) / 2;
}

/** The boundary of a round hole of the given radius in the torus round the y-axis, about its point (−(R + r), 0, 0), at the angle a round the hole. */
export function holeRim(R: number, r: number, radius: number, a: number, out: P3): P3 {
	const f = torusField(0, 0, R, r);
	const at = (psi: number) => {
		out[0] = -(R + r) + radius * Math.cos(psi);
		out[1] = radius * Math.sin(psi) * Math.sin(a);
		out[2] = radius * Math.sin(psi) * Math.cos(a);
		return f(out[0], out[1], out[2]);
	};
	at(root(at, 0, Math.PI / 2));
	return out;
}

export class JoinedTori {
	readonly cs = connectedSumShapes();
	readonly g2: GenusShape = genusShape(2);
	readonly mesh: Mesh;
	/** the triangles from this index on close the tube in the middle: leave them out until it has grown together */
	readonly closing: number;
	/** the radius of the holes */
	readonly hole: number;

	private readonly AROUND = 96;
	private readonly ALONG = 48;
	/** the tube's free edge: for every stage and angle a point and a normal on the side x > 0 */
	private readonly edge: Float32Array;
	/** how much further out than the finished surface the rim of the hole lies in the torus, by angle */
	private readonly rimShift: Float32Array;
	/** corners of the tube: which one, on which side, how far along (0 at the hole, 1 in the middle), at which angle */
	private readonly tube: { i: number; side: number; s: number; a: number }[] = [];
	/** corners near the holes, which the finished tube has lifted off the torus a little, and by how much */
	private readonly near: { i: number; shift: P3 }[] = [];

	private work: Generator<void, Smoothed> | null = null;
	private end: Smoothed | null = null;
	private middle: number[] | null = null;

	constructor(h = 0.05, hole = 0.36) {
		this.hole = hole;
		const { cs, AROUND, ALONG } = this;
		const { f } = cs.joined;
		const mesh = surfaceNets(f, cs.joined.min, cs.joined.max, h);

		// the free edge at the stage s: the circle where a ball round the origin, smaller and smaller, meets the surface
		const rho1 = new Float32Array(AROUND + 1);
		this.rimShift = new Float32Array(3 * (AROUND + 1));
		this.edge = new Float32Array(6 * (ALONG + 1) * (AROUND + 1));
		const p: P3 = [0, 0, 0];
		const n: P3 = [0, 0, 0];
		const onBall = (rho: number, a: number) => {
			const at = (th: number) => {
				p[0] = rho * Math.cos(th);
				p[1] = rho * Math.sin(th) * Math.sin(a);
				p[2] = rho * Math.sin(th) * Math.cos(a);
				return f(p[0], p[1], p[2]);
			};
			at(root(at, 0, Math.PI / 2));
			return p;
		};
		for (let k = 0; k <= AROUND; k++) {
			const a = (TAU * k) / AROUND;
			const rim: P3 = [...holeRim(cs.R, cs.r, hole, a, p)];
			rim[0] += cs.c;
			rho1[k] = Math.hypot(...rim);
			onBall(rho1[k], a);
			for (let d = 0; d < 3; d++) this.rimShift[3 * k + d] = rim[d] - p[d];
			for (let j = 0; j <= ALONG; j++) {
				onBall(this.rhoAt(j / ALONG, rho1[k]), a);
				gradient(f, p[0], p[1], p[2], n);
				const l = Math.hypot(...n) || 1;
				const o = 6 * (j * (AROUND + 1) + k);
				for (let d = 0; d < 3; d++) {
					this.edge[o + d] = p[d];
					this.edge[o + 3 + d] = n[d] / l;
				}
			}
		}

		// which corners belong to the tube
		const torus = torusField(cs.c, 0, cs.R, cs.r);
		const inTube = new Int8Array(mesh.positions.length / 3);
		for (let i = 0; i < inTube.length; i++) {
			const [x, y, z] = [mesh.positions[3 * i], mesh.positions[3 * i + 1], mesh.positions[3 * i + 2]];
			const rho = Math.hypot(x, y, z);
			if (rho > 1.2) continue;
			const a = (Math.atan2(y, z) + TAU) % TAU;
			const u = (a / TAU) * AROUND;
			const k = Math.min(AROUND - 1, Math.floor(u));
			const r1 = rho1[k] + (rho1[k + 1] - rho1[k]) * (u - k);
			if (rho < r1) {
				const s = 1 - Math.sqrt(Math.max(0, rho ** 2 - cs.tube ** 2) / (r1 ** 2 - cs.tube ** 2));
				inTube[i] = x < 0 ? -1 : 1;
				this.tube.push({ i, side: inTube[i], s: clamp(s), a });
			} else {
				const q: P3 = [Math.abs(x), y, z];
				project(torus, q, 4);
				const shift: P3 = [Math.sign(x) * (q[0] - Math.abs(x)), q[1] - y, q[2] - z];
				if (Math.hypot(...shift) > 1e-5) this.near.push({ i, shift });
			}
		}

		// the triangles that join one half of the tube to the other go last
		const first: number[] = [];
		const last: number[] = [];
		for (let t = 0; t < mesh.indices.length; t += 3) {
			const tri = [mesh.indices[t], mesh.indices[t + 1], mesh.indices[t + 2]];
			const sides = tri.map((i) => inTube[i]);
			(sides.includes(1) && sides.includes(-1) ? last : first).push(...tri);
		}
		this.closing = first.length;
		this.mesh = { positions: mesh.positions, normals: mesh.normals, indices: Uint32Array.from([...first, ...last]) };
	}

	private rhoAt(s: number, rho1: number) {
		const t2 = this.cs.tube ** 2;
		return Math.sqrt(t2 + (1 - s) ** 2 * (rho1 * rho1 - t2));
	}

	/** how much of the lift off the torus is still missing when the tube has grown to s */
	private lag(s: number) {
		return 1 - smooth(clamp(s / 0.4));
	}

	private shiftAt(a: number, d: number) {
		const u = (a / TAU) * this.AROUND;
		const k = Math.min(this.AROUND - 1, Math.floor(u));
		return this.rimShift[3 * k + d] + (this.rimShift[3 * k + 3 + d] - this.rimShift[3 * k + d]) * (u - k);
	}

	private sample(s: number, a: number, out: Float32Array | number[], o: number) {
		const w = this.AROUND + 1;
		const u = (a / TAU) * this.AROUND;
		const v = clamp(s) * this.ALONG;
		const k = Math.min(this.AROUND - 1, Math.floor(u));
		const j = Math.min(this.ALONG - 1, Math.floor(v));
		for (let d = 0; d < 6; d++) {
			const e = (jj: number, kk: number) => this.edge[6 * (jj * w + kk) + d];
			const lo = e(j, k) + (e(j, k + 1) - e(j, k)) * (u - k);
			const hi = e(j + 1, k) + (e(j + 1, k + 1) - e(j + 1, k)) * (u - k);
			out[o + d] = lo + (hi - lo) * (v - j);
		}
	}

	/** The circle at the stage s of a tube that has grown to `grown` ≥ s, on one side (±1): n points into out. */
	circle(s: number, grown: number, side: number, n: number, out: Float32Array) {
		const v = [0, 0, 0, 0, 0, 0];
		const lag = this.lag(grown) * (1 - s) ** 2;
		for (let k = 0; k < n; k++) {
			const a = (TAU * k) / n;
			this.sample(s, a, v, 0);
			for (let d = 0; d < 3; d++) out[3 * k + d] = v[d] + lag * this.shiftAt(a, d);
			out[3 * k] *= side;
		}
	}

	/** The surface when the tube has grown to s (0: only the two holes; 1: the two halves meet). */
	grow(s: number, positions: Float32Array, normals: Float32Array) {
		positions.set(this.mesh.positions);
		normals.set(this.mesh.normals);
		if (s >= 1) return;
		const lag = this.lag(s);
		for (const { i, shift } of this.near) for (let d = 0; d < 3; d++) positions[3 * i + d] += lag * shift[d];
		const v = [0, 0, 0, 0, 0, 0];
		for (const { i, side, s: at, a } of this.tube) {
			const here = Math.min(s, at);
			if (at > s) {
				this.sample(s, a, v, 0);
				for (let d = 0; d < 3; d++) {
					positions[3 * i + d] = v[d];
					normals[3 * i + d] = v[3 + d];
				}
				positions[3 * i] *= side;
				normals[3 * i] *= side;
			}
			const k = lag * (1 - here) ** 2;
			positions[3 * i] += side * k * this.shiftAt(a, 0);
			positions[3 * i + 1] += k * this.shiftAt(a, 1);
			positions[3 * i + 2] += k * this.shiftAt(a, 2);
		}
	}

	/** The surface on its way from the joined tori (m = 0) to the surface of genus two (m = 1). */
	smoothOut(m: number, positions: Float32Array, normals: Float32Array) {
		const { positions: P, normals: N } = this.mesh;
		const { positions: Q, normals: M } = this.finish();
		for (let i = 0; i < P.length; i++) {
			positions[i] = P[i] + (Q[i] - P[i]) * m;
			normals[i] = N[i] + (M[i] - N[i]) * m;
		}
	}

	/** Work out where every corner goes in the end, for about so many milliseconds at a time; true when it is done. */
	prepare(ms: number): boolean {
		this.work ??= smoothing(this.mesh, this.cs, this.g2);
		const from = performance.now();
		while (!this.end && performance.now() - from < ms) {
			const { done, value } = this.work.next();
			if (done) this.end = value;
		}
		return !!this.end;
	}

	/** The surface of genus two, corner by corner. */
	finish(): Smoothed {
		this.prepare(Infinity);
		return this.end!;
	}

	/** Where the moving surface meets the plane x = 0: the circle along which the two pieces are glued. */
	seam(positions: Float32Array, n: number, out: Float32Array) {
		if (!this.middle) {
			// only triangles that are across the plane at one end of the way, or change sides, can ever cross it
			this.middle = [];
			const { positions: P, indices } = this.mesh;
			const Q = this.finish().positions;
			for (let t = 0; t < indices.length; t += 3) {
				const xs = [0, 1, 2].flatMap((e) => [P[3 * indices[t + e]], Q[3 * indices[t + e]]]);
				if (Math.min(...xs) <= 0 && Math.max(...xs) >= 0) this.middle.push(indices[t], indices[t + 1], indices[t + 2]);
			}
		}
		const cut: [number, number, number][] = [];
		for (let t = 0; t < this.middle.length; t += 3)
			for (let e = 0; e < 3; e++) {
				const [i, j] = [this.middle[t + e], this.middle[t + ((e + 1) % 3)]];
				const [x0, x1] = [positions[3 * i], positions[3 * j]];
				if (x0 < 0 === x1 < 0) continue;
				const k = x0 / (x0 - x1);
				const y = positions[3 * i + 1] + (positions[3 * j + 1] - positions[3 * i + 1]) * k;
				const z = positions[3 * i + 2] + (positions[3 * j + 2] - positions[3 * i + 2]) * k;
				cut.push([(Math.atan2(y, z) + TAU) % TAU, y, z]);
			}
		cut.sort((a, b) => a[0] - b[0]);
		// the circle has one point in every direction: n of them, evenly by angle
		let j = 0;
		for (let k = 0; k < n; k++) {
			const a = (TAU * k) / n;
			while (j < cut.length && cut[j][0] < a) j++;
			const hi = cut[j % cut.length];
			const lo = cut[(j + cut.length - 1) % cut.length];
			const gap = (hi[0] - lo[0] + TAU) % TAU;
			const w = gap > 1e-9 ? ((a - lo[0] + TAU) % TAU) / gap : 0;
			out[3 * k] = 0;
			out[3 * k + 1] = lo[1] + (hi[1] - lo[1]) * w;
			out[3 * k + 2] = lo[2] + (hi[2] - lo[2]) * w;
		}
	}
}

/**
 * Where each corner of the joined tori goes when they are smoothed into the surface of genus two: the rings keep
 * their shape, and the tube shortens and swells into the neck. Every corner is moved near its place by
 * squeezing along x and stretching across, then pulled onto the surface; some rounds of relaxing even out the
 * triangles, so that none of them turns over on the way. It takes a while, so it can be done bit by bit.
 */
function* smoothing(m: Mesh, cs: ReturnType<typeof connectedSumShapes>, g2: GenusShape, rounds = 36): Generator<void, Smoothed> {
	const { c, R, r, facing, tube } = cs;
	const to = Math.abs(g2.centres[0]);
	const squeeze = (u: number) => {
		if (u >= c) return u - c + to;
		const s = u / c;
		return (s * s * s - 2 * s * s + s) * 0.22 * c + (3 * s * s - 2 * s * s * s) * to + (s * s * s - s * s) * c;
	};
	// how far the surface reaches across, before and after
	const ring = R + r;
	const wide = (u: number) => Math.hypot(tube, Math.sqrt(Math.max(0, ring * ring - (c - u) ** 2)));
	const wideTo = (x: number) => Math.sqrt(Math.max(0, ring * ring - (to - x) ** 2)) + 0.07 * Math.exp(-((x / 0.3) ** 2));
	const high = (u: number) => (u >= facing + r ? r : Math.hypot(tube, Math.sqrt(Math.max(0, r * r - (r - Math.max(0, u - facing)) ** 2))));
	const highTo = (x: number) => r + 0.08 * Math.exp(-((x / 0.3) ** 2));
	const n = m.positions.length / 3;
	const P = new Float32Array(3 * n);
	const p: P3 = [0, 0, 0];
	/** one small step onto the surface */
	const settle = (f: Field) => {
		const e = 1e-4;
		const v = f(p[0], p[1], p[2]);
		const gx = (f(p[0] + e, p[1], p[2]) - v) / e;
		const gy = (f(p[0], p[1] + e, p[2]) - v) / e;
		const gz = (f(p[0], p[1], p[2] + e) - v) / e;
		const s = v / Math.max(1e-6, gx * gx + gy * gy + gz * gz);
		p[0] -= s * gx;
		p[1] -= s * gy;
		p[2] -= s * gz;
	};
	const between: number[] = [];
	const free = new Uint8Array(n);
	for (let i = 0; i < n; i++) {
		if (i % 1000 === 999) yield;
		const [x, y, z] = [m.positions[3 * i], m.positions[3 * i + 1], m.positions[3 * i + 2]];
		const u = Math.abs(x);
		const X = squeeze(u);
		p[0] = Math.sign(x) * X;
		p[1] = u < c ? (y * highTo(X)) / high(u) : y;
		p[2] = u < c ? (z * wideTo(X)) / wide(u) : z;
		project(g2.f, p, 8, 0.1);
		P.set(p, 3 * i);
		// (the far half of each ring only moves along)
		if (u < c + 0.3) {
			between.push(i);
			free[i] = 1;
		}
	}
	const pairs: number[] = [];
	for (let t = 0; t < m.indices.length; t += 3)
		for (let e = 0; e < 3; e++) {
			const [a, b] = [m.indices[t + e], m.indices[t + ((e + 1) % 3)]];
			// (every edge belongs to two triangles, which run along it in opposite directions)
			if (a < b && (free[a] || free[b])) pairs.push(a, b);
		}
	const sum = new Float32Array(3 * n);
	const deg = new Uint8Array(n);
	for (let k = 0; k < pairs.length; k++) deg[pairs[k]]++;
	for (let round = 0; round < rounds; round++) {
		sum.fill(0);
		for (let k = 0; k < pairs.length; k += 2) {
			const [a, b] = [3 * pairs[k], 3 * pairs[k + 1]];
			for (let d = 0; d < 3; d++) {
				sum[a + d] += P[b + d];
				sum[b + d] += P[a + d];
			}
		}
		for (const i of between) {
			for (let d = 0; d < 3; d++) p[d] = 0.35 * P[3 * i + d] + (0.65 * sum[3 * i + d]) / deg[i];
			settle(g2.f);
			P.set(p, 3 * i);
		}
		yield;
	}
	const N = new Float32Array(3 * n);
	const g: P3 = [0, 0, 0];
	for (let i = 0; i < n; i++) {
		if (i % 1000 === 999) yield;
		p[0] = P[3 * i];
		p[1] = P[3 * i + 1];
		p[2] = P[3 * i + 2];
		project(g2.f, p, 2);
		P.set(p, 3 * i);
		gradient(g2.f, p[0], p[1], p[2], g);
		const l = Math.hypot(...g) || 1;
		for (let d = 0; d < 3; d++) N[3 * i + d] = g[d] / l;
	}
	return { positions: P, normals: N };
}
