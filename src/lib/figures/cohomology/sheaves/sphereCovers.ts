// Two covers of the sphere for the nerve theorem: two big caps (not a good
// cover, since they overlap in a band) and the four faces of a spherical
// tetrahedron, each slightly enlarged (a good cover).
import { SimplicialComplex } from '$lib/math/complex';

export type V3 = [number, number, number];
export type CoverKind = 'caps' | 'faces';

const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => {
	const l = Math.hypot(...a);
	return [a[0] / l, a[1] / l, a[2] / l];
};
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** half the opening angle of a drawn cap (a hemisphere would be 90°) */
export const CAP = (114 * Math.PI) / 180;
/** how far each face is enlarged beyond its edges, as a difference of dot products */
const EPS = 0.27;

/** the corners of the tetrahedron drawn on the sphere, one of them near the top */
export const CORNERS: V3[] = (() => {
	const a = Math.acos(-1 / 3);
	const ring = [70, 190, 310].map((d): V3 => {
		const t = (d * Math.PI) / 180;
		return [Math.sin(a) * Math.cos(t), Math.cos(a), Math.sin(a) * Math.sin(t)];
	});
	return [[0, 1, 0], ...ring];
})();

/** the directions in which the pieces' middles lie */
export function centres(kind: CoverKind): V3[] {
	return kind === 'caps' ? [[0, 1, 0], [0, -1, 0]] : CORNERS.map((v) => [-v[0], -v[1], -v[2]] as V3);
}

/** Is the unit vector x inside piece i? */
export function inPiece(kind: CoverKind, i: number, x: V3): boolean {
	if (kind === 'caps') return Math.acos(Math.max(-1, Math.min(1, dot(x, centres('caps')[i])))) < CAP;
	const d = CORNERS.map((v) => dot(x, v));
	return d[i] < Math.min(...d.filter((_, j) => j !== i)) + EPS;
}

/** A point of piece i of the unit sphere: φ around its middle, s from 0 (middle) to 1 (rim). */
export function piecePoint(kind: CoverKind, i: number): (phi: number, s: number) => V3 {
	const c = centres(kind)[i];
	const e1 = unit(cross(Math.abs(c[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], c));
	const e2 = cross(c, e1);
	const at = (phi: number, a: number): V3 =>
		[0, 1, 2].map((k) => Math.cos(a) * c[k] + Math.sin(a) * (Math.cos(phi) * e1[k] + Math.sin(phi) * e2[k])) as V3;
	const rims = new Map<number, number>();
	const rim = (phi: number) => {
		if (kind === 'caps') return CAP;
		const key = Math.round(phi * 1e6);
		const known = rims.get(key);
		if (known !== undefined) return known;
		let lo = 0;
		let hi = Math.PI;
		for (let k = 0; k < 40; k++) {
			const m = (lo + hi) / 2;
			if (inPiece(kind, i, at(phi, m))) lo = m;
			else hi = m;
		}
		rims.set(key, lo);
		return lo;
	};
	return (phi, s) => at(phi, s * rim(phi));
}

/** The nerve, found by sampling the sphere: which sets of pieces have a common point? */
export function nerveOfCover(kind: CoverKind, samples = 6000): SimplicialComplex {
	const n = centres(kind).length;
	const seen = new Set<string>();
	for (let k = 0; k < samples; k++) {
		const y = 1 - (2 * k + 1) / samples;
		const r = Math.sqrt(1 - y * y);
		const t = k * Math.PI * (3 - Math.sqrt(5));
		const x: V3 = [r * Math.cos(t), y, r * Math.sin(t)];
		seen.add(Array.from({ length: n }, (_, i) => i).filter((i) => inPiece(kind, i, x)).join(','));
	}
	seen.delete('');
	return new SimplicialComplex([...seen].map((s) => s.split(',').map(Number)));
}
