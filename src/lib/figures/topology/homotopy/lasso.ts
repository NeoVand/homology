// How lassos go round the strands of a knot, in space. The knot lies on a table: a point (a, b) of the
// drawing at height h is the point (a, h, −b) of space, and the basepoint hangs high above.
// A lasso goes round its strand as seen by someone running along it: beneath the strand from their left
// to their right, and back over the top. With this sense, and loops read from left to right, the lassos
// at a crossing of sign ε satisfy  out = overᵋ · in · over⁻ᵋ.
import { Vector3 } from 'three';
import type { V3 } from '$lib/knots/diagram';

/** a point of the drawing at its height, in space */
export const lay = (p: V3) => new Vector3(p[0], p[2], -p[1]);

/** the loop of rope round a strand through m with direction T; θ runs from the strand's left (0) beneath it (π/2) to its right (π) */
export function hoop(m: Vector3, T: Vector3, r: number) {
	const left = new Vector3(0, 1, 0).cross(T).normalize();
	const up = T.clone().cross(left).normalize();
	return (th: number, out = new Vector3()) => out.copy(m).addScaledVector(left, r * Math.cos(th)).addScaledVector(up, -r * Math.sin(th));
}

/** a rope hanging from `base` straight down to the point `low`, and from there on to `end`, with a rounded corner */
export function drop(base: Vector3, low: Vector3, end: Vector3, round = 0.3) {
	const a = low.clone().lerp(base, Math.min(0.5, round / low.distanceTo(base)));
	const b = low.clone().lerp(end, Math.min(0.5, round / low.distanceTo(end)));
	const [l0, l1, l2] = [base.distanceTo(a), a.distanceTo(b) * 1.15, b.distanceTo(end)];
	const L = l0 + l1 + l2;
	return (s: number, out = new Vector3()) => {
		let x = s * L;
		if (x < l0) return out.copy(base).lerp(a, x / l0);
		x -= l0;
		if (x < l1) {
			const u = x / l1;
			return out
				.copy(a)
				.multiplyScalar((1 - u) ** 2)
				.addScaledVector(low, 2 * u * (1 - u))
				.addScaledVector(b, u * u);
		}
		return out.copy(b).lerp(end, (x - l1) / l2);
	};
}

/** lengths along the shadow of a closed curve K: `walk(u, d)` is the parameter at distance d along it from u */
export function pacer(K: (u: number) => V3, n = 1200) {
	const c = [0];
	let a = K(0);
	for (let i = 1; i <= n; i++) {
		const b = K(i / n);
		c.push(c[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]));
		a = b;
	}
	const total = c[n];
	return (u: number, d: number) => {
		const x = (((u % 1) + 1) % 1) * n;
		const i = Math.floor(x);
		const s = c[i] + (c[i + 1] - c[i]) * (x - i) + d;
		const turns = Math.floor(s / total);
		const r = s - turns * total;
		let lo = 0;
		let hi = n;
		while (hi - lo > 1) {
			const m = (lo + hi) >> 1;
			if (c[m] <= r) lo = m;
			else hi = m;
		}
		return turns + (lo + (r - c[lo]) / (c[lo + 1] - c[lo] || 1)) / n;
	};
}

/**
 * The word of a loop of rope: seen from the basepoint above, it picks up the letter of an arc each time it
 * passes beneath it, x from the arc's left to its right and x⁻¹ the other way. Letters are arc + 1 and
 * −(arc + 1); neighbours that cancel are dropped.
 */
export function wordOf(rope: Vector3[], arcs: Vector3[][]): number[] {
	const hits: { at: number; letter: number }[] = [];
	for (let i = 0; i + 1 < rope.length; i++) {
		const [p, q] = [rope[i], rope[i + 1]];
		arcs.forEach((arc, k) => {
			for (let j = 0; j + 1 < arc.length; j++) {
				const [a, b] = [arc[j], arc[j + 1]];
				// in the drawing: (x, −z)
				const r = [q.x - p.x, p.z - q.z];
				const s = [b.x - a.x, a.z - b.z];
				const w = [a.x - p.x, p.z - a.z];
				const den = r[0] * s[1] - r[1] * s[0];
				if (Math.abs(den) < 1e-14) continue;
				const t = (w[0] * s[1] - w[1] * s[0]) / den;
				const v = (w[0] * r[1] - w[1] * r[0]) / den;
				if (t < 0 || t >= 1 || v < 0 || v >= 1) continue;
				if (p.y + (q.y - p.y) * t > a.y + (b.y - a.y) * v) continue; // over the strand: no letter
				// going to the strand's right means turning clockwise from its direction: den > 0
				hits.push({ at: i + t, letter: den > 0 ? k + 1 : -(k + 1) });
			}
		});
	}
	const word: number[] = [];
	for (const h of hits.sort((a, b) => a.at - b.at)) {
		if (word.at(-1) === -h.letter) word.pop();
		else word.push(h.letter);
	}
	return word;
}

const pow = (x: string, e: number) => (e > 0 ? x : `${x}^{-1}`);
/** out = overᵋ · in · over⁻ᵋ */
export const outgoing = (over: string, inn: string, out: string, sign: number) => `${out} = ${pow(over, sign)}\\,${inn}\\,${pow(over, -sign)}`;
/** the same relation read off the lasso once it has been slid through: in = over⁻ᵋ · out · overᵋ */
export const slid = (over: string, inn: string, out: string, sign: number) => `${inn} = ${pow(over, -sign)}\\,${out}\\,${pow(over, sign)}`;
