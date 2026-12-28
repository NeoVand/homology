<script lang="ts">
	// The oldest trick with numbers. A letter is a closed box: nobody knows which number is in it, and one can work
	// with it all the same. Step by step the box, the formula and one secret number; and then every number at once
	// (both from the second film).
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { Bean, Box, V } from '$lib/three/glassware';
	import { disposeTree } from '$lib/three/materials';
	import { Clock, Follow, lerp, seg } from '$lib/three/motion';
	import { Tag } from '$lib/three/tags';
	import { Thread } from '$lib/three/thread';
	import { change, frame } from '$lib/three/touch';
	import { t } from '$lib/i18n';
	import { show } from './toolkit';

	let view = $state<'one' | 'all'>('one');
	let step = $state(0);
	let secret = $state(7);

	const STEPS = [
		{ say: () => t('Think of a number, put it into a box and close the lid.', 'یک عدد در نظر بگیرید، آن را در جعبه بگذارید و درش را ببندید.'), tex: 'n', of: (n: number) => n },
		{ say: () => t('Add 3.', 'سه تا به آن اضافه کنید.'), tex: 'n + 3', of: (n: number) => n + 3 },
		{ say: () => t('Double the result.', 'جواب را دو برابر کنید.'), tex: '2(n + 3) = 2n + 6', of: (n: number) => 2 * n + 6 },
		{ say: () => t('Take away 4.', 'چهار تا از آن کم کنید.'), tex: '2n + 6 - 4 = 2n + 2', of: (n: number) => 2 * n + 2 },
		{ say: () => t('Halve it.', 'نصفش کنید.'), tex: '\\tfrac12(2n + 2) = n + 1', of: (n: number) => n + 1 },
		{ say: () => t('Take away the number you first thought of.', 'عددی را که اول در نظر گرفته بودید کم کنید.'), tex: 'n + 1 - n = 1', of: () => 1 }
	];
	const chain = $derived(STEPS.map((s) => show(s.of(secret))));

	let api = $state.raw<{ wake(): void; renew(): void } | null>(null);
	$effect(() => {
		void [step, secret];
		api?.wake();
	});
	function look(v: 'one' | 'all') {
		view = v;
		api?.renew();
	}
	let W = $state(800);
	const narrow = $derived(W < 560);

	function setup(ctx: SceneContext) {
		const { scene, THREE, reducedMotion, onFrame, invalidate } = ctx;
		interface Picture {
			step(dt: number): boolean;
			pose(): void;
			dispose(): void;
		}
		let clock = 0;

		// ── the box and the pebbles do the same steps, and the lid stays on ──
		function one(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const boxes = [new Box(1.35), new Box(1.35, { order: 2.2 })];
			const beans = Array.from({ length: 6 }, () => new Bean(0.19));
			G.add(...boxes, ...beans);
			const names = boxes.map(() => new Tag(ctx, 'n', { size: narrow ? 1.35 : 1.7, color: 'var(--gold-bright)' }));
			const number = new Tag(ctx, `${secret}`, { size: narrow ? 1.35 : 1.7, color: 'var(--gold-bright)' });
			const goal = () => ({ lid: step > 0 ? 1 : 0, three: step > 0 ? 1 : 0, two: step === 2 || step === 3 ? 1 : 0, less: step > 2 ? 1 : 0, gone: step > 4 ? 1 : 0, middle: [0, -1.25, -1.25, -0.6, -0.6, -0.6][step] });
			const first = goal();
			const at = Object.fromEntries(Object.entries(first).map(([k, v]) => [k, new Follow(v, 4.2)])) as Record<keyof typeof first, Follow>;
			const y1 = 1.02;
			return {
				step(dt) {
					const to = goal();
					return (Object.keys(at) as (keyof typeof first)[]).map((k) => at[k].step(to[k], dt, reducedMotion)).some(Boolean);
				},
				pose() {
					frame(ctx, { w: 5.2, h: 4.35, y: -0.06, up: 9 });
					const [lid, two, less, gone, middle] = [at.lid.x, at.two.x, at.less.x, at.gone.x, at.middle.x];
					// the second row comes from below, once there is room for it
					const row = seg(two, 0.42, 1);
					const low = -y1 - 0.42 * (1 - row);
					const [a, b] = boxes;
					a.fade(1 - seg(gone, 0.3, 0.9));
					b.fade(row);
					a.position.set(middle - 2.2 * gone, two * y1 - 0.5 * (1 - lid), 0);
					b.position.set(middle, low, 0);
					a.open(1.05 * (1 - seg(lid, 0.3, 0.95)));
					for (const x of boxes) x.rotation.y = -0.42 + (reducedMotion ? 0 : 0.05 * Math.sin(0.5 * clock));
					names[0].pin(a.front, a).show(seg(lid, 0.7, 1) * (1 - seg(gone, 0.2, 0.7)), 0, -2);
					names[1].pin(b.front, b).show(row, 0, -2);
					// the secret number, on its way in
					number.write(`${secret}`);
					number.pin(V(0, lerp(0.93, 0.4, seg(lid, 0, 0.6)), 0), a).show(1 - seg(lid, 0.2, 0.55));
					beans.forEach((p, i) => {
						const k = i % 3;
						const upper = i < 3;
						const born = seg(at.three.x, 0.3 + 0.16 * k, 0.62 + 0.16 * k);
						const taken = k ? seg(less, 0.1 * k, 0.7 + 0.1 * k) : 0;
						const last = upper && !k;
						const x = middle + 1.37 + 0.86 * k;
						p.position.set(last ? lerp(x, 0, gone) : x, (upper ? two * y1 : low) - 0.12 * (1 - (last ? gone : 0)) + 1.3 * taken, 0.1);
						p.fade((upper ? born : row) * (1 - taken));
						// the one that is left grows a little
						p.scale.setScalar(last ? 1 + 0.5 * seg(gone, 0.4, 1) : 1);
					});
				},
				dispose() {
					for (const x of [...names, number]) x.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		// ── whatever goes in, one comes out ──────────────────────────────────
		function all(): Picture {
			const G = new THREE.Group();
			scene.add(G);
			const mine = 3;
			const start = ['12', '-3', '1000', `${secret}`, '-\\tfrac12', '\\sqrt2', '\\tfrac{22}{7}', '-86', '100\\cdots07'];
			const [x0, x1] = narrow ? [-2.05, 1.9] : [-2.85, 2.75];
			const lines = start.map((s, i) => {
				const y = (4 - i) * 0.56;
				const thread = new Thread(120, { width: 1.5, halo: 12, waves: 0.8, phase: 0.31 * i, hue: 0.11 * i, ...(i === mine ? { width: 2.2, tone: 'gold' as const } : {}) });
				thread.lay((x, o) => {
					const e = x * x * (3 - 2 * x);
					o.set(lerp(x0 + 0.25, x1, x), y * (1 - e) + 0.02 * y * e, 0);
				});
				G.add(thread.mesh);
				return { y, thread, tag: new Tag(ctx, s, { size: narrow ? 0.92 : 1.12, color: i === mine ? 'var(--gold-bright)' : undefined }) };
			});
			const one = new Tag(ctx, '1', { size: narrow ? 2.6 : 3.4, color: 'var(--gold-bright)' });
			const time = new Clock(reducedMotion ? 4 : 0);
			return {
				step: (dt) => time.step(4, dt, reducedMotion),
				pose() {
					frame(ctx, { x: narrow ? -0.05 : 0, w: narrow ? 5.9 : 8.2, h: 5.15 });
					lines[mine].tag.write(`${secret}`);
					lines.forEach(({ y, thread, tag }, i) => {
						const from = 0.1 + 0.14 * i;
						thread.at(seg(time.t, from + 0.3, from + 1.8), i === mine ? 1.35 : 1.1);
						// (written up to the beginning of its thread)
						const width = (tag.h.el.firstElementChild as HTMLElement).offsetWidth;
						tag.pin(V(x0, y, 0)).show(seg(time.t, from, from + 0.6), -width / 2);
					});
					one.pin(V(x1 + (narrow ? 0.42 : 0.55), 0, 0)).show(seg(time.t, 1.4, 2.2));
				},
				dispose() {
					for (const { tag } of lines) tag.h.remove();
					one.h.remove();
					disposeTree(G);
					scene.remove(G);
				}
			};
		}

		let now = view === 'one' ? one() : all();
		now.pose();
		onFrame((_, dt) => {
			dt = Math.min(dt, 0.05);
			const moving = now.step(dt);
			if (!reducedMotion) clock += dt;
			now.pose();
			return moving ? true : reducedMotion ? false : undefined;
		});
		api = {
			wake: invalidate,
			renew: () =>
				change(ctx, () => {
					now.dispose();
					now = view === 'one' ? one() : all();
					now.pose();
				})
		};
		return { dispose: () => (api = null) };
	}
</script>

<div bind:clientWidth={W}>
	<Scene3D
		{setup}
		height={narrow ? 236 : 320}
		camera={{ position: [0, 0, 14], fov: 24 }}
		controls={false}
		animate
		label={view === 'one'
			? t('A closed box and pebbles, after each step of the trick', 'یک جعبهٔ دربسته و سنگ‌ریزه‌ها، بعد از هر مرحلهٔ شعبده')
			: t('Threads from many different numbers, all of which end at one', 'نخ‌هایی از عددهای جورواجور که همه به یک می‌رسند')}
	/>
</div>
<div class="readout" aria-live="polite">
	{#if view === 'one'}
		<div class="say">{STEPS[step].say()}</div>
		<div class="eq">{@html renderMathInText(`\\(${STEPS[step].tex}\\)`)}</div>
	{:else}
		<div class="say">{@html renderMathInText(t('Whatever number goes in, \\(1\\) comes out.', 'هر عددی که در جعبه بگذارید، آخرش \\(1\\) درمی‌آید.'))}</div>
		<div class="eq">{@html renderMathInText(`\\(\\dfrac{2(n+3)-4}{2} - n = 1\\)`)}</div>
	{/if}
	<div class="chain" dir="ltr">
		{#each chain as c, i (i)}
			{#if i}<span class="arrow" class:off={view === 'one' && i > step} aria-hidden="true">→</span>{/if}<span class="v" class:now={i === (view === 'one' ? step : 5)} class:off={view === 'one' && i > step}>{c}</span>
		{/each}
	</div>
</div>
<Controls>
	<Segmented
		bind:value={() => view, look}
		label={t('Picture', 'تصویر')}
		options={[
			{ value: 'one', label: t('One number', 'یک عدد') },
			{ value: 'all', label: t('Every number', 'همهٔ عددها') }
		]}
	/>
	{#if view === 'one'}<StepControls bind:step count={STEPS.length} interval={2600} />{/if}
	<Slider bind:value={secret} min={-10} max={30} step={1} label={t('Your secret number', 'عددِ مخفیِ شما')} format={(v) => show(v)} />
</Controls>

<style>
	.readout {
		padding: 0.2rem 1rem 0.8rem;
		text-align: center;
	}
	.say {
		color: var(--ink-bright);
		font-size: 1.05rem;
		min-height: 1.7em;
		display: grid;
		place-items: center;
		text-wrap: balance;
	}
	@container figure (max-width: 34rem) {
		.say {
			min-height: 3.2em;
		}
	}
	.eq {
		margin-top: 0.2rem;
		font-size: 1.15rem;
		min-height: 2.6em;
		display: grid;
		place-items: center;
	}
	.chain {
		font-family: 'KaTeX_Main', serif;
		font-size: 1.05rem;
		color: var(--ink-dim);
	}
	.v,
	.arrow {
		transition: opacity 0.3s;
	}
	.off {
		opacity: 0.16;
	}
	.arrow {
		padding: 0 0.35em;
		color: var(--ink-faint);
	}
	.now {
		color: var(--gold-bright);
		font-size: 1.3em;
	}
</style>
