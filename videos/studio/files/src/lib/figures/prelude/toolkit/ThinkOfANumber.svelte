<script lang="ts">
	// The oldest trick with numbers. A letter is a bag: nobody knows how many pebbles are in it,
	// and one can work with it all the same. Step by step the bag, the formula and one secret number.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import Bag from './Bag.svelte';
	import { show } from './toolkit';

	let step = $state(0);
	let secret = $state(7);

	const STEPS = [
		{ say: () => t('Think of a number.', 'یک عدد در نظر بگیرید.'), tex: 'n', of: (n: number) => n },
		{ say: () => t('Add 3.', 'سه تا به آن اضافه کنید.'), tex: 'n + 3', of: (n: number) => n + 3 },
		{ say: () => t('Double the result.', 'جواب را دو برابر کنید.'), tex: '2(n + 3) = 2n + 6', of: (n: number) => 2 * n + 6 },
		{ say: () => t('Take away 4.', 'چهار تا از آن کم کنید.'), tex: '2n + 6 - 4 = 2n + 2', of: (n: number) => 2 * n + 2 },
		{ say: () => t('Halve it.', 'نصفش کنید.'), tex: '\\tfrac12(2n + 2) = n + 1', of: (n: number) => n + 1 },
		{ say: () => t('Take away the number you first thought of.', 'عددی را که اول در نظر گرفته بودید کم کنید.'), tex: 'n + 1 - n = 1', of: () => 1 }
	];
	const chain = $derived(STEPS.map((s) => show(s.of(secret))));

	// what lies on the table after each step: two rows, each a bag and three pebbles
	const two = $derived(step === 2 || step === 3);
	const bagOn = (row: number) => (row === 0 ? step < 5 : two);
	const pebbleOn = (row: number, i: number) => (row === 0 || two) && step >= 1 && (step < 3 || i === 0);
	/** keeps what lies on the table in the middle of it */
	const shift = $derived([54, 6, 6, 30, 30, 0][step]);
	const rowY = (row: number) => (two ? 74 + row * 60 : 104);
</script>

<div class="table">
	<Svg viewBox="0 0 300 156" maxHeight={250} label={t('A bag and pebbles on a table, after each step of the trick', 'کیسه و سنگ‌ریزه‌ها روی میز، بعد از هر مرحلهٔ شعبده')}>
		{#each [0, 1] as row (row)}
			<g class="item" class:off={!bagOn(row)} style="transform: translate({96 + shift}px, {rowY(row) + 10}px)"><Bag name="n" /></g>
			{#each [0, 1, 2] as i (i)}
				<g class="item" class:off={!pebbleOn(row, i)} style="transform: translate({step === 5 ? 150 : 140 + shift + i * 30}px, {rowY(row) - 6}px)">
					<circle r="10" class="pebble" />
				</g>
			{/each}
		{/each}
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="say">{STEPS[step].say()}</div>
	<div class="eq">{@html renderMathInText(`\\(${STEPS[step].tex}\\)`)}</div>
	<div class="chain" dir="ltr">
		{#each chain as c, i (i)}
			{#if i}<span class="arrow" class:off={i > step} aria-hidden="true">→</span>{/if}<span class="v" class:now={i === step} class:off={i > step}>{c}</span>
		{/each}
	</div>
</div>
<Controls>
	<StepControls bind:step count={STEPS.length} interval={2300} />
	<Slider bind:value={secret} min={-10} max={30} step={1} label={t('Your secret number', 'عددِ مخفیِ شما')} format={(v) => show(v)} />
</Controls>

<style>
	.table {
		direction: ltr;
		padding: 0.6rem 0 0;
	}
	.item {
		transition:
			transform 0.6s cubic-bezier(0.5, 0, 0.2, 1),
			opacity 0.45s;
	}
	.item.off {
		opacity: 0;
	}
	@media (prefers-reduced-motion: reduce) {
		.item {
			transition: none;
		}
	}
	.pebble {
		fill: color-mix(in srgb, var(--gold) 78%, var(--panel-solid));
		stroke: var(--gold-bright);
		stroke-width: 1.4;
	}
	.readout {
		padding: 0.2rem 1rem 0.8rem;
		text-align: center;
	}
	.say {
		color: var(--ink-bright);
		font-size: 1.05rem;
		min-height: 1.7em;
	}
	.eq {
		margin-top: 0.2rem;
		font-size: 1.15rem;
		min-height: 2.1em;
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
	.item.off {
		opacity: 0;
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
