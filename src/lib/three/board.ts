// The sheet with addresses, from the fourth film: the line of numbers, the same line once more and turned upright, and
// a fine grid whose lines all run the whole way across. It lies on the floor: x runs to the right, y away from the
// reader, and a third number goes up.
import * as THREE from 'three';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';
import type { Box2 } from './free';
import { Spark, Stone, V, hueOf } from './glassware';
import type { PaletteName } from './materials';
import { clamp, ease, lin } from './motion';
import { Tag } from './tags';
import { Thread, straight } from './thread';
import { onPlane } from './touch';
import { chain, lattice, type Wire } from './wire';

/** The colour of each direction: gold across, teal up, violet for the height, rose for a fourth. */
export const AXES: PaletteName[] = ['gold', 'teal', 'violet', 'rose'];
const MACROS = ['cyc', 'bdy', 'chn', 'hole'];
/** An address as a formula, each number in the colour of its direction. */
export const address = (...n: (number | string)[]) => `(${n.map((x, i) => `\\${MACROS[i]}{${x}}`).join(',\\,')})`;

/**
 * A number that changes while one looks at it, with d decimals. Its minus sign folds in and out, so that nothing jumps
 * when it goes through zero, and a number that rests at zero has no sign at all.
 */
export function live(x: number, d = 1, hue?: string) {
	const q = clamp((-x / 0.75) * 10 ** d);
	const k = Math.round(q * q * (3 - 2 * q) * 20) / 20;
	const n = Math.abs(x).toFixed(d);
	const sign = !k ? '' : k === 1 ? '{-}' : `\\mathrlap{\\htmlStyle{display:inline-block;transform-origin:left;transform:scaleX(${k});opacity:${Math.min(1, 1.6 * k)}}{{-}}}\\hspace{${(0.778 * k).toFixed(3)}em}`;
	return hue ? `\\${hue}{${sign}${n}}` : sign + n;
}
/** An address that changes while one looks at it. */
export const liveAddress = (n: number[], d = 1) => `(${n.map((x, i) => live(x, d, MACROS[i])).join(',\\,')})`;

/**
 * Moves a layer d units towards the eye and makes it smaller by just as much: nothing in the picture changes its
 * place, only who covers whom. The place of the thing it hangs in must be known already.
 */
export function toEye(camera: THREE.Camera, layer: THREE.Object3D, d: number) {
	const parent = layer.parent!;
	parent.updateWorldMatrix(true, false);
	const eye = parent.worldToLocal(camera.getWorldPosition(V()));
	const k = 1 - d / eye.length();
	layer.scale.setScalar(k);
	layer.position.copy(eye).multiplyScalar(1 - k);
}

export interface BoardOptions {
	/** the first and the last number of either line */
	X: [number, number];
	Y: [number, number];
	/** the length of one step, and the radius of a stone (as a share of a step) */
	u: number;
	r?: number;
	/** the size of the names in rem; no names at all: 0 */
	size?: number;
	/** how far the lines go on past the last stones, in steps */
	past?: number;
	/** without them the lines carry no stones */
	stones?: boolean;
	/** other words for the numbers of a line (0: across, 1: up) */
	label?: (n: number, axis: number) => string;
	/** the colour of the two lines; null: a slow gradient of colours */
	tone?: PaletteName | null;
	/** the names of the second line stand to the left of it, not below left */
	left?: boolean;
}

export interface BoardPose {
	/** how much of the whole sheet is there, and of the grid */
	k?: number;
	grid?: number;
	/** the second line: 0 it lies on the first one, 1 it stands upright; and how far it is lifted while it turns */
	turn?: number;
	lift?: number;
	/** how brightly a stone shines, and how much of a name or a stone is there */
	lit?: (n: number, axis: number) => number;
	named?: (n: number, axis: number) => number;
	shown?: (n: number, axis: number) => number;
}

