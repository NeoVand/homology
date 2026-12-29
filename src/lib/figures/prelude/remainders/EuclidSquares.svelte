<script lang="ts">
	// Euclid's way to the greatest common divisor, in glass (from the third film). A sheet from which the largest square
	// is cut off, again and again: the last square is the largest tile that covers the whole sheet. And the reason for it,
	// with two rods that are built of the same blocks: the rods get shorter, and the block does not change.
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { Block, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { clamp, lerp, seg } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { change, fit, pixels } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { cutSquares, divisions, gcd } from '$lib/figures/prelude/toolkit/toolkit';

	const MOST = 48;
	let view = $state<'sheet' | 'rods'>('sheet');
	let a = $state(48);
	let b = $state(18);
	const big = $derived(Math.max(a, b));
	const small = $derived(Math.min(a, b));
	const g = $derived(gcd(big, small));
	const rows = $derived(divisions(big, small));
	const squares = $derived(cutSquares(big, small));
	/** after how many cuts each round is over (the last square is not cut off, it is what is left) */
	const ends = $derived(rows.map((_, r) => Math.min(squares.filter((s) => s.round <= r).length, squares.length - 1)));
	/** the rounds that have been cut, the cuts that can be seen by now, and whether the last tile covers the sheet */
	let round = $state(0);
	let seen = $state(0);
	let cover = $state(false);
	const rounds = $derived(big === small ? 0 : rows.length);
	const all = $derived(round >= rounds);
	const there = $derived(seen === (round ? ends[round - 1] : 0));
	/** what is left of the two sides after each cut */
	const pairs = $derived(squares.map((s) => [big - s.x, small - s.y]));

	let api = $state.raw<{ wake(): void; renew(): void; again(): void } | null>(null);
	function look(v: 'sheet' | 'rods') {
		view = v;
		cover = false;
		api?.renew();
	}
	function sides(x: number, y: number) {
		const whole = round === 0;
		[a, b] = [x, y];
		round = whole ? 0 : rounds;
		seen = round ? ends[round - 1] : 0;
		cover = false;
		api?.again();
	}
	const over = $derived(all && (view === 'rods' || cover));
	function next() {
		if (over) [round, cover] = [0, false];
		else if (all) cover = true;
		else round++;
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	interface Picture {
		/** `run`: the cuts so far, `tiles`: how far the last tile has covered the sheet (0 to 1) */
		pose(clock: number, run: number, tiles: number): void;
		dispose(): void;
	}
	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, invalidate, project } = ctx;

		// ── the sheet ──────────────────────────────────────────────────────
		function sheet(): Picture {
			const u = 8 / big;
			const [X, Z, h] = [4, (small * u) / 2, 0.16];
			const G = new THREE.Group();
			scene.add(G);
			const Q = squares;
			const last = Q[Q.length - 1].round;
			// which cuts lie along the sides of a square: the one that frees it, and those that freed the piece it was cut from
			let [left, back] = [-1, -1];
			const geometry: Block['geometry'][] = [];
			const P = Q.map((s, i) => {
				const across = i < Q.length - 1 ? Q[i + 1].x > s.x : false;
				const down = i < Q.length - 1 && !across;
				const o = { right: across ? i : -1, left, front: down ? i : -1, back };
				if (across) left = i;
				if (down) back = i;
				const w = s.side * u;
				const at = V((s.x + s.side / 2) * u - X, 0, (s.y + s.side / 2) * u - Z);
				const q = new Block(w + 0.004, h, w + 0.004, { r: 0.0006, edge: Math.min(0.13, 0.22 * w), opacity: 0.92, geometry: geometry[s.round], tint: 'gold', mix: 0, part: { at, whole: V(X, 0.3, Math.max(Z, 0.3)) } });
				geometry[s.round] ??= q.geometry;
				G.add(q);
				return { s, o, at, q, w, tag: w > 0.3 ? new Tag(ctx, `${s.side}`) : null };
			});
			// how far the pieces come apart: every round a little less, and never into one another
			const cap = { x: 1.1, z: Math.min(1, 0.5 * Z + 0.1) };
			const gap = rows.map((_, r) => {
				const cuts = ends[r] - (r ? ends[r - 1] : 0);
				const ax = r % 2 ? 'z' : 'x';
				const d = cuts ? Math.min(0.42 * 0.72 ** r, cap[ax] / cuts) : 0;
				if (cuts) cap[ax] = 0.8 * d;
				return { ax: ax as 'x' | 'z', d, first: r ? ends[r - 1] : 0, cuts };
			});
			const wide = (ax: 'x' | 'z') => gap.reduce((q, r) => q + (r.ax === ax ? (r.d * r.cuts) / 2 : 0), 0);
			const names = [new Tag(ctx, `${big}`, { size: 1.25 }), new Tag(ctx, `${small}`, { size: 1.25 })];
			const view = [-1, 1].flatMap((x) => [-1, 1].map((z) => V(x * (X + wide('x')), 0, z * (Z + wide('z')))));
			const v = V();
			return {
				pose(clock, run, tiles) {
					G.rotation.y = 0.045 * Math.sin(0.35 * clock);
					fit(ctx, view, { up: 57, top: 20, bottom: 36, left: narrow ? 30 : 46, right: narrow ? 20 : 34 });
					const shut = seg(tiles, 0, 0.45);
					const open = (c: number) => (c < 0 ? 1 : seg(run, c, c + 1) * (1 - shut));
					for (const { s, o, at, q, w, tag } of P) {
						const i = Q.indexOf(s);
						v.set(0, 0, 0);
						for (const { ax, d, first, cuts } of gap) {
							if (i < first) break;
							for (let c = first; c < first + cuts; c++) v[ax] += d * open(c) * (i > c ? 0.5 : -0.5);
							// (between two squares of one round the shares of the two cuts add up to one gap)
						}
						q.position.copy(at).add(v);
						q.sides(open(o.right), open(o.left), open(o.front), open(o.back));
						q.tile(g * u, seg(tiles, 0.4, 1));
						const free = Q.length > 1 ? seg(run, Math.max(s.round ? ends[s.round - 1] : 0, i - 1) + 0.4, Math.min(i, Q.length - 2) + 1.1) : 1;
						q.u.uTintMix.value = s.round === last ? 0.72 * free * (1 - shut) : 0;
						q.u.uGlow.value = 1 + 0.35 * seg(tiles, 0.5, 1);
						if (tag) {
							tag.pin(v.set(0, h / 2, 0), q);
							const px = w * pixels(ctx, tag.h.position);
							tag.show(px < 20 ? 0 : free * (1 - seg(tiles, 0, 0.3)), 0, 0, clamp(px / 62, 0.6, 1.5));
						}
					}
					const whole = Q.length > 1 ? Math.max(1 - seg(run, 0, 0.7), seg(tiles, 0.7, 1)) : seg(tiles, 0.7, 1);
					names[0].pin(v.set(0, 0, Z), G);
					names[0].show(Q.length > 1 ? whole : 1, 0, 22);
					names[1].pin(v.set(-X, 0, 0), G);
					names[1].show(Q.length > 1 ? whole : 1, -20, 0);
				},
				dispose() {
					for (const p of P) p.tag?.h.remove();
					for (const n of names) n.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// ── two rods ───────────────────────────────────────────────────────
		function rods(): Picture {
			const many = [big / g, small / g];
			const e = 7.36 / many[0];
			const [w, h] = [e * 0.915, clamp(e * 0.915, 0.42, 0.84)];
			const G = new THREE.Group();
			scene.add(G);
			const first = new Block(w, h, h, { r: 0.09 * Math.min(w, h) });
			const lift = 0.36 + 0.5 * h;
			const B = many.map((n, i) =>
				Array.from({ length: n }, (_, k) => {
					const o = new Block(w, h, h, { hue: i ? 0.3 : 0.02, tint: 'gold', mix: 0, r: 0.09 * Math.min(w, h), geometry: first.geometry });
					G.add(o);
					// the cut that takes it away
					const c = pairs.findIndex((p) => k >= p[i] / g) - 1;
					return { o, k, c };
				})
			);
			const names = [0, 1].map(() => new Tag(ctx, '', { size: 1.3 }));
			const six = new Tag(ctx, `${g}`, { size: 1.05 });
			const x0 = -(many[0] - 1) / 2 * e;
			const box = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => V(x * 3.68, y * (lift + h / 2 + 0.3), (z * h) / 2))));
			const v = V();
			return {
				pose(clock, run) {
					const [n, f] = [Math.min(Math.floor(run), pairs.length - 1), run - Math.floor(run)];
					const long = (c: number) => Math.max(...pairs[Math.min(c, pairs.length - 1)]) / g;
					const slip = ((many[0] - lerp(long(n), long(n + 1), seg(f, 0.15, 1))) / 2) * e;
					fit(ctx, box, { up: 17, side: -10 + 1.6 * Math.sin(0.3 * clock), top: 14, bottom: 14, left: narrow ? 34 : 56, right: narrow ? 10 : 22 });
					const end = pairs[n][0] === pairs[n][1] ? 1 : f > 0 && n + 1 === pairs.length - 1 ? seg(f, 0.6, 1) : 0;
					B.forEach((R, i) =>
						R.forEach(({ o, k, c }) => {
							const gone = c < 0 ? 0 : seg(run, c, c + 1);
							o.position.set(x0 + slip + k * e, (i ? -1 : 1) * (lift + 0.55 * gone), 0.5 * gone);
							o.fade(1 - gone, true);
							o.u.uTintMix.value = 0.78 * (k ? 0 : end);
						})
					);
					names.forEach((q, i) => {
						const now = pairs[f > 0.5 ? Math.min(n + 1, pairs.length - 1) : n][i];
						const other = pairs[Math.min(n + 1, pairs.length - 1)][i] !== pairs[n][i];
						q.write(`${now}`).pin(v.set(x0 + slip - w / 2, i ? -lift : lift, h / 2));
						q.show(other ? Math.abs(2 * f - 1) : 1, narrow ? -18 : -26);
					});
					six.pin(v.set(0, 0, h / 2), B[1][0].o);
					const p = [-1, 1].map((x) => project(B[1][0].o.localToWorld(V((x * w) / 2, 0, h / 2))).x);
					six.show(p[1] - p[0] > 22 ? 1 : 0, 0, 0, clamp((p[1] - p[0]) / 34, 0.65, 1.15));
				},
				dispose() {
					for (const q of [...names, six]) q.h.remove();
					first.geometry.dispose();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = () => (view === 'sheet' ? sheet() : rods());
		let now = make();
		let clock = 0;
		let run = round ? ends[round - 1] : 0;
		let tiles = cover ? 1 : 0;
		const fresh = () => {
			now.dispose();
			[run, tiles] = [round ? ends[round - 1] : 0, cover ? 1 : 0];
			now = make();
			now.pose(clock, run, tiles);
		};
		now.pose(0, run, tiles);
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const goal = round ? ends[round - 1] : 0;
			const from = round > 1 ? ends[round - 2] : 0;
			// a round of many cuts goes faster, and back it goes in one go
			const pace = run > goal ? Math.max(3, run / 0.8) : Math.max(0.95, (goal - from) / 2.6);
			const [r0, t0] = [run, tiles];
			if (reducedMotion) [run, tiles] = [goal, cover ? 1 : 0];
			else {
				run = run < goal ? Math.min(goal, run + dt * pace) : Math.max(goal, run - dt * pace);
				tiles = cover ? Math.min(1, tiles + dt / 2.6) : Math.max(0, tiles - dt / 1.2);
				clock += dt;
			}
			if (seen !== Math.floor(run + 1e-6)) seen = Math.floor(run + 1e-6);
			now.pose(clock, run, tiles);
			return run !== r0 || tiles !== t0 ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			again: () => {
				fresh();
				invalidate();
			},
			renew: () => change(ctx, fresh)
		};
		return { dispose: () => (api = null) };
	}

	/** how many rounds are over in the picture */
	const done = $derived(big === small ? 1 : ends.filter((c, r) => r < round && c <= seen).length);
	const says = $derived.by(() => {
		if (view === 'rods') {
			const [p, q] = pairs[Math.min(seen, pairs.length - 1)];
			if (!seen && p === q) return t('Two rods of the same length. That length is the greatest common divisor.', 'دو میلهٔ هم‌اندازه. بزرگ‌ترین مقسوم‌علیهِ مشترک همان طولِ آن‌هاست.');
			if (p === q) return t('Now they are equally long, and nothing can be taken away any more. The block has stayed the same all the way.', 'حالا هر دو میله هم‌اندازه‌اند و دیگر چیزی برای برداشتن نیست. بلوک در تمامِ راه همان مانده است.');
			return seen
				? t('Whatever is taken away is made of whole blocks, and so is what is left.', 'چیزی که برداشته می‌شود از بلوک‌های کامل ساخته شده است، و چیزی که می‌ماند هم همین‌طور.')
				: t(`Both rods are made of the same blocks, \\(${big / g}\\) of them and \\(${small / g}\\). Take the short one away from the long one.`, `هر دو میله از یک نوع بلوک ساخته شده‌اند، یکی از \\(${big / g}\\) تا و دیگری از \\(${small / g}\\) تا. به اندازهٔ میلهٔ کوتاه از میلهٔ بلند بردارید.`);
		}
		if (cover) return t(`A tile of side \\(${g}\\) covers the whole sheet, and no larger one does: \\(\\gcd(${big},${small}) = \\cyc{${g}}\\).`, `کاشی‌ای به ضلعِ \\(${g}\\) تمامِ صفحه را می‌پوشاند و هیچ کاشیِ بزرگ‌تری این کار را نمی‌کند: \\(\\gcd(${big},${small}) = \\cyc{${g}}\\).`);
		if (!rounds) return t('It is a square already, and nothing has to be cut.', 'این صفحه از اول مربع است و چیزی برای بُریدن نیست.');
		if (all && there)
			return g === 1
				? t(`The last squares have side \\(1\\): \\(${big}\\) and \\(${small}\\) have no common divisor but \\(1\\).`, `ضلعِ آخرین مربع‌ها \\(1\\) است: \\(${big}\\) و \\(${small}\\) هیچ مقسوم‌علیهِ مشترکی جز \\(1\\) ندارند.`)
				: t(`The last squares have side \\(${g}\\). That is the greatest common divisor.`, `ضلعِ آخرین مربع‌ها \\(${g}\\) است. بزرگ‌ترین مقسوم‌علیهِ مشترک همین است.`);
		return done || round ? t('Now the same with what is left.', 'حالا همین کار را با چیزی که مانده است بکنید.') : t('Which is the largest square that fits? Cut it off, as often as it goes.', 'بزرگ‌ترین مربعی که در این صفحه جا می‌شود کدام است؟ آن را ببُرید، تا هر چند بار که می‌شود.');
	});
	const chain = $derived.by(() => {
		const [p, q] = pairs[Math.min(seen, pairs.length - 1)];
		return `\\gcd(${big},${small})${seen ? ` = \\gcd(${p},${q})` : ''}${p === q ? ` = \\cyc{${p}}` : ''}`;
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 240 : 340}
		camera={{ position: [0, 9, 7], fov: 24 }}
		controls={false}
		animate
		label={view === 'sheet' ? t(`A sheet of glass, ${big} by ${small}, cut into squares`, `صفحه‌ای شیشه‌ای به ضلع‌های ${big} و ${small} که به مربع‌ها بریده می‌شود`) : t(`Two rods of glass, ${big} and ${small} long, made of blocks of length ${g}`, `دو میلهٔ شیشه‌ای به طولِ ${big} و ${small} که از بلوک‌هایی به طولِ ${g} ساخته شده‌اند`)}
	/>
</div>
<div class="readout" aria-live="polite">
	{#if view === 'sheet'}
		<div class="rows" dir="ltr">
			{#each rows.slice(0, done) as [p, q, n, r], i (i)}
				<div>{@html renderMathInText(`\\(${p} = ${n}\\cdot ${r ? q : `\\cyc{${q}}`} + ${r}\\)`)}</div>
			{/each}
		</div>
	{:else}
		<div class="eq">{@html renderMathInText(`\\(${chain}\\)`)}</div>
	{/if}
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'sheet', label: t('Sheet', 'صفحه') },
			{ value: 'rods', label: t('Rods', 'میله‌ها') }
		]}
	/>
	<Slider bind:value={() => a, (v) => sides(v, b)} min={1} max={MOST} step={1} label={t('One side', 'یک ضلع')} />
	<Slider bind:value={() => b, (v) => sides(a, v)} min={1} max={MOST} step={1} label={t('The other', 'ضلعِ دیگر')} />
	<Button variant={over ? undefined : 'gold'} onclick={next} disabled={!there || !rounds}>
		{over ? t('Start again', 'از نو') : view === 'rods' ? t('Take away', 'بردارید') : all ? t('Cover it', 'بپوشانید') : t('Cut', 'ببُرید')}
	</Button>
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 6.4rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 9.2rem;
		}
	}
	.rows {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.1rem 1.6rem;
		min-height: 1.75rem;
		font-size: 1.06rem;
		color: var(--ink-bright);
	}
	.eq {
		font-size: 1.2rem;
		color: var(--ink-bright);
		white-space: nowrap;
	}
	.sub {
		margin: 0.4rem 0 0;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
