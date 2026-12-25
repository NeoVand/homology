<script lang="ts">
	// Why the higher homotopy groups are commutative. Above, two boxes in a square
	// shrink, go round each other and grow again: f + g has become g + f. Below, two
	// segments on a line try the same and bump into each other.
	import Svg from '$lib/components/svg/Svg.svelte';
	import SvgTeX from '$lib/components/svg/SvgTeX.svelte';
	import Controls from '$lib/components/ui/Controls.svelte';
	import Timeline from '$lib/components/ui/Timeline.svelte';
	import TeX from '$lib/components/prose/TeX.svelte';
	import { t } from '$lib/i18n';
	import { boxes, segments, type Box } from './passing';

	let s = $state(0);
	const [L, T, W, H] = [70, 16, 300, 212];
	const LY = 292;
	const two = $derived(boxes(s));
	const one = $derived(segments(s));
	const X = (x: number) => L + x * W;
	const Y = (y: number) => T + y * H;
	// a box, and rectangles inside it that hint at a map fading to the chosen point at its rim
	const rings = [1, 0.8, 0.58, 0.34];
	const rect = (b: Box, k: number) => ({ x: X(b.x - (b.w * k) / 2), y: Y(b.y - (b.h * k) / 2), width: b.w * k * W, height: b.h * k * H, rx: 5 * k + 2 });
	const swapped = $derived(s > 0.995);
</script>

<Svg
	viewBox="0 0 400 344"
	maxHeight={400}
	label={t(
		'Above, a square holds two boxes named f and g, side by side. They shrink, pass round each other, and grow again with their places exchanged. Below, two segments f and g on a line move towards each other, touch, and can go no further.',
		'بالا، در یک مربع دو جعبه به نامِ f و g کنارِ هم‌اند. کوچک می‌شوند، از کنارِ هم رد می‌شوند و دوباره بزرگ می‌شوند، با جای عوض‌شده. پایین، دو پاره‌خطِ f و g روی یک خط به طرفِ هم می‌روند، به هم می‌خورند و جلوتر نمی‌روند.'
	)}
>
	<text x={L - 14} y={T + H / 2 + 5} class="t-ui dim" text-anchor="end" direction="ltr">n = 2</text>
	<text x={L - 14} y={LY + 5} class="t-ui dim" text-anchor="end" direction="ltr">n = 1</text>

	<rect x={L} y={T} width={W} height={H} rx="6" class="still" />
	{#each two as b, i (i)}
		<g class={i ? 'g' : 'f'}>
			{#each rings as k (k)}<rect {...rect(b, k)} class="ring" />{/each}
		</g>
		<SvgTeX x={X(b.x)} y={Y(b.y)} tex={i ? 'g' : 'f'} size={19} color="var(--ink-bright)" w={26} h={26} />
	{/each}

	<line x1={X(0)} y1={LY} x2={X(1)} y2={LY} class="base" />
	{#each [0, 1] as e (e)}<line x1={X(e)} y1={LY - 8} x2={X(e)} y2={LY + 8} class="base" />{/each}
	{#each [one.f, one.g] as [a, b], i (i)}
		<line x1={X(a) + 3} y1={LY} x2={X(b) - 3} y2={LY} class="seg {i ? 'g' : 'f'}" />
		<SvgTeX x={X((a + b) / 2)} y={LY - 24} tex={i ? 'g' : 'f'} size={18} color="var(--ink-bright)" w={26} h={26} />
	{/each}
	{#if one.stuck}
		<path d="M {X(0.5)} {LY - 13} V {LY + 13}" class="bump" />
		<text x={X(0.5)} y={LY + 34} class="t-ui no" text-anchor="middle">{t('no way past', 'راهِ رد شدن نیست')}</text>
	{/if}
</Svg>

<p class="readout ui" aria-live="polite">
	{#if swapped}
		{t('In the square the boxes have changed places:', 'در مربع، جعبه‌ها جا عوض کرده‌اند:')} <TeX tex="f + g = g + f" />.
	{:else}
		{t('Everything outside the boxes sits at the chosen point.', 'هر چه بیرونِ جعبه‌هاست سرِ جایش، روی همان نقطهٔ انتخابی، مانده است.')}
	{/if}
</p>

<Controls>
	<Timeline bind:value={s} label={t('Two boxes changing places', 'جا عوض کردنِ دو جعبه')} from="f + g" to="g + f" duration={6} />
</Controls>

<style>
	.t-ui.dim {
		fill: var(--ink-dim);
		font-size: 14px;
	}
	.still {
		fill: color-mix(in srgb, var(--ink-faint) 10%, transparent);
		stroke: var(--ink-faint);
		stroke-width: 1.2;
	}
	.ring {
		stroke-width: 1.4;
	}
	.f .ring {
		fill: color-mix(in srgb, var(--gold) 14%, transparent);
		stroke: var(--gold);
	}
	.g .ring {
		fill: color-mix(in srgb, var(--teal) 14%, transparent);
		stroke: var(--teal);
	}
	.base {
		stroke: var(--ink-faint);
		stroke-width: 2;
	}
	.seg {
		stroke-width: 9;
		stroke-linecap: round;
	}
	.seg.f {
		stroke: var(--gold);
	}
	.seg.g {
		stroke: var(--teal);
	}
	.bump {
		stroke: var(--rose);
		stroke-width: 2.4;
		stroke-linecap: round;
	}
	.t-ui.no {
		fill: var(--rose);
		font-size: 13.5px;
	}
	.readout {
		margin: 0;
		min-height: 2.6rem;
		padding: 0.3rem 1rem 0.6rem;
		text-align: center;
		font-size: 0.95rem;
		color: var(--ink-dim);
		text-wrap: balance;
	}
</style>
