<script lang="ts">
	// Gluing preview: bend the interval [0,1] until its endpoints meet.
	// Declaring 0 ∼ 1 (and nothing else) turns the interval into a circle.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import { renderMathInText } from '$lib/katex/render';
	import { t } from '$lib/i18n';

	let g = $state(0);
	// on narrow plates the drawing shrinks to about half size, so its labels grow
	let cw = $state(800);
	const k = $derived(cw < 520 ? 1.85 : 1);

	const W = 600;
	const H = 300;
	const cx = 300;
	// the bottom of the bend: in the middle of the plate while the interval is straight,
	// lower down as the circle grows
	const cy = $derived(150 + 96 * Math.min(1, 1.6 * g));

	/** point of the bent interval at parameter s ∈ [0, 1] */
	function pt(s: number, gg: number): [number, number] {
		const L = 430 * (1 + 0.45 * gg);
		const a = 2 * Math.PI * gg;
		if (a < 1e-4) return [cx + (s - 0.5) * L, cy];
		const R = L / a;
		const th = (s - 0.5) * a;
		return [cx + R * Math.sin(th), cy - R * (1 - Math.cos(th))];
	}
	function normal(s: number, gg: number): [number, number] {
		// outward normal (pointing away from the centre of the bend; "down" when straight)
		const a = 2 * Math.PI * gg;
		const th = (s - 0.5) * a;
		return [Math.sin(th), Math.cos(th)];
	}

	const path = $derived.by(() => {
		const pts: string[] = [];
		for (let i = 0; i <= 160; i++) {
			const [x, y] = pt(i / 160, g);
			pts.push(`${i ? 'L' : 'M'} ${x.toFixed(2)} ${y.toFixed(2)}`);
		}
		return pts.join(' ');
	});
	const glued = $derived(g > 0.995);
	const ticks = [0.25, 0.5, 0.75];
	const tickTeX = $derived(k > 1 ? ['1/4', '1/2', '3/4'] : ['\\tfrac14', '\\tfrac12', '\\tfrac34']);

	const end0 = $derived(pt(0, g));
	const end1 = $derived(pt(1, g));
	const n0 = $derived(normal(0, g));
	const n1 = $derived(normal(1, g));

	const readout = $derived(
		glued
			? t(
					'Glued. The classes are \\(\\{0,1\\}\\) and \\(\\{x\\}\\) for each \\(0<x<1\\). The quotient \\([0,1]/(0\\sim1)\\) is a circle.',
					'چسبید. رده‌ها \\(\\{0,1\\}\\) و برای هر \\(0<x<1\\) مجموعهٔ تک‌عضوی \\(\\{x\\}\\) هستند. خارج‌قسمتِ \\([0,1]/(0\\sim1)\\) یک دایره است.'
				)
			: g < 0.01
				? t(
						'The interval \\([0,1]\\). Every point is alone in its class: \\(0\\) and \\(1\\) are different points.',
						'بازهٔ \\([0,1]\\). هر نقطه در ردهٔ خود تنهاست: \\(0\\) و \\(1\\) دو نقطهٔ متفاوت‌اند.'
					)
				: t(
						'Bending is not gluing: until the ends meet, \\(0\\) and \\(1\\) are still different points.',
						'خم کردن هنوز چسباندن نیست: تا وقتی دو سر به هم نرسیده‌اند، \\(0\\) و \\(1\\) همچنان دو نقطهٔ متفاوت‌اند.'
					)
	);
</script>

