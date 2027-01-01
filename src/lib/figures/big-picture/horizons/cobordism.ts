// Three surfaces with rims, each built from its horizontal slices, for the
// cobordism figure. Height runs from −1 (the bottom rims) to 1.
//
//   pants   the level sets of |w² − 1| in the plane (Cassini ovals), stacked:
//           two loops below the saddle at height 0, one loop above it
//   arch    the upper half of a torus standing on its side: two loops, then one,
//           then nothing (a bent cylinder)
//   dome    half a sphere: one loop, then nothing
export type V2 = [number, number];
export type V3 = [number, number, number];
export type Kind = 'pants' | 'arch' | 'dome';

export const kinds: Kind[] = ['pants', 'arch', 'dome'];

// ── the pair of pants ──────────────────────────────────────────────────────
/** the level of |w² − 1| at height h: 1 at the saddle, below 1 on the legs */
export const level = (h: number) => 1 + (h < 0 ? 0.62 * h * (1 + 0.28 * h) : 0.62 * h + 0.55 * h * h);
/** the slice is squeezed or stretched sideways a little, so that legs stand apart and the waist is round */
const widthX = (h: number) => 0.98 - 0.2 * h - 0.06 * h * h;
const widthY = (h: number) => 1.02 + 0.12 * h;

/** the point of the right half (x ≥ 0) where w² = 1 + ρ e^{iφ}, φ from −π to π; mirror = the left half */
function pantsPoint(h: number, phi: number, mirror: boolean): V3 {
	const rho = level(h);
	const re = 1 + rho * Math.cos(phi);
	const im = rho * Math.sin(phi);
	const m = Math.hypot(re, im);
	const x = Math.sqrt(Math.max(0, (m + re) / 2));
	const y = Math.sign(phi || 1) * Math.sqrt(Math.max(0, (m - re) / 2));
	const s = mirror ? -1 : 1;
	return [s * x * widthX(h), h, s * y * widthY(h)];
}

// ── the arch ───────────────────────────────────────────────────────────────
const R = 1.02;
const r = 0.46;
/** height above the floor, from −1..1 to 0..R + r */
const lift = (h: number) => ((h + 1) / 2) * (R + r);

/** How many circles the slice at height h consists of. */
export function slices(kind: Kind, h: number): 0 | 1 | 2 {
	if (kind === 'pants') return h < 0 ? 2 : 1;
	if (kind === 'dome') return h < 1 ? 1 : 0;
	const z = lift(h);
	return z < R - r ? 2 : z < R + r ? 1 : 0;
}

/** The height at which two circles touch, if they ever do. */
export const saddle: Record<Kind, number | null> = { pants: 0, arch: (2 * (R - r)) / (R + r) - 1, dome: null };

/** The slice at height h: closed polylines of n points. */
export function sliceCurves(kind: Kind, h: number, n = 160): V3[][] {
	if (kind === 'dome') {
		if (h >= 1) return [];
		const [rad, y] = domeAt(h);
		return [Array.from({ length: n }, (_, k) => [rad * Math.cos((2 * Math.PI * k) / n), y, rad * Math.sin((2 * Math.PI * k) / n)] as V3)];
	}
	if (kind === 'pants') {
		// step evenly in u and let φ crowd towards ±π, where the oval turns fastest near the saddle
		const phi = (u: number) => Math.PI * Math.sin((Math.PI / 2) * u);
		const half = (mirror: boolean, m: number) => Array.from({ length: m }, (_, k) => pantsPoint(h, phi(-1 + (2 * (k + 0.5)) / m), mirror));
		return h < 0 ? [half(false, n), half(true, n)] : [[...half(false, n / 2), ...half(true, n / 2)]];
	}
	const z = lift(h);
	if (z >= R + r) return [];
	const v0 = z <= R - r ? Math.PI : Math.acos(Math.min(1, (z - R) / r));
	const at = (v: number, s: number): V3 => {
		const d = R + r * Math.cos(v);
		return [s * Math.sqrt(Math.max(0, d * d - z * z)), z - ARCH_DOWN, r * Math.sin(v)];
	};
	if (z < R - r) return [1, -1].map((s) => Array.from({ length: n }, (_, k) => at(-Math.PI + (2 * Math.PI * k) / n, s)));
	const m = n / 2;
	const u = (k: number) => v0 * Math.sin((Math.PI / 2) * (-1 + (2 * (k + 0.5)) / m));
	return [[...Array.from({ length: m }, (_, k) => at(u(k), 1)), ...Array.from({ length: m }, (_, k) => at(-u(k), -1))]];
}
const ARCH_DOWN = 0.85;
/** the dome: half a sphere, flattened a little; [radius, height] of its slice */
function domeAt(h: number): V2 {
	const s = (h + 1) / 2;
	return [1.15 * Math.sqrt(Math.max(0, 1 - s * s)), 1.25 * s - 0.7];
}
/** the height in space of the slice at h */
export const heightOf = (kind: Kind, h: number) => (kind === 'pants' ? h : kind === 'arch' ? lift(h) - ARCH_DOWN : domeAt(h)[1]);

