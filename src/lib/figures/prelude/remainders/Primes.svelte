<script lang="ts">
	// Primes, felt with the hands (from the third film). First sixty tiles, where every number lights up the ones that
	// divide it, and the primes can be made to rise. Then the number itself as so many blocks: in which rows do they
	// make a full rectangle, and into which primes do they come apart?
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { Block, V } from '$lib/three/glassware';
	import { disposeTree, washColor } from '$lib/three/materials';
	import { Follow, clamp, lerp, seg } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Touch, change, fit } from '$lib/three/touch';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { brick, divide, isPrime, primesOf } from '$lib/figures/prelude/toolkit/toolkit';

	const MOST = 60;
	let view = $state<'tiles' | 'blocks'>('tiles');
	let n = $state(60);
	/** the tiles: have the primes come up? */
	let risen = $state(false);
	/** the blocks: how many in a row, and have they been sorted into primes? */
	let w = $state(10);
	let apart = $state(false);
	const { q, r } = $derived(divide(n, w));
	const P = $derived(primesOf(n));
	const prime = $derived(P.length === 1);

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	function look(v: 'tiles' | 'blocks') {
		view = v;
		api?.renew();
	}
	function choose(v: number) {
		n = clamp(Math.round(v), 2, MOST);
		w = Math.min(w, n);
		apart = false;
		api?.wake();
	}

	let W = $state(800);
	const narrow = $derived(W < 560);

	interface Picture {
		step(dt: number): boolean;
		pose(clock: number): void;
		touch(): void;
		dispose(): void;
	}
	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, beforeRender, invalidate, project } = ctx;

		// ── sixty tiles ────────────────────────────────────────────────────
		function tiles(): Picture {
			const cols = narrow ? 6 : 12;
			const rows = MOST / cols;
			const [a, b] = narrow ? [0.9, 0.62] : [0.9, 0.83];
			const G = new THREE.Group();
			scene.add(G);
			const first = new Block(a * 0.92, 0.2, b * 0.92, { r: 0.05 });
			const teal = washColor('teal').convertLinearToSRGB();
			const gold = washColor('gold').convertLinearToSRGB();
			let order = 0;
			const T = Array.from({ length: MOST }, (_, i) => {
				const k = i + 1;
				const o = new Block(a * 0.92, 0.2, b * 0.92, { tint: isPrime(k) ? 'gold' : 'teal', mix: 0, r: 0.05, geometry: first.geometry });
				o.position.set(((i % cols) - (cols - 1) / 2) * a, 0, (Math.floor(i / cols) - (rows - 1) / 2) * b);
				G.add(o);
				const p = isPrime(k);
				return { k, o, p, late: p ? 0.09 * order++ : 0, up: new Follow(p && risen ? 1 : 0, 5), on: new Follow(n % k ? 0 : 1, 9), it: new Follow(k === n ? 1 : 0, 9), tag: new Tag(ctx, `${k}`, { size: narrow ? 0.86 : 0.95 }) };
			});
			let since = risen ? 9 : 0;
			const X = (cols * a) / 2;
			const Z = (rows * b) / 2;
			const seen = [-X, X].flatMap((x) => [-Z, Z].flatMap((z) => [V(x, 0, z), V(x, 0.4, z)]));
			const top = V(0, 0.1, 0);
			const near = (x: number, y: number) => {
				let [best, d] = [n, Infinity];
				for (const { k, o } of T) {
					const p = project(o.getWorldPosition(V()));
					const e = Math.hypot(p.x - x, p.y - y);
					if (e < d) [best, d] = [k, e];
				}
				return best;
			};
			const touch = new Touch(ctx, {
				label: t('the tiles from 1 to 60; tap one, or use the arrow keys', 'کاشی‌های ۱ تا ۶۰؛ روی یکی بزنید یا از کلیدهای جهت‌نما استفاده کنید'),
				scroll: 'pan-y',
				drag: (x, y) => choose(near(x, y)),
				key: (dx, dy) => choose(n + dx - cols * dy),
				value: () => ({ now: n, min: 2, max: MOST })
			});
			return {
				step(dt) {
					since = risen ? since + dt : 0;
					const go = T.map((x) => [x.up.step(x.p && risen && (reducedMotion || since >= x.late) ? 1 : 0, dt, reducedMotion), x.on.step(n % x.k ? 0 : 1, dt, reducedMotion), x.it.step(x.k === n ? 1 : 0, dt, reducedMotion)].some(Boolean));
					return go.some(Boolean) || (risen && since < 2);
				},
				pose(clock) {
					fit(ctx, seen, { up: narrow ? 68 : 63, side: 2.5 * Math.sin(0.25 * clock), top: 12, bottom: 12, left: 12, right: 12 });
					for (const { o, up, on, it, p, tag } of T) {
						o.position.y = (narrow ? 0.19 : 0.3) * up.x + 0.07 * it.x;
						const u = o.u;
						u.uTintMix.value = Math.max(0.8 * up.x, 0.72 * on.x);
						if (p) (u.uTint.value as typeof teal).lerpColors(teal, gold, up.x);
						u.uGlow.value = 1 + 0.55 * on.x + 0.5 * it.x;
						u.uLamp.value = 0.06 * up.x + 0.16 * it.x;
						tag.pin(top, o).show(1 - 0.45 * (risen && !p ? seg(since, 0.6, 1.8) : 0) * (1 - on.x));
					}
				},
				touch() {
					// over the whole field of tiles
					const c = seen.map((p) => project(p));
					const [l, r, d, u] = [Math.min(...c.map((p) => p.x)), Math.max(...c.map((p) => p.x)), Math.max(...c.map((p) => p.y)), Math.min(...c.map((p) => p.y))];
					touch.place((l + r) / 2, (d + u) / 2, r - l, d - u);
				},
				dispose() {
					touch.remove();
					for (const x of T) x.tag.h.remove();
					first.geometry.dispose();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// ── so many blocks ─────────────────────────────────────────────────
		function blocks(): Picture {
			const [a, e] = [0.44, 0.4532];
			const G = new THREE.Group();
			scene.add(G);
			const first = new Block(a, a, a, { r: a * 0.09 });
			/** where the i-th block belongs, and whether it is left over */
			const place = (i: number, o: ReturnType<typeof V>) => {
				if (apart) {
					const { at, size } = brick(P, i, e);
					return void o.set(at[0] - size[0] / 2, at[1] - size[1] / 2, at[2] - size[2] / 2);
				}
				const left = i >= w * q;
				const deep = (q + (r ? 1.5 : 0)) * e;
				o.set(((i % w) - (w - 1) / 2) * e, 0, (Math.floor(i / w) + (left ? 0.5 : 0) + 0.5) * e - deep / 2);
			};
			const v = V();
			const C = Array.from({ length: MOST }, (_, i) => {
				const o = new Block(a, a, a, { hue: 0.04, tint: 'gold', mix: 0, r: a * 0.09, geometry: first.geometry });
				G.add(o);
				place(i, v);
				const quick = 4.6 + 0.9 * Math.sin(i * 2.4);
				return { o, i, at: [v.x, v.y, v.z].map((x) => new Follow(x, quick)), on: new Follow(i < n ? 1 : 0, 9), left: new Follow(0, 7) };
			});
			const box = () => {
				const m = [0, 0, 0];
				for (let i = 0; i < n; i++) {
					place(i, v);
					[v.x, v.y, v.z].forEach((x, k) => (m[k] = Math.max(m[k], Math.abs(x) + a / 2)));
				}
				return [Math.max(m[0], 1.4), m[1], m[2]];
			};
			const size = box().map((x) => new Follow(x, 4.5));
			const sorted = new Follow(apart ? 1 : 0, 4);
			const seen = Array.from({ length: 8 }, () => V());
			return {
				step(dt) {
					const go = [sorted.step(apart ? 1 : 0, dt, reducedMotion)];
					box().forEach((x, k) => go.push(size[k].step(x, dt, reducedMotion)));
					for (const c of C) {
						place(c.i, v);
						// (a block that is not there yet comes in where it belongs)
						if (c.on.x < 0.01) [v.x, v.y, v.z].forEach((x, k) => c.at[k].put(x));
						go.push(...[v.x, v.y, v.z].map((x, k) => c.at[k].step(x, dt, reducedMotion)));
						go.push(c.on.step(c.i < n ? 1 : 0, dt, reducedMotion), c.left.step(c.i < n && !apart && c.i >= w * q ? 1 : 0, dt, reducedMotion));
					}
					return go.some(Boolean);
				},
				pose(clock) {
					const [X, Y, Z] = size.map((x) => x.x);
					seen.forEach((p, i) => p.set(i & 1 ? X : -X, i & 2 ? Y : -Y, i & 4 ? Z : -Z));
					const flat = prime ? 0.45 : 0;
					fit(ctx, seen, { up: lerp(46, lerp(18, 26, flat), sorted.x), side: lerp(-10, -27, sorted.x * (prime ? 0.3 : 1)) + 2 * Math.sin(0.3 * clock), top: 22, bottom: 16, left: 20, right: 20 });
					for (const { o, i, at, on, left } of C) {
						place(i, v);
						const way = Math.hypot(at[0].x - v.x, at[1].x - v.y, at[2].x - v.z);
						o.position.set(at[0].x, at[1].x + 0.35 * clamp(0.9 * way) * (0.6 + 0.4 * Math.sin(i * 1.7)), at[2].x);
						o.fade(on.x, true);
						// what is left over shines; and once they are sorted a slow light wanders through them
						const s = 0.5 + 0.5 * Math.cos(0.9 * o.position.x - 1.1 * o.position.y + 0.7 * o.position.z - 1.3 * clock);
						o.u.uTintMix.value = 0.78 * left.x;
						o.u.uLamp.value = 0.14 * left.x;
						o.u.uGlow.value = 1 + 0.6 * sorted.x * s * s * s;
					}
				},
				touch() {},
				dispose() {
					first.geometry.dispose();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		const make = () => (view === 'tiles' ? tiles() : blocks());
		let now = make();
		let clock = 0;
		now.pose(0);
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			if (!reducedMotion) clock += dt;
			now.pose(clock);
			return moving ? true : reducedMotion ? false : undefined;
		});
		beforeRender(() => now.touch());
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = make();
					now.pose(clock);
				})
		};
		return { dispose: () => (api = null) };
	}

	const times = (list: number[]) => list.join('\\cdot ');
	const eq = $derived.by(() => {
		if (prime) return view === 'blocks' && !apart && r ? `${n} = ${q}\\cdot ${w} + \\cyc{${r}}` : `${n} = 1\\cdot ${n}`;
		if (view === 'tiles') return `${n} = \\cyc{${times(P)}}`;
		if (!apart) return `${n} = ${q}\\cdot ${w}${r ? ` + \\cyc{${r}}` : ''}`;
		// the primes in the order in which one has come upon them
		if (r || q === 1 || w === 1) return `${n} = \\cyc{${times(P)}}`;
		const part = (m: number) => (isPrime(m) ? `${m}` : `(${times(primesOf(m))})`);
		return isPrime(q) && isPrime(w) ? `${n} = \\cyc{${times([q, w])}}` : `${n} = ${q}\\cdot ${w} = \\cyc{${part(q)}\\cdot ${part(w)}}`;
	});
	const says = $derived.by(() => {
		if (view === 'tiles')
			return prime
				? t(`Only \\(1\\) and \\(${n}\\) shine. \\(${n}\\) is a prime.`, `فقط \\(1\\) و \\(${n}\\) روشن‌اند. پس \\(${n}\\) عددِ اول است.`)
				: t(`The tiles that shine are the numbers that divide \\(${n}\\). Tap another one.`, `کاشی‌های روشن عددهایی‌اند که \\(${n}\\) بر آن‌ها بخش‌پذیر است. روی کاشیِ دیگری بزنید.`);
		if (apart) return prime ? t('One long row, and no other rectangle. A prime does not come apart.', 'یک ردیفِ دراز و هیچ مستطیلِ دیگری نه. عددِ اول به تکه‌های برابر تقسیم نمی‌شود.') : t('Start from any rectangle you like. You end with the same primes.', 'از هر مستطیلی که بخواهید شروع کنید؛ آخرش به همین عددهای اول می‌رسید.');
		if (r) return t(`${r === 1 ? 'One block is' : `\\(${r}\\) blocks are`} left over. \\(${w}\\) does not divide \\(${n}\\).`, `\\(${r}\\) بلوک باقی می‌ماند. \\(${n}\\) بر \\(${w}\\) بخش‌پذیر نیست.`);
		if (w === 1 || q === 1) return t('One long row. Every number can do that.', 'یک ردیفِ دراز. این کار از هر عددی برمی‌آید.');
		return t(`A full rectangle. \\(${q}\\) and \\(${w}\\) divide \\(${n}\\).`, `یک مستطیلِ کامل. \\(${n}\\) هم بر \\(${q}\\) بخش‌پذیر است هم بر \\(${w}\\).`);
	});
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? (view === 'tiles' ? 380 : 300) : 390}
		camera={{ position: [0, 6, 14], fov: 24 }}
		controls={false}
		animate
		label={view === 'tiles' ? t('Sixty tiles with the numbers from 1 to 60', 'شصت کاشی با عددهای ۱ تا ۶۰') : t(`${n} blocks of glass in rows of ${w}`, `${n} بلوکِ شیشه‌ای در ردیف‌های ${w}تایی`)}
	/>