export class Board {
	g = new THREE.Group();
	/** the second line, which can turn */
	up = new THREE.Group();
	stones: Map<number, Stone>[] = [new Map(), new Map()];
	names: Map<number, Tag>[] = [new Map(), new Map()];
	lines: Thread[];
	/** where the names of the two lines stand in the picture, in pixels: for another name that looks for a free place */
	boxes: Box2[] = [];
	private grid: Wire;
	private far: number[] = [];
	private layers: { g: THREE.Group; d: number }[] = [];
	private r: number;

	constructor(
		private ctx: SceneContext,
		public o: BoardOptions
	) {
		const { X, Y, u } = o;
		const past = o.past ?? 0.55;
		this.r = (o.r ?? 0.105) * u;
		this.g.add(this.up);
		const L: [THREE.Vector3, THREE.Vector3][] = [];
		for (let x = X[0]; x <= X[1]; x++) if (x) (L.push([this.P(x, Y[0] - past), this.P(x, Y[1] + past)]), this.far.push(Math.abs(x)));
		for (let y = Y[0]; y <= Y[1]; y++) if (y) (L.push([this.P(X[0] - past, y), this.P(X[1] + past, y)]), this.far.push(Math.abs(y)));
		this.grid = lattice(L, { width: 0.72, halo: 6, tone: 'blue', soft: 0.055, order: 1.5 });
		this.g.add(this.grid.mesh);
		this.lines = [X, Y].map((R, i) => {
			const line = new Thread(60, { width: 1.6, halo: 11, waves: 0.8, soft: 0.055, order: 1.5, tone: o.tone === undefined ? 'ivory' : (o.tone ?? undefined) }).lay(straight(V((R[0] - past) * u), V((R[1] + past) * u)));
			(i ? this.up : this.g).add(line.mesh);
			return line;
		});
		[X, Y].forEach((R, i) => {
			for (let n = R[0]; n <= R[1]; n++) {
				if (i && !n) continue;
				if (o.stones !== false) {
					const s = new Stone(this.r, hueOf(n));
					s.position.x = n * u;
					(i ? this.up : this.g).add(s);
					this.stones[i].set(n, s);
				}
				if (o.size !== 0) this.names[i].set(n, new Tag(ctx, o.label?.(n, i) ?? `${n}`, { size: o.size ?? 0.95, color: n < 0 ? 'var(--violet)' : 'var(--ink-bright)' }));
			}
		});
	}
	/** The place of the address (x, y) or (x, y, h) on the sheet or above it. */
	P(x: number, y: number, h = 0, out = V()) {
		const u = this.o.u;
		return out.set(x * u, h * u, -y * u);
	}
	/**
	 * A layer in front of the sheet: what lies on it stands exactly over its crossing, to the pixel, and nothing of
	 * the sheet can cover it.
	 */
	front(d = 0.22) {
		const g = new THREE.Group();
		this.g.add(g);
		this.layers.push({ g, d });
		return g;
	}
	/** Call after the camera has been placed. */
	place(o: BoardPose = {}) {
		const { ctx, g, up } = this;
		const [k, u] = [o.k ?? 1, this.o.u];
		up.rotation.y = ((o.turn ?? 1) * Math.PI) / 2;
		up.position.y = o.lift ?? 0;
		for (const l of this.layers) toEye(ctx.camera, l.g, l.d);
		g.updateWorldMatrix(true, true);
		this.lines.forEach((l) => l.at(1, 0.8 * k));
		const there = o.grid ?? 1;
		let changed = false;
		this.far.forEach((d, i) => {
			const now = clamp(there * 1.6 - 0.1 * d);
			if (Math.abs(this.grid.k[i] - now) > 1e-3) ((this.grid.k[i] = now), (changed = true));
		});
		if (changed) this.grid.set();
		this.grid.fade(0.5 * k);
		this.stones.forEach((M, i) => M.forEach((s, n) => s.set(k * (o.shown?.(n, i) ?? 1), o.lit?.(n, i) ?? 0)));
		const [W, H] = [ctx.container.clientWidth, ctx.container.clientHeight];
		const size = 16 * (this.o.size ?? 0.95);
		this.boxes = [];
		this.names.forEach((M, i) =>
			M.forEach((tag, n) => {
				// each name stands beside its crossing, in the corner of a square: below it and to the left
				const at = (i ? up : g).localToWorld(V(n * u));
				const c = ctx.project(at);
				const home = g.worldToLocal(at.clone());
				const down = ctx.project(g.localToWorld(home.clone().add(V(0, 0, 0.4 * u))));
				const side = ctx.project(g.localToWorld(home.add(V(this.r))));
				const R = Math.hypot(side.x - c.x, side.y - c.y);
				const wide = this.o.label ? tag.h.el.offsetWidth / 2 : (n < 0 ? 0.64 : 0.25) * size;
				let dy = 0.42 * R + 0.55 * size + 1;
				let dx = ((down.x - c.x) * dy) / Math.max(1, down.y - c.y) - 0.62 * R - 0.13 * size - wide;
				if (i && this.o.left) [dx, dy] = [-R - 0.42 * size - tag.h.el.offsetWidth / 2, 0];
				tag.h.position.copy(at);
				const [x, y] = [c.x + dx, c.y + dy];
				const inside = ease((Math.min(x - wide, W - x - wide, y - size / 2, H - y - size / 2) - 2) / 10);
				const seen = k * inside * (o.named?.(n, i) ?? 1) * (o.shown?.(n, i) ?? 1);
				tag.show(seen, dx, dy);
				if (seen > 0.4) this.boxes.push({ x, y, w: 2.2 * wide, h: size });
			})
		);
	}
	/** The address that lies under a point of the picture (in pixels), as decimals; null if one looks past the sheet. */
	under(x: number, y: number): [number, number] | null {
		const [n, p] = [V(0, 1, 0).transformDirection(this.g.matrixWorld), this.g.getWorldPosition(V())];
		const q = onPlane(this.ctx, x, y, new THREE.Plane().setFromNormalAndCoplanarPoint(n, p));
		if (!q) return null;
		this.g.worldToLocal(q);
		return [q.x / this.o.u, -q.z / this.o.u];
	}
	dispose() {
		for (const M of this.names) for (const tag of M.values()) tag.h.remove();
	}
}