// ── meshes ─────────────────────────────────────────────────────────────────
export interface Mesh {
	position: number[];
	normal: number[];
	uv: number[];
	index: number[];
}

/** A grid of points f(i, j) with their normals, as a triangle mesh. */
function grid(nu: number, nv: number, f: (u: number, v: number) => { p: V3; n: V3 }, into: Mesh) {
	const base = into.position.length / 3;
	for (let j = 0; j <= nv; j++)
		for (let i = 0; i <= nu; i++) {
			const { p, n } = f(i / nu, j / nv);
			into.position.push(...p);
			into.normal.push(...n);
			into.uv.push(i / nu, j / nv);
		}
	for (let j = 0; j < nv; j++)
		for (let i = 0; i < nu; i++) {
			const a = base + j * (nu + 1) + i;
			into.index.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1);
		}
}
const unit = (v: V3): V3 => {
	const l = Math.hypot(...v) || 1;
	return [v[0] / l, v[1] / l, v[2] / l];
};

/** Each surface again as the places where a function is zero; the function goes on beyond the rims. Positive outside. */
export function field(kind: Kind): (x: number, y: number, z: number) => number {
	if (kind === 'dome') return (x, y, z) => (x * x + z * z) / 1.15 ** 2 + ((y + 0.7) / 1.25) ** 2 - 1;
	if (kind === 'arch') return (x, y, z) => (Math.hypot(x, y + ARCH_DOWN) - R) ** 2 + z * z - r * r;
	return (a, b, c) => {
		const x = a / widthX(b);
		const y = c / widthY(b);
		const re = x * x - y * y - 1;
		const im = 2 * x * y;
		return re * re + im * im - level(b) ** 2;
	};
}

/** the outward normal of the pants at a point: the gradient of |w² − 1|² − ρ(h)² */
function pantsNormal([X, h, Y]: V3): V3 {
	const F = field('pants');
	const e = 1e-4;
	return unit([F(X + e, h, Y) - F(X - e, h, Y), F(X, h + e, Y) - F(X, h - e, Y), F(X, h, Y + e) - F(X, h, Y - e)]);
}

export function mesh(kind: Kind): Mesh {
	const M: Mesh = { position: [], normal: [], uv: [], index: [] };
	fill(kind, M);
	// turn every triangle so that its winding agrees with the outward normals
	const at = (a: number[], i: number) => a.slice(3 * i, 3 * i + 3);
	for (let k = 0; k < M.index.length; k += 3) {
		const [a, b, c] = M.index.slice(k, k + 3).map((i) => at(M.position, i));
		const u = b.map((x, i) => x - a[i]);
		const w = c.map((x, i) => x - a[i]);
		const cross = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
		const n = [0, 1, 2].map((i) => M.index.slice(k, k + 3).reduce((s, v) => s + M.normal[3 * v + i], 0));
		if (cross[0] * n[0] + cross[1] * n[1] + cross[2] * n[2] < 0) [M.index[k + 1], M.index[k + 2]] = [M.index[k + 2], M.index[k + 1]];
	}
	return M;
}

function fill(kind: Kind, M: Mesh) {
	if (kind === 'pants') {
		const phi = (u: number) => Math.PI * Math.sin(Math.PI * (u - 0.5));
		// rows crowd towards the saddle at height 0
		const row = (v: number) => {
			const s = 2 * v - 1;
			return Math.sign(s) * Math.abs(s) ** 1.6;
		};
		for (const mirror of [false, true])
			grid(120, 96, (u, v) => {
				const p = pantsPoint(row(v), phi(u), mirror);
				return { p, n: pantsNormal(p) };
			}, M);
		return;
	}
	if (kind === 'arch') {
		grid(96, 64, (u, v) => {
			const a = Math.PI * u;
			const b = 2 * Math.PI * v;
			const n: V3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
			return { p: [Math.cos(a) * R + r * n[0], Math.sin(a) * R + r * n[1] - ARCH_DOWN, r * n[2]], n };
		}, M);
		return;
	}
	grid(96, 40, (u, v) => {
		const a = 2 * Math.PI * u;
		const b = (Math.PI / 2) * v;
		return {
			p: [1.15 * Math.cos(b) * Math.cos(a), 1.25 * Math.sin(b) - 0.7, 1.15 * Math.cos(b) * Math.sin(a)],
			n: unit([Math.cos(b) * Math.cos(a) / 1.15, Math.sin(b) / 1.25, Math.cos(b) * Math.sin(a) / 1.15])
		};
	}, M);
}
