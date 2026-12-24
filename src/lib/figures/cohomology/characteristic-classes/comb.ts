// The tangent vector fields of the combing figure, on a round sphere and on a
// round torus (axis = y), with their zeros. The indices written here are
// checked in charclasses.test.ts by walking round every zero.

export type Field = 'spin' | 'flow' | 'dipole' | 'octa' | 'around' | 'wind';
export type Vec = [number, number, number];
export type ZeroType = 'source' | 'sink' | 'centre' | 'saddle' | 'dipole';

export const RS = 1.25; // sphere radius
export const RT = 1.35; // torus: radius of the core circle
export const rt = 0.56; // torus: radius of the tube

export const isSphere = (f: Field) => f !== 'around' && f !== 'wind';

// the octahedron of the 'octa' field is turned a little about the axis, so that no vertex hides on the outline
const TURN = 0.42;
const ct = Math.cos(TURN);
const st = Math.sin(TURN);
const turn = (p: Vec): Vec => [ct * p[0] + st * p[2], p[1], -st * p[0] + ct * p[2]];
const unturn = (p: Vec): Vec => [ct * p[0] - st * p[2], p[1], st * p[0] + ct * p[2]];

const signs = [1, -1];
const axes: Vec[] = signs.flatMap((s): Vec[] => [
	[s, 0, 0],
	[0, s, 0],
	[0, 0, s]
]);
const h = Math.SQRT1_2;
const mids: Vec[] = signs.flatMap((s) => signs.flatMap((q): Vec[] => [[s * h, q * h, 0], [s * h, 0, q * h], [0, s * h, q * h]]));
const w = 1 / Math.sqrt(3);
const cents: Vec[] = signs.flatMap((a) => signs.flatMap((b) => signs.map((c): Vec => [a * w, b * w, c * w])));

export interface FieldZero {
	/** a point of the surface */
	p: Vec;
	index: number;
	type: ZeroType;
}

const onSphere = (p: Vec): Vec => [p[0] * RS, p[1] * RS, p[2] * RS];

export const zeros: Record<Field, FieldZero[]> = {
	spin: [
		{ p: [0, RS, 0], index: 1, type: 'centre' },
		{ p: [0, -RS, 0], index: 1, type: 'centre' }
	],
	flow: [
		{ p: [0, RS, 0], index: 1, type: 'source' },
		{ p: [0, -RS, 0], index: 1, type: 'sink' }
	],
	dipole: [{ p: [0, RS, 0], index: 2, type: 'dipole' }],
	octa: [
		...axes.map((p): FieldZero => ({ p: onSphere(turn(p)), index: 1, type: 'source' })),
		...mids.map((p): FieldZero => ({ p: onSphere(turn(p)), index: -1, type: 'saddle' })),
		...cents.map((p): FieldZero => ({ p: onSphere(turn(p)), index: 1, type: 'sink' }))
	],
	around: [],
	wind: [
		{ p: [-(RT + rt), 0, 0], index: 1, type: 'source' },
		{ p: [RT + rt, 0, 0], index: 1, type: 'sink' },
		{ p: [-(RT - rt), 0, 0], index: -1, type: 'saddle' },
		{ p: [RT - rt, 0, 0], index: -1, type: 'saddle' }
	]
};

/** The field at a point p of the surface (the vector is tangent there). */
export function vec(f: Field, p: Vec): Vec {
	const [x, y, z] = p;
	if (f === 'spin') return [z / RS, 0, -x / RS];
	if (f === 'around') {
		const rho = Math.hypot(x, z) || 1;
		return [-z / rho, 0, x / rho];
	}
	if (f === 'wind') {
		// a steady wind along +x, projected to the tangent plane of the torus
		const n = normalAt(f, p);
		return [1 - n[0] * n[0], -n[0] * n[1], -n[0] * n[2]];
	}
	const u: Vec = [x / RS, y / RS, z / RS];
	if (f === 'flow') return [u[1] * u[0], u[1] * u[1] - 1, u[1] * u[2]];
	if (f === 'dipole') return [1 - u[1] - u[0] * u[0], u[0] * (1 - u[1]), -u[0] * u[2]];
	// octa: downhill for x⁴ + y⁴ + z⁴, which is highest at the six vertices of an octahedron, lowest at the
	// centres of its eight faces, and level at the midpoints of its twelve edges
	const q = unturn(u);
	const s = q[0] ** 4 + q[1] ** 4 + q[2] ** 4;
	return turn([2.4 * (s * q[0] - q[0] ** 3), 2.4 * (s * q[1] - q[1] ** 3), 2.4 * (s * q[2] - q[2] ** 3)]);
}

