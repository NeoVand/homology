<script lang="ts">
	// Is there a last number before 1? The interval from 0 to 1, and a way to come as close to its right end
	// as you please. Ten times closer the picture is the same again: 0.9, 0.99, 0.999, … come out of the crowd
	// near the end one after another, and there is always room behind them.
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import Svg from '$lib/components/svg/Svg.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Segmented from '$lib/components/ui/Segmented.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';
	import { halfway, nines, ticksNearOne } from './intervals';

	let zoom = $state(0); // 10^zoom times closer
	let kind = $state<'open' | 'closed'>('open');
	const MAX = 8;

	let W = $state(640);
	const H = 176;
	const Y = 104;
	const R = 9;
	const X1 = $derived(W - Math.max(52, W * 0.16)); // where the number 1 stands, at any zoom
	const unit = $derived(X1 - 30); // from 0 to 1 before we come closer
	const ticks = $derived(ticksNearOne(zoom, unit, X1 + 40));
	const x0 = $derived(X1 - unit * Math.pow(10, zoom)); // the number 0 soon leaves on the left
	const glide = { duration: () => (prefersReducedMotion.current ? 0 : 300), easing: cubicOut };
	const k = Tween.of(() => (kind === 'open' ? 1 : 0), glide);

	/** the numbers that have come far enough out of the crowd to carry their name */
	const named = $derived(
		ticks
			.filter((s) => (s.j === 1 || s.j === 5) && s.px > (s.j === 1 ? 17 : 60) && s.px < X1 + 20)
			.map((s) => {
				const label = s.j === 1 ? nines(s.n) : halfway(s.n - 1);
				const half = label.length * (s.j === 1 ? 4.4 : 3.7) + 4;
				const from = s.j === 1 ? 17 : 60;
				return { key: s.key, main: s.j === 1, x: X1 - s.px, at: Math.max(half, X1 - s.px), label, show: Math.min(1, (s.px - from) / (0.5 * from), (X1 + 20 - s.px) / 24) };
			})
	);
	// the best candidate so far for "the last number": the nearest one that carries its name
	const n = $derived(Math.max(1, Math.floor(zoom + Math.log10(unit / 24))));
	const times = $derived.by(() => {
		const v = Math.pow(10, zoom);
		const p = Math.pow(10, Math.max(0, Math.floor(zoom) - 1));
		return String(Math.round(v / p) * p).replace(/\B(?=(\d{3})+$)/g, '\u2009');
	});
	/** what we have found so far, a sentence or two, each kept whole when the line is long enough */
	const said = $derived(
		kind === 'closed'
			? [t('\\([0,1]\\) has a last number: \\(1\\) itself.', '\\([0,1]\\) آخرین عدد دارد: خودِ \\(1\\).'), t('The square bracket keeps it.', 'کروشه نگهش داشته است.')]
			: zoom > MAX - 0.02
				? [t('We could go on like this for ever.', 'تا ابد می‌شود همین‌طور ادامه داد.'), t('There is no last number before \\(1\\).', 'قبل از \\(1\\) آخرین عددی وجود ندارد.')]
				: [
						t(`Is \\(${nines(n)}\\) the last number before \\(1\\)?`, `آیا \\(${nines(n)}\\) آخرین عددِ قبل از \\(1\\) است؟`),
						t(`No: \\(${halfway(n)}\\) is closer still.`, `نه: \\(${halfway(n)}\\) از آن هم نزدیک‌تر است.`)
					]
	);
</script>

