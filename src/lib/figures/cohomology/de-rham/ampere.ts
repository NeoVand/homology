// Magnetic fields as closed 1-forms: a straight wire, and a wire bent into a
// ring. Heights are along y; currents run up, or counterclockwise seen from above.
// Fields are scaled so that μ₀I = 1: ∮ B·dl is then the number of times the loop
// goes round the wire, its linking number with the current.
export type V3 = [number, number, number];
export const TAU = 2 * Math.PI;

export type Source = 'wire' | 'ring' | 'solenoid';
export type Loop = 'once' | 'twice' | 'back' | 'beside';
/** how often each loop goes round the current, in the sense of the field */
export const links: Record<Loop, number> = { once: 1, twice: 2, back: -1, beside: 0 };

/** radius of the ring of wire, which lies in the plane y = 0 */
export const RING = 1.25;

/** B of a straight wire (or A outside a solenoid) along the y-axis: dθ/2π */
export function wireField([x, , z]: V3): V3 {
	const r2 = TAU * (x * x + z * z);
	return [z / r2, 0, -x / r2];
}

const SEG = 128;
const ring = Array.from({ length: SEG }, (_, i) => {
	const a = (TAU * i) / SEG;
	const d = TAU / SEG;
	return { q: [RING * Math.cos(a), 0, -RING * Math.sin(a)] as V3, dl: [-RING * Math.sin(a) * d, 0, -RING * Math.cos(a) * d] as V3 };
});
/** B of the ring of wire, by the Biot–Savart law: (1/4π) ∮ dl × (p − q) / |p − q|³ */
export function ringField(p: V3): V3 {
	let bx = 0;
	let by = 0;
	let bz = 0;
	for (const { q, dl } of ring) {
		const rx = p[0] - q[0];
		const ry = p[1] - q[1];
		const rz = p[2] - q[2];
		const k = 1 / (2 * TAU * Math.pow(rx * rx + ry * ry + rz * rz, 1.5));
		bx += (dl[1] * rz - dl[2] * ry) * k;
		by += (dl[2] * rx - dl[0] * rz) * k;
		bz += (dl[0] * ry - dl[1] * rx) * k;
	}
	return [bx, by, bz];
}

/** a point of a test loop, u ∈ [0, 1] once along it */
export function loopPoint(source: Source, kind: Loop, u: number): V3 {
	const a = TAU * u * (kind === 'back' ? -1 : 1);
	if (source === 'ring') {
		// loops that pass up through the ring and come down outside it
		if (kind === 'beside') return [RING + 1.15 + 0.42 * Math.cos(a), 0.1 + 0.42 * Math.sin(a), 0.25 * Math.sin(a)];
		if (kind === 'twice') {
			const r = 0.62 + 0.16 * Math.cos(a);
			return [RING - r * Math.cos(2 * a), r * Math.sin(2 * a), 0.24 * Math.sin(a)];
		}
		return [RING - 0.72 * Math.cos(a), 0.72 * Math.sin(a), 0.14 * Math.sin(a)];
	}
	// loops round the vertical axis, counterclockwise seen from above
	if (kind === 'beside') return [2.0 + 0.55 * Math.cos(a), 0.2 + 0.3 * Math.sin(a), -0.55 * Math.sin(a)];
	if (kind === 'twice') {
		const r = 1.25 + 0.28 * Math.cos(a);
		return [r * Math.cos(2 * a), 0.1 + 0.55 * Math.sin(a), -r * Math.sin(2 * a)];
	}
	return [1.35 * Math.cos(a), 0.15 + 0.3 * Math.sin(a + 0.6), -1.2 * Math.sin(a)];
}

/** ∮ field · dl along a test loop, by the trapezoid rule (very accurate for smooth closed curves) */
export function circulation(source: Source, kind: Loop, n = 480): number {
	const field = source === 'ring' ? ringField : wireField;
	const e = 1e-5;
	let s = 0;
	for (let i = 0; i < n; i++) {
		const p0 = loopPoint(source, kind, i / n - e);
		const p1 = loopPoint(source, kind, i / n + e);
		const B = field(loopPoint(source, kind, i / n));
		s += B[0] * (p1[0] - p0[0]) + B[1] * (p1[1] - p0[1]) + B[2] * (p1[2] - p0[2]);
	}
	return s / (2 * e * n);
}

export interface FieldLine {
	/** points (distance from the axis, height), equally spaced in time for a particle carried by B */
	pts: [number, number][];
	period: number;
}
/** The field line of the ring through the point at distance r0 from the axis (r0 < RING), in the plane of that point and the axis. */
export function ringLine(r0: number, m = 120, ds = 0.03): FieldLine {
	const dir = (r: number, y: number): [number, number, number] => {
		const B = ringField([r, y, 0]);
		const n = Math.hypot(B[0], B[1]);
		return [B[0] / n, B[1] / n, n];
	};
	const path: [number, number, number][] = [[r0, 0, 0]];
	let r = r0;
	let y = 0;
	let time = 0;
	for (let i = 0; i < 4000; i++) {
		// midpoint steps of fixed length, shorter near the wire
		const h = Math.min(ds, 0.12 * Math.hypot(r - RING, y));
		const a = dir(r, y);
		const b = dir(r + (a[0] * h) / 2, y + (a[1] * h) / 2);
		const y1 = y + b[1] * h;
		const r1 = r + b[0] * h;
		time += h / b[2];
		if (i > 3 && y < 0 && y1 >= 0 && r1 < RING) break; // back at the start
		r = r1;
		y = y1;
		path.push([r, y, time]);
	}
	path.push([r0, 0, time]);
	const pts: [number, number][] = [];
	let j = 0;
	for (let i = 0; i < m; i++) {
		const at = (time * i) / m;
		while (j < path.length - 2 && path[j + 1][2] < at) j++;
		const f = (at - path[j][2]) / (path[j + 1][2] - path[j][2] || 1);
		pts.push([path[j][0] + f * (path[j + 1][0] - path[j][0]), path[j][1] + f * (path[j + 1][1] - path[j][1])]);
	}
	return { pts, period: time };
}
