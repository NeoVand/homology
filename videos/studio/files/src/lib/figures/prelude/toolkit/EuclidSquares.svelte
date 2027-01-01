<script lang="ts">
	// Cut the largest possible square off a rectangle, again and again. The last squares measure both
	// sides exactly: their side is the greatest common divisor. Each round is one division with remainder.
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Slider from '$lib/components/ui/Slider.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { cutSquares, divisions, gcd } from './toolkit';

	let a = $state(21);
	let b = $state(15);
	const big = $derived(Math.max(a, b));
	const small = $derived(Math.min(a, b));
	const squares = $derived(cutSquares(big, small));
	const last = $derived(squares.at(-1)!.round);
	const g = $derived(gcd(big, small));
	const rows = $derived(divisions(big, small));
	const U = $derived(Math.min(420 / big, 210 / small));
	const W = $derived(big * U);
	const H = $derived(small * U);
	const HUES = ['violet', 'teal', 'rose', 'blue', 'amber', 'violet', 'teal'];
	const hue = (r: number) => (r === last ? 'gold' : HUES[r % HUES.length]);
	const size = (s: number) => Math.min(30, 0.42 * s * U);
</script>

<div class="scene">
	<Svg viewBox="{(W - 440) / 2} -10 440 230" maxHeight={300} label={t(`A ${big} by ${small} rectangle cut into squares`, `مستطیلی به ضلع‌های ${big} و ${small} که به مربع‌ها بریده شده است`)}>
		{#each squares as s, i (i)}
			<rect x={s.x * U + 1} y={s.y * U + 1} width={s.side * U - 2} height={s.side * U - 2} rx={Math.min(3, s.side * U * 0.12)} class="sq" style="--c:var(--{hue(s.round)})" />
			{#if size(s.side) > 7.5}<text x={(s.x + s.side / 2) * U} y={(s.y + s.side / 2) * U} dy="0.35em" class="n" style="font-size:{size(s.side)}px">{s.side}</text>{/if}
		{/each}
		<rect x="0" y="0" width={W} height={H} class="rim" />
	</Svg>
</div>
<div class="readout" aria-live="polite">
	<div class="rows" dir="ltr">
		{#each rows as [p, q, n, r], i (i)}
			<div class="row"><i style="--c:var(--{hue(i)})"></i>{@html renderMathInText(`\\(${p} = ${n}\\cdot ${q} + ${r}\\)`)}</div>
		{/each}
	</div>
	<div class="sub">
		{@html renderMathInText(
			g === 1
				? t(`The last squares have side \\(1\\): \\(${big}\\) and \\(${small}\\) have no common divisor but \\(1\\).`, `ضلعِ آخرین مربع‌ها \\(1\\) است: \\(${big}\\) و \\(${small}\\) هیچ مقسوم‌علیهِ مشترکی جز \\(1\\) ندارند.`)
				: t(`The last squares have side \\(${g}\\), and they fit exactly along both sides: \\(\\gcd(${big},${small}) = ${g}\\).`, `ضلعِ آخرین مربع‌ها \\(${g}\\) است و روی هر دو ضلعِ مستطیل درست جا می‌شوند: \\(\\gcd(${big},${small}) = ${g}\\).`)
		)}
	</div>
</div>
<Controls>
	<Slider bind:value={a} min={1} max={30} step={1} label={t('One side', 'یک ضلع')} />
	<Slider bind:value={b} min={1} max={30} step={1} label={t('The other', 'ضلعِ دیگر')} />
</Controls>

<style>
	.scene {
		direction: ltr;
		padding: 0.8rem 0 0;
	}
	.sq {
		fill: color-mix(in srgb, var(--c) 24%, transparent);
		stroke: var(--c);
		stroke-width: 1.3;
	}
	.rim {
		fill: none;
		stroke: var(--gold-deep);
		stroke-width: 1;
		opacity: 0.6;
	}
	.n {
		font-family: 'KaTeX_Main', serif;
		text-anchor: middle;
		fill: var(--ink-bright);
	}
	.readout {
		padding: 0.5rem 1rem 0.8rem;
		text-align: center;
		min-height: 9rem;
	}
	.rows {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.15rem 1.5rem;
	}
	.row {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
	}
	.row i {
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 2px;
		background: color-mix(in srgb, var(--c) 40%, transparent);
		border: 1.3px solid var(--c);
	}
	.sub {
		margin-top: 0.45rem;
		font-size: 0.94rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
