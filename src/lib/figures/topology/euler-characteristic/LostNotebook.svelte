<script lang="ts">
	// The story of Descartes' notebook in moving pictures (the last scenes of the fourth film). They are heavy: the file
	// and its pages of ink are only loaded when the reader presses play. Until then, for readers who asked for less
	// motion, and on a machine that is too slow for them, the same story is told in seven still pictures.
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { t } from '$lib/i18n';
	import Scene3D, { type SceneContext } from '$lib/components/three/Scene3D.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { PlayIcon } from '$lib/icons';

	const END = 44.4;
	/** what is told, from which second on; the picture that stands for it, and the scene it belongs to */
	const told = [
		{ from: 0, part: 0, still: 'open', says: t('Around 1630, René Descartes fills a notebook with solids. The original is lost, so we have drawn these pages ourselves.', 'حدود سال ۱۶۳۰ رنه دکارت دفترچه‌ای را با جسم‌ها پر می‌کند. اصلِ دفترچه گم شده است و این صفحه‌ها را خودمان کشیده‌ایم.') },
		{ from: 8.4, part: 1, still: 'sail', says: t('In 1650 he dies in Stockholm. His papers go home to Paris by ship, and the last stretch by boat, on the Seine.', 'سال ۱۶۵۰ در استکهلم می‌میرد. کاغذهایش با کشتی به پاریس برمی‌گردند، و تکهٔ آخرِ راه را با قایق، روی رودِ سن.') },
		{ from: 12.6, part: 1, still: 'sink', says: t('They are almost there when the boat goes down.', 'چیزی به پاریس نمانده که قایق غرق می‌شود.') },
		{ from: 19.6, part: 1, still: 'river', says: t('The papers lie under water for three days and three nights.', 'کاغذها سه روز و سه شب زیر آب می‌مانند.') },
		{ from: 24, part: 2, still: 'line', says: t('Then they are fished out and hung up to dry, sheet by sheet.', 'بعد آن‌ها را از آب می‌گیرند و برگه‌برگه به بند می‌آویزند تا خشک شوند.') },
		{ from: 30.4, part: 3, still: 'copy', says: t('Paris, 1676. A young man copies some of the pages. His name is Leibniz.', 'پاریس، سال ۱۶۷۶. مرد جوانی از روی چند صفحه رونویسی می‌کند. اسمش لایبنیتس است.') },
		{ from: 40.2, part: 3, still: 'last', says: t('The notebook gets lost for good. Its copy is lost too, until somebody finds it in Hanover, around 1860.', 'دفترچه برای همیشه گم می‌شود. رونوشت هم گم می‌شود، تا اینکه حدود سال ۱۸۶۰ یک نفر آن را در هانوفر پیدا می‌کند.') }
	];
	const parts = [t('The notebook', 'دفترچه'), t('The river', 'رودخانه'), t('The line', 'بندِ رخت'), t('The copy', 'رونوشت')];

	let W = $state(0);
	/** the place in the story, in seconds */
	let at = $state(0);
	let playing = $state(false);
	/** nothing yet · the files are on their way · the moving pictures · only still ones */
	let stage = $state<'poster' | 'coming' | 'live' | 'stills'>('poster');
	let step = $state(0);
	/** the still pictures go on where the moving ones had to stop */
	let on = $state(false);
	const now = $derived(stage === 'stills' ? step : told.findLastIndex((o) => at >= o.from - 1e-6));
	const part = $derived(told[now].part);

	onMount(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) stage = 'stills';
	});

	type Engine = typeof import('$lib/three/river');
	let engine = $state.raw<Engine | null>(null);
	let wake = () => {};
	async function begin() {
		if (stage !== 'poster') return;
		stage = 'coming';
		try {
			engine = await import('$lib/three/river');
		} catch {
			stage = 'stills';
		}
	}
	function go(p: number) {
		at = told.find((o) => o.part === p)!.from;
		if (stage === 'live') playing = true;
		else void begin();
	}
	$effect(() => {
		void at;
		wake();
	});

	async function setup(ctx: SceneContext) {
		const { scene, camera, renderer, container, onFrame, invalidate } = ctx;
		const small = container.clientWidth < 560;
		const tale = await engine!.story(scene, camera, { town: small ? 4096 : 8192 });
		// as sharp as the machine can bear: when it falls behind it draws fewer dots, and at last only still pictures
		let sharp = Math.min(window.devicePixelRatio || 1, 2);
		// (a test that never lets a figure rest wants to see the moving ones, however slow the machine is)
		const patient = ((window as unknown as { __ambientRest?: number }).__ambientRest ?? 0) > 1e6;
		let [beats, late, calm, clock, last, was] = [0, 0, false, 0, 0, -1];
		wake = invalidate;
		tale.at(at, 0);
		onFrame((_, dt) => {
			if (stage === 'coming') {
				stage = 'live';
				playing = true;
			}
			const t0 = performance.now();
			const gap = t0 - last;
			last = t0;
			if (gap < 1000) {
				beats++;
				if (gap > 45) late++;
			}
			if (beats >= 30 && !patient) {
				if (late > 18) {
					if (sharp > 0.8) sharp = Math.max(0.75, sharp * 0.7);
					else if (playing) {
						step = now;
						playing = false;
						on = true;
						stage = 'stills';
					} else calm = true;
				}
				beats = late = 0;
			}
			if (Math.abs(renderer.getPixelRatio() - sharp) > 1e-3) {
				renderer.setPixelRatio(sharp);
				renderer.setSize(container.clientWidth, container.clientHeight, false);
			}
			if (!calm) clock += dt;
			const moved = at !== was;
			was = at;
			tale.at(at, clock);
			return moved || playing ? true : calm ? false : undefined;
		});
		return {
			dispose() {
				wake = () => {};
				engine?.letGo();
			}
		};
	}