/** Outward unit normal of the surface that carries the field f. */
export function normalAt(f: Field, p: Vec): Vec {
	if (isSphere(f)) {
		const l = Math.hypot(p[0], p[1], p[2]) || 1;
		return [p[0] / l, p[1] / l, p[2] / l];
	}
	const rho = Math.hypot(p[0], p[2]) || 1;
	const d: Vec = [p[0] - (RT * p[0]) / rho, p[1], p[2] - (RT * p[2]) / rho];
	const l = Math.hypot(d[0], d[1], d[2]) || 1;
	return [d[0] / l, d[1] / l, d[2] / l];
}

/** The point of the surface nearest to p. */
export function toSurface(f: Field, p: Vec): Vec {
	const n = normalAt(f, p);
	if (isSphere(f)) return [n[0] * RS, n[1] * RS, n[2] * RS];
	const rho = Math.hypot(p[0], p[2]) || 1;
	return [(RT * p[0]) / rho + rt * n[0], rt * n[1], (RT * p[2]) / rho + rt * n[2]];
}

/** How many times the field turns, anticlockwise as seen from outside, on a small loop round the point c. */
export function indexAround(f: Field, c: Vec, r = 0.05, n = 240): number {
	const N = normalAt(f, c);
	const a: Vec = Math.abs(N[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
	const cross = (p: Vec, q: Vec): Vec => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
	const dot = (p: Vec, q: Vec) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
	const e1 = cross(a, N);
	const l = Math.hypot(...e1);
	const E1: Vec = [e1[0] / l, e1[1] / l, e1[2] / l];
	const E2 = cross(N, E1); // (E1, E2, N) is right-handed
	let total = 0;
	let prev = 0;
	for (let k = 0; k <= n; k++) {
		const s = (2 * Math.PI * k) / n;
		const [A, B] = [r * Math.cos(s), r * Math.sin(s)];
		const p = toSurface(f, [c[0] + A * E1[0] + B * E2[0], c[1] + A * E1[1] + B * E2[1], c[2] + A * E1[2] + B * E2[2]]);
		const v = vec(f, p);
		const ang = Math.atan2(dot(v, E2), dot(v, E1));
		if (k) {
			let d = ang - prev;
			while (d > Math.PI) d -= 2 * Math.PI;
			while (d < -Math.PI) d += 2 * Math.PI;
			total += d;
		}
		prev = ang;
	}
	return total / (2 * Math.PI);
}

/** Points spread evenly over the surface of f, each with a pseudo-random number in [0, 1). */
export function roots(f: Field, count: number): { p: Vec; r: number }[] {
	const out: { p: Vec; r: number }[] = [];
	const ga = Math.PI * (3 - Math.sqrt(5));
	let seed = 20261224;
	const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
	if (isSphere(f)) {
		for (let i = 0; i < count; i++) {
			const y = 1 - (2 * (i + 0.5)) / count;
			const r = Math.sqrt(1 - y * y);
			const a = ga * i;
			out.push({ p: [RS * r * Math.cos(a), RS * y, RS * r * Math.sin(a)], r: rnd() });
		}
		return out;
	}
	// torus: rings of the tube, each with a number of roots in proportion to its length
	const nv = Math.round(Math.sqrt((count * rt) / RT));
	const per = count / (2 * Math.PI * RT * nv);
	for (let j = 0; j < nv; j++) {
		const v = (2 * Math.PI * (j + 0.5)) / nv;
		const R = RT + rt * Math.cos(v);
		const nu = Math.max(8, Math.round(2 * Math.PI * R * per));
		const shift = rnd();
		for (let i = 0; i < nu; i++) {
			const u = (2 * Math.PI * (i + shift + 0.35 * (rnd() - 0.5))) / nu;
			const vv = v + ((2 * Math.PI) / nv) * 0.6 * (rnd() - 0.5);
			const Rr = RT + rt * Math.cos(vv);
			out.push({ p: [Rr * Math.cos(u), rt * Math.sin(vv), Rr * Math.sin(u)], r: rnd() });
		}
	}
	return out;
}
