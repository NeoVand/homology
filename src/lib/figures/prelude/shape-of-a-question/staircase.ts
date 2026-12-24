// Two staircases of twelve steps, drawn as solid blocks seen along (1, k, 1):
// Penrose's, which climbs by one at every step and still closes up in the
// picture (geometry: cochains/impossible.ts), and an honest one, which climbs
// nine and comes down again in three tall steps.
import { penroseStairs, type V3 } from '$lib/figures/cohomology/cochains/impossible';

export const N = 12;
const K = 1.5;

export interface Face {
	step: number;
	side: 'top' | 'x' | 'z';
	points: string;
}
export interface Picture {
	/** faces from back to front */
	faces: Face[];
	/** the middle of each step's top */
	tops: [number, number][];
	/** where to write the change between step i and step i + 1 */
	labels: [number, number][];
	/** where to write "start" */
	start: [number, number];
}

interface Block {
	c: [number, number];
	s: [number, number];
	/** heights of the top and of the underside */
	top: number;
	low: number;
	depth: number;
}

// parallel projection: the camera looks from (1, K, 1) towards the staircase
const U = Math.hypot(K, 2, K);
const project = ([x, y, z]: V3): [number, number] => [(x - z) / Math.SQRT2, -(2 * y - K * (x + z)) / U];

/** the height change of step i, which leads from landing i to landing i + 1 */
export const stepValue = (i: number, possible: boolean) => (possible && i >= 9 ? -3 : 1);

function penrose(): Block[] {
	const st = penroseStairs([3, 3, 1, 1], { W: 1.25, k: K, thickness: 0.62 });
	return st.steps.map((b) => ({
		c: [b.center[0], b.center[2]],
		s: [b.size[0], b.size[2]],
		top: b.top,
		low: b.top - b.size[1],
		depth: b.center[0] + K * b.center[1] + b.center[2]
	}));
}

function honest(): Block[] {
	const W = 1.25;
	const w = 1;
	const h = 0.25;
	// landing 9, the highest, is the far corner; landing 0 the right one
	const at = [0, W / 2 + w / 2, W / 2 + (3 * w) / 2, W + 2 * w];
	const far = at[3];
	const spot = (i: number): [number, number, number, number] => {
		const k = i % 3;
		const long = k ? w : W;
		if (i < 3) return [far, at[k], W, long];
		if (i < 6) return [far - at[k], far, long, W];
		if (i < 9) return [0, far - at[k], W, long];
		return [at[k], 0, long, W];
	};
	let y = 0;
	return Array.from({ length: N }, (_, i) => {
		const [x, z, sx, sz] = spot(i);
		const b: Block = { c: [x, z], s: [sx, sz], top: y * h, low: -0.62, depth: x + z };
		y += stepValue(i, true);
		return b;
	});
}

/** Draw the blocks centred in a box of the given size. */
export function picture(possible: boolean, box: { x: number; y: number; w: number; h: number }): Picture {
	const blocks = possible ? honest() : penrose();
	const raw = blocks
		.map((b, step) => ({ b, step }))
		.sort((p, q) => p.b.depth - q.b.depth)
		.flatMap(({ b, step }) => {
			const [x0, x1] = [b.c[0] - b.s[0] / 2, b.c[0] + b.s[0] / 2];
			const [z0, z1] = [b.c[1] - b.s[1] / 2, b.c[1] + b.s[1] / 2];
			const { top: t, low: l } = b;
			const quad = (side: Face['side'], ...ps: V3[]) => ({ step, side, ps: ps.map(project) });
			return [
				quad('x', [x1, t, z0], [x1, t, z1], [x1, l, z1], [x1, l, z0]),
				quad('z', [x0, t, z1], [x1, t, z1], [x1, l, z1], [x0, l, z1]),
				quad('top', [x0, t, z0], [x1, t, z0], [x1, t, z1], [x0, t, z1])
			];
		});
	const all = raw.flatMap((f) => f.ps);
	const xs = all.map((p) => p[0]);
	const ys = all.map((p) => p[1]);
	const [ax, bx, ay, by] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
	const k = Math.min(box.w / (bx - ax), box.h / (by - ay));
	const fit = ([x, y]: [number, number]): [number, number] => [box.x + box.w / 2 + (x - (ax + bx) / 2) * k, box.y + box.h / 2 + (y - (ay + by) / 2) * k];

	const tops = blocks.map((b) => fit(project([b.c[0], b.top, b.c[1]])));
	const mid: [number, number] = [tops.reduce((a, p) => a + p[0], 0) / N, tops.reduce((a, p) => a + p[1], 0) / N];
	const outward = (p: [number, number], d: number): [number, number] => {
		const v = [p[0] - mid[0], (p[1] - mid[1]) * 1.5];
		const l = Math.hypot(v[0], v[1]) || 1;
		return [p[0] + (v[0] / l) * d, p[1] + (v[1] / l) * d];
	};
	return {
		faces: raw.map((f) => ({
			step: f.step,
			side: f.side,
			points: f.ps
				.map(fit)
				.map((p) => p.map((c) => c.toFixed(1)).join(','))
				.join(' ')
		})),
		tops,
		labels: tops.map((p, i) => {
			const q = tops[(i + 1) % N];
			const m: [number, number] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
			// outside the loop; the honest staircase stands on the ground, so its near walls carry the label
			const near = p[1] + q[1] > 2 * mid[1] && (possible ? i < 6 : true);
			if (near) return possible ? [m[0] + (p[0] > q[0] ? 0.12 : -0.12) * k, m[1] + 1.08 * k] : outward(m, 1.5 * k);
			return outward(m, 1.02 * k);
		}),
		start: possible ? [tops[0][0] + 1.5 * k, tops[0][1]] : outward(tops[0], 1.25 * k)
	};
}
