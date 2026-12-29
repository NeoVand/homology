<script lang="ts">
	// The sign Σ, played out: k runs from 1 to n, each value gives one term (a bar, up or down),
	// and the terms are added one after the other.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { rules, show, total } from '$lib/figures/prelude/toolkit/toolkit';

	let which = $state('odd');
	let n = $state(4);
	const MAX = 8;
	const rule = $derived(rules.find((r) => r.key === which)!);
	const terms = $derived(Array.from({ length: MAX }, (_, i) => rule.value(i + 1)));
	const sums = $derived(terms.map((_, i) => total(rule, i + 1)));

	let W = $state(640);
	const H = 230;
	const top = $derived(Math.max(...terms.slice(0, n), 1));
	const low = $derived(Math.min(...terms.slice(0, n), 0));
	const cell = $derived(Math.min(74, (W - 24) / MAX));
	const x0 = $derived((W - cell * MAX) / 2);
	const Y0 = $derived(34 + (150 * top) / (top - low));
	const u = $derived(150 / (top - low));

	const sum = $derived.by(() => {
		const parts = Array.from({ length: n }, (_, i) => {
			const v = terms[i];
			const w = rule.key === 'sq' ? `${i + 1}^2` : String(Math.abs(v));
			return i === 0 ? (v < 0 ? `-${w}` : w) : v < 0 ? ` - ${w}` : ` + ${w}`;
		});
		return parts.join('');
	});
	const words = $derived(
		{
			k: t(`“the sum of \\(k\\), for \\(k\\) from \\(1\\) to \\(${n}\\)”`, `«مجموعِ \\(k\\)‌ها، وقتی \\(k\\) از \\(1\\) تا \\(${n}\\) می‌رود»`),
			odd: t(`“the sum of \\(2k - 1\\), for \\(k\\) from \\(1\\) to \\(${n}\\)”: the first \\(${n}\\) odd numbers`, `«مجموعِ \\(2k - 1\\)‌ها، وقتی \\(k\\) از \\(1\\) تا \\(${n}\\) می‌رود»: \\(${n}\\) عددِ فردِ اول`),
			sq: t(`“the sum of \\(k\\) squared, for \\(k\\) from \\(1\\) to \\(${n}\\)”`, `«مجموعِ مربعِ \\(k\\)‌ها، وقتی \\(k\\) از \\(1\\) تا \\(${n}\\) می‌رود»`),
			alt: t(`“the sum of minus one to the \\(k\\), times \\(k\\), for \\(k\\) from \\(1\\) to \\(${n}\\)”: the sign changes at every step`, `«مجموعِ منفی یک به توانِ \\(k\\)، ضرب در \\(k\\)، وقتی \\(k\\) از \\(1\\) تا \\(${n}\\) می‌رود»: علامت در هر قدم عوض می‌شود`)
		}[rule.key as 'k' | 'odd' | 'sq' | 'alt']
	);
</script>

<div class="readout" aria-live="polite">
	<div class="eq">{@html renderMathInText(`\\(\\displaystyle\\sum_{k=1}^{${n}} ${rule.tex}\\;=\\;${sum}${n > 1 ? ` = ${sums[n - 1]}` : ''}\\)`)}</div>
	<div class="sub">{@html renderMathInText(words)}</div>
</div>
<div class="pic" bind:clientWidth={W} style="height:{H}px">
	<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('One bar for each term of the sum', 'برای هر جملهٔ جمع یک ستون')}>
		<line x1={x0} x2={x0 + cell * MAX} y1={Y0} y2={Y0} class="ground" />
		{#each terms as v, i (i)}
			{@const h = Math.abs(v) * u}
			{@const cx = x0 + cell * (i + 0.5)}
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
			<g class="col" class:off={i >= n} class:last={i === n - 1} onclick={() => (n = i + 1)}>
				<rect x={cx - cell / 2} y="0" width={cell} height={H} class="hit" />
				{#if i < n}
					<rect x={cx - cell * 0.33} y={v > 0 ? Y0 - h : Y0} width={cell * 0.66} height={h} rx="2.5" class="bar" class:neg={v < 0} />
					<text x={cx} y={v > 0 ? Y0 - h - 8 : Y0 - 8} class="v" class:neg={v < 0}>{show(v)}</text>
				{/if}
				<text x={cx} y={H - 10} class="k">{i + 1}</text>
			</g>
		{/each}
		<text x={x0 - 4} y={H - 10} class="k name">k</text>
	</Svg>
</div>
<Controls>
	<Segmented bind:value={which} label={t('What is added', 'چه چیزی جمع می‌شود')} options={rules.map((r) => ({ value: r.key, label: `\u2066${r.plain}\u2069` }))} />
	<Slider bind:value={n} min={1} max={MAX} step={1} label={t('Up to', 'تا')} />
</Controls>

<style>
	.pic {
		direction: ltr;
		margin: 0.4rem 0 0;
	}
	.readout {
		text-align: center;
		padding: 1rem 0.8rem 0;
		min-height: 7.6rem;
	}
	.eq {
		font-size: 1.12rem;
		color: var(--ink-bright);
		overflow-x: auto;
		overflow-y: hidden;
		padding: 0.2rem 0;
	}
	.sub {
		margin-top: 0.35rem;
		font-size: 0.94rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
	.ground {
		stroke: rgba(200, 192, 170, 0.55);
		stroke-width: 1.3;
	}
	.col {
		cursor: pointer;
	}
	.hit {
		fill: transparent;
	}
	.bar {
		fill: color-mix(in srgb, var(--gold) 34%, transparent);
		stroke: var(--gold);
		stroke-width: 1.3;
	}
	.bar.neg {
		fill: color-mix(in srgb, var(--violet) 32%, transparent);
		stroke: var(--violet);
	}
	.last .bar {
		stroke-width: 2.4;
	}
	.v,
	.k {
		font-family: 'KaTeX_Main', serif;
		font-size: 15px;
		text-anchor: middle;
		fill: var(--gold-bright);
	}
	.v.neg {
		fill: var(--violet);
	}
	.k {
		fill: var(--ink-dim);
	}
	.k.name {
		font-family: 'KaTeX_Math', serif;
		font-style: italic;
	}
	.off .k {
		opacity: 0.4;
	}
</style>