<div class="ic" bind:clientWidth={cw}>
	<!-- on narrow plates, room above the circle for the larger "0 ∼ 1" -->
	<Svg viewBox={k > 1 ? `0 -44 ${W} ${H + 44}` : `0 0 ${W} ${H}`} maxHeight={340} label={t('The interval from 0 to 1 bends until its two ends meet and it becomes a circle', 'بازهٔ ۰ تا ۱ خم می‌شود تا دو سرش به هم برسند و دایره شود')}>
		<defs>
			<!-- in user space: a straight horizontal line has a bounding box of height 0, on which no gradient can be drawn -->
			<linearGradient id="ic-grad" gradientUnits="userSpaceOnUse" x1={cx - 215 + 116 * g} y1="0" x2={cx + 215 - 116 * g} y2="0">
				<stop offset="0" stop-color="#5fd6cf" />
				<stop offset="0.5" stop-color="#a493ff" />
				<stop offset="1" stop-color="#f28db6" />
			</linearGradient>
		</defs>
		<path d={path} class="halo" />
		<path d={path} class="seg" />
		{#each ticks as s, i (s)}
			{@const p = pt(s, g)}
			{@const nn = normal(s, g)}
			<line x1={p[0] - nn[0] * 6} y1={p[1] - nn[1] * 6} x2={p[0] + nn[0] * 6} y2={p[1] + nn[1] * 6} class="tick" />
			<SvgTeX x={p[0] + nn[0] * 24 * k} y={p[1] + nn[1] * 24 * k} tex={tickTeX[i]} size={13 * k} color="var(--ink-dim)" w={40 * k} h={26 * k} />
		{/each}
		{#if glued}
			<circle cx={end0[0]} cy={end0[1]} r="14" class="spark" />
		{/if}
		<circle cx={end0[0]} cy={end0[1]} r="7.5" class="end" />
		<circle cx={end1[0]} cy={end1[1]} r="7.5" class="end" />
		{#if glued}
			<SvgTeX x={end0[0]} y={end0[1] - 30 * k} tex={String.raw`0\sim1`} size={17 * k} color="var(--gold-bright)" w={90 * k} h={30 * k} />
		{:else}
			<SvgTeX x={end0[0] + n0[0] * 26 * k - (g < 0.05 ? 0 : 10 * k)} y={end0[1] + n0[1] * 26 * k} tex="0" size={17 * k} color="var(--gold-bright)" w={30 * k} h={30 * k} />
			<SvgTeX x={end1[0] + n1[0] * 26 * k + (g < 0.05 ? 0 : 10 * k)} y={end1[1] + n1[1] * 26 * k} tex="1" size={17 * k} color="var(--gold-bright)" w={30 * k} h={30 * k} />
		{/if}
	</Svg>
	<p class="readout" aria-live="polite">{@html renderMathInText(readout)}</p>
	<Controls>
		<Timeline bind:value={g} duration={2} from={t('interval', 'بازه')} to={t('circle', 'دایره')} label={t('Bending the interval until 0 meets 1', 'خم کردن بازه تا ۰ به ۱ برسد')} />
	</Controls>
</div>

<style>
	.ic > :global(svg) {
		padding: 0.5rem 0.5rem 0;
	}
	.seg {
		fill: none;
		stroke: url(#ic-grad);
		stroke-width: 4;
		stroke-linecap: round;
	}
	.halo {
		fill: none;
		stroke: rgba(164, 147, 255, 0.22);
		stroke-width: 14;
		stroke-linecap: round;
	}
	.tick {
		stroke: rgba(235, 229, 213, 0.6);
		stroke-width: 1.4;
	}
	.end {
		fill: url(#vertex-fill);
		stroke: #060912;
		stroke-width: 1.5;
	}
	/* a ring around the new point */
	.spark {
		fill: none;
		stroke: var(--gold-bright);
		stroke-width: 1.6;
		opacity: 0.75;
		animation: pulse 2.2s ease-in-out infinite;
		transform-box: fill-box;
		transform-origin: center;
	}
	@keyframes pulse {
		50% {
			transform: scale(1.3);
			opacity: 0.25;
		}
	}
	.readout {
		margin: 0.4rem 1.3rem 0.9rem !important;
		text-align: center;
		font-size: 0.95rem;
		color: var(--ink-dim);
		min-height: 3em;
	}
</style>
