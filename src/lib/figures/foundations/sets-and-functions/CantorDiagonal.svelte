<script lang="ts">
	// Cantor's diagonal argument at work. A list of numbers between 0 and 1, each
	// written out in decimals; the new number is built from the diagonal, one digit
	// a step, and differs from the n-th number in the n-th digit. Putting it on the
	// list does not help: the new list has a new diagonal.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import StepControls from '$lib/components/ui/StepControls.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { mulberry32 } from '$lib/math/persistence';
	import { cantorDigits } from './maps';

	const N = 7; // rows and columns on show
	const DEEP = 60; // the list goes on out of sight, so that a new number has all the digits it needs
	function freshList(seed: number) {
		const rnd = mulberry32(seed);
		return Array.from({ length: DEEP }, () => Array.from({ length: DEEP }, () => Math.floor(rnd() * 10)));
	}
	let seed = 118; // this list has a 5 on its diagonal, in the fourth place
	let list = $state.raw(freshList(seed));
	let added = $state(0); // how many of our own numbers have been put on the list
	let step = $state(4); // digits of the new number built so far

	const fresh = $derived(cantorDigits(list));

	function another() {
		list = freshList(++seed);
		added = 0;
		step = 0;
	}
	function putOnList() {
		list = [fresh.concat(list[DEEP - 1]).slice(0, DEEP), ...list.slice(0, DEEP - 1)];
		added++;
		step = 0;
	}

	const X0 = 118; // the first digit after the point
	const DX = 32;
	const DY = 28;
	const yR = (i: number) => 26 + i * DY;
	const xC = (j: number) => X0 + j * DX;
	const YN = yR(N) + 34;

	const readout = $derived.by(() => {
		if (step === 0)
			return added
				? t(
						String.raw`Our number is now \(x_1\), at the top of the list. But the diagonal has changed, and a new number is missing.`,
						String.raw`عدد ما حالا \(x_1\) است، در صدر فهرست. ولی قطر عوض شده است و عدد تازه‌ای جا مانده.`
					)
				: t(
						String.raw`The new number \(y\) must differ from every number on the list. Build it one digit at a time.`,
						String.raw`عدد تازهٔ \(y\) باید با همهٔ عددهای فهرست فرق داشته باشد. آن را رقم به رقم بسازید.`
					);
		const d = list[step - 1][step - 1];
		const c = fresh[step - 1];
		const last = step === N ? t(String.raw` And so on, down the whole list: \(y\) is not on it.`, String.raw` و همین‌طور تا پایینِ فهرست: \(y\) در آن نیست.`) : '';
		return t(
			String.raw`Digit ${step}: \(x_{${step}}\) has \(${d}\) there, so \(y\) gets \(${c}\). Now \(y\ne x_{${step}}\).${last}`,
			String.raw`رقم \(${step}\)-اُم: این رقم در \(x_{${step}}\) برابر \(${d}\) است، پس در \(y\) می‌گذاریم \(${c}\). حالا \(y\ne x_{${step}}\).${last}`
		);
	});
</script>

