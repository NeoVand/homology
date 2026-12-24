// Everyday shapes as meshes: a surface given by a function that is negative inside
// and positive outside (a "distance field"), so that parts can be joined smoothly.
// It is turned into triangles by surface nets: one vertex in every grid cell that the
// surface crosses, then drawn onto the surface itself with a few Newton steps, with
// normals from the function. Flat cuts leave open rims (a sleeve, the end of a straw),
// whose closed curves come back too.
import * as THREE from 'three';

export type Field = (x: number, y: number, z: number) => number;

export interface Cut {
	/** the part with n · p > d is taken away */
	n: THREE.Vector3;
	d: number;
	/** cut only what lies in this region */
	where?: (p: THREE.Vector3) => boolean;
}

export interface ImplicitOptions {
	/** opposite corners of a box round the surface */
	min: [number, number, number];
	max: [number, number, number];
	/** size of a grid cell */
	cell: number;
	cuts?: Cut[];
	/**
	 * Coordinates for the grid lines. The surface may be divided into charts (the wall
	 * of a mug, its handle): `chart` names the one a point is in, `uv` gives the
	 * coordinates there. Angles are given in turns; `turns` tells which of the two are
	 * angles, so that lines do not crowd together where an angle jumps from 1 to 0.
	 */
	chart?: (p: THREE.Vector3, n: THREE.Vector3) => number;
	uv?: (p: THREE.Vector3, chart: number) => [number, number];
	turns?: (chart: number) => [boolean, boolean];
}

export interface ImplicitMesh {
	/** the whole surface, or only some of its charts */
	geometry(charts?: number[]): THREE.BufferGeometry;
	/** the rims left by each cut, as closed loops of points */
	rims: THREE.Vector3[][][];
}

/** The unit gradient of a field: the outward normal of its surface. */
export function gradient(f: Field, p: THREE.Vector3, out = new THREE.Vector3(), e = 1e-3): THREE.Vector3 {
	return out
		.set(
			f(p.x + e, p.y, p.z) - f(p.x - e, p.y, p.z),
			f(p.x, p.y + e, p.z) - f(p.x, p.y - e, p.z),
			f(p.x, p.y, p.z + e) - f(p.x, p.y, p.z - e)
		)
		.divideScalar(2 * e);
}

