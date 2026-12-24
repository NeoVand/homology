// The trefoil of Figure 2.3.10 with its lassos: where everything is in space.
import { Vector3 } from 'three';
import { draw } from '$lib/knots/draw';
import { sampleClosed } from '$lib/knots/curves';
import type { V3 } from '$lib/knots/diagram';
import { drop, hoop, lay, pacer } from './lasso';

const TAU = 2 * Math.PI;
/** the classic three-lobed trefoil: a point of the drawing and its height, for u from 0 to 1 */
export const trefoil = (u: number): V3 => {
	const a = TAU * u;
	return [0.55 * (Math.sin(a) + 2 * Math.sin(2 * a)), 0.55 * (Math.cos(a) - 2 * Math.cos(2 * a)), -0.42 * Math.sin(3 * a)];
};
const N = 600;
const d = draw([sampleClosed(trefoil, N)]);
export const crossings = d.crossings;
const passes = d.diagram.passes[0];

/** the point of the knot in space at the parameter u, and its direction there */
export const knot = (u: number) => lay(trefoil(u));
export const along = (u: number) => knot(u + 1e-4).sub(knot(u - 1e-4)).normalize();

/** the arcs, from one undercrossing to the next: the parameters of both ends */
const unders = passes.filter((p) => !p.over);
export const arcs = unders.map((p, k) => {
	const next = unders[(k + 1) % unders.length].at;
	return { from: p.at / N, to: (next > p.at ? next : next + N) / N };
});

const walk = pacer(trefoil);
/** the parameter at the middle of an arc */
export const middle = (i: number) => {
	// halfway by length, and all three arcs are alike
	const { from, to } = arcs[i];
	let [lo, hi] = [from, to];
	const half = lengthOf(from, to) / 2;
	for (let k = 0; k < 40; k++) {
		const m = (lo + hi) / 2;
		if (lengthOf(from, m) < half) lo = m;
		else hi = m;
	}
	return (lo + hi) / 2;
};
function lengthOf(a: number, b: number) {
	let L = 0;
	let p = trefoil(a);
	for (let i = 1; i <= 200; i++) {
		const q = trefoil(a + ((b - a) * i) / 200);
		L += Math.hypot(q[0] - p[0], q[1] - p[1]);
		p = q;
	}
	return L;
}

export const BASE = new Vector3(0, 2.15, 0);
export const HOOP = 0.24;
const LOW = new Vector3(0, -0.02, 0); // the travelling lasso comes down through the middle of the knot
const REACH = 0.79; // how far before and after the crossing it is slid

/** a lasso in place: the rope from the basepoint, and the loop round the strand */
export interface Lasso {
	tail: (s: number, out?: Vector3) => Vector3;
	loop: (s: number, out?: Vector3) => Vector3;
}

/** the lasso of an arc: straight down to its middle, and once round it */
export function lassoOf(i: number): Lasso {
	const u = middle(i);
	const h = hoop(knot(u), along(u), HOOP);
	const top = h(1.5 * Math.PI);
	return { tail: (s, out = new Vector3()) => out.copy(BASE).lerp(top, s), loop: (s, out) => h((1.5 + 2 * s) * Math.PI, out) };
}

/** the travelling lasso at crossing n, slid from the arc coming in (0) under the crossing to the arc going out (1) */
export function travelling(n: number, slide: number): Lasso {
	const at = passes.find((p) => p.crossing === n && !p.over)!.at / N;
	const u = walk(at, (2 * slide - 1) * REACH);
	const h = hoop(knot(u), along(u), HOOP);
	return { tail: drop(BASE, LOW, h(0)), loop: (s, out) => h(2 * Math.PI * s, out) };
}

/** down the tail, round the loop, and back up */
export function ropeOf(l: Lasso, n = 200): Vector3[] {
	const tail = Array.from({ length: n + 1 }, (_, i) => l.tail(i / n));
	return [...tail, ...Array.from({ length: n - 1 }, (_, i) => l.loop((i + 1) / n)), ...tail.toReversed()];
}
