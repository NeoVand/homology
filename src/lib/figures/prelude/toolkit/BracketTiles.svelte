<script lang="ts">
	// (a + b)(c + d) is the area of a rectangle of glass; cut both sides and it falls into four tiles. Tie the two cuts
	// together and the rectangle is a square. Then thirteen times thirteen on the floor, with the sixty tiles that people
	// forget, and the same cut in space (all four from the second film).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { Block, Spark, V } from '$lib/three/glassware';
	import { disposeTree, washColor, type PaletteName } from '$lib/three/materials';
	import { Clock, Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Thread, straight } from '$lib/three/thread';
	import { Touch, change, frame, onPlane, turnable } from '$lib/three/touch';
	import { renderMathInText, tex } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	type View = 'two' | 'square' | 'floor' | 'cube';
	let view = $state<View>('two');
	const S = 10; // the whole width
	const sq = $derived(view === 'square');
	const T = $derived(sq ? S : 8); // the whole height
	let a = $state(6);
	let c0 = $state(5);
	const c = $derived(sq ? a : c0);
	const b = $derived(S - a);
	const d = $derived(T - c);

	let forgot = $state(false);
	let apart = $state(1);
	/** the kind of block that is lit (how many of its three sides are b): chosen, or only pointed at */
	let kind = $state<number | null>(null);
	let over = $state<number | null>(null);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	const flat = (v: View) => v === 'two' || v === 'square';
	function look(v: View) {
		const same = flat(v) && flat(view);
		view = v;
		forgot = false;
		if (same) api?.wake();
		else api?.renew();
	}
	$effect(() => {
		void [forgot, apart, kind, over];
		api?.wake();
	});
	function cutAt(u: number, v: number) {
		if (sq) a = clamp(Math.round((u + v) / 2), 1, S - 1);
		else {
			a = clamp(Math.round(u), 1, S - 1);
			c0 = clamp(Math.round(v), 1, T - 1);
		}
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			touch(): void;
			dispose(): void;
		}
		let clock = 0;
		const sway = (x: number, w: number) => (reducedMotion ? 0 : x * Math.sin(w * clock));

		// ── four tiles, and a crossing to drag ──────────────────────────────
		function tiles(): Picture {
			const [U, th, g] = [0.36, 0.3, 0.11];
			const G = new THREE.Group();
			scene.add(G);
			const TINT: PaletteName[][] = [
				['violet', 'blue', 'teal', 'gold'],
				['violet', 'teal', 'teal', 'gold']
			];
			const tint = TINT.map((row) => row.map((x) => washColor(x).convertLinearToSRGB()));
			const B = [0, 1, 2, 3].map((k) => new Block(2, 2, th, { tint: TINT[0][k], r: 0.035, edge: 0.16, cells: U, corner: [k % 2 ? 1 : -1, k > 1 ? -1 : 1] }));
			const crack = [0, 1].map((i) => new Thread(60, { tone: 'gold', width: 1.5, halo: 10, waves: 0.8, soft: 0.08, phase: 0.4 * i, order: 1.8 }));
			const light = new Spark('gold', 0.085);
			G.add(...B, ...crack.map((x) => x.mesh), light);
			const at = { a: new Follow(a, 11), c: new Follow(c, 11), T: new Follow(T, 6), sq: new Follow(sq ? 1 : 0, 6), warm: new Follow(0, 12) };
			const s = narrow ? 1.05 : 1.3;
			const names = B.map(() => new Tag(ctx, '', { size: s }));
			const sides = [0, 1, 2, 3].map(() => new Tag(ctx, '', { size: s }));
			let O = V(); // the upper left corner of the whole
			const touch = new Touch(ctx, {
				label: t('where the two cuts cross; drag it, or use the arrow keys', 'جای برخوردِ دو برش؛ آن را بکشید یا از کلیدهای جهت‌نما استفاده کنید'),
				round: true,
				drag: (px, py, start) => {
					if (start) return;
					G.updateWorldMatrix(true, false);
					const hit = onPlane(ctx, px, py, new THREE.Plane(V(0, 0, 1), -th / 2).applyMatrix4(G.matrixWorld));
					if (!hit) return;
					G.worldToLocal(hit);
					cutAt((hit.x - O.x - g / 2) / U, (O.y - hit.y - g / 2) / U);
				},
				key: (dx, dy) => (sq ? cutAt(a + dx - dy, a + dx - dy) : cutAt(a + dx, c0 - dy)),
				value: () => ({ now: a, min: 1, max: S - 1, text: sq ? t(`a is ${a}, b is ${b}`, `a برابر ${a} و b برابر ${b}`) : t(`a is ${a}, b is ${b}, c is ${c}, d is ${d}`, `a برابر ${a}، b برابر ${b}، c برابر ${c} و d برابر ${d}`) })
			});
			return {
				step: (dt) =>
					[at.a.step(a, dt, reducedMotion), at.c.step(c, dt, reducedMotion), at.T.step(T, dt, reducedMotion), at.sq.step(sq ? 1 : 0, dt, reducedMotion), at.warm.step(touch.hot || touch.held ? 1 : 0, dt, reducedMotion)].some(Boolean),
				pose() {
					frame(ctx, { x: -0.14, y: 0.14, w: narrow ? 4.9 : 5.2, h: 4.75 });
					G.rotation.set(-0.16, -0.18 + sway(0.05, 0.3), 0);
					const [A, C, H] = [at.a.x, at.c.x, at.T.x];
					O = V(-(S * U + g) / 2, (H * U + g) / 2, 0);
					const w = [A * U, (S - A) * U];
					const h = [C * U, (H - C) * U];
					const x = [O.x + w[0] / 2, -O.x - w[1] / 2];
					const y = [O.y - h[0] / 2, -O.y + h[1] / 2];
					B.forEach((o, k) => {
						const [i, j] = [k % 2, k >> 1];
						o.resize(w[i], h[j]).position.set(x[i], y[j], 0);
						(o.u.uTint.value as ReturnType<typeof washColor>).lerpColors(tint[0][k], tint[1][k], at.sq.x);
						names[k]
							.write((sq ? ['a^2', 'ab', 'ab', 'b^2'] : ['ac', 'bc', 'ad', 'bd'])[k])
							.pin(V(0, 0, th / 2), o)
							.show(1, 0, 0, lerp(0.7, 1, clamp(Math.min(w[i], h[j]) / U - 1)));
					});
					const [cx, cy] = [O.x + w[0] + g / 2, O.y - h[0] - g / 2];
					crack[0].lay(straight(V(cx, O.y + 0.12, 0), V(cx, -O.y - 0.12, 0))).at(1, 0.7 + 0.6 * at.warm.x);
					crack[1].lay(straight(V(O.x - 0.12, cy, 0), V(-O.x + 0.12, cy, 0))).at(1, 0.7 + 0.6 * at.warm.x);
					light.position.set(cx, cy, th / 2 + 0.06);
					light.scale.setScalar(1 + 0.3 * at.warm.x);
					sides.forEach((q, i) =>
						q
							.write((sq ? 'abab' : 'abcd')[i])
							.paint(sq ? 'var(--ink-dim)' : i < 2 ? 'var(--gold-bright)' : 'var(--teal)')
							.pin(i < 2 ? V(x[i], O.y + 0.36, th / 2) : V(O.x - 0.36, y[i - 2], th / 2), G)
							.show(1)
					);
				},
				touch: () => void touch.over(light, 0.3, 0.3, true, 46),
				dispose() {
					for (const q of [...names, ...sides]) q.h.remove();
					touch.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// ── thirteen times thirteen, on the floor, and the floor without the two in between ──
		function floor(): Picture {
			const p = 0.335;
			const G = new THREE.Group();
			scene.add(G);
			let seed = 5;
			const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
			const all: { o: Block; i: number; j: number; k: number; r: number }[] = [];
			for (let i = 0; i < 13; i++)
				for (let j = 0; j < 13; j++) {
					const k = Number(i > 9) + 2 * Number(j > 9);
					const o = new Block(0.3, 0.3, 0.1, { tint: (['violet', 'teal', 'teal', 'gold'] as PaletteName[])[k], r: 0.02, geometry: all[0]?.o.geometry });
					G.add(o);
					all.push({ o, i, j, k, r: rnd() });
				}
			const X = (i: number) => (i - 6) * p + (i > 9 ? 0.09 : -0.03);
			const names = (
				[
					['100', 4.5, 4.5, 2],
					['30', 11, 4.5, 1.2],
					['30', 4.5, 11, 1.2],
					['9', 11, 11, 1.2]
				] as const
			).map(([src, i, j, size]) => ({ i, j, between: src === '30', tag: new Tag(ctx, src, { size: size * (narrow ? 0.85 : 1) }) }));
			const come = new Clock(reducedMotion ? 2 : 0);
			const gone = new Clock(forgot ? 1.8 : 0);
			return {
				step: (dt) => [come.step(2, dt, reducedMotion), gone.step(forgot ? 1.8 : 0, dt, reducedMotion)].some(Boolean),
				pose() {
					frame(ctx, { x: 0.12, y: -0.17, w: 6.5, h: 5 });
					G.rotation.set(-0.72, 0, 0.34 + sway(0.03, 0.2));
					const f = gone.t / 1.8;
					for (const { o, i, j, k, r } of all) {
						const there = seg(come.t, 0.05 * (i + j), 0.05 * (i + j) + 0.7);
						const out = k === 1 || k === 2 ? seg(f, 0.5 * r, 0.5 * r + 0.5) : 0;
						o.position.set(X(i), -X(j), -2.4 * out);
						o.fade(there * (1 - out));
					}
					for (const { tag, i, j, between } of names) tag.pin(V(X(i), -X(j), 0.06), G).show(seg(come.t, 1.1, 1.8) * (between ? 1 - seg(f, 0, 0.3) : 1));
				},
				touch() {},
				dispose() {
					for (const { tag } of names) tag.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// ── the same cut in space ───────────────────────────────────────────
		function cube(): Picture {
			const [a, b] = [1.35, 0.72];
			const G = new THREE.Group();
			scene.add(G);
			const all: { o: Block; e: number[]; n: number; tag: Tag; lit: Follow; seen: Follow; face: ReturnType<typeof V>; box: InstanceType<typeof THREE.Box3> }[] = [];
			for (const x of [0, 1])
				for (const y of [0, 1])
					for (const z of [0, 1]) {
						const [w, h, d] = [x, y, z].map((q) => (q ? b : a));
						const n = x + y + z;
						const o = new Block(w, h, d, { tint: (['violet', 'teal', 'rose', 'gold'] as PaletteName[])[n], r: 0.05, edge: 0.13 });
						G.add(o);
						const tag = new Tag(ctx, ['a^3', 'a^2b', 'ab^2', 'b^3'][n], { size: (narrow ? 0.95 : 1.15) * [1.25, 1, 0.9, 0.85][n] });
						all.push({ o, e: [x, y, z], n, tag, lit: new Follow(0, 9), seen: new Follow(0, 9), face: V(0, 0, d / 2), box: new THREE.Box3() });
					}
			const open = new Follow(reducedMotion ? apart : 0, 4);
			const hand = turnable(ctx, { side: -0.62, up: 0.47, low: -0.35, high: 1.2, on: () => view === 'cube' });
			const ray = new THREE.Ray();
			const [eye, right, up, p, hit] = [V(), V(), V(), V(), V()];
			/** How well a name can be read on this side of a block: 0 if it would touch an edge, or another block stands in front of it. */
			const shows = (c: (typeof all)[number], f: ReturnType<typeof V>) => {
				if (open.x < 0.4) return 0;
				eye.copy(ctx.camera.position).sub(c.o.position).normalize();
				const { w, h, d } = c.o;
				const size = f.x ? h * d * eye.x * Math.sign(f.x) : f.y ? w * d * eye.y * Math.sign(f.y) : w * h * eye.z * Math.sign(f.z);
				if (size <= 0) return 0;
				right.set(1, 0, 0).applyQuaternion(ctx.camera.quaternion);
				up.set(0, 1, 0).applyQuaternion(ctx.camera.quaternion);
				ray.origin.copy(ctx.camera.position);
				for (const [x, y] of [[0, 0], [-0.25, -0.17], [0.25, -0.17], [-0.25, 0.17], [0.25, 0.17]]) {
					ray.direction.copy(c.o.position).add(f).addScaledVector(right, x).addScaledVector(up, y).sub(ray.origin).normalize();
					let [first, far] = [null as (typeof all)[number] | null, Infinity];
					for (const k of all) {
						if (!ray.intersectBox(k.box, p)) continue;
						const at = p.distanceTo(ray.origin);
						if (at < far) {
							[first, far] = [k, at];
							hit.copy(p);
						}
					}
					if (first !== c) return 0;
					hit.sub(c.o.position).sub(f);
					if (Math.abs(f.x ? hit.x : f.y ? hit.y : hit.z) > 1e-3) return 0;
				}
				return size;
			};
			/** The side where the name is best read (it stays where it is until another side is clearly better). */
			const best = (c: (typeof all)[number]) => {
				const { w, h, d } = c.o;
				const now = shows(c, c.face);
				let [to, most] = [c.face, 1.4 * now];
				for (const f of [V(w / 2), V(-w / 2), V(0, h / 2), V(0, -h / 2), V(0, 0, d / 2), V(0, 0, -d / 2)]) {
					const x = shows(c, f);
					if (x > most && !f.equals(c.face)) [to, most] = [f, x];
				}
				return { face: to, on: most > 0 };
			};
			return {
				step(dt) {
					const lit = over ?? kind;
					const go = [open.step(apart, dt, reducedMotion)];
					for (const c of all) {
						const { face, on } = best(c);
						// a name goes out before it moves over to another side
						if (face !== c.face && c.seen.x < 0.02) c.face = face;
						go.push(c.lit.step(c.n === lit ? 1 : 0, dt, reducedMotion), c.seen.step(face === c.face && on ? 1 : 0, dt, reducedMotion), face !== c.face);
					}
					return go.some(Boolean);
				},
				pose() {
					hand.cursor();
					const g = lerp(0.02, 0.95, open.x);
					frame(ctx, { w: lerp(4.3, 5.4, open.x), h: lerp(4.1, 5.2, open.x), up: (hand.up * 180) / Math.PI, side: (hand.side * 180) / Math.PI + sway(2, 0.25) });
					for (const { o, e, lit, seen, tag, face, box } of all) {
						const q = e.map((k) => (k ? (a + b) / 2 - b / 2 + g / 2 : -(a + b) / 2 + a / 2 - g / 2));
						o.position.set(q[0], q[1], -q[2]);
						box.setFromCenterAndSize(o.position, p.set(o.w, o.h, o.d));
						o.u.uGlow.value = 1 + 0.9 * lit.x;
						o.u.uLamp.value = 0.28 * lit.x;
						tag.pin(face, o).show(seen.x);
					}
				},
				touch() {},
				dispose() {
					for (const { tag } of all) tag.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = () => (view === 'floor' ? floor() : view === 'cube' ? cube() : tiles());
		let now = make();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			if (!reducedMotion) clock += dt;
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch());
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

	const line = $derived(
		view === 'two'
			? '(\\cyc{a} + \\cyc{b})(\\bdy{c} + \\bdy{d}) = ac + ad + bc + bd'
			: view === 'square'
				? '(a + b)^2 = \\chn{a^2} + \\bdy{2ab} + \\cyc{b^2}'
				: forgot
					? '\\chn{100} + \\cyc{9} = 109'
					: '13\\cdot 13 = \\chn{100} + \\bdy{30} + \\bdy{30} + \\cyc{9} = 169'
	);
	const says = $derived.by(() => {
		if (view === 'two') return `\\((${a} + ${b})(${c} + ${d}) = ${a * c} + ${a * d} + ${b * c} + ${b * d} = ${S * T}\\)`;
		if (view === 'square') return `\\((${a} + ${b})\\cdot(${a} + ${b}) = ${a * a} + 2\\cdot ${a * b} + ${b * b} = ${S * S}\\)`;
		if (view === 'floor')
			return forgot
				? t('Sixty tiles are missing: \\(10\\cdot10 + 3\\cdot3\\) is not \\(13\\cdot13\\).', 'بدونِ این شصت کاشی \\(109\\) می‌شود، نه \\(169\\).')
				: t('\\(13\\) is \\(10 + 3\\), and so the floor falls into four parts.', '\\(13\\) یعنی \\(10 + 3\\)، پس این کف چهار تکه می‌شود.');
		return [
			t('Three cuts, eight blocks: one, three, three and one.', 'سه برش و هشت تکه: یکی، سه تا، سه تا و یکی.'),
			t('One large cube, \\(a\\cdot a\\cdot a\\).', 'یک مکعبِ بزرگ، \\(a\\cdot a\\cdot a\\).'),
			t('Three plates, each \\(a\\cdot a\\cdot b\\).', 'سه ورقه، هر کدام \\(a\\cdot a\\cdot b\\).'),
			t('Three rods, each \\(a\\cdot b\\cdot b\\).', 'سه میله، هر کدام \\(a\\cdot b\\cdot b\\).'),
			t('One small cube, \\(b\\cdot b\\cdot b\\).', 'یک مکعبِ کوچک، \\(b\\cdot b\\cdot b\\).')
		][(over ?? kind ?? -1) + 1];
	});
	const PARTS = ['\\chn{a^3}', '\\bdy{3a^2b}', '\\hole{3ab^2}', '\\cyc{b^3}'];
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 296 : 390}
		camera={{ position: [0, 0, 14], fov: 24 }}
		controls={false}
		animate
		label={view === 'cube'
			? t('A cube, cut three times into eight blocks', 'مکعبی که با سه برش هشت تکه شده است')
			: view === 'floor'
				? t('A floor of thirteen rows of thirteen tiles, in four parts', 'کفی با سیزده ردیفِ سیزده‌تاییِ کاشی، در چهار تکه')
				: t('A rectangle cut into four tiles by one upright and one level cut', 'مستطیلی که با یک برشِ عمودی و یک برشِ افقی چهار تکه شده است')}
	/>
</div>
<div class="readout" aria-live="polite">
	{#if view === 'cube'}
		<div class="eq" dir="ltr">
			<span>{@html tex('(a + b)^3 ={}')}</span>
			{#each PARTS as p, i (i)}
				{#if i}<span>{@html tex('+')}</span>{/if}
				<button
					type="button"
					class="part"
					aria-pressed={kind === i}
					onclick={() => (kind = kind === i ? null : i)}
					onpointerenter={(e) => e.pointerType === 'mouse' && (over = i)}
					onpointerleave={() => (over = null)}>{@html tex(p)}</button
				>
			{/each}
		</div>
	{:else}
		<div class="eq">{@html renderMathInText(`\\(${line}\\)`)}</div>
	{/if}
	<div class="sub">{@html renderMathInText(says)}</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Shape', 'شکل')}
		options={[
			{ value: 'two', label: t('Any rectangle', 'مستطیلِ دلخواه') },
			{ value: 'square', label: t('A square', 'مربع') },
			{ value: 'floor', label: '\u206613 · 13\u2069' },
			{ value: 'cube', label: t('A cube', 'مکعب') }
		]}
	/>
	{#if view === 'floor'}
		<Button variant="gold" onclick={() => (forgot = !forgot)}>{forgot ? t('Bring them back', 'برشان گردانید') : t('Forget the two in between', 'دو تای وسط را فراموش کنید')}</Button>
	{:else if view === 'cube'}
		<Slider bind:value={apart} min={0} max={1} step={0.01} label={t('Apart', 'فاصله')} format={() => ''} />
	{/if}
</Controls>

<style>
	.readout {
		padding: 0.3rem 0.8rem 0.8rem;
		text-align: center;
	}
	.eq {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 2.3rem;
		font-size: 1.15rem;
		color: var(--ink-bright);
	}
	.part {
		padding: 0.3rem 0.35rem;
		border: 0;
		border-radius: 8px;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
		transition: background 0.2s var(--ease);
	}
	.part:hover,
	.part[aria-pressed='true'] {
		background: color-mix(in srgb, var(--gold) 16%, transparent);
	}
	.sub {
		margin-top: 0.2rem;
		color: var(--ink-dim);
		font-size: 0.96rem;
		min-height: 1.6em;
	}
	@container figure (max-width: 34rem) {
		.eq {
			font-size: 1.08rem;
		}
	}
</style>