<div class="near" bind:clientWidth={W} style="height:{H}px">
	<Svg viewBox="0 0 {W} {H}" maxHeight={H} label={t('The right end of the interval from 0 to 1, seen from closer and closer', 'سرِ راستِ بازهٔ صفر تا یک، که هر بار از نزدیک‌تر دیده می‌شود')}>
		<defs>
			<linearGradient id="ln-axis" x1="0" x2={W} y1="0" y2="0" gradientUnits="userSpaceOnUse">
				<stop offset="0" class="s0" /><stop offset="0.05" class="s1" /><stop offset="0.93" class="s1" /><stop offset="1" class="s0" />
			</linearGradient>
			<radialGradient id="ln-glow">
				<stop offset="0" class="g1" /><stop offset="1" class="g0" />
			</radialGradient>
		</defs>
		<ellipse cx={X1} cy={Y} rx={W * 0.4} ry={Math.min(Y, H - Y)} fill="url(#ln-glow)" />
		<text x="16" y="26" class="times"><tspan class="x">×</tspan>{times}</text>

		<rect x="0" y={Y - 0.8} width={W} height="1.6" fill="url(#ln-axis)" />
		<g class="beam">
			<line x1={Math.max(-20, x0 + R * k.current)} x2={X1 - R * k.current} y1={Y} y2={Y} class="halo" />
			<line x1={Math.max(-20, x0 + R * k.current)} x2={X1 - R * k.current} y1={Y} y2={Y} class="core" />
		</g>
		{#each ticks as s (s.key)}
			{@const h = s.j === 1 ? 15 : s.j === 5 ? 12 : 9}
			<line x1={X1 - s.px} x2={X1 - s.px} y1={Y - 5 - h * s.grown} y2={Y - 5} class="tick" class:main={s.j === 1} style="opacity:{0.15 + 0.85 * s.grown}" />
		{/each}
		{#each named as m (m.key)}
			<text x={m.at} y={m.main ? Y - 28 : Y - 25} class="nine" class:main={m.main} style="opacity:{m.show}">{m.label}</text>
		{/each}

		{#if x0 > -30}
			<circle cx={x0} cy={Y} r={R} class="dot" />
			<circle cx={x0} cy={Y} r={R * (1 - k.current)} class="fill" />
			<text x={x0} y={Y + 34} class="one">0</text>
		{/if}
		<circle cx={X1} cy={Y} r={R} class="dot" />
		<circle cx={X1} cy={Y} r={R * (1 - k.current)} class="fill" />
		<text x={X1} y={Y + 34} class="one">1</text>
	</Svg>
</div>
<div class="readout" aria-live={zoom > MAX - 0.02 || zoom === 0 ? 'polite' : 'off'}>
	{#each said as s, i (i)}<span>{@html renderMathInText(s)}</span>{' '}{/each}
</div>
<Controls>
	<Timeline bind:value={zoom} max={MAX} duration={22} label={t('Come closer to 1', 'نزدیک شدن به ۱')} from={t('whole', 'کلِ بازه')} to={t('close up', 'از نزدیک')} />
	<Segmented
		bind:value={kind}
		label={t('Do the ends belong?', 'دو سر جزء بازه‌اند؟')}
		options={[
			{ value: 'open', label: t('Open (0, 1)', 'باز \u2066(0, 1)\u2069') },
			{ value: 'closed', label: t('Closed [0, 1]', 'بسته \u2066[0, 1]\u2069') }
		]}
	/>
</Controls>

<style>
	.near {
		direction: ltr;
		margin: 0.9rem 0 0;
	}
	.near :global(svg) {
		overflow: hidden;
	}
	.g1 {
		stop-color: var(--gold-bright);
		stop-opacity: 0.2;
	}
	.g0 {
		stop-color: var(--gold-bright);
		stop-opacity: 0;
	}
	.s0 {
		stop-color: #c8c0aa;
		stop-opacity: 0;
	}
	.s1 {
		stop-color: #c8c0aa;
		stop-opacity: 0.75;
	}
	.halo {
		stroke: var(--gold-bright);
		stroke-width: 20;
		opacity: 0.15;
	}
	.core {
		stroke: var(--gold-bright);
		stroke-width: 6.5;
	}
	.dot {
		fill: var(--panel-solid);
		stroke: var(--gold-bright);
		stroke-width: 2.8;
	}
	.fill {
		fill: var(--gold-bright);
	}
	.tick {
		stroke: rgba(200, 192, 170, 0.6);
		stroke-width: 1.2;
	}
	.tick.main {
		stroke: var(--violet);
		stroke-width: 1.8;
	}
	.nine,
	.one,
	.times {
		font-family: 'KaTeX_Main', serif;
	}
	.nine {
		text-anchor: middle;
		font-size: 14px;
		fill: var(--ink-faint);
	}
	.nine.main {
		font-size: 17px;
		fill: var(--violet);
	}
	.one {
		text-anchor: middle;
		font-size: 19px;
		fill: var(--ink-bright);
	}
	.times {
		font-size: 17px;
		fill: var(--gold);
	}
	.times .x {
		font-size: 15px;
	}
	.readout {
		padding: 0.4rem 1.1rem 0.9rem;
		text-align: center;
		min-height: 3.6rem;
		color: var(--ink);
		text-wrap: balance;
	}
	.readout span {
		display: inline-block;
	}
</style>
