<script lang="ts">
	// Calculating with addresses (from the fourth film): two walks one after the other, the straight line from one point
	// to another as a mixture of the two, and the same recipe for two portraits.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { people } from '$lib/content/people';
	import { renderMathInText } from '$lib/katex/render';
	import { AXES, Board, address } from '$lib/three/board';
	import { freePlace, type Box2, type Line2 } from '$lib/three/free';
	import { Spark, V, aimDart, dart } from '$lib/three/glassware';
	import grays from '$lib/three/grays.json';
	import { disposeTree, type PaletteName } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Mosaic, shine } from '$lib/three/mosaic';
	import { Beads } from '$lib/three/rings';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, fit, frame } from '$lib/three/touch';
	import { chain } from '$lib/three/wire';
	import { t } from '$lib/i18n';
	import { texNum } from '$lib/figures/prelude/toolkit/toolkit';

	type View = 'add' | 'mix' | 'faces';
	type Pair = [number, number];
	let view = $state<View>('add');
	let W = $state(800);
	const narrow = $derived(W < 560);

	// two walks
	const SHEET = $derived(narrow ? { X: [-3, 4] as Pair, Y: [-2, 4] as Pair } : { X: [-4, 6] as Pair, Y: [-2, 4] as Pair });
	let first = $state<Pair>([3, 1]);
	let second = $state<Pair>([-1, 2]);
	let turned = $state(false);
	const sum = $derived<Pair>([first[0] + second[0], first[1] + second[1]]);
	const zero = (v: number) => (v ? v : 0); // (never −0)
	const inside = ([x, y]: Pair) => x >= SHEET.X[0] && x <= SHEET.X[1] && y >= SHEET.Y[0] && y <= SHEET.Y[1];
	/** the tip of a walk goes to a point of the sheet; both orders stay on it */
	function aim(which: 0 | 1, to: Pair) {
		const from: Pair = which === (turned ? 1 : 0) ? [0, 0] : which ? first : second;
		const next: Pair = [zero(Math.round(to[0]) - from[0]), zero(Math.round(to[1]) - from[1])];
		const [a, b] = which ? [first, next] : [next, second];
		if (!inside(a) || !inside(b) || !inside([a[0] + b[0], a[1] + b[1]]) || (!next[0] && !next[1])) return;
		if (which) second = next;
		else first = next;
		api?.wake();
	}

	// from a to b
	const FIELD = { X: [-1, 6] as Pair, Y: [-1, 4] as Pair };
	let a = $state<Pair>([1, 1]);
	let b = $state<Pair>([5, 3]);
	let time = $state(0.25);
	function put(which: 0 | 1, to: Pair) {
		const p: Pair = [zero(clamp(Math.round(to[0]), ...FIELD.X)), zero(clamp(Math.round(to[1]), ...FIELD.Y))];
		const other = which ? a : b;
		if (p[0] === other[0] && p[1] === other[1]) return;
		if (which) b = p;
		else a = p;
		api?.wake();
	}

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function look(v: View) {
		view = v;
		api?.renew();
	}

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, project } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			dispose(): void;
		}
		type P3 = ReturnType<typeof V>;
		const corners = (B: Board, down = 0) => [B.o.X[0] - 0.5, B.o.X[1] + 0.5].flatMap((x) => [B.o.Y[0] - 0.5 - down, B.o.Y[1] + 0.5].map((y) => B.P(x, y)));

		function add(): Picture {
			const B = new Board(ctx, { ...SHEET, u: 1, size: narrow ? 0.82 : 0.92 });
			scene.add(B.g);
			const [low, high] = [B.front(0.2), B.front(0.3)];
			/** an arrow of light that lies on the sheet */
			const arrow = (tone: PaletteName, width = 2.7) => {
				const shaft = new Thread(30, { width, halo: 16, waves: 0.4, tone, order: 4 });
				const head = dart(V(), V(1), V(0, 1, 0), tone, 0.3);
				high.add(shaft.mesh, head);
				return (p: P3, q: P3, k = 1) => {
					const d = q.clone().sub(p);
					const l = d.length();
					const tip = p.clone().addScaledVector(d, Math.max(0, 1 - 0.17 / Math.max(l, 1e-3)));
					shaft.lay(straight(p, tip)).at(1, k * clamp(3 * l));
					if (l > 1e-3) aimDart(head, tip, d, V(0, 1, 0));
					head.material.opacity = k;
				};
			};
			const [A1, A2, A3] = [arrow('blue'), arrow('violet'), arrow('gold')];
			const legs = [0, 1].map(() => chain([V(), V(), V()], false, { width: 1.2, halo: 9, tone: AXES.slice(0, 2), order: 3 }));
			low.add(...legs.map((l) => l.mesh));
			const light = new Spark('gold', 0.1, 8);
			high.add(light);
			const names = [0, 1, 2].map(() => new Tag(ctx, '', { size: narrow ? 1.02 : 1.15, plate: true }));
			const at = [...first, ...second].map((v) => new Follow(v, 10));
			const s = new Follow(turned ? 1 : 0, 3.4);
			const warm = [0, 1].map(() => new Follow(0, 14));
			const ends = [V(), V()];
			const spot = [0, 1].map(() => ({ n: -1, on: false, to: [0, 0], at: [new Follow(0, 9), new Follow(0, 9)] }));
			const touches = ([0, 1] as const).map(
				(i) =>
					new Touch(ctx, {
						label: i ? t('the tip of the second walk; drag it, or use the arrow keys', 'نوکِ راهِ دوم؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید') : t('the tip of the first walk; drag it, or use the arrow keys', 'نوکِ راهِ اول؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
						round: true,
						drag: (x, y, begin) => {
							const q = B.under(x, y);
							if (!begin && q) aim(i, q);
						},
						key: (dx, dy) => {
							const w = i ? second : first;
							const from = i === (turned ? 1 : 0) ? [0, 0] : i ? first : second;
							aim(i, [from[0] + w[0] + dx, from[1] + w[1] + dy]);
						},
						value: () => ({ now: (i ? second : first)[0], min: SHEET.X[0], max: SHEET.X[1], text: `(${(i ? second : first).join(', ')})` })
					})
			);
			return {
				step: (dt) => [...at.map((f, i) => f.step([...first, ...second][i], dt, reducedMotion)), s.step(turned ? 1 : 0, dt, reducedMotion), ...warm.map((f, i) => f.step(touches[i].hot || touches[i].held ? 1 : 0, dt, reducedMotion)), ...spot.flatMap((o) => (o.on ? o.at.map((f, j) => f.step(o.to[j], dt, reducedMotion)) : [false]))].some(Boolean),
				pose() {
					fit(ctx, corners(B), { up: 62, side: -3, left: 6, right: 6, top: 12, bottom: 4 });
					const [ax, ay, bx, by] = at.map((f) => f.x);
					const k = s.x;
					// the walks slide past each other when they change their order
					const [s1, s2] = [
						[bx * k, by * k],
						[ax * (1 - k), ay * (1 - k)]
					];
					const P = (x: number, y: number) => B.P(x, y);
					const parts = [
						{ from: s1, w: [ax, ay], draw: A1 },
						{ from: s2, w: [bx, by], draw: A2 }
					];
					B.place({ lit: (n, i) => clamp(1 - 2 * Math.abs(n - (i ? ay + by : ax + bx))) * (n ? 0.9 : 0.4) });
					parts.forEach(({ from: [x, y], w: [u, v], draw }, i) => {
						ends[i].copy(P(x + u, y + v));
						draw(P(x, y), ends[i], 1 + 0.25 * warm[i].x);
						legs[i].set([P(x, y), P(x + u, y), P(x + u, y + v)]).fade(0.55 * (1 - 0.9 * Math.sin(Math.PI * clamp(k))));
					});
					A3(P(0, 0), P(ax + bx, ay + by), sum[0] || sum[1] ? 1.1 : 0);
					names.forEach((n, i) => n.write(address(...[first, second, sum][i])));
					light.position.copy(P(ax + bx, ay + by));
					const e = B.g.localToWorld(P(ax + bx, ay + by));
					const c = project(e);
					const [half, W2] = [names[2].h.el.offsetWidth / 2, ctx.container.clientWidth];
					names[2].h.position.copy(e);
					names[2].show(1, clamp(c.x + (sum[0] < 0 ? -1 : 1) * (half + 11), half + 4, W2 - half - 4) - c.x, sum[1] < 0 ? 17 : -17);
					// the address of a walk looks for a free place beside it
					const px = (p: P3) => project(B.g.localToWorld(p.clone()));
					const line = (p: P3, q: P3, w = 1): Line2 => [px(p).x, px(p).y, px(q).x, px(q).y, w];
					const [{ X, Y }, O, S] = [B.o, P(0, 0), P(ax + bx, ay + by)];
					const lines = [line(P(X[0], 0), P(X[1], 0), 1.5), line(P(0, Y[0]), P(0, Y[1]), 1.5), line(O, S, 3)];
					parts.forEach(({ from: [x, y], w: [u, v] }) => lines.push(line(P(x, y), P(x + u, y + v), 3), line(P(x, y), P(x + u, y), 0.35), line(P(x + u, y), P(x + u, y + v), 0.35)));
					const boxes: Box2[] = [...B.boxes, { x: clamp(c.x + (sum[0] < 0 ? -1 : 1) * (half + 11), half + 4, W2 - half - 4), y: c.y + (sum[1] < 0 ? 17 : -17), w: 2 * half + 6, h: 24 }];
					parts.forEach(({ from: [x, y], w: [u, v] }, i) => {
						const [p, q] = [px(P(x, y)), px(P(x + u, y + v))];
						const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
						const [nx, ny] = [-(q.y - p.y) / l, (q.x - p.x) / l];
						const [w, h] = [names[i].h.el.offsetWidth + 8, narrow ? 21 : 24];
						const off = Math.abs(nx) * (w / 2) + Math.abs(ny) * (h / 2) + 3;
						const places = [0.5, 0.38, 0.62, 0.26, 0.74, 0.1, 0.9].flatMap((t) => [-1, 1].map((side) => ({ x: lerp(p.x, q.x, t) + side * nx * off, y: lerp(p.y, q.y, t) + side * ny * off, w, h })));
						if (k < 0.02 || k > 0.98 || !spot[i].on) spot[i].n = freePlace(places, { boxes, lines, W: W2, H: ctx.container.clientHeight }, spot[i].n);
						const at = places[spot[i].n];
						boxes.push(at);
						spot[i].to = [at.x, at.y];
						// (during the change it is away, and it comes back in its new place)
						const there = seg(Math.abs(k - 0.5), 0.36, 0.49);
						if (!spot[i].on || there < 0.01) spot[i].at.forEach((f, j) => f.put(spot[i].to[j]));
						spot[i].on = true;
						names[i].h.position.copy(e);
						names[i].show(there, spot[i].at[0].x - c.x, spot[i].at[1].x - c.y);
					});
				},
				touch() {
					ends.forEach((p, i) => {
						const q = project(high.localToWorld(p.clone()));
						touches[i].place(q.x, q.y, 44, 44);
					});
				},
				dispose() {
					B.dispose();
					for (const x of names) x.h.remove();
					for (const x of touches) x.remove();
					disposeTree(B.g);
					scene.remove(B.g);
				}
			};
		}

		function mix(): Picture {
			const B = new Board(ctx, { ...FIELD, u: 1, size: narrow ? 0.82 : 0.92 });
			scene.add(B.g);
			const FR = B.front();
			const way = new Thread(60, { width: 1.8, halo: 13, waves: 0.6, order: 3.5 });
			const down = chain([V(), V()], false, { width: 1.5, halo: 10, tone: 'gold', order: 3 });
			const over = chain([V(), V()], false, { width: 1.5, halo: 10, tone: 'teal', order: 3 });
			const [la, lb] = [new Spark('gold', 0.115, 8), new Spark('teal', 0.115, 8)];
			const mid = new Beads(1, 0.135, 'gold', 'teal', 4.2);
			const N = 32;
			const recipe = new Beads(N, 0.085, 'gold', 'teal');
			FR.add(way.mesh, down.mesh, over.mesh, la, lb, mid.g, recipe.g);
			const names = [new Tag(ctx, 'a', { size: 1.35, color: 'var(--gold)' }), new Tag(ctx, 'b', { size: 1.35, color: 'var(--teal)' })];
			const at = [...a, ...b].map((v) => new Follow(v, 10));
			const x = new Follow(time, 12);
			const warm = [0, 1].map(() => new Follow(0, 14));
			const touches = ([0, 1] as const).map(
				(i) =>
					new Touch(ctx, {
						label: t(`the point ${i ? 'b' : 'a'}; drag it, or use the arrow keys`, `نقطهٔ ${i ? 'b' : 'a'}؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید`),
						round: true,
						drag: (px, py, begin) => {
							const q = B.under(px, py);
							if (!begin && q) put(i, q);
						},
						key: (dx, dy) => put(i, [(i ? b : a)[0] + dx, (i ? b : a)[1] + dy]),
						value: () => ({ now: (i ? b : a)[0], min: FIELD.X[0], max: FIELD.X[1], text: `(${(i ? b : a).join(', ')})` })
					})
			);
			return {
				step: (dt) => [...at.map((f, i) => f.step([...a, ...b][i], dt, reducedMotion)), x.step(time, dt, reducedMotion), ...warm.map((f, i) => f.step(touches[i].hot || touches[i].held ? 1 : 0, dt, reducedMotion))].some(Boolean),
				pose() {
					fit(ctx, corners(B, 1.15), { up: 62, side: -3, left: 6, right: 6, top: 12, bottom: 2 });
					const [ax, ay, bx, by] = at.map((f) => f.x);
					const [mx, my] = [lerp(ax, bx, x.x), lerp(ay, by, x.x)];
					const [A, Z, M] = [B.P(ax, ay), B.P(bx, by), B.P(mx, my)];
					B.place();
					way.lay(straight(A, Z)).at(1, 0.95);
					la.position.copy(A);
					lb.position.copy(Z);
					la.scale.setScalar(1 + 0.22 * warm[0].x);
					lb.scale.setScalar(1 + 0.22 * warm[1].x);
					// the light in between has a share of either colour, and is not there at the two ends
					const between = clamp(12 * Math.min(x.x, 1 - x.x));
					mid.set(0, M, between, 1 - x.x, 1.05);
					down.set([B.P(mx, 0), M]).fade(0.8);
					over.set([B.P(0, my), M]).fade(0.8);
					// so much of a, so much of b
					for (let i = 0; i < N; i++) recipe.set(i, B.P(FIELD.X[0] + ((i + 0.5) / N) * (FIELD.X[1] - FIELD.X[0]), FIELD.Y[0] - 1.15), 1, clamp((1 - x.x) * N - i), 1);
					[
						[A, Z],
						[Z, A]
					].forEach(([p, q], i) => {
						const [c, o] = [project(FR.localToWorld(p.clone())), project(FR.localToWorld(q.clone()))];
						const d = Math.hypot(c.x - o.x, c.y - o.y) || 1;
						names[i].pin(p, FR).show(1, ((c.x - o.x) / d) * 21, ((c.y - o.y) / d) * 21);
					});
				},
				touch: () => [la, lb].forEach((s, i) => touches[i].over(s, 0, 0, true, 44)),
				dispose() {
					B.dispose();
					for (const h of names) h.h.remove();
					for (const h of touches) h.remove();
					disposeTree(B.g);
					scene.remove(B.g);
				}
			};
		}

		function faces(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const F = [grays.descartes, grays.leibniz];
			const [S1, S2] = narrow ? [0.062, 0.128] : [0.076, 0.128];
			const at = narrow ? [V(-1.25, 2.4), V(1.25, 2.4), V(0, -1.45)] : [V(-3.35, 0.28), V(3.35, 0.28), V(0, 0)];
			const tiles = [S1, S1, S2].map((s, i) => {
				const M = new Mosaic(s).back(28, 28);
				M.mesh.position.copy(at[i]);
				G.add(M.mesh);
				return M;
			});
			const names = (['descartes', 'leibniz'] as const).map((who) => new Tag(ctx, people[who].name, { size: narrow ? 0.8 : 0.86, words: true, color: 'var(--ink-dim)' }));
			const letters = [new Tag(ctx, 'a', { size: 1.35, color: 'var(--gold)' }), new Tag(ctx, 'b', { size: 1.35, color: 'var(--teal)' })];
			const x = new Follow(time, 12);
			let clock = reducedMotion ? 9 : 0;
			let drawn = -1;
			const v = V();
			const lay = (j: number, i: number, g: number, k: number) => {
				const s = tiles[j].size;
				const h = j === 2 ? 0.04 + 0.26 * shine(g) : 0.04;
				tiles[j].set(i, v.set(((i % 28) - 13.5) * s, (13.5 - Math.floor(i / 28)) * s, h / 2), 1, h, shine(g), k);
			};
			return {
				step(dt) {
					const go = clock < 2.4;
					if (go) clock += dt;
					return [go, x.step(time, dt, reducedMotion)].some(Boolean);
				},
				pose() {
					frame(ctx, narrow ? { w: 4.9, h: 7.4, y: 0.15 } : { w: 9.3, h: 4.35 });
					const come = clock < 2.4;
					if (come || drawn !== x.x) {
						drawn = x.x;
						for (let i = 0; i < 784; i++) {
							const w = 0.02 * ((i % 28) + Math.floor(i / 28));
							if (come || drawn < 0) for (const j of [0, 1]) lay(j, i, F[j][i], seg(clock, 0.15 * j + w, 0.15 * j + w + 0.5));
							lay(2, i, lerp(F[0][i], F[1][i], x.x), seg(clock, 0.6 + w, 1.1 + w));
						}
						tiles.forEach((M, j) => M.done().under(seg(clock, [1.1, 1.25, 1.7][j], [1.6, 1.75, 2.3][j])));
					}
					[0, 1].forEach((j) => {
						const under = V(0, -14 * S1);
						names[j].pin(under, tiles[j].mesh).show(1, 0, 17);
						letters[j].pin(V(0, 14 * S1), tiles[j].mesh).show(1, 0, -15);
					});
				},
				touch() {},
				dispose() {
					for (const h of [...names, ...letters]) h.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = { add, mix, faces };
		let now = make[view]();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch());
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make[view]();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}
	$effect(() => {
		void time;
		api?.wake();
	});

	const two = (n: number) => texNum(Math.round(100 * n) / 100);
	const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);
	const eq = $derived.by(() => {
		if (view === 'add') return `\\(${address(...(turned ? second : first))} + ${address(...(turned ? first : second))} = ${address(...sum)}\\)`;
		const [p, q] = [two(1 - time), two(time)];
		const recipe = `${p}\\,\\cyc{a} + ${q}\\,\\bdy{b}`;
		if (view === 'faces') return `\\(${recipe}\\)`;
		return `\\(${recipe} = ${address(two(lerp(a[0], b[0], time)), two(lerp(a[1], b[1], time)))}\\)`;
	});
	const sub = $derived.by(() => {
		if (view === 'add') {
			const [p, q] = turned ? [second, first] : [first, second];
			return t(`Across: \\(\\cyc{${p[0]}} + \\cyc{${par(q[0])}} = \\cyc{${sum[0]}}\\). Up: \\(\\bdy{${p[1]}} + \\bdy{${par(q[1])}} = \\bdy{${sum[1]}}\\).`, `به راست: \\(\\cyc{${p[0]}} + \\cyc{${par(q[0])}} = \\cyc{${sum[0]}}\\)، به بالا: \\(\\bdy{${p[1]}} + \\bdy{${par(q[1])}} = \\bdy{${sum[1]}}\\)`);
		}
		if (view === 'mix') return `\\(${two(1 - time)}\\cdot\\cyc{${par(a[0])}} + ${two(time)}\\cdot\\cyc{${par(b[0])}} = \\cyc{${two(lerp(a[0], b[0], time))}}\\)\u2003 \\(${two(1 - time)}\\cdot\\bdy{${par(a[1])}} + ${two(time)}\\cdot\\bdy{${par(b[1])}} = \\bdy{${two(lerp(a[1], b[1], time))}}\\)`;
		return time <= 0 ? t('All Descartes.', 'سراسر دکارت.') : time >= 1 ? t('All Leibniz.', 'سراسر لایبنیتس.') : t('The same recipe for each of the \\(784\\) numbers. The picture in between is a point on the line from one to the other.', 'همان دستور برای هر کدام از \\(784\\) عدد. تصویرِ وسطی نقطه‌ای است روی خطی که از یکی به دیگری می‌رود.');
	});
</script>

<div bind:clientWidth={W}>
	{#key narrow}
		<Scene3D {setup} height={narrow ? (view === 'faces' ? 490 : 325) : 400} camera={{ position: [0, 8, 9], fov: 24 }} controls={false} label={t('Addresses that are added and mixed', 'نشانی‌هایی که با هم جمع یا مخلوط می‌شوند')} />
	{/key}
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(eq)}</div>
	<div class="sub">{@html renderMathInText(sub)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'add', label: t('Two walks', 'دو راه') },
			{ value: 'mix', label: t('From a to b', 'از a تا b') },
			{ value: 'faces', label: t('Two portraits', 'دو چهره') }
		]}
	/>
	{#if view === 'add'}
		<Button
			active={turned}
			onclick={() => {
				turned = !turned;
				api?.wake();
			}}>{t('The other order', 'ترتیبِ برعکس')}</Button
		>
	{:else}
		<Slider bind:value={time} min={0} max={1} step={0.01} label="t" />
	{/if}
</Controls>

<style>
	.readout {
		text-align: center;
		padding: 0.5rem 1rem 0.8rem;
	}
	.eq {
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.sub {
		margin-top: 0.3rem;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	.sub :global(.katex) {
		white-space: nowrap;
	}
	@container (max-width: 480px) {
		.sub {
			min-height: 3.2em;
		}
	}
</style>
