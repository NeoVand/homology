// The line of numbers of the second film: a fine line of light with a flat stone of glass at every whole number, and
// its name in front of it. On the far side of zero the same stones lie in a cooler light.
import * as THREE from 'three';
import type { SceneContext } from '$lib/components/three/Scene3D.svelte';
import { Spark, Stone, V, hueOf } from './glassware';
import { shaderColor, type PaletteName } from './materials';
import { clamp, ease, lerp, lin, seg } from './motion';
import { Tag } from './tags';
import { Thread, arch, straight, type Path } from './thread';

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
		const line = new Thread(200, { width: 1.1, halo: 9, waves: 1.4, soft: 0.05, order: 1.5 });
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

/** A long walk, folded: every leg lies one storey higher than the one before, with a small arch for every step. */
export class Fold {
	g = new THREE.Group();
	light = new Spark('gold', 0.095);
	/** how long the whole walk takes, in seconds */
	total = 0;
	/** where each leg ends, and when it is reached */
	ends: { p: THREE.Vector3; t: number }[] = [];
	private pool: Thread[] = [];
	private parts: { f: Path; from: number; to: number }[] = [];
	private plumb = new Thread(60, { width: 0.8, halo: 7, waves: 2 });
	constructor(
		private u: number,
		private lift: number,
		private y0 = 0.1
	) {
		this.g.add(this.plumb.mesh, this.light);
	}
	/** the legs one after the other, from 0: how many steps (to the left if negative), and the colour of each */
	lay(legs: number[], tones: PaletteName[]) {
		const { u, lift, y0 } = this;
		this.parts = [];
		this.ends = [];
		let [t, a] = [0, 0];
		const put = (f: Path, time: number, tone: PaletteName, phase: number) => {
			const i = this.parts.length;
			const thread = (this.pool[i] ??= new Thread(40, { width: 1.5, halo: 10, waves: 0.4, speed: 0.1, tone }));
			if (!thread.mesh.parent) this.g.add(thread.mesh);
			(thread.u.uTone.value as THREE.Color).copy(shaderColor(tone));
			thread.u.uPhase.value = phase;
			thread.lay(f);
			this.parts.push({ f, from: t, to: t + time });
			t += time;
		};
		legs.forEach((n, i) => {
			const y = y0 + i * lift;
			const [d, m, b] = [Math.sign(n), Math.abs(n), a + n];
			for (let k = 0; k < m; k++) {
				const from = a + d * k;
				put((x, o) => o.set((from + d * x) * u, y + 0.42 * u * Math.sin(Math.PI * x), 0.02), clamp(1.4 / m, 0.09, 0.32), tones[i], 0.09 * k);
			}
			this.ends.push({ p: V(b * u, y, 0.02), t });
			if (i < legs.length - 1) put((x, o) => o.set((b + (d || 1) * 0.3 * Math.sin(Math.PI * x)) * u, lerp(y, y + lift, x), 0.02), 0.4, tones[i], 0.4);
			a = b;
		});
		this.total = t;
		this.pool.forEach((thread, i) => (thread.mesh.visible = i < this.parts.length));
		const end = this.ends[this.ends.length - 1].p;
		this.plumb.lay(straight(end, V(end.x, 0.12, 0.02)));
		return this;
	}
	/** what is drawn of it t seconds after the start; from `total` on a thin line goes down from its end to the number */
	at(t: number) {
		const v = this.light.position;
		v.set(0, this.y0, 0.02);
		this.parts.forEach(({ f, from, to }, i) => {
			const x = lin(t, from, to);
			this.pool[i].at(x, 1.15);
			if (x > 0) f(x, v);
		});
		this.plumb.at(this.ends[this.ends.length - 1].p.y > 0.2 ? seg(t, this.total, this.total + 0.6) : 0, 0.7);
	}
}
