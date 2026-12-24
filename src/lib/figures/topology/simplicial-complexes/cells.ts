// The 2-cells of the figure "Building shapes from cells": how a flat disk is bent
// until its rim lies on what has been built before. Everything is a formula in
// (u, v) ∈ [0,1]² and the progress s ∈ [0,1]; the claims are tested in cells.test.ts.
import { arcMean, bendC, bendS, mix, seg } from '../gluing/morphs';
import type { P3 } from '../gluing/sheet';

const TAU = Math.PI * 2;
/** the finished torus: radius of the ring and of the tube */
export const RING = 1.5;
export const TUBE = 0.6;
/** radius of the waiting disk, and how high it hovers above the loops */
const DISK = 1.05;
const HOVER = 1.4;
/** the ring is turned so that the loop a stands in front, a little to one side */
const TURN = 2.1;

/**
 * The disk of the torus, as an image of the square. s = 0: a round flat disk hovering above;
 * then its rim straightens into a square, the square rolls into a tube (b meets b along the
 * top) and the tube bends round into the ring (a meets a). s = 1: the rim lies on the loops.
 * Edges: v = 0 and v = 1 carry a (in the direction of u), u = 0 and u = 1 carry b.
 */
export function torusCell(u: number, v: number, s: number, o: P3) {
	const e0 = seg(s, 0, 0.2);
	const eA = seg(s, 0.12, 0.52);
	const eB = seg(s, 0.5, 1);
	const lift = HOVER * (1 - seg(s, 0.1, 0.75));
	const side = 2 * DISK;
	// the square, rolled in the u-direction
	const lu = mix(side, TAU * TUBE, eA);
	const ku = (eA * TAU) / lu;
	const su = (u - 0.5) * lu;
	let cx = bendS(ku, su);
	const cz = bendC(ku, su) - arcMean(ku, lu);
	// its axis, bent into a ring
	const lv = mix(side, TAU * RING, eB);
	const kv = (eB * TAU) / lv;
	const sv = (v - 0.5) * lv;
	let ax = -bendC(kv, sv) + arcMean(kv, lv);
	let ay = bendS(kv, sv);
	if (e0 < 1) {
		// round off the square into a disk
		const X = 2 * u - 1;
		const Y = 2 * v - 1;
		cx = mix(DISK * X * Math.sqrt(1 - (Y * Y) / 2), cx, e0);
		ay = mix(DISK * Y * Math.sqrt(1 - (X * X) / 2), ay, e0);
		ax *= e0;
	}
	const c = Math.cos(kv * sv);
	const n = Math.sin(kv * sv);
	const px = ax + cx * c;
	const py = ay + cx * n;
	// the ring lies flat: its plane is horizontal, and a stands at px = −RING, turned to the front
	const C = Math.cos(TURN);
	const S = Math.sin(TURN);
	o.x = px * C - py * S;
	o.y = cz + lift;
	o.z = -(px * S + py * C);
}

/** the finished sphere's radius */
export const BALL = 1.35;
/**
 * The disk of the sphere: u goes round, v from the middle (0) to the rim (1). s = 0: a flat
 * disk below the point; its rim rises and is drawn together like the mouth of a bag. s = 1:
 * the whole rim is the point at the top.
 */
export function sphereCell(u: number, v: number, s: number, o: P3) {
	const e = seg(s, 0, 1);
	const angle = mix(0.02, Math.PI, e); // how far the cap reaches from its lowest point
	const R = mix(1.5, Math.PI * BALL, e) / angle;
	const a = v * angle;
	const w = R * Math.sin(a);
	o.x = w * Math.cos(TAU * u);
	o.y = -BALL + R * (1 - Math.cos(a));
	o.z = w * Math.sin(TAU * u);
}

/** A point of the rim: q runs from 0 to 4 along a, b, a⁻¹, b⁻¹ (torus), or once round (sphere). */
export function rimPoint(shape: 'torus' | 'sphere', q: number, s: number, o: P3) {
	const f = q % 1;
	if (shape === 'sphere') return sphereCell((q / 4) % 1, 1, s, o);
	if (q < 1) torusCell(f, 0, s, o);
	else if (q < 2) torusCell(1, f, s, o);
	else if (q < 3) torusCell(1 - f, 1, s, o);
	else torusCell(0, 1 - f, s, o);
}