</script>

<figure class="told" aria-label={t('The story of the notebook', 'داستانِ دفترچه')}>
	<div class="stage" bind:clientWidth={W} style:height="{W ? `${Math.round((W * 2) / 3)}px` : 'auto'}">
		{#each told as o, i (o.still)}
			{#if i === 0 || stage === 'stills'}
				<img class:on={i === (stage === 'stills' ? now : 0)} src={asset(`/river/still/${o.still}.webp`)} alt="" width="1280" height="853" loading="lazy" decoding="async" />
			{/if}
		{/each}
		{#if engine && W && (stage === 'coming' || stage === 'live')}
			<div class="live"><Scene3D {setup} height={Math.round((W * 2) / 3)} controls={false} camera={{ fov: 24 }} label={t('The notebook of Descartes: it opens, sinks in the Seine, dries on a line, and is copied', 'دفترچهٔ دکارت باز می‌شود، در رودِ سن غرق می‌شود، روی بند خشک می‌شود و از رویش رونویسی می‌کنند')} /></div>
		{/if}
		{#if stage === 'poster' || stage === 'coming'}
			<button type="button" class="start" class:coming={stage === 'coming'} aria-label={t('Play the story of the notebook', 'پخشِ داستانِ دفترچه')} aria-busy={stage === 'coming'} onclick={begin}>
				<Icon icon={PlayIcon} size={26} stroke={1.6} />
			</button>
		{/if}
	</div>
	<p class="says" aria-live="polite">{told[now].says}</p>
	<Controls>
		{#if stage === 'stills'}
			<StepControls bind:step count={told.length} interval={5000} auto={on} labels={told.map((o) => parts[o.part])} />
		{:else}
			<Segmented bind:value={() => part, go} options={parts.map((label, value) => ({ value, label }))} label={t('Part of the story', 'بخشِ داستان')} />
			<!-- the bar works once the moving pictures are there -->
			<div class="bar" inert={stage !== 'live'}><Timeline bind:value={at} bind:playing max={END} duration={END} even label={t('The story of the notebook', 'داستانِ دفترچه')} /></div>
		{/if}
	</Controls>
</figure>

<style>
	.told {
		margin: 0.4rem 0 1.1rem;
		border: 1px solid var(--line-faint);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}
	/* the story happens at night, in the day edition as well: a dark picture in its frame */
	.stage {
		position: relative;
		aspect-ratio: 3 / 2;
		background: #0a1020;
		overflow: hidden;
	}
	img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		object-fit: cover;
		opacity: 0;
		transition: opacity 0.7s var(--ease);
	}
	img.on {
		opacity: 1;
	}
	.live {
		position: absolute;
		inset: 0;
	}
	.start {
		position: absolute;
		inset: 0;
		margin: auto;
		display: grid;
		place-items: center;
		width: 4rem;
		height: 4rem;
		padding: 0;
		border-radius: 50%;
		border: 1px solid rgba(240, 214, 160, 0.75);
		background: rgba(8, 12, 24, 0.62);
		color: #f3dcab;
		cursor: pointer;
		transition: background 0.2s var(--ease);
	}
	.start:hover {
		background: rgba(30, 32, 48, 0.75);
	}
	.start:focus-visible {
		outline: 2px solid #f3dcab;
		outline-offset: 3px;
	}
	.bar {
		display: flex;
		flex: 1 1 18rem;
		transition: opacity 0.4s var(--ease);
	}
	.bar[inert] {
		opacity: 0.45;
	}
	.coming {
		cursor: default;
	}
	.coming::after {
		content: '';
		position: absolute;
		inset: -7px;
		border-radius: 50%;
		border: 2px solid transparent;
		border-top-color: #f3dcab;
		animation: round 1s linear infinite;
	}
	@keyframes round {
		to {
			transform: rotate(1turn);
		}
	}
	.says {
		margin: 0;
		box-sizing: border-box;
		min-height: calc(3.1em + 1.5rem);
		padding: 0.8rem 1.25rem 0.7rem;
		font-size: 0.93em;
		line-height: 1.55;
		color: var(--ink);
		text-align: start;
	}
	@media (max-width: 30rem) {
		.says {
		margin: 0;
			min-height: calc(4.65em + 1.5rem);
			padding-inline: 1rem;
		}
		.start {
			width: 3.25rem;
			height: 3.25rem;
		}
	}
</style>
