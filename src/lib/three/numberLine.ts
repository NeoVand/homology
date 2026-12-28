// The line of numbers of the second film: a fine line of light with a flat stone of glass at every whole number, and
// its name in front of it. On the far side of zero the same stones lie in a cooler light.
import * as THREE from 'three';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';
import { Spark, Stone, V, hueOf } from './glassware';
import type { PaletteName } from './materials';
import { clamp, ease, lerp } from './motion';
import { Tag } from './tags';
import { Thread, arch } from './thread';

export interface NumberLineOptions {
	from: number;
	to: number;
	/** the length of one step */
	u: number;
	/** the radius of a stone, and how far in front of it its name stands (both as a share of a step) */
	r?: number;
	front?: number;
	/** which numbers have their name written (default: all), and its size in rem */
	names?: number[];
	size?: number;
	/** how far the line goes on past its last stones, in steps */
	past?: number;
}

export class NumberLine {
	g = new THREE.Group();
	stones = new Map<number, Stone>();
	names = new Map<number, Tag>();
	private v = V();

	constructor(
		private ctx: SceneContext,
		public o: NumberLineOptions
	) {
		const { from, to, u } = o;
		const past = o.past ?? 0.8;
		const line = new Thread(200, { width: 1.1, halo: 9, waves: 1.4, order: 1.5 });
		line.lay((x, out) => out.set(lerp(from - past, to + past, x) * u, 0, 0));
		line.at(1, 0.75);
		this.g.add(line.mesh);
		for (let n = from; n <= to; n++) {
			const s = new Stone((o.r ?? 0.3) * u, hueOf(n));
			s.position.x = n * u;
			this.g.add(s);
			this.stones.set(n, s);
			if (o.names && !o.names.includes(n)) continue;
			this.names.set(n, new Tag(ctx, `${n}`, { size: o.size ?? 0.95, color: n < 0 ? 'var(--violet)' : 'var(--ink-bright)' }));
		}
	}
	/** Call after the camera has been placed. lit(n): how brightly the stone n shines; named(n): how much of its name is there. */
	place(lit?: (n: number) => number, named?: (n: number) => number, k = 1) {
		this.g.updateWorldMatrix(true, false);
		const { ctx, v, o } = this;
		for (const [n, s] of this.stones) s.set(k, lit?.(n) ?? 0);
		const W = ctx.container.clientWidth;
		for (const [n, tag] of this.names) {
			const at = ctx.project(this.g.localToWorld(v.set(n * o.u, 0, 0)));
			tag.h.position.copy(v);
			const below = ctx.project(this.g.localToWorld(v.set(n * o.u, 0, (o.front ?? 0.95) * o.u)));
			// straight below the middle of its stone and clear of it, and never cut by the edge of the picture
			const least = (o.r ?? 0.3) * (below.y - at.y) + 11 * (o.size ?? 0.95) + 3;
			tag.show(ease((Math.min(at.x, W - at.x) - 8) / 26) * (named?.(n) ?? 1) * k, 0, Math.max(below.y - at.y, least));
		}
	}
	/** Which number lies under a point of the picture (in pixels), as a decimal. */
	under(x: number) {
		const [a, b] = [this.o.from, this.o.to].map((n) => this.ctx.project(this.g.localToWorld(this.v.set(n * this.o.u, 0, 0))).x);
		return lerp(this.o.from, this.o.to, (x - a) / (b - a));
	}
	dispose() {
		for (const tag of this.names.values()) tag.h.remove();
	}
}

/** A single hop over the line, with a light on the tip of its thread. */
export class Hop {
	g = new THREE.Group();
	thread: Thread;
	light: Spark | null;
	private path: ReturnType<typeof arch>;
	constructor(a: number, b: number, h: number, o: { y?: number; z?: number; tone?: PaletteName; width?: number; light?: number } = {}) {
		this.path = arch(a, b, h, o.y ?? 0.1, o.z ?? 0.02);
		this.thread = new Thread(110, { width: o.width ?? 1.8, halo: 13, waves: 0.8, tone: o.tone ?? 'gold' }).lay(this.path);
		this.light = o.light ? new Spark(o.tone ?? 'gold', o.light) : null;
		this.g.add(this.thread.mesh);
		if (this.light) this.g.add(this.light);
	}
	/** how far it has come, how strong it is, and how much of its light is left */
	at(x: number, k = 1, light = 1) {
		this.thread.at(x, 1.1 * k);
		if (!this.light) return;
		this.path(clamp(x), this.light.position);
		this.light.fade(x > 0 ? k * light : 0);
	}
}