<div class="wrap">
<Svg viewBox="0 0 420 {YN + 26}" maxHeight={400} label={t('A list of decimal numbers between 0 and 1 with its diagonal digits marked, and below it a new number that differs from each of them', 'فهرستی از عددهای اعشاری میان صفر و یک که رقم‌های روی قطرش مشخص شده‌اند، و زیر آن عدد تازه‌ای که با تک‌تکشان فرق دارد')}>
	{#if step > 0}
		<line x1={xC(step - 1)} y1={yR(step - 1) + 14} x2={xC(step - 1)} y2={YN - 15} class="drop" marker-end="url(#arrow-gold)" />
	{/if}
	{#each Array.from({ length: N }, (_, i) => i) as i (i)}
		<g class="rowg" class:mine={i < added}>
			<SvgTeX x={62} y={yR(i)} tex={`x_{${i + 1}}=`} size={16} color="var(--ink-dim)" w={60} h={24} anchor="end" />
			<text x={X0 - 30} y={yR(i) + 5.5} class="d">0.</text>
			{#each Array.from({ length: N + 1 }, (_, j) => j) as j (j)}
				{@const on = i === j}
				{#if on}<circle cx={xC(j)} cy={yR(i)} r="13.2" class="ring" class:done={i < step} class:now={i === step - 1} />{/if}
				<text x={xC(j)} y={yR(i) + 5.5} class="d" class:diag={on && i < step} class:now={on && i === step - 1}>{list[i][j]}</text>
			{/each}
			<text x={xC(N + 1) - 6} y={yR(i) + 5.5} class="d faint">…</text>
		</g>
	{/each}
	<text x={X0 - 30} y={yR(N) + 1} class="d faint">⋮</text>

	<rect x={X0 - 46} y={YN - 16} width={(N + 1) * DX + 44} height="32" rx="10" class="new" />
	<SvgTeX x={62} y={YN} tex="y=" size={17} color="var(--gold-bright)" w={60} h={24} anchor="end" />
	<text x={X0 - 30} y={YN + 5.5} class="d gold">0.</text>
	{#each Array.from({ length: N }, (_, j) => j) as j (j)}
		{#if j < step}
			<text x={xC(j)} y={YN + 5.5} class="d gold" class:now={j === step - 1}>{fresh[j]}</text>
		{:else}
			<text x={xC(j)} y={YN + 5.5} class="d faint">?</text>
		{/if}
	{/each}
	<text x={xC(N)} y={YN + 5.5} class="d faint">…</text>
</Svg>
<p class="readout" aria-live="polite">{@html renderMathInText(readout)}</p>
<Controls>
	<StepControls bind:step count={N + 1} interval={1100} />
	<Button onclick={putOnList} disabled={step < N}>{t('Put y on the list', 'y را به فهرست اضافه کن')}</Button>
	<Button variant="subtle" onclick={another}>{t('Another list', 'فهرستی دیگر')}</Button>
</Controls>
</div>

<style>
	.wrap > :global(svg) {
		padding: 0.5rem 0.4rem 0;
	}
	.d {
		font-family: var(--font-ui);
		font-variant-numeric: tabular-nums;
		font-size: 15.5px !important;
		font-weight: 550;
		fill: var(--ink-dim) !important;
		text-anchor: middle;
		/* a digit stands clear of the dashed line that runs down behind it */
		paint-order: stroke;
		stroke: #0a101f;
		stroke-width: 6px;
	}
	.d.diag,
	.d.gold,
	.d.faint {
		stroke: none;
	}
	.d.faint {
		fill: var(--ink-faint) !important;
	}
	.mine .d {
		fill: var(--gold) !important;
	}
	.ring {
		fill: none;
		stroke: rgba(164, 147, 255, 0.35);
		stroke-width: 1.2;
	}
	.ring.done {
		fill: rgba(164, 147, 255, 0.2);
		stroke: var(--violet);
	}
	.ring.now {
		fill: var(--violet);
		filter: drop-shadow(0 0 6px rgba(164, 147, 255, 0.8));
	}
	.d.diag {
		fill: var(--day, #4a33b8) var(--night, #fff) !important;
		font-weight: 700;
	}
	.d.diag.now {
		fill: var(--day, #fff) var(--night, #fff) !important;
	}
	.new {
		fill: rgba(242, 208, 143, 0.08);
		stroke: rgba(242, 208, 143, 0.4);
	}
	.d.gold {
		fill: var(--gold-bright) !important;
		font-weight: 700;
	}
	.d.gold.now {
		font-size: 19px !important;
	}
	.drop {
		stroke: var(--gold);
		stroke-width: 1.3;
		stroke-dasharray: 3 4;
		opacity: 0.8;
	}
	.readout {
		margin: 0.5rem 1.3rem 0.8rem !important;
		text-align: center;
		font-size: 1rem;
		color: var(--ink-dim);
		text-wrap: balance;
		min-height: 3.2em;
	}
</style>