</div>
<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(${eq}\\)`)}</div>
	<p class="sub">{@html renderMathInText(says)}</p>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'tiles', label: t('Tiles', 'کاشی‌ها') },
			{ value: 'blocks', label: t('Blocks', 'بلوک‌ها') }
		]}
	/>
	<Slider bind:value={() => n, choose} min={2} max={MOST} step={1} label={t('Number', 'عدد')} />
	{#if view === 'tiles'}
		<Button variant="gold" onclick={() => ((risen = !risen), api?.wake())}>{risen ? t('Let them sink', 'پایین بروند') : t('Let the primes rise', 'عددهای اول بالا بیایند')}</Button>
	{:else}
		<Slider bind:value={() => w, (v) => ((w = v), (apart = false), api?.wake())} min={1} max={n} step={1} label={t('In a row', 'در هر ردیف')} />
		<Button variant="gold" onclick={() => ((apart = true), api?.wake())} disabled={apart}>{t('Take it apart', 'عدد را بشکنید')}</Button>
	{/if}
</Controls>

<style>
	.readout {
		padding: 0.4rem 1.1rem 0.8rem;
		text-align: center;
		min-height: 5.6rem;
	}
	@container figure (max-width: 34rem) {
		.readout {
			min-height: 7rem;
		}
	}
	.eq {
		font-size: 1.25rem;
		color: var(--ink-bright);
		white-space: nowrap;
	}
	.sub {
		margin: 0.35rem 0 0;
		font-size: 0.93rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
