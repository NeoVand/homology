// Four copies of a right-angled triangle in one frame (from the fifth film): pushed into the corners they leave one empty square, pushed
// together two. Where two outlines share a line, only one of them draws it.
import * as THREE from 'three';
import { V } from './glassware';
import { clamp } from './motion';
import { Panels } from './panels';
import { Slab, type Flat } from './slab';
import { Wire, chain } from './wire';

/** The four triangles in a frame of side a + b. How far each of the two that move has come: `f` the fourth along its channel, `l` and `d` the third, left and down. */
export function fourTriangles(a: number, b: number, f = 0, l = 0, d = 0): Flat[][] {
	const S = a + b;
	return [
		[[0, 0], [a, 0], [0, b]],
		[[S, 0], [S, a], [a, 0]],
		[[S - b * l, S - a * d], [b - b * l, S - a * d], [S - b * l, a - a * d]],
		[[a * f, S - b * f], [a * f, b - b * f], [b + a * f, S - b * f]]
	];
}

/** the glass is thin: from the front no second edge shows beside the first one */
export const THIN = 0.02;

export interface FrameMoves {
	f?: number;
	l?: number;
	d?: number;
	/** how much there is of the triangles, of the frame, of the one square's light and of its glass, and the same for the two squares */
	k?: number;
	frame?: number;
	one?: number;
	two?: number;
}

export class FourInFrame {
	g = new THREE.Group();
	/** the triangles, and their outlines: the sides a, c and b of each */
	T: Slab[];
	O: Wire[];
	W: Wire;
	private c: Wire;
	private q: Wire;
	private pc = new Panels([[0, 1, 2, 3]], { tint: 'violet', mix: 0.4, opacity: 0.42, edge: 0.3, order: 1 });
	private pa = new Panels([[0, 1, 2, 3]], { tint: 'gold', mix: 0.8, opacity: 0.42, edge: 0.3, order: 1 });
	private pb = new Panels([[0, 1, 2, 3]], { tint: 'teal', mix: 0.4, opacity: 0.42, edge: 0.3, order: 1 });
	constructor(public u: number) {
		const o = { width: 2, halo: 13, order: 5, onGlass: true };
		this.T = [0, 1, 2, 3].map(() => new Slab(3, { opacity: 0.94, edge: 0.05, order: 2 }));
		this.O = this.T.map(() => chain([V(), V(), V()], true, { ...o, width: 1.9, halo: 11, tone: ['gold', 'violet', 'teal'], order: 4 }));
		this.W = chain([V(), V(), V(), V()], true, { ...o, width: 2.4, tone: 'ivory', order: 6 });
		this.c = chain([V(), V(), V(), V()], true, { ...o, tone: 'violet' });
		this.q = new Wire(
			Array.from({ length: 7 }, () => V()),
			[[0, 1], [1, 2], [2, 3], [3, 0], [1, 4], [4, 5], [5, 6], [6, 2]],
			{ ...o, tone: ['gold', 'gold', 'gold', 'gold', 'teal', 'teal', 'teal', 'teal'] }
		);
		this.q.k.set([1, 1, 0, 0, 1, 1, 0, 0]);
		this.g.add(this.pc, this.pa, this.pb, ...this.T, ...[...this.O, this.W, this.c, this.q].map((w) => w.mesh));
	}
	/** a point of the frame, whose middle is the origin */
	p(x: number, y: number, S: number, z = 0) {
		return V((x - S / 2) * this.u, (y - S / 2) * this.u, z);
	}
	/** triangle i in the plane, with its outline */
	lay(i: number, Q: Flat[], k: number, z = 0) {
		this.T[i].lie(Q, z, THIN).fade(k);
		this.O[i].set(Q.map(([x, y]) => V(x, y, z + THIN + 0.004))).fade(0.95 * k);
	}
	set(a: number, b: number, { f = 0, l = 0, d = 0, k = 1, frame = 1, one = 0, two = 0 }: FrameMoves = {}) {
		const S = a + b;
		const moved = [0, 0, Math.max(l, d), f];
		fourTriangles(a, b, f, l, d).forEach((q, i) => {
			// the frame draws first, then the empty squares, then the triangles
			const own = 1 - frame * (1 - clamp(moved[i] * 12));
			const late = i > 1 ? 1 - clamp((moved[i] - 0.97) / 0.03) : 1;
			this.O[i].k.set([own * (i === 2 ? 1 - two : 1), (1 - one) * late, own * (i > 1 ? 1 - two : 1)]);
			this.lay(i, q.map(([x, y]): Flat => [(x - S / 2) * this.u, (y - S / 2) * this.u]), k);
		});
		const P = (x: number, y: number, z = THIN + 0.006) => this.p(x, y, S, z);
		this.W.set([P(0, 0), P(S, 0), P(S, S), P(0, S)]).fade(0.95 * frame);
		this.c.set([P(a, 0), P(S, a), P(b, S), P(0, b)]).fade(1.1 * one);
		this.pc.put([P(a, 0, 0.02), P(S, a, 0.02), P(b, S, 0.02), P(0, b, 0.02)]).fade(0.9 * one);
		const [A, B] = [[P(0, b), P(a, b), P(a, S), P(0, S)], [P(a, a), P(S, a), P(S, S), P(a, S)]];
		this.q.set([...A, B[0], B[1], B[2]]).fade(1.1 * two);
		this.pa.put(A).fade(0.9 * two);
		this.pb.put(B).fade(0.9 * two);
	}
}