/** The corners of the walk from (0, 0) to an address: one step after the other across, then up (or down), then into the height. */
export function steps(...n: number[]): number[][] {
	const out: number[][] = [n.map(() => 0)];
	n.forEach((m, i) => {
		for (let k = 1; k <= Math.abs(m); k++) out.push(n.map((x, j) => (j < i ? x : j === i ? Math.sign(m) * k : 0)));
	});
	return out;
}

/** A walk over the sheet along its lines, with true corners; a light walks it and leaves the line behind. */
export class Walk {
	wire: Wire;
	light: Spark;
	constructor(
		public P: THREE.Vector3[],
		tones: PaletteName[],
		/** seconds for each step, and for its light */
		public pace = 0.45,
		o: { light?: number; tone?: PaletteName; width?: number } = {}
	) {
		this.wire = chain(P, false, { width: o.width ?? 1.9, halo: 13, tone: tones, order: 4 });
		this.light = new Spark(o.tone ?? 'gold', o.light ?? 0.1, 7);
	}
	/** how long the whole walk takes */
	get total() {
		return this.pace * this.wire.E.length;
	}
	add(g: THREE.Object3D) {
		g.add(this.wire.mesh, this.light);
		return this;
	}
	/** what is drawn of it t seconds after the start, how strong it is, and how strong its light is */
	at(t: number, k = 1, light = k) {
		const { wire, P, pace } = this;
		const v = this.light.position.copy(P[0]);
		wire.E.forEach((_, i) => {
			const x = ease(lin(t, i * pace, (i + 1) * pace));
			wire.to[i] = x;
			if (x > 0) v.copy(P[i]).lerp(P[i + 1], x);
		});
		wire.set().fade(1.1 * k);
		this.light.fade(clamp(light));
		return this;
	}
}
