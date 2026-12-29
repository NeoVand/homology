<script lang="ts">
	// The graph of a function on the sheet with addresses (from the fourth film): go from x up to the curve and across to
	// f(x). Every rule can also grow its graph out of single numbers, first the whole ones, then more and more between
	// them. And a train draws a straight line, whose slope is its speed.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Board, address } from '$lib/three/board';
	import { freePlace, type Line2 } from '$lib/three/free';
	import { Block, Spark, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Follow, clamp, ease, lerp, seg } from '$lib/three/motion';
	import { Beads } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { Thread, evenly, straight } from '$lib/three/thread';
	import { Touch, between, change, fit } from '$lib/three/touch';
	import { chain, lattice } from '$lib/three/wire';
	import { num, t } from '$lib/i18n';
	import { theme } from '$lib/theme';
	import { curves, express, show, texNum, type CurveName } from '$lib/figures/prelude/toolkit/toolkit';

	let W = $state(800);
	const narrow = $derived(W < 560);
	const X = $derived(narrow ? 4 : 5);
	const Y = 4;

	let view = $state<CurveName | 'train'>('square');
	const kind = $derived(view === 'train' ? 'line' : view);
	let a = $state(0.5);
	let b = $state(1);
	let x = $state(1.5);
	const f = (v: number) => curves[kind](v, a, b);
	const y = $derived(f(x));
	/** the graph is growing out of single numbers */
	let grow = $state(false);
	const snap = (v: number) => clamp(Math.round(v * 2) / 2, -X, X) + 0;
	function to(v: number) {
		x = snap(v);
		grow = false;
		api?.wake();
	}
	function bend(v: { a?: number; b?: number }) {
		if (v.a !== undefined) a = v.a;
		if (v.b !== undefined) b = v.b;
		grow = false;
		api?.wake();
	}

	// the train: hours since it left, and whether it is the faster one with a stop on the way
	let h = $state(1);
	let fast = $state(false);
	let run = $state(false);
	const km = (v: number) => (fast ? express(v) : 80 * v);
	function ride(v: number) {
		h = clamp(v, 0, 4);
		run = false;
		api?.wake();
	}

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	// the train is a big thing: it is fetched only when somebody asks for it
	let engine: typeof import('$lib/three/train') | null = null;
	async function look(v: CurveName | 'train') {
		view = v;
		grow = run = false;
		if (v === 'train' && !engine) {
			engine = await import('$lib/three/train');
			if (view !== 'train') return;
		}
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, reducedMotion, onFrame, beforeRender, invalidate, project, container, canvas, renderer } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			tap?(x: number, y: number): void;
			dispose(): void;
			/** nothing moves by itself any more */
			still?(): boolean;
		}

		function graph(): Picture {
			const rule = kind;
			const B = new Board(ctx, { X: [-X, X], Y: [-Y, Y], u: 1, size: narrow ? 0.82 : 0.92 });
			scene.add(B.g);
			const [fa, fb, fx] = [new Follow(a, 9), new Follow(b, 9), new Follow(x, 16)];
			const g = (v: number) => curves[rule](v, fa.x, fb.x);
			/** the part of the rule that lies on the sheet */
			const span = (): [number, number] => {
				const [r, s] = [X + 0.45, Y + 0.45];
				if (rule === 'square') return [-Math.sqrt(s), Math.sqrt(s)];
				if (rule === 'root') return [0, r];
				if (rule === 'abs') return [-Math.min(r, s), Math.min(r, s)];
				if (Math.abs(fa.x) < 1e-6) return [-r, r];
				const [p, q] = [(-s - fb.x) / fa.x, (s - fb.x) / fa.x];
				return [Math.max(-r, Math.min(p, q)), Math.min(r, Math.max(p, q))];
			};
			const FR = B.front();
			const curve = new Thread(rule === 'line' ? 60 : 400, { width: 2.7, halo: 17, waves: 1, soft: 0.07, tone: 'gold', order: 3.5 });
			// (the graph of |x| has a true corner)
			const [l, r] = span();
			const bent = rule === 'abs' ? chain([l, 0, r].map((v) => B.P(v, Math.abs(v))), false, { width: 2.7, halo: 17, tone: 'gold', order: 3.5 }) : null;
			if (bent) FR.add(bent.mesh);
			else FR.add(curve.mesh);
			if (rule === 'square' || rule === 'root') curve.lay(evenly((s, o) => (rule === 'root' ? B.P(r * s * s, Math.sqrt(r) * s, 0, o) : B.P(lerp(l, r, s), lerp(l, r, s) ** 2, 0, o))));
			// the way from x up to the curve and across, and the little stair of a straight line
			const way = chain([V(), V(), V()], false, { width: 1.9, halo: 13, tone: 'teal', order: 3.3 });
			const stair = chain([V(), V(), V()], false, { width: 2.2, halo: 14, tone: ['violet', 'rose'], order: 3.6 });
			FR.add(way.mesh, stair.mesh);
			const [knob, dot, value] = [new Spark('violet', 0.12, 7), new Spark('gold', 0.12, 8), new Spark('teal', 0.085, 7)];
			FR.add(knob, dot, value);
			const tag = new Tag(ctx, '', { size: narrow ? 1 : 1.15, plate: true });
			const names = [new Tag(ctx, '1', { size: narrow ? 0.95 : 1.05, color: 'var(--violet)', plate: true }), new Tag(ctx, '', { size: narrow ? 0.95 : 1.05, color: 'var(--rose)', plate: true })];
			// the numbers whose answers come up one after the other: whole ones, halves, quarters …
			const parts = rule === 'square' ? 16 : 8;
			const posts = Array.from({ length: 2 * X * parts + 1 }, (_, i) => i - X * parts).map((i) => {
				let level = 0;
				while ((i * 2 ** level) % parts) level++;
				return { x: i / parts, level, at: [0.3, 2.6, 3.7, 4.6, 5.3][level] + (level ? 0.12 : 0.34) * Math.abs(i / parts) };
			});
			const bars = lattice(
				posts.map(() => [V(), V()]),
				{ width: 1.5, halo: 10, tone: 'teal', order: 3.1 }
			);
			const tops = new Beads(posts.length, 0.095, 'gold', 'gold', 3.7);
			FR.add(bars.mesh, tops.g);
			const END = 9;
			let time = grow ? 0 : END;
			const mark = new Follow(grow ? 0 : 1, 6);
			const there = new Follow(1, 12);
			const step1 = new Follow(1, 12);
			const warm = new Follow(0, 14);
			// (its address looks for a free place, and moves there)
			let [spot, goal, placed] = [-1, [0, 0], false];
			const off = [new Follow(0, 12), new Follow(0, 12)];
			const touch = new Touch(ctx, {
				label: 'x',
				round: true,
				drag: (px, py, begin) => {
					const q = B.under(px, py);
					if (!begin && q) to(q[0]);
				},
				key: (dx, dy) => to(x + (dx || dy) / 2),
				value: () => ({ now: x, min: -X, max: X, text: texNum(x) })
			});
			const fits = (v: number) => Number.isFinite(v) && Math.abs(v) <= Y + 0.01;
			return {
				step(dt) {
					if (grow && time >= END) time = 0;
					if (!grow) time = END;
					else if (reducedMotion) time = END;
					else time = Math.min(END, time + dt);
					if (grow && time >= END) grow = false;
					const has = fits(f(x));
					const steps = rule === 'line' && a !== 0 && has && x + 1 <= X + 0.51 && Math.abs(f(x + 1)) <= Y + 0.51;
					return [fa.step(a, dt, reducedMotion), fb.step(b, dt, reducedMotion), fx.step(x, dt, reducedMotion), mark.step(grow ? 0 : 1, dt, reducedMotion), there.step(has ? 1 : 0, dt, reducedMotion), step1.step(steps ? 1 : 0, dt, reducedMotion), warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion), ...off.map((f, i) => f.step(goal[i], dt, reducedMotion)), grow].some(Boolean);
				},
				pose() {
					fit(ctx, [-1, 1].flatMap((p) => [-1, 1].map((q) => B.P(p * (X + 0.5), q * (Y + 0.5)))), { up: 63, side: -2, left: 6, right: 6, top: 10, bottom: 2 });
					const v = fx.x;
					const up = g(v);
					const [m, k] = [mark.x, mark.x * there.x * (Number.isFinite(up) ? 1 : 0)];
					const w = Number.isFinite(up) ? up : 0;
					const here = (n: number, i: number) => (i ? (k > 0.01 ? Math.hypot(v, n - w) + 2 * (1 - k) : 9) : Math.hypot(n - v, 0) + 2 * (1 - m));
					const next = rule === 'line' ? g(v + 1) : 0;
					const s = m * step1.x;
					// (a number that the graph runs over makes room for it, and so does one on which a name of the stair stands)
					const step = (q: number, z: number) => 1 - s * (1 - seg(Math.hypot(q - v - 0.5, (z - w - (next >= w ? -0.4 : 0.4)) * 0.9), 0.3, 0.5)) - s * (1 - seg(Math.hypot(q - v - 1.35, z - (w + next) / 2), 0.35, 0.55));
					const clear = (q: number, z: number) => {
						const [d, e] = [g(q) - z, g(q + 0.1) - g(q - 0.1)];
						return Number.isFinite(d) && Number.isFinite(e) ? seg(Math.abs(d) / Math.hypot(1, 5 * e), 0.17, 0.27) : 1;
					};
					B.place({ lit: (n, i) => clamp(1 - 2 * here(n, i)) * 0.8, named: (n, i) => (i ? Math.max(seg(Math.abs(v), 0.2, 0.6), seg(Math.abs(n - w), 0.25, 0.6)) : 1) * clear(i ? -0.22 : n - 0.22, (i ? n : 0) - 0.28) * Math.max(0, step(i ? -0.22 : n - 0.22, (i ? n : 0) - 0.28)) });
					// the curve: as it stands, or drawn once more when the numbers have come up
					const [p, q] = span();
					if (rule === 'line') curve.lay(straight(B.P(p, g(p)), B.P(q, g(q))));
					const draw = seg(time, 6, 7.7);
					const [gone, drawn] = [grow || time < END ? 1 - seg(time, 0, 0.35) : 1, time < END ? draw : 1];
					if (bent) bent.trace(gone > 0 ? 1 : drawn, 1.3 * (gone > 0 ? gone : 1));
					else curve.at(gone > 0 ? 1 : drawn, 1.3 * (gone > 0 ? gone : 1));
					const at = [B.P(v, 0), B.P(v, w), B.P(0, w)];
					way.k.set([1, 0.55]);
					way.set(at).fade(1.05 * k);
					knob.position.copy(at[0]);
					dot.position.copy(at[1]);
					value.position.copy(at[2]);
					knob.fade(m);
					knob.scale.setScalar(1 + 0.2 * warm.x);
					dot.fade(k);
					value.fade(k * seg(Math.abs(v), 0.08, 0.3));
					stair.set([at[1], B.P(v + 1, w), B.P(v + 1, next)]).fade(1.15 * s);
					// the numbers one after the other
					const play = time < END;
					bars.mesh.visible = tops.g.visible = play;
					if (play) {
						posts.forEach((o, i) => {
							const z = g(o.x);
							const ok = fits(z);
							const rise = ok ? seg(time, o.at, o.at + 0.9) : 0;
							const over = 1 - seg(draw, (o.x - p) / (q - p) - 0.02, (o.x - p) / (q - p) + 0.08);
							bars.P[2 * i].copy(B.P(o.x, 0));
							bars.P[2 * i + 1].copy(B.P(o.x, ok ? z * rise : 0));
							bars.k[i] = [1, 0.75, 0.55, 0.42, 0.34][o.level] * clamp(6 * rise) * (1 - 0.55 * draw) * (1 - seg(time, 7.9, 8.8));
							// (each shrinks into the curve when the line reaches it)
							tops.set(i, B.P(o.x, ok ? z * rise : 0), clamp(5 * rise) * over, 0, [1, 0.72, 0.56, 0.44, 0.34][o.level]);
						});
						bars.set().fade(1);
					}
					// the address of the point, wherever it finds room
					const e = B.g.localToWorld(at[1].clone());
					const px = (o: ReturnType<typeof V>) => project(B.g.localToWorld(o));
					const [c, foot, side, far, top] = [project(e), px(B.P(v, 0)), px(B.P(0, w)), px(B.P(v + 1, w)), px(B.P(v + 1, next))].map((o) => ({ x: o.x, y: o.y }));
					tag.write(address(texNum(x), texNum(f(x))));
					const [tw, th] = [tag.h.el.offsetWidth + 6, narrow ? 21 : 24];
					const lines: Line2[] = [
						[c.x, c.y, foot.x, foot.y],
						[c.x, c.y, side.x, side.y]
					];
					if (s > 0.1) lines.push([c.x, c.y, far.x, far.y], [far.x, far.y, top.x, top.y]);
					for (let i = 0, last = px(B.P(p, g(p))); i < 24; i++) {
						const now = px(B.P(lerp(p, q, (i + 1) / 24), g(lerp(p, q, (i + 1) / 24))));
						lines.push([last.x, last.y, now.x, now.y]);
						last = now;
					}
					// the two sides of the stair: one to the right, and the slope
					const down = next >= w ? 1 : -1;
					const across = B.g.localToWorld(B.P(v + 0.5, w));
					const rise = B.g.localToWorld(B.P(v + 1, (w + next) / 2));
					names[1].write(texNum(fa.x));
					const half = names[1].h.el.offsetWidth / 2;
					names[0].h.position.copy(across);
					names[0].show(s, 0, 14 * down);
					names[1].h.position.copy(rise);
					names[1].show(s * seg(Math.abs(next - w), 0.2, 0.45), half + 9, 0);
					const boxes = [...B.boxes];
					if (s > 0.1) {
						const [m1, m2] = [project(across), project(rise)].map((o) => ({ x: o.x, y: o.y }));
						boxes.push({ x: m1.x, y: m1.y + 14 * down, w: 18, h: 24 }, { x: m2.x + half + 9, y: m2.y, w: 2 * half + 10, h: 24 });
					}
					const places = [10, 18, 30].flatMap((d) =>
						[-1, 1].flatMap((j) => [-1, 1, -0.5, 0.5, 0].map((i) => ({ x: c.x + i * (tw / 2 + (Math.abs(i) === 1 ? d : 4)), y: c.y + j * (th / 2 + d - (Math.abs(i) === 1 ? 5 : 0)), w: tw, h: th })))
					);
					spot = freePlace(places, { boxes, lines, W: container.clientWidth, H: container.clientHeight }, spot);
					goal = [places[spot].x - c.x, places[spot].y - c.y];
					if (!placed || reducedMotion || k < 0.02) off.forEach((f, i) => f.put(goal[i]));
					placed = true;
					tag.h.position.copy(e);
					tag.show(k, off[0].x, off[1].x);
				},
				touch: () => touch.over(knob, 0, 0, true, 46),
				tap(px, py) {
					const q = B.under(px, py);
					if (q && Math.abs(q[0]) < X + 0.5 && Math.abs(q[1]) < Y + 0.5) to(q[0]);
				},
				dispose() {
					B.dispose();
					for (const n of [tag, ...names]) n.h.remove();
					touch.remove();
					disposeTree(B.g);
					scene.remove(B.g);
				}
			};
		}

		// the train runs below, its graph stands above: the way it has gone lifts off the rails and stands up as a height
		function railway({ train, rails }: NonNullable<typeof engine>): Picture {
			const [u, x0, y0, yr, zr, scale] = [0.8, -2.45, -0.98, -2.3, 0.55, 0.118];
			const G = new ctx.THREE.Group();
			scene.add(G);
			const B = new Board(ctx, { X: [0, 4], Y: [0, 4], u, size: narrow ? 0.72 : 0.85, left: true, label: (n, i) => (n ? (i ? `${80 * n}\\,\\mathrm{km}` : `${n}\\,\\mathrm{h}`) : '0') });
			B.g.rotation.x = Math.PI / 2;
			B.g.position.set(x0, y0, 0);
			G.add(B.g);
			const P = (v: number, w: number, z = 0.03) => V(x0 + u * v, y0 + (w / 80) * u, z);
			const along = (w: number) => x0 + (w / 80) * u;
			const T = train({ cars: 1, scale, puffs: narrow ? 64 : 96, detail: 0.55 });
			const R = rails(-9, 8, { scale, soft: 2, detail: 0.55 });
			R.g.position.set(0, yr, zr);
			G.add(T.g, R.g);
			// milestones along the track: the same distances as on the upright line
			const stones = new Beads(5, 0.05, 'teal', 'teal');
			const miles = [0, 1, 2, 3, 4].map((i) => new Tag(ctx, i ? `${80 * i}\\,\\mathrm{km}` : '0', { size: narrow ? 0.72 : 0.82, color: 'var(--teal)' }));
			G.add(stones.g);
			const slow = chain([P(0, 0), P(4, 320)], false, { width: 2.7, halo: 17, tone: 'gold', order: 4 });
			const quick = chain([P(0, 0), P(2, 240), P(3, 240), P(4, 360)], false, { width: 2.7, halo: 17, tone: 'rose', order: 4 });
			const legs = [Math.hypot(2, 3), 1, Math.hypot(1, 1.5)];
			const gone = (v: number) => (v < 2 ? (v / 2) * legs[0] : v < 3 ? legs[0] + v - 2 : legs[0] + 1 + (v - 3) * legs[2]) / (legs[0] + 1 + legs[2]);
			const track = new Thread(40, { width: 2.6, halo: 16, waves: 0.6, tone: 'teal' });
			const bar = new Thread(20, { width: 2, halo: 13, waves: 0.4, tone: 'teal' });
			const two = chain([P(1, 80), P(3, 80), P(3, 240)], false, { width: 2.4, halo: 15, tone: ['violet', 'rose'], order: 5 });
			const dots = [new Spark('gold', 0.09, 8), new Spark('rose', 0.09, 8)];
			const marks = [1, 3].map((v) => {
				const s = new Spark('gold', 0.07, 7);
				s.position.copy(P(v, 80 * v, 0.05));
				return { v, s, k: new Follow(0, 8) };
			});
			G.add(slow.mesh, quick.mesh, track.mesh, bar.mesh, two.mesh, ...dots, ...marks.map((o) => o.s));
			const sides = [new Tag(ctx, '2\\,\\mathrm{h}', { size: narrow ? 0.9 : 1.1, color: 'var(--violet)', plate: true }), new Tag(ctx, '160\\,\\mathrm{km}', { size: narrow ? 0.9 : 1.1, color: 'var(--rose)', plate: true })];
			// the station: a platform behind the track, with a roof on four posts and lamps under it
			const S = new ctx.THREE.Group();
			S.position.set(along(240) - 1.75, yr, zr - 0.5);
			G.add(S);
			const wood = [
				new Block(3.4, 0.09, 0.42, { r: 0.02, hue: 0.55 }),
				new Block(2.6, 0.05, 0.52, { r: 0.02, tint: 'violet' }),
				...[-1.05, -0.35, 0.35, 1.05].map((q) => {
					const post = new Block(0.035, 0.74, 0.035, { r: 0.01, hue: 0.55 });
					post.position.set(q, 0.43, 0);
					return post;
				})
			];
			wood[0].position.y = 0.02;
			wood[1].position.y = 0.82;
			const lamps = new Beads(3, 0.038);
			S.add(...wood, lamps.g);
			const other = new Follow(fast ? 1 : 0, 4);
			const fh = new Follow(h, 7);
			const triangle = new Follow(0, 2.6);
			const warm = new Follow(0, 14);
			// it comes in while one stands beside the track, then one steps back until the graph can be seen as well
			let time = reducedMotion ? 9 : 0;
			let clock = 0;
			// on a slow machine it stands still, a picture that only changes when the reader changes it
			let [calm, beats, slowly, last] = [reducedMotion, 0, 0, 0];
			const touch = new Touch(ctx, {
				label: t('the train in its graph; drag it, or use the arrow keys', 'جای قطار روی نمودار؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (px, py, begin) => {
					const q = B.under(px, py);
					if (!begin && q) ride(Math.round(q[0] * 20) / 20);
				},
				key: (dx, dy) => ride(Math.round(h * 4) / 4 + (dx || dy) / 4),
				value: () => ({ now: h, min: 0, max: 4, text: `${km(h)} km` })
			});
			return {
				still: () => calm,
				step(dt) {
					const now = performance.now();
					if (!calm && last && now - last < 1000) {
						beats++;
						if (now - last > 55) slowly++;
						if (beats === 40 && slowly > 24) {
							calm = true;
							time = 9;
							renderer.setPixelRatio(1);
							renderer.setSize(container.clientWidth, container.clientHeight, false);
						}
					}
					last = now;
					clock += calm ? 0 : dt;
					time = Math.min(9, time + dt);
					if (run) {
						h = calm ? 4 : Math.min(4, h + 0.55 * dt);
						if (h >= 4) run = false;
					}
					const goal = !fast && h > 2.99 ? 1 : 0;
					return [other.step(fast ? 1 : 0, dt, calm), fh.step(h, dt, calm), triangle.step(goal, dt, calm), warm.step(touch.hot || touch.held ? 1 : 0, dt, calm), ...marks.map((o) => o.k.step(!fast && h > o.v - 0.01 ? 1 : 0, dt, calm)), run, time < 9 && !calm].some(Boolean);
				},
				pose() {
					// beside the engine first, then back
					const [roll, back] = [seg(time, 0, 3.4), ease(clamp((time - 1.5) / 2.3))];
					const v = fh.x;
					const e = other.x;
					const w = lerp(80 * v, express(v), e);
					const nose = along(w) - 1.7 * (1 - roll) * (1 + 0.6 * (1 - roll));
					const box = [P(-0.35, -34), P(4.5, -34), P(-0.35, 362), P(4.5, 362), V(x0 - 0.35, yr - 0.36, zr + 0.3), V(along(360), yr - 0.36, zr + 0.3)];
					between(
						ctx,
						back,
						() => {
							const [az, el, d] = [((38 - 9 * roll) * Math.PI) / 180, (5 * Math.PI) / 180, narrow ? 7.4 : 5.6];
							const at = V(nose - 0.85 + 0.25 * roll, yr + 0.36, zr);
							ctx.camera.position.set(at.x + d * Math.cos(el) * Math.sin(az), at.y + d * Math.sin(el), at.z + d * Math.cos(el) * Math.cos(az));
							ctx.camera.lookAt(at);
							[ctx.camera.near, ctx.camera.far] = [0.25 * d, 8 * d];
							ctx.camera.updateMatrixWorld();
							ctx.camera.updateProjectionMatrix();
						},
						() => fit(ctx, box, { up: 7, side: -5, left: narrow ? 50 : 60, right: 14, top: 10, bottom: 26 })
					);
					const f1 = seg(back, 0.35, 0.95);
					B.place({ k: f1, lit: (n, i) => (i ? 0 : clamp(1 - 2 * Math.abs(n - v)) * 0.8) });
					for (let i = 0; i < 5; i++) {
						const p = V(along(80 * i), yr - 0.1, zr + 0.3);
						stones.set(i, p, f1, 1);
						miles[i].h.position.copy(p);
						miles[i].show(f1, 0, narrow ? 13 : 16);
					}
					R.at(theme.day ? 0.6 : 1, clock);
					T.g.position.set(nose, yr, zr);
					T.at(clock, nose + 40, { steam: 0.85 });
					const ahead = clamp(w / 14) * f1;
					track.lay(straight(V(along(0), yr - 0.1, zr + 0.3), V(Math.max(along(0) + 0.001, nose), yr - 0.1, zr + 0.3))).at(1, 1.1 * ahead);
					slow.trace(lerp(v / 4, 1, e), 1.3 * f1 * (1 - 0.62 * e));
					quick.trace(gone(v), 1.3 * f1 * e);
					const at = P(v, w, 0.05);
					bar.lay(straight(P(v, 0), P(v, Math.max(0.5, w)))).at(1, 0.95 * ahead * (1 - triangle.x * (1 - e)));
					dots.forEach((d, i) => {
						d.position.copy(at);
						d.fade(f1 * (i ? e : 1 - e));
						d.scale.setScalar(1 + 0.2 * warm.x);
					});
					marks.forEach((o) => o.s.fade(o.k.x * f1 * (1 - e)));
					two.trace(seg(triangle.x, 0.05, 1), 1.25 * f1 * clamp(4 * triangle.x) * (1 - e));
					const s = seg(triangle.x, 0.6, 1) * f1 * (1 - e);
					sides[0].h.position.copy(P(2, 80));
					sides[0].show(s, 0, narrow ? 15 : 18);
					sides[1].h.position.copy(P(3, 160));
					sides[1].show(s, sides[1].h.el.offsetWidth / 2 + 10, 0);
					S.visible = e > 0.003;
					wood.forEach((o) => o.fade(e, true));
					for (let i = 0; i < 3; i++) lamps.set(i, V(-0.7 + 0.7 * i, 0.74, 0.08), e, 1);
				},
				touch: () => touch.over(dots[0], 0, 0, time > 3.5, 46),
				dispose() {
					B.dispose();
					for (const n of [...miles, ...sides]) n.h.remove();
					touch.remove();
					disposeTree(G);
					scene.remove(G);
					if (calm && !reducedMotion) {
						renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
						renderer.setSize(container.clientWidth, container.clientHeight, false);
					}
				}
			};
		}

		const make = () => (view === 'train' && engine ? railway(engine) : graph());
		let now = make();
		now.pose();
		onFrame((_, dt) => {
			const moving = now.step(Math.min(dt, 0.05));
			now.pose();
			return moving ? true : reducedMotion || now.still?.() ? false : undefined;
		});
		beforeRender(() => now.touch());
		canvas.addEventListener('click', (e) => {
			const r = canvas.getBoundingClientRect();
			now.tap?.(e.clientX - r.left, e.clientY - r.top);
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}

	const br = (v: number) => (v < 0 ? `(${texNum(v)})` : texNum(v));
	const plus = (v: number) => (v < 0 ? ` - ${texNum(-v)}` : ` + ${texNum(v)}`);
	const rule = $derived(kind === 'line' ? `${a === 1 ? '' : a === -1 ? '-' : texNum(a)}${a === 0 ? '' : 'x'}${b === 0 || a === 0 ? '' : plus(b)}` : { square: 'x^2', root: '\\sqrt{x}', abs: '|x|' }[kind]);
	const name = $derived(kind === 'line' && a === 0 ? `f(x) = ${texNum(b)}` : `f(x) = ${rule}`);
	const at = $derived.by(() => {
		if (kind === 'root' && x < 0) return t(`\\(f(${texNum(x)})\\) does not exist: no number, multiplied by itself, gives \\(${texNum(x)}\\).`, `\\(f(${texNum(x)})\\) وجود ندارد: هیچ عددی ضرب در خودش \\(${texNum(x)}\\) نمی‌شود.`);
		const put = kind === 'line' ? `${texNum(a)}\\cdot ${br(x)}${plus(b)}` : kind === 'square' ? `${br(x)}^2` : kind === 'root' ? `\\sqrt{${texNum(x)}}` : `|${texNum(x)}|`;
		const v = texNum(y);
		const round = Math.abs(y * 100 - Math.round(y * 100)) > 1e-6;
		return `\\(f(${texNum(x)}) = ${put} ${round ? '\\approx' : '='} ${v}\\)`;
	});
	// (while the train runs, the numbers change every quarter of an hour)
	const hour = $derived(Math.round(h * 4) / 4);
	const journey = $derived.by(() => {
		const way = t(`After \\(${texNum(hour)}\\) ${hour === 1 ? 'hour' : 'hours'} the train has gone \\(${texNum(km(hour))}\\) kilometres.`, `بعد از \\(${texNum(hour)}\\) ساعت، قطار \\(${texNum(km(hour))}\\) کیلومتر رفته است.`);
		if (fast) return hour > 2 && hour < 3 ? t('It waits at a station, and the line is level: slope \\(0\\).', 'در ایستگاه منتظر است و خط افقی است: شیبِ \\(0\\).') : t('The express is faster, so its line is steeper: slope \\(120\\).', 'قطارِ تندرو سریع‌تر است، پس خطش هم شیبِ بیشتری دارد: \\(120\\).');
		return hour < 3 ? way : t('From hour \\(1\\) to hour \\(3\\) the slope is \\(\\frac{160}{2} = 80\\), and that is the speed.', 'از ساعتِ \\(1\\) تا ساعتِ \\(3\\) شیب \\(\\frac{160}{2} = 80\\) است، یعنی همان سرعت.');
	});
	const says = $derived(
		{
			line: a === 0 ? t('Slope \\(0\\): the line is level.', 'شیبِ \\(0\\): خط افقی است.') : t(`One step to the right, and the line goes ${a > 0 ? 'up' : 'down'} by \\(${texNum(Math.abs(a))}\\): the slope is \\(${texNum(a)}\\).`, `با هر یک قدم به راست، خط \\(${texNum(Math.abs(a))}\\) ${a > 0 ? 'بالا' : 'پایین'} می‌رود: شیب \\(${texNum(a)}\\) است.`),
			square: t('A bowl: \\(x\\) and \\(-x\\) have the same square, and no square is negative.', 'یک کاسه: مربعِ \\(x\\) و \\(-x\\) یکی است، و هیچ مربعی منفی نیست.'),
			root: t('Half of the bowl, lying on its side: the root undoes the square.', 'نصفِ همان کاسه، به پهلو خوابیده: جذر کارِ مربع را برعکس می‌کند.'),
			abs: t('A sharp corner at \\(0\\): the distance from \\(0\\), whichever side you are on.', 'در \\(0\\) یک گوشهٔ تیز دارد: فاصله از \\(0\\)، از هر طرف که باشید.')
		}[kind]
	);
</script>

<div class="scene" class:open={view === 'train'} bind:clientWidth={W}>
	{#key narrow}
		<Scene3D {setup} height={narrow ? (view === 'train' ? 430 : 350) : view === 'train' ? 470 : 420} camera={{ position: [0, 8, 9], fov: 24 }} controls={false} label={view === 'train' ? t('A steam train, and above it the graph of its journey', 'یک قطارِ بخار و بالای آن نمودارِ سفرش') : t('The graph of a function, with the way from x up to f(x)', 'نمودارِ یک تابع، با راهی که از x به f(x) می‌رود')} />
	{/key}
</div>
<div class="readout" aria-live={run || grow ? 'off' : 'polite'}>
	{#if view === 'train'}
		<div class="eq">{@html renderMathInText(fast ? `\\(f(${texNum(hour)}) = ${texNum(km(hour))}\\)` : `\\(f(x) = 80x\\)`)}{#if !fast}<span class="gap"></span>{@html renderMathInText(`\\(f(${texNum(hour)}) = ${texNum(km(hour))}\\)`)}{/if}</div>
		<div class="sub">{@html renderMathInText(journey)}</div>
	{:else}
		<div class="eq">{@html renderMathInText(`\\(${name}\\)`)}<span class="gap"></span>{@html renderMathInText(at)}</div>
		<div class="sub">{@html renderMathInText(says)}</div>
	{/if}
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Function', 'تابع')}
		options={[
			{ value: 'square', label: '\u2066x²\u2069' },
			{ value: 'abs', label: '\u2066|x|\u2069' },
			{ value: 'root', label: '\u2066√x\u2069' },
			{ value: 'line', label: t('a line', 'خط') },
			{ value: 'train', label: t('a train', 'قطار') }
		]}
	/>
	{#if view === 'train'}
		<Slider bind:value={() => h, ride} min={0} max={4} step={0.05} label={t('Hours', 'ساعت')} format={() => num(texNum(hour))} />
		<Button
			variant="gold"
			disabled={run}
			onclick={() => {
				if (h > 3.99) h = 0;
				run = true;
				api?.wake();
			}}>{t('Go', 'حرکت')}</Button
		>
		<Button
			active={fast}
			onclick={() => {
				fast = !fast;
				api?.wake();
			}}>{t('The express', 'قطارِ تندرو')}</Button
		>
	{:else if view === 'line'}
		<Slider bind:value={() => a, (v) => bend({ a: v })} min={-2} max={2} step={0.5} label={t('Slope a', 'شیبِ a')} format={(v) => show(v)} />
		<Slider bind:value={() => b, (v) => bend({ b: v })} min={-3} max={3} step={1} label={t('Start b', 'شروعِ b')} format={(v) => show(v)} />
	{:else}
		<Button
			disabled={grow}
			onclick={() => {
				grow = true;
				api?.wake();
			}}>{t('Number by number', 'عدد به عدد')}</Button
		>
	{/if}
</Controls>

<style>
	/* the rails run on: they go out softly at the edge of the picture */
	.scene.open {
		-webkit-mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
		mask-image: linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent);
	}
	.readout {
		text-align: center;
		padding: 0.4rem 1rem 0.8rem;
		min-height: 5rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink-bright);
	}
	.eq :global(.katex) {
		white-space: nowrap;
	}
	.gap {
		display: inline-block;
		width: 1.6rem;
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.2em;
		}
	}
</style>