export function meshField(f: Field, o: ImplicitOptions): ImplicitMesh {
	const h = o.cell;
	const n = [0, 1, 2].map((k) => Math.ceil((o.max[k] - o.min[k]) / h) + 1);
	const [nx, ny, nz] = n;
	const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
	const val = new Float32Array(nx * ny * nz);
	for (let k = 0; k < nz; k++)
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) val[at(i, j, k)] = f(o.min[0] + i * h, o.min[1] + j * h, o.min[2] + k * h);

	// one vertex in each cell that the surface crosses: the mean of its edge crossings
	const vert = new Int32Array(nx * ny * nz).fill(-1);
	const P: THREE.Vector3[] = [];
	const g = new THREE.Vector3();
	for (let k = 0; k < nz - 1; k++)
		for (let j = 0; j < ny - 1; j++)
			for (let i = 0; i < nx - 1; i++) {
				let cnt = 0;
				let sx = 0;
				let sy = 0;
				let sz = 0;
				for (let a = 0; a < 3; a++)
					for (let e = 0; e < 4; e++) {
						// the edge in direction a from the corner given by the two bits of e
						const c = [0, 0, 0];
						c[(a + 1) % 3] = e & 1;
						c[(a + 2) % 3] = e >> 1;
						const v0 = val[at(i + c[0], j + c[1], k + c[2])];
						c[a] = 1;
						const v1 = val[at(i + c[0], j + c[1], k + c[2])];
						if (v0 < 0 === v1 < 0) continue;
						c[a] = v0 / (v0 - v1);
						sx += c[0];
						sy += c[1];
						sz += c[2];
						cnt++;
					}
				if (!cnt) continue;
				const p = new THREE.Vector3(o.min[0] + (i + sx / cnt) * h, o.min[1] + (j + sy / cnt) * h, o.min[2] + (k + sz / cnt) * h);
				settle(p);
				vert[at(i, j, k)] = P.length;
				P.push(p);
			}
	/** move a point onto the surface, never further than about a cell */
	function settle(p: THREE.Vector3) {
		for (let s = 0; s < 4; s++) {
			const v = f(p.x, p.y, p.z);
			if (Math.abs(v) < 1e-5) return;
			gradient(f, p, g);
			p.addScaledVector(g, -THREE.MathUtils.clamp(v / Math.max(g.lengthSq(), 1e-6), -h * 0.6, h * 0.6));
		}
	}

	// a quadrilateral for every grid edge that crosses the surface, seen from outside
	let tri: number[] = [];
	const strideOf = [1, nx, nx * ny];
	for (let k = 1; k < nz - 1; k++)
		for (let j = 1; j < ny - 1; j++)
			for (let i = 1; i < nx - 1; i++) {
				const s = at(i, j, k);
				for (let a = 0; a < 3; a++) {
					const inside = val[s] < 0;
					if (inside === val[s + strideOf[a]] < 0) continue;
					const du = strideOf[(a + 1) % 3];
					const dv = strideOf[(a + 2) % 3];
					const q = [vert[s - du - dv], vert[s - dv], vert[s], vert[s - du]];
					if (q.some((x) => x < 0)) continue;
					if (!inside) q.reverse();
					// split along the shorter diagonal
					if (P[q[0]].distanceToSquared(P[q[2]]) <= P[q[1]].distanceToSquared(P[q[3]])) tri.push(q[0], q[1], q[2], q[0], q[2], q[3]);
					else tri.push(q[1], q[2], q[3], q[1], q[3], q[0]);
				}
			}

	// flat cuts, each leaving its rims
	const rims: THREE.Vector3[][][] = [];
	for (const cut of o.cuts ?? []) {
		const out: number[] = [];
		const made = new Map<string, number>();
		const next = new Map<number, number>();
		const side = P.map((p) => cut.n.dot(p) - cut.d);
		const cross = (a: number, b: number) => {
			const key = a < b ? `${a},${b}` : `${b},${a}`;
			let m = made.get(key);
			if (m === undefined) {
				const p = P[a].clone().lerp(P[b], side[a] / (side[a] - side[b]));
				// back onto the surface, but staying in the plane of the cut
				for (let s = 0; s < 3; s++) {
					gradient(f, p, g);
					g.addScaledVector(cut.n, -g.dot(cut.n));
					p.addScaledVector(g, -THREE.MathUtils.clamp(f(p.x, p.y, p.z) / Math.max(g.lengthSq(), 1e-6), -h * 0.6, h * 0.6));
				}
				m = P.length;
				P.push(p);
				side.push(0);
				made.set(key, m);
			}
			return m;
		};
		for (let t = 0; t < tri.length; t += 3) {
			const v = [tri[t], tri[t + 1], tri[t + 2]];
			const gone = v.map((x) => side[x] > 0);
			const c = gone.filter(Boolean).length;
			if (!c || (cut.where && !v.some((x) => cut.where!(P[x])))) {
				out.push(...v);
				continue;
			}
			if (c === 3) continue;
			// turn the triangle until the vertex that is alone on its side comes first
			while (gone[0] === gone[1] || gone[0] === gone[2]) {
				v.push(v.shift()!);
				gone.push(gone.shift()!);
			}
			const m1 = cross(v[0], v[1]);
			const m2 = cross(v[0], v[2]);
			if (c === 1) {
				out.push(m1, v[1], v[2], m1, v[2], m2);
				next.set(m1, m2);
			} else {
				out.push(v[0], m1, m2);
				next.set(m2, m1);
			}
		}
		tri = out;
		const loops: THREE.Vector3[][] = [];
		while (next.size) {
			const start = next.keys().next().value as number;
			const loop: THREE.Vector3[] = [];
			let v: number | undefined = start;
			while (v !== undefined && next.has(v)) {
				loop.push(P[v].clone());
				const w: number = next.get(v)!;
				next.delete(v);
				v = w;
			}
			if (loop.length > 5) loops.push(loop);
		}
		rims.push(loops);
	}

	const N = P.map((p) => gradient(f, p).normalize());
	const mid = new THREE.Vector3();
	const midN = new THREE.Vector3();
	const chartOf: number[] = [];
	for (let t = 0; t < tri.length; t += 3) {
		if (!o.chart) {
			chartOf.push(0);
			continue;
		}
		mid.set(0, 0, 0);
		midN.set(0, 0, 0);
		for (let s = 0; s < 3; s++) {
			mid.add(P[tri[t + s]]);
			midN.add(N[tri[t + s]]);
		}
		chartOf.push(o.chart(mid.divideScalar(3), midN.normalize()));
	}

	return {
		rims,
		geometry(charts) {
			const pos: number[] = [];
			const nrm: number[] = [];
			const uvs: number[] = [];
			const idx: number[] = [];
			const seen = new Map<string, number>();
			for (let t = 0; t < tri.length; t += 3) {
				const c = chartOf[t / 3];
				if (charts && !charts.includes(c)) continue;
				const v = [tri[t], tri[t + 1], tri[t + 2]];
				const uv = v.map((x) => (o.uv ? o.uv(P[x], c) : ([0, 0] as [number, number])));
				const wraps = o.turns?.(c) ?? [false, false];
				for (const a of [0, 1] as const) {
					if (!wraps[a]) continue;
					const top = Math.max(uv[0][a], uv[1][a], uv[2][a]);
					for (const w of uv) if (top - w[a] > 0.5) w[a] += 1;
				}
				for (let s = 0; s < 3; s++) {
					const key = `${v[s]},${c},${Math.floor(uv[s][0] + 1e-6)},${Math.floor(uv[s][1] + 1e-6)}`;
					let m = seen.get(key);
					if (m === undefined) {
						m = pos.length / 3;
						seen.set(key, m);
						pos.push(P[v[s]].x, P[v[s]].y, P[v[s]].z);
						nrm.push(N[v[s]].x, N[v[s]].y, N[v[s]].z);
						uvs.push(uv[s][0], uv[s][1]);
					}
					idx.push(m);
				}
			}
			const geo = new THREE.BufferGeometry();
			geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
			geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
			geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
			geo.setIndex(idx);
			// the winding already faces outward (an open piece has no enclosed volume to test)
			geo.userData.oriented = true;
			geo.userData.flipped = false;
			return geo;
		}
	};
}

// ── building blocks ────────────────────────────────────────────────────────

/** The smooth union of two parts: they flow into each other over a width of about k. */
export function smin(a: number, b: number, k: number): number {
	const h = Math.min(1, Math.max(0, 0.5 + (0.5 * (b - a)) / k));
	return b + (a - b) * h - k * h * (1 - h);
}
/** The smooth intersection. */
export const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
